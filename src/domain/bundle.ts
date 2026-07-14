import { z } from "zod";

import rawCommerce from "@/data/verified/bundles-courses.json";
import { findProductEvidence } from "@/domain/catalog";
import { addMoney, applyPercentDiscount, money } from "@/domain/money";

const componentSchema = z.object({
  product_id: z.number().int().positive(),
  quantity: z.number().int().positive(),
  unit_price_uah: z.number().int().nonnegative(),
});

const optionGroupSchema = z.object({
  option_group: z.string().min(1),
  required: z.boolean(),
  choose: z.number().int().positive(),
  options: z.array(componentSchema).min(1),
});

const bundleSchema = z.object({
  name: z.string().min(1),
  aliases: z.array(z.string()).optional(),
  slug: z.string().min(1),
  status: z.enum(["NEEDS_REVIEW", "DRAFT", "PUBLISHED", "ARCHIVED"]),
  discount_percent: z.number().int().min(0).max(100),
  base_price_uah: z.number().int().nonnegative(),
  base_price_minor: z.number().int().nonnegative(),
  final_price_uah: z.number().int().nonnegative(),
  final_price_minor: z.number().int().nonnegative(),
  savings_uah: z.number().int().nonnegative(),
  savings_minor: z.number().int().nonnegative(),
  currency: z.literal("UAH"),
  included_products: z.array(z.union([componentSchema, optionGroupSchema])).min(1),
  price_status: z.literal("OWNER_CONFIRMED"),
  composition_status: z.literal("OWNER_CONFIRMED"),
  missing_fields: z.array(z.string()),
});

const commerceSchema = z.object({ bundles: z.array(bundleSchema) }).passthrough();
const bundles = commerceSchema.parse(rawCommerce).bundles;

export type BundleQuote = Readonly<{
  slug: string;
  selectedProductIds: readonly number[];
  basePriceMinor: number;
  finalPriceMinor: number;
  savingsMinor: number;
  currency: "UAH";
  couponStackingAllowed: false;
}>;

export function quoteVerifiedBundle(
  slug: string,
  selectedProductIds: readonly number[] = [],
  options: Readonly<{ allowNeedsReview?: boolean }> = {},
): BundleQuote {
  const bundle = bundles.find((candidate) => candidate.slug === slug);
  if (!bundle) throw new Error("BUNDLE_NOT_FOUND");
  if (bundle.status !== "PUBLISHED" && !options.allowNeedsReview) {
    throw new Error("BUNDLE_NOT_PUBLISHED");
  }

  const fixed = bundle.included_products.flatMap((part) => {
    const parsed = componentSchema.safeParse(part);
    return parsed.success ? [parsed.data] : [];
  });
  const groups = bundle.included_products.flatMap((part) => {
    const parsed = optionGroupSchema.safeParse(part);
    return parsed.success ? [parsed.data] : [];
  });

  const selected = groups.flatMap((group) => {
    const matches = group.options.filter((option) => selectedProductIds.includes(option.product_id));
    if (matches.length !== group.choose) throw new Error("BUNDLE_OPTION_SELECTION_INVALID");
    return matches;
  });

  const components = [...fixed, ...selected];
  for (const component of components) {
    const product = findProductEvidence(component.product_id);
    if (!product) throw new Error("BUNDLE_PRODUCT_NOT_FOUND");
    if (product.price_minor !== component.unit_price_uah * 100) {
      throw new Error("BUNDLE_SOURCE_PRICE_MISMATCH");
    }
  }

  const base = addMoney(
    components.map((component) => money(component.unit_price_uah * 100 * component.quantity)),
  );
  const final = applyPercentDiscount(base, bundle.discount_percent);
  const savingsMinor = base.amountMinor - final.amountMinor;

  if (
    base.amountMinor !== bundle.base_price_minor ||
    final.amountMinor !== bundle.final_price_minor ||
    savingsMinor !== bundle.savings_minor
  ) {
    throw new Error("BUNDLE_CONFIRMED_TOTAL_MISMATCH");
  }

  return {
    slug,
    selectedProductIds: selected.map((component) => component.product_id),
    basePriceMinor: base.amountMinor,
    finalPriceMinor: final.amountMinor,
    savingsMinor,
    currency: bundle.currency,
    couponStackingAllowed: false,
  };
}

export function getAdminBundleEvidence() {
  return bundles;
}
