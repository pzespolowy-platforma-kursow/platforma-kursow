-- AlterTable
ALTER TABLE "userscourses" ADD COLUMN     "inviteUsedId" INTEGER;

-- CreateTable
CREATE TABLE "Invites" (
    "uniqueId" SERIAL NOT NULL,
    "friendlyName" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "courseId" INTEGER NOT NULL,
    "validFrom" TIMESTAMP(3) NOT NULL,
    "validTo" TIMESTAMP(3) NOT NULL,
    "maxUses" INTEGER NOT NULL,
    "assignedById" INTEGER NOT NULL,
    "assignedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Invites_pkey" PRIMARY KEY ("uniqueId")
);

-- CreateIndex
CREATE UNIQUE INDEX "Invites_friendlyName_key" ON "Invites"("friendlyName");

-- CreateIndex
CREATE UNIQUE INDEX "Invites_code_key" ON "Invites"("code");

-- AddForeignKey
ALTER TABLE "Invites" ADD CONSTRAINT "Invites_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "courses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Invites" ADD CONSTRAINT "Invites_assignedById_fkey" FOREIGN KEY ("assignedById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "userscourses" ADD CONSTRAINT "userscourses_inviteUsedId_fkey" FOREIGN KEY ("inviteUsedId") REFERENCES "Invites"("uniqueId") ON DELETE SET NULL ON UPDATE CASCADE;
