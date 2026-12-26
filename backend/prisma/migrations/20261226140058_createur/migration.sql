/*
  Warnings:

  - You are about to drop the column `organizerId` on the `activities` table. All the data in the column will be lost.
  - You are about to drop the column `approvedAt` on the `users` table. All the data in the column will be lost.
  - The `role` column on the `users` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `approvalStatus` column on the `users` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('ADMIN', 'CREATOR');

-- CreateEnum
CREATE TYPE "ApprovalStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "ActivityCategory" ADD VALUE 'CULTURE';
ALTER TYPE "ActivityCategory" ADD VALUE 'ART';
ALTER TYPE "ActivityCategory" ADD VALUE 'BIEN_ETRE';
ALTER TYPE "ActivityCategory" ADD VALUE 'EDUCATION';
ALTER TYPE "ActivityCategory" ADD VALUE 'FAMILLE';
ALTER TYPE "ActivityCategory" ADD VALUE 'MUSIQUE';
ALTER TYPE "ActivityCategory" ADD VALUE 'TECHNOLOGIE';
ALTER TYPE "ActivityCategory" ADD VALUE 'SHOPPING';

-- DropForeignKey
ALTER TABLE "activities" DROP CONSTRAINT "activities_organizerId_fkey";

-- DropIndex
DROP INDEX "activities_organizerId_idx";

-- DropIndex
DROP INDEX "users_approvalStatus_createdAt_idx";

-- AlterTable
ALTER TABLE "activities" DROP COLUMN "organizerId";

-- AlterTable
ALTER TABLE "users" DROP COLUMN "approvedAt",
DROP COLUMN "role",
ADD COLUMN     "role" "UserRole" NOT NULL DEFAULT 'CREATOR',
DROP COLUMN "approvalStatus",
ADD COLUMN     "approvalStatus" "ApprovalStatus" NOT NULL DEFAULT 'PENDING';

-- DropEnum
DROP TYPE "AccountRole";

-- DropEnum
DROP TYPE "CreatorApprovalStatus";
