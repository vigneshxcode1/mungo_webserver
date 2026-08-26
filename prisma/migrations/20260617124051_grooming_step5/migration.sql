-- AlterTable
ALTER TABLE "GroomingService" ADD COLUMN     "afternoonEnabled" BOOLEAN,
ADD COLUMN     "eveningEnabled" BOOLEAN,
ADD COLUMN     "morningEnabled" BOOLEAN,
ADD COLUMN     "workingDay" TEXT;
