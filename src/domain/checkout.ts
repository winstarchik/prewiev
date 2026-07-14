import { randomUUID } from "node:crypto";

import { z } from "zod";

import { addMoney, money, multiplyMoney } from "@/domain/money";
import { type PaymentProvider } from "@/domain/payment";

export const checkoutLineSchema = z.object({
  productId: z.number().int().positive(),
  quantity: z.number().int().positive().max(99),
});

export type CheckoutLine = z.infer<typeof checkoutLineSchema>;
export type SellableProduct = Readonly<{
  id: number;
  name: string;
  status: "PUBLISHED" | "NEEDS_REVIEW" | "DRAFT" | "ARCHIVED";
  priceMinor: number;
  currency: "UAH";
  available: number;
}>;

export interface CheckoutRepository {
  findProducts(ids: readonly number[]): Promise<readonly SellableProduct[]>;
  createPendingOrder(input: Readonly<{
    lines: readonly Readonly<{
      productId: number;
      productName: string;
      quantity: number;
      unitPriceMinor: number;
      lineTotalMinor: number;
    }>[];
    totalMinor: number;
    currency: "UAH";
  }>): Promise<Readonly<{ id: string }>>;
}

export async function createCheckout(
  rawLines: unknown,
  repository: CheckoutRepository,
  paymentProvider: PaymentProvider,
  returnUrl: string,
) {
  const lines = z.array(checkoutLineSchema).min(1).max(50).parse(rawLines);
  const uniqueIds = [...new Set(lines.map((line) => line.productId))];
  if (uniqueIds.length !== lines.length) throw new Error("DUPLICATE_CHECKOUT_LINE");

  const products = await repository.findProducts(uniqueIds);
  const byId = new Map(products.map((product) => [product.id, product]));
  const snapshots = lines.map((line) => {
    const product = byId.get(line.productId);
    if (!product) throw new Error("PRODUCT_NOT_FOUND");
    if (product.status !== "PUBLISHED") throw new Error("PRODUCT_NOT_PUBLISHED");
    if (product.available < line.quantity) throw new Error("INSUFFICIENT_STOCK");
    const lineTotal = multiplyMoney(money(product.priceMinor, product.currency), line.quantity);
    return {
      productId: product.id,
      productName: product.name,
      quantity: line.quantity,
      unitPriceMinor: product.priceMinor,
      lineTotalMinor: lineTotal.amountMinor,
      currency: product.currency,
    };
  });
  const total = addMoney(snapshots.map((line) => money(line.lineTotalMinor, line.currency)));
  const order = await repository.createPendingOrder({
    lines: snapshots.map((line) => ({
      productId: line.productId,
      productName: line.productName,
      quantity: line.quantity,
      unitPriceMinor: line.unitPriceMinor,
      lineTotalMinor: line.lineTotalMinor,
    })),
    totalMinor: total.amountMinor,
    currency: total.currency,
  });
  const payment = await paymentProvider.createPayment({
    orderId: order.id,
    amount: total,
    idempotencyKey: randomUUID(),
    returnUrl,
  });
  return { orderId: order.id, total, payment };
}
