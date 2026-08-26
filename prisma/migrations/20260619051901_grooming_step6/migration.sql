-- AlterTable
ALTER TABLE "GroomingService" ADD COLUMN     "breakEnabled" BOOLEAN,
ADD COLUMN     "breakEndTime" TEXT,
ADD COLUMN     "breakStartTime" TEXT,
ADD COLUMN     "bufferTime" INTEGER,
ADD COLUMN     "closeTime" TEXT,
ADD COLUMN     "maxBookings" INTEGER,
ADD COLUMN     "openTime" TEXT,
ADD COLUMN     "slotDuration" INTEGER;
