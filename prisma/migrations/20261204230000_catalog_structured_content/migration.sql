ALTER TABLE "itineraries"
  ADD COLUMN "descriptionBlocks" JSONB NOT NULL DEFAULT '[]',
  ADD COLUMN "itinerarySteps" JSONB NOT NULL DEFAULT '[]',
  ADD COLUMN "packingChecklist" JSONB NOT NULL DEFAULT '[]';

ALTER TABLE "trips"
  ADD COLUMN "includedDetails" JSONB NOT NULL DEFAULT '[]',
  ADD COLUMN "excludedDetails" JSONB NOT NULL DEFAULT '[]',
  ADD COLUMN "warnings" TEXT;
