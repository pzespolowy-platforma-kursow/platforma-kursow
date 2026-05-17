/*
  Warnings:

  - Made the column `tokens` on table `courses` required. This step will fail if there are existing NULL values in that column.
  - Made the column `tokens` on table `users` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "courses" ALTER COLUMN "draft" SET DEFAULT false,
ALTER COLUMN "tokens" SET NOT NULL;

-- AlterTable
ALTER TABLE "users" ALTER COLUMN "tokens" SET NOT NULL;

-- CreateTable
CREATE TABLE "Quiz" (
    "id" SERIAL NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "parentMaterialId" INTEGER NOT NULL,
    "minimumPointsRequired" DOUBLE PRECISION,
    "minimumPercentageRequired" DOUBLE PRECISION DEFAULT 100.0,
    "isPercentageMode" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Quiz_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QuizQuestion" (
    "id" SERIAL NOT NULL,
    "awardedPoints" DOUBLE PRECISION NOT NULL,
    "isMultipleChoice" BOOLEAN NOT NULL DEFAULT false,
    "multipleChoiceAwardPartiallyCorrect" BOOLEAN NOT NULL DEFAULT false,
    "quizId" INTEGER NOT NULL,

    CONSTRAINT "QuizQuestion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QuizAnswer" (
    "id" SERIAL NOT NULL,
    "text" TEXT NOT NULL,
    "isCorrect" BOOLEAN NOT NULL DEFAULT false,
    "questionId" INTEGER NOT NULL,

    CONSTRAINT "QuizAnswer_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Quiz_parentMaterialId_key" ON "Quiz"("parentMaterialId");

-- AddForeignKey
ALTER TABLE "Quiz" ADD CONSTRAINT "Quiz_parentMaterialId_fkey" FOREIGN KEY ("parentMaterialId") REFERENCES "materialpages"("uniqueid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuizQuestion" ADD CONSTRAINT "QuizQuestion_quizId_fkey" FOREIGN KEY ("quizId") REFERENCES "Quiz"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuizAnswer" ADD CONSTRAINT "QuizAnswer_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "QuizQuestion"("id") ON DELETE CASCADE ON UPDATE CASCADE;
