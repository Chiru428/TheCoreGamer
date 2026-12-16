-- Built-in game lists (Favorites, Played, Wishlist). Additive only: existing lists keep systemType = NULL.
CREATE TYPE "public"."SystemListType" AS ENUM ('FAVORITES', 'PLAYED', 'WISHLIST');

ALTER TABLE "public"."ReadingList" ADD COLUMN "systemType" "public"."SystemListType";

-- NULLs are distinct in Postgres, so this limits only the built-in lists to one of each per user.
CREATE UNIQUE INDEX "ReadingList_userId_systemType_key" ON "public"."ReadingList"("userId", "systemType");
