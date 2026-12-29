-- Written by hand: a required column cannot be added directly to a table that already
-- has users. So: add it as optional, fill it in for them, then make it required.
ALTER TABLE "users" ADD COLUMN "displayName" TEXT;
UPDATE "users" SET "displayName" = "username";
ALTER TABLE "users" ALTER COLUMN "displayName" SET NOT NULL;

ALTER TABLE "users" ADD COLUMN "bio" TEXT NOT NULL DEFAULT '';
