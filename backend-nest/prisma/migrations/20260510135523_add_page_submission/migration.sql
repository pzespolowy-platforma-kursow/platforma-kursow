-- CreateTable
CREATE TABLE "pagesubmissions" (
    "uniqueid" SERIAL NOT NULL,
    "pageId" INTEGER NOT NULL,
    "userId" INTEGER NOT NULL,
    "courseId" INTEGER NOT NULL,
    "materialId" INTEGER NOT NULL,
    "fileKey" VARCHAR(500) NOT NULL,
    "fileName" VARCHAR(255) NOT NULL,
    "submittedAt" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pagesubmissions_pkey" PRIMARY KEY ("uniqueid")
);

-- CreateIndex
CREATE INDEX "idx_pagesubmission_pageid" ON "pagesubmissions"("pageId");

-- CreateIndex
CREATE INDEX "idx_pagesubmission_userid" ON "pagesubmissions"("userId");

-- AddForeignKey
ALTER TABLE "pagesubmissions" ADD CONSTRAINT "pagesubmissions_pageId_fkey" FOREIGN KEY ("pageId") REFERENCES "materialpages"("uniqueid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pagesubmissions" ADD CONSTRAINT "pagesubmissions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pagesubmissions" ADD CONSTRAINT "pagesubmissions_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "courses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
