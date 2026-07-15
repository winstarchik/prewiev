-- Owner-editable content metadata. All fields remain nullable because the v4
-- source deliberately omits values that still require owner confirmation.
ALTER TABLE "Product"
  ADD COLUMN "aroma" TEXT,
  ADD COLUMN "seoTitle" TEXT,
  ADD COLUMN "seoDescription" TEXT,
  ADD COLUMN "volumeMl" INTEGER;
