-- AlterTable
ALTER TABLE "GroomingService" ADD COLUMN     "basePrice" DOUBLE PRECISION,
ADD COLUMN     "durationMinutes" INTEGER,
ADD COLUMN     "includedServices" JSONB,
ADD COLUMN     "packageName" TEXT,
ADD COLUMN     "startingFrom" BOOLEAN;
