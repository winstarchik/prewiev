import { createHmac, randomUUID } from "node:crypto";

import { describe, expect, it, vi } from "vitest";

import {
  createCheckout,
  type CheckoutRepository,
  type SellableProduct,
} from "@/domain/checkout";
import { MockPaymentProvider, SandboxPaymentAdapter, WebhookEventLedger } from "@/domain/payment";

const secret = "test-only-secret-value";

function repository(products: readonly SellableProduct[]): CheckoutRepository {
  return {
    findProducts: vi.fn(async () => products),
    createPendingOrder: vi.fn(async () => ({ id: "order_test" })),
  };
}

describe("payment adapters", () => {
  it("is idempotent and verifies webhook signatures with HMAC", async () => {
    const provider = new MockPaymentProvider(secret);
    const request = {
      orderId: "order_1",
      amount: { amountMinor: 100_000, currency: "UAH" as const },
      idempotencyKey: randomUUID(),
      returnUrl: "https://example.test/return",
    };
    const first = await provider.createPayment(request);
    const second = await provider.createPayment(request);
    expect(second.providerPaymentId).toBe(first.providerPaymentId);

    const body = JSON.stringify({ paymentId: first.providerPaymentId });
    const signature = createHmac("sha256", secret).update(body).digest("hex");
    expect(provider.verifyWebhook(body, signature)).toBe(true);
    expect(provider.verifyWebhook(body, "00")).toBe(false);
  });

  it("never silently enables an unconfigured real provider", async () => {
    const provider = new SandboxPaymentAdapter("MONOBANK");
    await expect(provider.createPayment()).rejects.toThrow("MONOBANK_SANDBOX_NOT_CONFIGURED");
  });

  it("deduplicates webhook event IDs and rejects conflicting replay payloads", () => {
    const ledger = new WebhookEventLedger();
    expect(ledger.record("mock", "evt_1", "sha256-a")).toBe("ACCEPTED");
    expect(ledger.record("mock", "evt_1", "sha256-a")).toBe("DUPLICATE");
    expect(() => ledger.record("mock", "evt_1", "sha256-b")).toThrow(
      "WEBHOOK_EVENT_PAYLOAD_CONFLICT",
    );
  });
});

describe("server-authoritative checkout", () => {
  const published: SellableProduct = {
    id: 1,
    name: "Reviewed product",
    status: "PUBLISHED",
    priceMinor: 100_000,
    currency: "UAH",
    available: 4,
  };

  it("resolves price on the server and ignores client price-shaped input", async () => {
    const repo = repository([published]);
    const result = await createCheckout(
      [{ productId: 1, quantity: 2, priceMinor: 1 }],
      repo,
      new MockPaymentProvider(secret),
      "https://example.test/return",
    );
    expect(result.total.amountMinor).toBe(200_000);
    expect(repo.createPendingOrder).toHaveBeenCalledWith(
      expect.objectContaining({ totalMinor: 200_000 }),
    );
  });

  it("blocks NEEDS_REVIEW records and insufficient stock", async () => {
    await expect(
      createCheckout(
        [{ productId: 1, quantity: 1 }],
        repository([{ ...published, status: "NEEDS_REVIEW" }]),
        new MockPaymentProvider(secret),
        "https://example.test/return",
      ),
    ).rejects.toThrow("PRODUCT_NOT_PUBLISHED");

    await expect(
      createCheckout(
        [{ productId: 1, quantity: 5 }],
        repository([published]),
        new MockPaymentProvider(secret),
        "https://example.test/return",
      ),
    ).rejects.toThrow("INSUFFICIENT_STOCK");
  });
});
