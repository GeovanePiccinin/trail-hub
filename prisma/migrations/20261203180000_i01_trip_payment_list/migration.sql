-- AlterTable
ALTER TABLE "trips"
  ALTER COLUMN "paymentConditions" TYPE TEXT[]
    USING CASE WHEN btrim(coalesce("paymentConditions", '')) = '' THEN ARRAY[]::TEXT[] ELSE ARRAY[btrim("paymentConditions")] END,
  ALTER COLUMN "paymentConditions" SET DEFAULT ARRAY[]::TEXT[];
