import { z } from "zod";

import rawProducts from "@/data/verified/products.json";

const reviewStatusSchema = z.enum(["NEEDS_REVIEW", "DRAFT", "PUBLISHED", "ARCHIVED"]);

export const verifiedProductSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().min(1),
  slug: z.string().min(1),
  type: z.literal("PHYSICAL"),
  status: reviewStatusSchema,
  image: z.string().nullable(),
  short_description: z.string().min(1),
  description: z.string().min(1),
  active_ingredients: z.array(z.string()),
  usage: z.string().min(1),
  warnings: z.array(z.string()),
  missing_fields: z.array(z.string()),
  review_flags: z.array(z.string()),
  price_uah: z.number().int().nonnegative(),
  price_minor: z.number().int().nonnegative().safe(),
  currency: z.literal("UAH"),
  price_status: z.literal("OWNER_CONFIRMED"),
  price_confirmed_at: z.iso.date(),
});

export type VerifiedProduct = z.infer<typeof verifiedProductSchema>;

const verifiedProducts = z.array(verifiedProductSchema).parse(rawProducts);

export type PublicProduct = Readonly<{
  id: number;
  name: string;
  slug: string;
  image: string | null;
  shortDescription: string;
  priceMinor: number;
  currency: "UAH";
}>;

export function getAdminCatalogEvidence(): readonly VerifiedProduct[] {
  return verifiedProducts;
}

export function getPublicProducts(): readonly PublicProduct[] {
  return verifiedProducts
    .filter((product) => product.status === "PUBLISHED")
    .map((product) => ({
      id: product.id,
      name: product.name,
      slug: product.slug,
      image: product.image,
      shortDescription: product.short_description,
      priceMinor: product.price_minor,
      currency: product.currency,
    }));
}

export function findProductEvidence(id: number): VerifiedProduct | undefined {
  return verifiedProducts.find((product) => product.id === id);
}

