-- AlterTable
ALTER TABLE "BoardingService" ADD COLUMN     "breakEnabled" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "breakEnd" TEXT,
ADD COLUMN     "breakStart" TEXT,
ADD COLUMN     "bufferTime" INTEGER NOT NULL DEFAULT 20,
ADD COLUMN     "cancellationPolicy" TEXT DEFAULT 'Flexible',
ADD COLUMN     "closingTime" TEXT,
ADD COLUMN     "durationPerSlot" INTEGER NOT NULL DEFAULT 60,
ADD COLUMN     "emergencyPlan" TEXT,
ADD COLUMN     "fridayAfternoon" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "fridayEvening" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "fridayMorning" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "galleryImages" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "goodWithOtherPets" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "houseTrained" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "maxBookings" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "mondayAfternoon" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "mondayEvening" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "mondayMorning" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "nonAggressive" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "openTime" TEXT,
ADD COLUMN     "preferredVet" TEXT,
ADD COLUMN     "puppiesWelcome" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "saturdayAfternoon" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "saturdayEvening" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "saturdayMorning" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "spayedNeutered" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "sundayAfternoon" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "sundayEvening" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "sundayMorning" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "thursdayAfternoon" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "thursdayEvening" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "thursdayMorning" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "tuesdayAfternoon" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "tuesdayEvening" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "tuesdayMorning" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "vaccinationsUpToDate" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "wednesdayAfternoon" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "wednesdayEvening" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "wednesdayMorning" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "GroomingService" (
    "id" TEXT NOT NULL,
    "providerId" TEXT NOT NULL,
    "serviceHeadline" TEXT,
    "serviceTitle" TEXT,
    "description" TEXT,
    "yearsOfExperience" INTEGER,
    "currentStep" INTEGER NOT NULL DEFAULT 1,
    "completedPercent" INTEGER NOT NULL DEFAULT 14,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GroomingService_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "GroomingService_providerId_key" ON "GroomingService"("providerId");

-- AddForeignKey
ALTER TABLE "GroomingService" ADD CONSTRAINT "GroomingService_providerId_fkey" FOREIGN KEY ("providerId") REFERENCES "Provider"("id") ON DELETE CASCADE ON UPDATE CASCADE;
