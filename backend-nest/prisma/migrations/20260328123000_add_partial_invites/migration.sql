-- CreateEnum
CREATE TYPE "partialapplicationstatus" AS ENUM ('accepted', 'not_accepted');

-- CreateTable
CREATE TABLE "Invites_partial" (
    "uniqueId" SERIAL NOT NULL,
    "applicantId" INTEGER NOT NULL,
    "applicantName" VARCHAR(255) NOT NULL,
    "applicantEmail" VARCHAR(255) NOT NULL,
    "courseId" INTEGER NOT NULL,
    "courseName" VARCHAR(255) NOT NULL,
    "courseAccess" "accesslevel" NOT NULL,
    "appliedAt" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" "partialapplicationstatus" NOT NULL DEFAULT 'not_accepted',

    CONSTRAINT "Invites_partial_pkey" PRIMARY KEY ("uniqueId")
);

-- CreateIndex
CREATE UNIQUE INDEX "unique_partial_application_user_course" ON "Invites_partial"("applicantId", "courseId");

-- CreateIndex
CREATE INDEX "idx_partial_invites_courseid" ON "Invites_partial"("courseId");

-- CreateIndex
CREATE INDEX "idx_partial_invites_applicantid" ON "Invites_partial"("applicantId");

-- AddForeignKey
ALTER TABLE "Invites_partial" ADD CONSTRAINT "Invites_partial_applicantId_fkey" FOREIGN KEY ("applicantId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "Invites_partial" ADD CONSTRAINT "Invites_partial_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "courses"("id") ON DELETE CASCADE ON UPDATE NO ACTION;
