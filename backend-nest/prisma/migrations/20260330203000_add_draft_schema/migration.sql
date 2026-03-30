-- AlterTable
ALTER TABLE "courses"
ADD COLUMN "draft" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "Draft" (
    "uniqueid" SERIAL NOT NULL,
    "content" JSONB NOT NULL,
    "type" VARCHAR(50) NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "courseid" INTEGER NOT NULL,
    "pages_count" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Draft_pkey" PRIMARY KEY ("uniqueid")
);

-- CreateIndex
CREATE INDEX "idx_draft_courseid" ON "Draft"("courseid");

-- AddForeignKey
ALTER TABLE "Draft" ADD CONSTRAINT "Draft_courseid_fkey" FOREIGN KEY ("courseid") REFERENCES "courses"("id") ON DELETE CASCADE ON UPDATE NO ACTION;