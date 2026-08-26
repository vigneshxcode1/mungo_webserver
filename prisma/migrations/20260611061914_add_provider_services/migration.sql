/*
  Warnings:

  - You are about to drop the `Service` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "Service" DROP CONSTRAINT "Service_providerId_fkey";

-- AlterTable
ALTER TABLE "Provider" ADD COLUMN     "services" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- DropTable
DROP TABLE "Service";
