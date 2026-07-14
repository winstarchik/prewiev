import { describe, expect, it } from "vitest";

import { quoteVerifiedBundle } from "@/domain/bundle";
import { getAdminCatalogEvidence, getPublicProducts } from "@/domain/catalog";

describe("verified catalog publication boundary", () => {
  it("keeps every incomplete owner record out of public output", () => {
    expect(getAdminCatalogEvidence()).toHaveLength(8);
    expect(getAdminCatalogEvidence().every((product) => product.status === "NEEDS_REVIEW")).toBe(true);
    expect(getPublicProducts()).toEqual([]);
  });

  it("does not quote an unpublished bundle publicly", () => {
    expect(() => quoteVerifiedBundle("reabilitatsiia")).toThrow("BUNDLE_NOT_PUBLISHED");
  });

  it.each([
    ["kompleks-omolodzhennia", [], 500_000, 400_000, 100_000],
    ["korektsiia-bez-retynolu", [], 430_000, 344_000, 86_000],
    ["reabilitatsiia", [], 340_000, 272_000, 68_000],
    ["chysta-shkira", [7], 430_000, 344_000, 86_000],
    ["chysta-shkira", [5], 430_000, 344_000, 86_000],
  ])("recalculates %s from exact confirmed components", (slug, selection, base, final, savings) => {
    expect(quoteVerifiedBundle(slug, selection, { allowNeedsReview: true })).toMatchObject({
      basePriceMinor: base,
      finalPriceMinor: final,
      savingsMinor: savings,
      couponStackingAllowed: false,
    });
  });

  it("requires exactly one confirmed cream choice", () => {
    expect(() => quoteVerifiedBundle("chysta-shkira", [], { allowNeedsReview: true })).toThrow(
      "BUNDLE_OPTION_SELECTION_INVALID",
    );
    expect(() => quoteVerifiedBundle("chysta-shkira", [5, 7], { allowNeedsReview: true })).toThrow(
      "BUNDLE_OPTION_SELECTION_INVALID",
    );
  });
});

