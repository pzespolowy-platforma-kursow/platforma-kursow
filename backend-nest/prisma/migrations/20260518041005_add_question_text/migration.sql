-- DropForeignKey
ALTER TABLE "inboxmessages" DROP CONSTRAINT "inboxmessages_parentMessageId_fkey";

-- DropForeignKey
ALTER TABLE "inboxmessages" DROP CONSTRAINT "inboxmessages_recipientId_fkey";

-- DropForeignKey
ALTER TABLE "inboxmessages" DROP CONSTRAINT "inboxmessages_relatedCourseId_fkey";

-- DropForeignKey
ALTER TABLE "inboxmessages" DROP CONSTRAINT "inboxmessages_senderId_fkey";

-- AlterTable
ALTER TABLE "QuizQuestion" ADD COLUMN     "text" TEXT NOT NULL DEFAULT '';

-- AddForeignKey
ALTER TABLE "inboxmessages" ADD CONSTRAINT "inboxmessages_recipientId_fkey" FOREIGN KEY ("recipientId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inboxmessages" ADD CONSTRAINT "inboxmessages_senderId_fkey" FOREIGN KEY ("senderId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inboxmessages" ADD CONSTRAINT "inboxmessages_relatedCourseId_fkey" FOREIGN KEY ("relatedCourseId") REFERENCES "courses"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inboxmessages" ADD CONSTRAINT "inboxmessages_parentMessageId_fkey" FOREIGN KEY ("parentMessageId") REFERENCES "inboxmessages"("uniqueid") ON DELETE SET NULL ON UPDATE CASCADE;
