-- DropForeignKey
ALTER TABLE "inboxmessages" DROP CONSTRAINT "inboxmessages_parentMessageId_fkey";

-- DropForeignKey
ALTER TABLE "inboxmessages" DROP CONSTRAINT "inboxmessages_recipientId_fkey";

-- DropForeignKey
ALTER TABLE "inboxmessages" DROP CONSTRAINT "inboxmessages_relatedCourseId_fkey";

-- DropForeignKey
ALTER TABLE "inboxmessages" DROP CONSTRAINT "inboxmessages_senderId_fkey";

-- CreateTable
CREATE TABLE "Bookmarks" (
    "uniqueid" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "pageId" INTEGER NOT NULL,
    "note" TEXT,

    CONSTRAINT "Bookmarks_pkey" PRIMARY KEY ("uniqueid")
);

-- CreateIndex
CREATE INDEX "idx_bookmark_pageid" ON "Bookmarks"("pageId");

-- CreateIndex
CREATE INDEX "idx_bookmark_userid" ON "Bookmarks"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Bookmarks_userId_pageId_key" ON "Bookmarks"("userId", "pageId");

-- AddForeignKey
ALTER TABLE "inboxmessages" ADD CONSTRAINT "inboxmessages_recipientId_fkey" FOREIGN KEY ("recipientId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inboxmessages" ADD CONSTRAINT "inboxmessages_senderId_fkey" FOREIGN KEY ("senderId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inboxmessages" ADD CONSTRAINT "inboxmessages_relatedCourseId_fkey" FOREIGN KEY ("relatedCourseId") REFERENCES "courses"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inboxmessages" ADD CONSTRAINT "inboxmessages_parentMessageId_fkey" FOREIGN KEY ("parentMessageId") REFERENCES "inboxmessages"("uniqueid") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Bookmarks" ADD CONSTRAINT "Bookmarks_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Bookmarks" ADD CONSTRAINT "Bookmarks_pageId_fkey" FOREIGN KEY ("pageId") REFERENCES "materialpages"("uniqueid") ON DELETE CASCADE ON UPDATE CASCADE;
