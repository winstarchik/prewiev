import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

import catalog from "../src/data/verified/catalog_master_v4.json";

const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required to seed the catalog");
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

async function main() {
  const brand = await prisma.brand.upsert({
    where: { slug: "geramedic" }, update: { name: "GeraMedic", status: "NEEDS_REVIEW" },
    create: { name: "GeraMedic", slug: "geramedic", status: "NEEDS_REVIEW" },
  });

  for (const source of catalog.products) {
    const category = await prisma.category.upsert({
      where: { slug: source.category.toLowerCase().replaceAll(" ", "-") },
      update: { name: source.category }, create: { name: source.category, slug: source.category.toLowerCase().replaceAll(" ", "-") },
    });
    const product = await prisma.product.upsert({
      where: { slug: source.slug },
      update: {
        sourceKey: `catalog_master_v4:${source.catalog_id}`, status: "NEEDS_REVIEW", name: source.name,
        shortDescription: source.short_description, descriptionMarkdown: source.clean_description,
        usageMarkdown: source.usage, warnings: source.warnings, activeIngredients: source.active_ingredients,
        missingFields: source.missing_fields, reviewFlags: source.review_flags, basePriceMinor: source.price_minor,
        aroma: source.aroma, volumeMl: source.volume_ml, brandId: brand.id, categoryId: category.id,
      },
      create: {
        sourceKey: `catalog_master_v4:${source.catalog_id}`, type: "PHYSICAL", status: "NEEDS_REVIEW", name: source.name, slug: source.slug,
        shortDescription: source.short_description, descriptionMarkdown: source.clean_description, usageMarkdown: source.usage,
        warnings: source.warnings, activeIngredients: source.active_ingredients, tags: [], missingFields: source.missing_fields,
        reviewFlags: source.review_flags, basePriceMinor: source.price_minor, aroma: source.aroma, volumeMl: source.volume_ml,
        brandId: brand.id, categoryId: category.id,
      },
    });
    for (const reviewFlag of source.review_flags) {
      await prisma.productClaim.upsert({
        where: { productId_claimKey: { productId: product.id, claimKey: reviewFlag } },
        update: { draftText: reviewFlag, status: "MEDICAL_REVIEW_REQUIRED" },
        create: { productId: product.id, claimKey: reviewFlag, draftText: reviewFlag, status: "MEDICAL_REVIEW_REQUIRED" },
      });
    }
  }
}

main().finally(() => prisma.$disconnect());
