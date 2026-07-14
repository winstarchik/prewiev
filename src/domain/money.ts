import { z } from "zod";

export const currencySchema = z.literal("UAH");
export const minorAmountSchema = z.number().int().nonnegative().safe();

export type Money = Readonly<{
  amountMinor: number;
  currency: z.infer<typeof currencySchema>;
}>;

export function money(amountMinor: number, currency: Money["currency"] = "UAH"): Money {
  return {
    amountMinor: minorAmountSchema.parse(amountMinor),
    currency: currencySchema.parse(currency),
  };
}

export function addMoney(values: readonly Money[]): Money {
  const currency = values[0]?.currency ?? "UAH";
  const total = values.reduce((sum, value) => {
    if (value.currency !== currency) {
      throw new Error("CURRENCY_MISMATCH");
    }
    return sum + BigInt(value.amountMinor);
  }, 0n);

  if (total > BigInt(Number.MAX_SAFE_INTEGER)) {
    throw new Error("MONEY_OVERFLOW");
  }

  return money(Number(total), currency);
}

export function multiplyMoney(value: Money, quantity: number): Money {
  const parsedQuantity = z.number().int().nonnegative().safe().parse(quantity);
  const total = BigInt(value.amountMinor) * BigInt(parsedQuantity);
  if (total > BigInt(Number.MAX_SAFE_INTEGER)) {
    throw new Error("MONEY_OVERFLOW");
  }
  return money(Number(total), value.currency);
}

export function applyPercentDiscount(value: Money, percent: number): Money {
  const parsedPercent = z.number().int().min(0).max(100).parse(percent);
  const numerator = BigInt(value.amountMinor) * BigInt(100 - parsedPercent);
  // Commercial rounding: half up to the nearest minor unit.
  const rounded = (numerator + 50n) / 100n;
  return money(Number(rounded), value.currency);
}

export function formatMoney(value: Money, locale = "uk-UA"): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: value.currency,
  }).format(value.amountMinor / 100);
}

