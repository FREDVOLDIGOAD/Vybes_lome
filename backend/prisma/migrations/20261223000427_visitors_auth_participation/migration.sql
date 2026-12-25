-- CreateTable
CREATE TABLE "visitor_sessions" (
    "tokenHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastSeenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "visitor_sessions_pkey" PRIMARY KEY ("tokenHash")
);

-- CreateTable
CREATE TABLE "participations" (
    "id" TEXT NOT NULL,
    "activityId" TEXT NOT NULL,
    "visitorHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "participations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "auth_rate_limits" (
    "key" TEXT NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "windowStartedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "auth_rate_limits_pkey" PRIMARY KEY ("key")
);

-- CreateIndex
CREATE INDEX "visitor_sessions_lastSeenAt_idx" ON "visitor_sessions"("lastSeenAt");

-- CreateIndex
CREATE INDEX "participations_activityId_idx" ON "participations"("activityId");

-- CreateIndex
CREATE UNIQUE INDEX "participations_activityId_visitorHash_key" ON "participations"("activityId", "visitorHash");

-- CreateIndex
CREATE INDEX "auth_rate_limits_windowStartedAt_idx" ON "auth_rate_limits"("windowStartedAt");

-- AddForeignKey
ALTER TABLE "participations" ADD CONSTRAINT "participations_activityId_fkey" FOREIGN KEY ("activityId") REFERENCES "activities"("id") ON DELETE CASCADE ON UPDATE CASCADE;
