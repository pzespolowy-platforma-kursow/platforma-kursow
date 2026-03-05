/*
  Warnings:

  - You are about to drop the `checkpoints` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "checkpoints" DROP CONSTRAINT "checkpoints_user_course_id_fkey";

-- AlterTable
ALTER TABLE "coursematerials" ADD COLUMN     "pages_count" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "courses" ADD COLUMN     "description" TEXT,
ADD COLUMN     "percentage" INTEGER NOT NULL DEFAULT 0;

-- DropTable
DROP TABLE "checkpoints";

-- CreateTable
CREATE TABLE "materialpages" (
    "uniqueid" SERIAL NOT NULL,
    "materialid" INTEGER NOT NULL,
    "page_number" INTEGER NOT NULL,
    "pages_count" INTEGER NOT NULL DEFAULT 0,
    "content" JSONB NOT NULL,
    "title" VARCHAR(255),
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "materialpages_pkey" PRIMARY KEY ("uniqueid")
);

-- CreateTable
CREATE TABLE "usersmaterialprogress" (
    "uniqueid" SERIAL NOT NULL,
    "userscoursesid" INTEGER NOT NULL,
    "materialid" INTEGER NOT NULL,
    "last_page" INTEGER NOT NULL DEFAULT 0,
    "completed" BOOLEAN NOT NULL DEFAULT false,
    "completed_at" TIMESTAMP(3),

    CONSTRAINT "usersmaterialprogress_pkey" PRIMARY KEY ("uniqueid")
);

-- CreateIndex
CREATE INDEX "idx_materialpages_materialid" ON "materialpages"("materialid");

-- CreateIndex
CREATE UNIQUE INDEX "unique_material_page" ON "materialpages"("materialid", "page_number");

-- CreateIndex
CREATE INDEX "idx_ump_userscoursesid" ON "usersmaterialprogress"("userscoursesid");

-- CreateIndex
CREATE UNIQUE INDEX "unique_userscourses_material" ON "usersmaterialprogress"("userscoursesid", "materialid");

-- AddForeignKey
ALTER TABLE "materialpages" ADD CONSTRAINT "materialpages_materialid_fkey" FOREIGN KEY ("materialid") REFERENCES "coursematerials"("uniqueid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "usersmaterialprogress" ADD CONSTRAINT "usersmaterialprogress_userscoursesid_fkey" FOREIGN KEY ("userscoursesid") REFERENCES "userscourses"("uniqueid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "usersmaterialprogress" ADD CONSTRAINT "usersmaterialprogress_materialid_fkey" FOREIGN KEY ("materialid") REFERENCES "coursematerials"("uniqueid") ON DELETE CASCADE ON UPDATE CASCADE;
