-- CreateTable
CREATE TABLE "WalkingService" (
    "id" TEXT NOT NULL,
    "providerId" TEXT NOT NULL,
    "serviceTitle" TEXT,
    "description" TEXT,
    "yearsOfExperience" INTEGER,
    "currentStep" INTEGER NOT NULL DEFAULT 1,
    "completedPercent" INTEGER NOT NULL DEFAULT 14,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WalkingService_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "WalkingService_providerId_key" ON "WalkingService"("providerId");

-- AddForeignKey
ALTER TABLE "WalkingService" ADD CONSTRAINT "WalkingService_providerId_fkey" FOREIGN KEY ("providerId") REFERENCES "Provider"("id") ON DELETE CASCADE ON UPDATE CASCADE;
