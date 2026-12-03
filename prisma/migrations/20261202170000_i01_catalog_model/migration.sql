-- CreateEnum
CREATE TYPE "Difficulty" AS ENUM ('UNCLASSIFIED', 'EASY', 'MODERATE', 'HARD');

-- CreateEnum
CREATE TYPE "TripFormat" AS ENUM ('DAY_TRIP', 'MULTI_DAY');

-- CreateEnum
CREATE TYPE "PublicationStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'UNPUBLISHED');

-- CreateEnum
CREATE TYPE "OccurrenceStatus" AS ENUM ('SCHEDULED', 'CANCELLED', 'FINISHED');

-- CreateEnum
CREATE TYPE "AvailabilityStatus" AS ENUM ('UNKNOWN', 'AVAILABLE', 'LAST_SPOTS', 'SOLD_OUT');

-- CreateEnum
CREATE TYPE "ReviewStatus" AS ENUM ('NOT_SUBMITTED', 'PENDING', 'APPROVED', 'REJECTED');

-- AlterEnum
ALTER TYPE "Role" ADD VALUE 'ORGANIZER';

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "isActive" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "organizerId" TEXT,
ALTER COLUMN "role" DROP DEFAULT;

-- CreateTable
CREATE TABLE "organizers" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT false,
    "description" TEXT,
    "whatsapp" TEXT,
    "instagramUrl" TEXT,
    "websiteUrl" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "organizers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "itineraries" (
    "id" TEXT NOT NULL,
    "organizerId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "mainDestination" TEXT,
    "additionalDestinations" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "activityType" TEXT,
    "difficulty" "Difficulty" NOT NULL DEFAULT 'UNCLASSIFIED',
    "difficultyOriginal" TEXT,
    "distanceKm" DECIMAL(8,2),
    "elevationGainM" INTEGER,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "itineraries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trips" (
    "id" TEXT NOT NULL,
    "itineraryId" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "slug" TEXT NOT NULL,
    "startDate" DATE,
    "endDate" DATE,
    "departureAt" TIMESTAMPTZ(3),
    "returnAt" TIMESTAMPTZ(3),
    "format" "TripFormat",
    "basePrice" DECIMAL(12,2),
    "priceDetails" TEXT,
    "paymentConditions" TEXT,
    "includedItems" TEXT,
    "excludedItems" TEXT,
    "logisticsDetails" TEXT,
    "sourceReference" TEXT,
    "sourceUrl" TEXT,
    "lastVerifiedAt" TIMESTAMPTZ(3),
    "publicationStatus" "PublicationStatus" NOT NULL DEFAULT 'DRAFT',
    "occurrenceStatus" "OccurrenceStatus" NOT NULL DEFAULT 'SCHEDULED',
    "availabilityStatus" "AvailabilityStatus" NOT NULL DEFAULT 'UNKNOWN',
    "reviewStatus" "ReviewStatus" NOT NULL DEFAULT 'NOT_SUBMITTED',
    "reviewedById" TEXT,
    "reviewedAt" TIMESTAMPTZ(3),
    "remainingSpots" INTEGER,
    "availabilityUpdatedAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "trips_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "organizers_slug_key" ON "organizers"("slug");

-- CreateIndex
CREATE INDEX "itineraries_organizerId_idx" ON "itineraries"("organizerId");

-- CreateIndex
CREATE UNIQUE INDEX "trips_slug_key" ON "trips"("slug");

-- CreateIndex
CREATE INDEX "trips_itineraryId_idx" ON "trips"("itineraryId");

-- CreateIndex
CREATE INDEX "trips_reviewedById_idx" ON "trips"("reviewedById");

-- CreateIndex
CREATE INDEX "trips_publicationStatus_occurrenceStatus_availabilityStatus_idx" ON "trips"("publicationStatus", "occurrenceStatus", "availabilityStatus", "startDate");

-- CreateIndex
CREATE INDEX "users_organizerId_idx" ON "users"("organizerId");

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_organizerId_fkey" FOREIGN KEY ("organizerId") REFERENCES "organizers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "itineraries" ADD CONSTRAINT "itineraries_organizerId_fkey" FOREIGN KEY ("organizerId") REFERENCES "organizers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trips" ADD CONSTRAINT "trips_itineraryId_fkey" FOREIGN KEY ("itineraryId") REFERENCES "itineraries"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trips" ADD CONSTRAINT "trips_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddCheck
ALTER TABLE "users" ADD CONSTRAINT "users_role_organizer_check"
CHECK (("role"::text = 'ADMIN' AND "organizerId" IS NULL) OR ("role"::text = 'ORGANIZER' AND "organizerId" IS NOT NULL));

-- AddCheck
ALTER TABLE "itineraries" ADD CONSTRAINT "itineraries_distance_nonnegative_check"
CHECK ("distanceKm" IS NULL OR "distanceKm" >= 0);

-- AddCheck
ALTER TABLE "itineraries" ADD CONSTRAINT "itineraries_elevation_nonnegative_check"
CHECK ("elevationGainM" IS NULL OR "elevationGainM" >= 0);

-- AddCheck
ALTER TABLE "trips" ADD CONSTRAINT "trips_price_nonnegative_check"
CHECK ("basePrice" IS NULL OR "basePrice" >= 0);

-- AddCheck
ALTER TABLE "trips" ADD CONSTRAINT "trips_remaining_spots_nonnegative_check"
CHECK ("remainingSpots" IS NULL OR "remainingSpots" >= 0);

-- AddCheck
ALTER TABLE "trips" ADD CONSTRAINT "trips_dates_order_check"
CHECK ("startDate" IS NULL OR "endDate" IS NULL OR "endDate" >= "startDate");
