/*
  Warnings:

  - The `status` column on the `Kyc` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- CreateEnum
CREATE TYPE "KycStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- AlterTable
ALTER TABLE "Kyc" DROP COLUMN "status",
ADD COLUMN     "status" "KycStatus" NOT NULL DEFAULT 'PENDING';

-- CreateIndex
CREATE INDEX "Kyc_userId_idx" ON "Kyc"("userId");

-- CreateIndex
CREATE INDEX "Provider_userId_idx" ON "Provider"("userId");
