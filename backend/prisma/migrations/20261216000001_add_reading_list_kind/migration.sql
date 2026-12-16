-- Reading lists hold either articles or games.
CREATE TYPE "public"."ReadingListKind" AS ENUM ('ARTICLES', 'GAMES');

ALTER TABLE "public"."ReadingList" ADD COLUMN "kind" "public"."ReadingListKind" NOT NULL DEFAULT 'ARTICLES';

-- Built-in lists, and lists that contain games and no articles, become game lists.
UPDATE "public"."ReadingList" l SET "kind" = 'GAMES'
WHERE l."systemType" IS NOT NULL
   OR (EXISTS (SELECT 1 FROM "public"."ReadingListItem" i WHERE i."listId" = l."id" AND i."gameId" IS NOT NULL)
       AND NOT EXISTS (SELECT 1 FROM "public"."ReadingListItem" i WHERE i."listId" = l."id" AND i."articleId" IS NOT NULL));

-- Mixed lists stay article lists; their games move to a new game list with the same name.
CREATE TEMPORARY TABLE "_list_split" AS
SELECT l."id" AS "oldId", (gen_random_uuid())::text AS "newId"
FROM "public"."ReadingList" l
WHERE l."kind" = 'ARTICLES'
  AND EXISTS (SELECT 1 FROM "public"."ReadingListItem" i WHERE i."listId" = l."id" AND i."gameId" IS NOT NULL);

INSERT INTO "public"."ReadingList" ("id", "userId", "name", "description", "isPublic", "slug", "createdAt", "updatedAt", "kind")
SELECT s."newId", l."userId", l."name", l."description", l."isPublic",
       l."slug" || '-games-' || left(md5(l."id"), 6), l."createdAt", CURRENT_TIMESTAMP, 'GAMES'
FROM "_list_split" s JOIN "public"."ReadingList" l ON l."id" = s."oldId";

UPDATE "public"."ReadingListItem" i SET "listId" = s."newId"
FROM "_list_split" s
WHERE i."listId" = s."oldId" AND i."gameId" IS NOT NULL AND i."articleId" IS NULL;

DROP TABLE "_list_split";
