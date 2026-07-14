import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";

import { z } from "zod";

import { type Money } from "@/domain/money";

export const paymentStatuses = ["PENDING", "SUCCEEDED", "FAILED", "CANCELLED", "REFUNDED"] as const;
export type PaymentStatus = (typeof paymentStatuses)[number];

export type PaymentRequest = Readonly<{
  orderId: string;
  amount: Money;
  idempotencyKey: string;
  returnUrl: string;
}>;

export type PaymentResult = Readonly<{
  providerPaymentId: string;
  status: PaymentStatus;
  redirectUrl: string | null;
}>;

export interface PaymentProvider {
  readonly mode: "mock" | "sandbox";
  readonly capabilities: Readonly<{ refunds: boolean; partialRefunds: boolean }>;
  createPayment(request: PaymentRequest): Promise<PaymentResult>;
  getStatus(providerPaymentId: string): Promise<PaymentStatus>;
  verifyWebhook(rawBody: string, signature: string): boolean;
  refund(providerPaymentId: string, amount?: Money): Promise<PaymentResult>;
}

export class MockPaymentProvider implements PaymentProvider {
  readonly mode = "mock" as const;
  readonly capabilities = { refunds: true, partialRefunds: true } as const;
  readonly #payments = new Map<string, PaymentResult>();
  readonly #idempotency = new Map<string, string>();

  constructor(private readonly webhookSecret: string) {
    if (webhookSecret.length < 16) throw new Error("MOCK_WEBHOOK_SECRET_TOO_SHORT");
  }

  async createPayment(request: PaymentRequest): Promise<PaymentResult> {
    z.string().uuid().parse(request.idempotencyKey);
    const existingId = this.#idempotency.get(request.idempotencyKey);
    if (existingId) return this.#payments.get(existingId)!;

    const providerPaymentId = `mock_${randomUUID()}`;
    const result: PaymentResult = { providerPaymentId, status: "PENDING", redirectUrl: null };
    this.#payments.set(providerPaymentId, result);
    this.#idempotency.set(request.idempotencyKey, providerPaymentId);
    return result;
  }

  async getStatus(providerPaymentId: string): Promise<PaymentStatus> {
    const result = this.#payments.get(providerPaymentId);
    if (!result) throw new Error("PAYMENT_NOT_FOUND");
    return result.status;
  }

  verifyWebhook(rawBody: string, signature: string): boolean {
    const expected = createHmac("sha256", this.webhookSecret).update(rawBody).digest();
    let received: Buffer;
    try {
      received = Buffer.from(signature, "hex");
    } catch {
      return false;
    }
    return received.length === expected.length && timingSafeEqual(received, expected);
  }

  async refund(providerPaymentId: string, amount?: Money): Promise<PaymentResult> {
    const current = this.#payments.get(providerPaymentId);
    if (!current) throw new Error("PAYMENT_NOT_FOUND");
    if (amount && amount.amountMinor === 0) throw new Error("REFUND_AMOUNT_INVALID");
    const refunded = { ...current, status: "REFUNDED" as const };
    this.#payments.set(providerPaymentId, refunded);
    return refunded;
  }
}

export class SandboxPaymentAdapter implements PaymentProvider {
  readonly mode = "sandbox" as const;
  readonly capabilities = { refunds: false, partialRefunds: false } as const;

  constructor(readonly provider: "WAYFORPAY" | "MONOBANK" | "PAYPAL") {}

  async createPayment(): Promise<PaymentResult> {
    throw new Error(`${this.provider}_SANDBOX_NOT_CONFIGURED`);
  }
  async getStatus(): Promise<PaymentStatus> {
    throw new Error(`${this.provider}_SANDBOX_NOT_CONFIGURED`);
  }
  verifyWebhook(): boolean {
    return false;
  }
  async refund(): Promise<PaymentResult> {
    throw new Error(`${this.provider}_SANDBOX_NOT_CONFIGURED`);
  }
}

export class WebhookEventLedger {
  readonly #events = new Map<string, string>();

  record(provider: string, eventId: string, payloadDigest: string): "ACCEPTED" | "DUPLICATE" {
    const key = `${provider}:${eventId}`;
    const previous = this.#events.get(key);
    if (previous === payloadDigest) return "DUPLICATE";
    if (previous !== undefined) throw new Error("WEBHOOK_EVENT_PAYLOAD_CONFLICT");
    this.#events.set(key, payloadDigest);
    return "ACCEPTED";
  }
}

