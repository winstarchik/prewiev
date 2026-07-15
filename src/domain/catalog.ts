import { z } from "zod";

import rawCatalog from "@/data/verified/catalog_master_v4.json";

const reviewStatusSchema = z.enum(["NEEDS_REVIEW", "DRAFT", "PUBLISHED", "ARCHIVED"]);

export const verifiedProductSchema = z.object({
  catalog_id: z.number().int().positive(),
  name: z.string().min(1),
  slug: z.string().min(1),
  category: z.string().min(1),
  type: z.literal("PHYSICAL"),
  status: reviewStatusSchema,
  price_uah: z.number().int().nonnegative(),
  price_minor: z.number().int().nonnegative().safe(),
  volume_ml: z.number().int().positive(),
  image: z.string().min(1),
  short_description: z.string().min(1),
  clean_description: z.string().min(1),
  active_ingredients: z.array(z.string()),
  usage: z.string().min(1),
  warnings: z.array(z.string()),
  missing_fields: z.array(z.string()),
  review_flags: z.array(z.string()),
  aroma: z.string().nullable(),
  aroma_display: z.boolean(),
  admin_editable_fields: z.array(z.string()),
});

export type VerifiedProduct = z.infer<typeof verifiedProductSchema>;

const catalogSchema = z.object({ products: z.array(verifiedProductSchema) });
const verifiedProducts = catalogSchema.parse(rawCatalog).products;

export type PublicProduct = Readonly<{
  id: number;
  name: string;
  slug: string;
  image: string;
  shortDescription: string;
  priceMinor: number;
  currency: "UAH";
  aroma: string | null;
}>;

function mayShowPreviewCatalog(): boolean {
  // This value is configured in Vercel for Preview only. Do not set it in
  // Production: the default remains a fully hidden review catalog.
  return process.env.PREVIEW_CATALOG_VISIBLE === "true";
}

export function productImageUrl(image: string): string {
  return `/products/${image.split("/").at(-1) ?? ""}`;
}

export function getAdminCatalogEvidence(): readonly VerifiedProduct[] {
  return verifiedProducts;
}

export function getPublicProducts(): readonly PublicProduct[] {
  return verifiedProducts
    .filter((product) => product.status === "PUBLISHED" || mayShowPreviewCatalog())
    .map((product) => ({
      id: product.catalog_id,
      name: product.name,
      slug: product.slug,
      image: product.image,
      shortDescription: product.short_description,
      priceMinor: product.price_minor,
      currency: "UAH",
      // The customer-facing component renders this only when it has a value.
      aroma: product.aroma_display ? product.aroma : null,
    }));
}

export function findProductEvidence(id: number): VerifiedProduct | undefined {
  return verifiedProducts.find((product) => product.catalog_id === id);
}

export function findPublicProduct(slug: string): PublicProduct | undefined {
  return getPublicProducts().find((product) => product.slug === slug);
}
