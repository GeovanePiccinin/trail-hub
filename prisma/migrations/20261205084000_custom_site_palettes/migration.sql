CREATE TABLE "site_custom_palettes" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "tokens" JSONB NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "site_custom_palettes_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "site_custom_palettes_name_key"
ON "site_custom_palettes"("name");

ALTER TABLE "site_appearance"
ADD COLUMN "customPaletteId" TEXT;

CREATE INDEX "site_appearance_customPaletteId_idx"
ON "site_appearance"("customPaletteId");

ALTER TABLE "site_appearance"
ADD CONSTRAINT "site_appearance_customPaletteId_fkey"
FOREIGN KEY ("customPaletteId") REFERENCES "site_custom_palettes"("id")
ON DELETE SET NULL ON UPDATE CASCADE;
