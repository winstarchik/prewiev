import { describe, expect, it } from "vitest";

import { addMoney, applyPercentDiscount, formatMoney, money, multiplyMoney } from "@/domain/money";

describe("integer money", () => {
  it("never relies on floating point for arithmetic", () => {
    expect(addMoney([money(100_000), multiplyMoney(money(90_000), 2)])).toEqual(
      money(280_000),
    );
    expect(applyPercentDiscount(money(430_000), 20)).toEqual(money(344_000));
  });

  it("rejects invalid amounts and currency mixing", () => {
    expect(() => money(1.5)).toThrow();
    expect(() => addMoney([money(100), { amountMinor: 100, currency: "EUR" as "UAH" }])).toThrow(
      "CURRENCY_MISMATCH",
    );
  });

  it("formats minor units for display only", () => {
    expect(formatMoney(money(344_000), "uk-UA")).toContain("3\u00a0440");
  });
});

