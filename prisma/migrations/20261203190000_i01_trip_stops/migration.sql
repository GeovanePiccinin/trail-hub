-- CreateEnum
CREATE TYPE "TripStopType" AS ENUM ('BOARDING', 'DROPOFF', 'STOP');

-- CreateTable
CREATE TABLE "trip_stops" (
    "id" TEXT NOT NULL,
    "tripId" TEXT NOT NULL,
    "type" "TripStopType" NOT NULL,
    "name" TEXT NOT NULL,
    "time" TEXT,
    "notes" TEXT,
    "position" INTEGER NOT NULL,

    CONSTRAINT "trip_stops_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "trip_stops_tripId_idx" ON "trip_stops"("tripId");

-- AddForeignKey
ALTER TABLE "trip_stops" ADD CONSTRAINT "trip_stops_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "trips"("id") ON DELETE CASCADE ON UPDATE CASCADE;
