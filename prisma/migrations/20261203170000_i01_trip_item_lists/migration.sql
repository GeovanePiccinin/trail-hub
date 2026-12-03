-- AlterTable
ALTER TABLE "itineraries" ADD COLUMN "attractions" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- AlterTable
ALTER TABLE "trips"
  ALTER COLUMN "includedItems" TYPE TEXT[]
    USING CASE WHEN btrim(coalesce("includedItems", '')) = '' THEN ARRAY[]::TEXT[] ELSE ARRAY[btrim("includedItems")] END,
  ALTER COLUMN "includedItems" SET DEFAULT ARRAY[]::TEXT[],
  ALTER COLUMN "excludedItems" TYPE TEXT[]
    USING CASE WHEN btrim(coalesce("excludedItems", '')) = '' THEN ARRAY[]::TEXT[] ELSE ARRAY[btrim("excludedItems")] END,
  ALTER COLUMN "excludedItems" SET DEFAULT ARRAY[]::TEXT[];
