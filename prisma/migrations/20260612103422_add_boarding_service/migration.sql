-- CreateEnum
CREATE TYPE "BoardingStatus" AS ENUM ('DRAFT', 'ACTIVE', 'PAUSED', 'REJECTED');

-- CreateTable
CREATE TABLE "BoardingService" (
    "id" TEXT NOT NULL,
    "providerId" TEXT NOT NULL,
    "headline" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "yearsExperience" INTEGER NOT NULL DEFAULT 0,
    "skills" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "petTypes" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "acceptedSizes" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "acceptsAggressivePets" BOOLEAN NOT NULL DEFAULT false,
    "vaccinationsRequired" BOOLEAN NOT NULL DEFAULT true,
    "walksPerDay" INTEGER NOT NULL DEFAULT 1,
    "pottyBreaksPerDay" INTEGER NOT NULL DEFAULT 3,
    "maxPetsPerDay" INTEGER NOT NULL DEFAULT 1,
    "supervision" BOOLEAN NOT NULL DEFAULT false,
    "homeType" TEXT NOT NULL DEFAULT 'House',
    "outdoorArea" TEXT NOT NULL DEFAULT 'Fenced yard',
    "safetyItems" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "pricePerNight" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "extraPetPrice" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "longStayDiscount" BOOLEAN NOT NULL DEFAULT false,
    "discountPercentage" INTEGER NOT NULL DEFAULT 0,
    "holidayPricing" BOOLEAN NOT NULL DEFAULT false,
    "holidayPeakPricing" BOOLEAN NOT NULL DEFAULT false,
    "peakPricingIncrease" INTEGER NOT NULL DEFAULT 0,
    "isDraft" BOOLEAN NOT NULL DEFAULT true,
    "status" "BoardingStatus" NOT NULL DEFAULT 'DRAFT',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BoardingService_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "BoardingService_providerId_key" ON "BoardingService"("providerId");

-- AddForeignKey
ALTER TABLE "BoardingService" ADD CONSTRAINT "BoardingService_providerId_fkey" FOREIGN KEY ("providerId") REFERENCES "Provider"("id") ON DELETE CASCADE ON UPDATE CASCADE;
