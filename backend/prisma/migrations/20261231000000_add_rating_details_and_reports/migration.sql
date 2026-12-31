-- Optional details on a community rating, and reader reports on ratings. Adds only; no data changes.
ALTER TABLE "public"."UserRating"
  ADD COLUMN "platform" TEXT,
  ADD COLUMN "playStatus" TEXT,
  ADD COLUMN "containsSpoilers" BOOLEAN NOT NULL DEFAULT false;

CREATE TABLE "public"."UserRatingReport" (
  "id" TEXT NOT NULL,
  "userRatingId" TEXT NOT NULL,
  "reporterId" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "UserRatingReport_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "UserRatingReport_userRatingId_reporterId_key" ON "public"."UserRatingReport"("userRatingId", "reporterId");
CREATE INDEX "UserRatingReport_userRatingId_idx" ON "public"."UserRatingReport"("userRatingId");

ALTER TABLE "public"."UserRatingReport" ADD CONSTRAINT "UserRatingReport_userRatingId_fkey"
  FOREIGN KEY ("userRatingId") REFERENCES "public"."UserRating"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "public"."UserRatingReport" ADD CONSTRAINT "UserRatingReport_reporterId_fkey"
  FOREIGN KEY ("reporterId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Keeps the table closed to Supabase's public API; the app connects as the table owner.
ALTER TABLE "public"."UserRatingReport" ENABLE ROW LEVEL SECURITY;
