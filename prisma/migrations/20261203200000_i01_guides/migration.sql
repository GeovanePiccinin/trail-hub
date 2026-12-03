-- CreateTable
CREATE TABLE "guides" (
    "id" TEXT NOT NULL,
    "organizerId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT,
    "cadastur" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "guides_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trip_guides" (
    "tripId" TEXT NOT NULL,
    "guideId" TEXT NOT NULL,

    CONSTRAINT "trip_guides_pkey" PRIMARY KEY ("tripId","guideId")
);

-- CreateIndex
CREATE INDEX "guides_organizerId_idx" ON "guides"("organizerId");

-- CreateIndex
CREATE INDEX "trip_guides_guideId_idx" ON "trip_guides"("guideId");

-- AddForeignKey
ALTER TABLE "guides" ADD CONSTRAINT "guides_organizerId_fkey" FOREIGN KEY ("organizerId") REFERENCES "organizers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trip_guides" ADD CONSTRAINT "trip_guides_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "trips"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trip_guides" ADD CONSTRAINT "trip_guides_guideId_fkey" FOREIGN KEY ("guideId") REFERENCES "guides"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
