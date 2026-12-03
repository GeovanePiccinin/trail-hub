BEGIN;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM "users"
    GROUP BY lower(btrim("email"))
    HAVING count(*) > 1
  ) THEN
    RAISE EXCEPTION 'Cannot add normalized email uniqueness: conflicting users exist.';
  END IF;
END $$;

CREATE TYPE "AccountLinkPurpose" AS ENUM ('FIRST_ACCESS', 'RECOVERY');

ALTER TABLE "users"
  ALTER COLUMN "passwordHash" DROP NOT NULL,
  ADD COLUMN "sessionVersion" INTEGER NOT NULL DEFAULT 0;

CREATE UNIQUE INDEX "users_email_normalized_key"
  ON "users" (lower(btrim("email")));

CREATE TABLE "account_access_links" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "tokenHash" TEXT NOT NULL,
  "purpose" "AccountLinkPurpose" NOT NULL,
  "expiresAt" TIMESTAMPTZ(3) NOT NULL,
  "usedAt" TIMESTAMPTZ(3),
  "invalidatedAt" TIMESTAMPTZ(3),
  "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "account_access_links_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "account_access_links_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "users"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "account_access_links_tokenHash_key"
  ON "account_access_links"("tokenHash");
CREATE INDEX "account_access_links_userId_idx"
  ON "account_access_links"("userId");

COMMIT;
