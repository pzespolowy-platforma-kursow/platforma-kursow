-- CreateEnum
CREATE TYPE "accesslevel" AS ENUM ('public', 'partial', 'hidden');

-- CreateTable
CREATE TABLE "checkpoints" (
    "uniqueid" SERIAL NOT NULL,
    "user_course_id" INTEGER NOT NULL,
    "points" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "checkpoints_pkey" PRIMARY KEY ("uniqueid")
);

-- CreateTable
CREATE TABLE "coursematerials" (
    "uniqueid" SERIAL NOT NULL,
    "content" JSONB NOT NULL,
    "type" VARCHAR(50) NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "courseid" INTEGER NOT NULL,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "coursematerials_pkey" PRIMARY KEY ("uniqueid")
);

-- CreateTable
CREATE TABLE "courses" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "author" INTEGER NOT NULL,
    "access" "accesslevel" NOT NULL,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "courses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users" (
    "id" SERIAL NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "password" VARCHAR(255) NOT NULL,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "userscourses" (
    "uniqueid" SERIAL NOT NULL,
    "userid" INTEGER NOT NULL,
    "courseid" INTEGER NOT NULL,

    CONSTRAINT "userscourses_pkey" PRIMARY KEY ("uniqueid")
);

-- CreateIndex
CREATE INDEX "idx_coursematerials_courseid" ON "coursematerials"("courseid");

-- CreateIndex
CREATE INDEX "idx_courses_author" ON "courses"("author");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "idx_userscourses_courseid" ON "userscourses"("courseid");

-- CreateIndex
CREATE INDEX "idx_userscourses_userid" ON "userscourses"("userid");

-- CreateIndex
CREATE UNIQUE INDEX "unique_userid_courseid" ON "userscourses"("userid", "courseid");

-- AddForeignKey
ALTER TABLE "checkpoints" ADD CONSTRAINT "checkpoints_user_course_id_fkey" FOREIGN KEY ("user_course_id") REFERENCES "userscourses"("uniqueid") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "coursematerials" ADD CONSTRAINT "coursematerials_courseid_fkey" FOREIGN KEY ("courseid") REFERENCES "courses"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "courses" ADD CONSTRAINT "courses_author_fkey" FOREIGN KEY ("author") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "userscourses" ADD CONSTRAINT "userscourses_courseid_fkey" FOREIGN KEY ("courseid") REFERENCES "courses"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "userscourses" ADD CONSTRAINT "userscourses_userid_fkey" FOREIGN KEY ("userid") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION;
