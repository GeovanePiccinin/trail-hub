-- CreateTable
CREATE TABLE "trip_images" (
    "id" TEXT NOT NULL,
    "tripId" TEXT NOT NULL,
    "storageKey" TEXT NOT NULL,
    "contentType" TEXT NOT NULL,
    "size" INTEGER NOT NULL,
    "alt" TEXT,
    "isCover" BOOLEAN NOT NULL DEFAULT false,
    "position" INTEGER NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "trip_images_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "trip_images_storageKey_key" ON "trip_images"("storageKey");

-- CreateIndex
CREATE INDEX "trip_images_tripId_idx" ON "trip_images"("tripId");

-- AddForeignKey
ALTER TABLE "trip_images" ADD CONSTRAINT "trip_images_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "trips"("id") ON DELETE CASCADE ON UPDATE CASCADE;
