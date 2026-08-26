-- AlterTable
ALTER TABLE "GroomingService" ADD COLUMN     "acceptedSizes" JSONB,
ADD COLUMN     "aggressivePets" BOOLEAN,
ADD COLUMN     "petType" TEXT,
ADD COLUMN     "skills" JSONB,
ADD COLUMN     "vaccinationRequired" BOOLEAN;
