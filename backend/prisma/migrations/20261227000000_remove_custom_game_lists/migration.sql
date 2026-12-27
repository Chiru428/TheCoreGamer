-- Games live only in the built-in lists (Favorites, Played, Wishlist). User-created lists hold articles.
-- DESTRUCTIVE: user-created game lists and their items are deleted.

-- Items are removed by the ON DELETE CASCADE on ReadingListItem.listId.
DELETE FROM "public"."ReadingList" WHERE "kind" = 'GAMES' AND "systemType" IS NULL;

-- Any game still sitting in a user-created (article) list.
DELETE FROM "public"."ReadingListItem" i
USING "public"."ReadingList" l
WHERE i."listId" = l."id" AND l."systemType" IS NULL AND i."gameId" IS NOT NULL;

ALTER TABLE "public"."ReadingList" DROP COLUMN "kind";

DROP TYPE "public"."ReadingListKind";
