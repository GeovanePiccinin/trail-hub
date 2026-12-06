CREATE TYPE "SitePalette" AS ENUM ('CURRENT', 'RUST', 'BLUE', 'OLIVE');

CREATE TABLE "site_appearance" (
    "id" TEXT NOT NULL DEFAULT 'global',
    "palette" "SitePalette" NOT NULL DEFAULT 'CURRENT',
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "site_appearance_pkey" PRIMARY KEY ("id")
);
