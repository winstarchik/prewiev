import { z } from "zod";

import { money, type Money } from "@/domain/money";

export const FREE_DELIVERY_THRESHOLD_MINOR = 200_000;

export const deliveryMethodSchema = z.enum(["NOVA_POSHTA", "PICKUP", "COURIER"]);
export type DeliveryMethod = z.infer<typeof deliveryMethodSchema>;

export type DeliveryConfiguration = Readonly<
  Partial<Record<DeliveryMethod, Readonly<{ enabled: boolean; rateMinor: number | null }>>>
>;

export function quoteDelivery(
  method: DeliveryMethod,
  subtotal: Money,
  configuration: DeliveryConfiguration,
): Money {
  const settings = configuration[method];
  if (!settings?.enabled) throw new Error("DELIVERY_METHOD_UNAVAILABLE");
  if (subtotal.amountMinor >= FREE_DELIVERY_THRESHOLD_MINOR) return money(0, subtotal.currency);
  if (settings.rateMinor === null) throw new Error("DELIVERY_RATE_NEEDS_REVIEW");
  return money(settings.rateMinor, subtotal.currency);
}

