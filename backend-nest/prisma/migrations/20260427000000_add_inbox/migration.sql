-- Migration: add inbox messages table

DO $$ BEGIN
  CREATE TYPE "messagetype" AS ENUM ('question', 'reply', 'system');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

CREATE TABLE IF NOT EXISTS "inboxmessages" (
  "uniqueid"        SERIAL PRIMARY KEY,
  "recipientId"     INTEGER NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "senderId"        INTEGER REFERENCES "users"("id") ON DELETE SET NULL,
  "type"            "messagetype" NOT NULL,
  "subject"         VARCHAR(255) NOT NULL,
  "body"            TEXT NOT NULL,
  "isRead"          BOOLEAN NOT NULL DEFAULT FALSE,
  "relatedCourseId" INTEGER REFERENCES "courses"("id") ON DELETE SET NULL,
  "parentMessageId" INTEGER REFERENCES "inboxmessages"("uniqueid") ON DELETE SET NULL,
  "createdAt"       TIMESTAMP(6) NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS "idx_inboxmessage_recipient" ON "inboxmessages"("recipientId");
CREATE INDEX IF NOT EXISTS "idx_inboxmessage_sender" ON "inboxmessages"("senderId");
