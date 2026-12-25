-- CreateEnum
CREATE TYPE "AccountRole" AS ENUM ('CREATOR', 'ADMIN');

-- CreateEnum
CREATE TYPE "CreatorApprovalStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "ActivityCategory" AS ENUM ('PARTY', 'RELAXATION', 'CONCERT', 'SPORT', 'SOCIAL', 'FOOD');

-- CreateEnum
CREATE TYPE "ActivityStatus" AS ENUM ('LIVE', 'UPCOMING');

-- CreateEnum
CREATE TYPE "ActivityVibe" AS ENUM ('CALM', 'MODERATE', 'LIVELY', 'VERY_LIVELY');

-- CreateEnum
CREATE TYPE "ActivityPrice" AS ENUM ('FREE', 'PAID');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,
    "role" "AccountRole" NOT NULL DEFAULT 'CREATOR',
    "approvalStatus" "CreatorApprovalStatus" NOT NULL DEFAULT 'PENDING',
    "approvedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "activities" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "category" "ActivityCategory" NOT NULL,
    "location" TEXT NOT NULL,
    "neighborhood" TEXT NOT NULL,
    "startAt" TIMESTAMP(3),
    "startLabel" TEXT NOT NULL,
    "status" "ActivityStatus" NOT NULL DEFAULT 'UPCOMING',
    "vibe" "ActivityVibe" NOT NULL DEFAULT 'MODERATE',
    "people" INTEGER NOT NULL DEFAULT 0,
    "price" "ActivityPrice" NOT NULL DEFAULT 'FREE',
    "image" TEXT NOT NULL,
    "organizer" TEXT NOT NULL,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "organizerId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "activities_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "users_approvalStatus_createdAt_idx" ON "users"("approvalStatus", "createdAt");

-- CreateIndex
CREATE INDEX "activities_status_startAt_idx" ON "activities"("status", "startAt");

-- CreateIndex
CREATE INDEX "activities_category_idx" ON "activities"("category");

-- CreateIndex
CREATE INDEX "activities_organizerId_idx" ON "activities"("organizerId");

-- AddForeignKey
ALTER TABLE "activities" ADD CONSTRAINT "activities_organizerId_fkey" FOREIGN KEY ("organizerId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
