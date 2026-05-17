-- AlterTable
ALTER TABLE "coursematerials" ADD COLUMN "tokens" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "PurchasedMaterial" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "materialId" INTEGER NOT NULL,
    "purchasedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PurchasedMaterial_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PurchasedMaterial_userId_materialId_key" ON "PurchasedMaterial"("userId", "materialId");

-- AddForeignKey
ALTER TABLE "PurchasedMaterial" ADD CONSTRAINT "PurchasedMaterial_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PurchasedMaterial" ADD CONSTRAINT "PurchasedMaterial_materialId_fkey" FOREIGN KEY ("materialId") REFERENCES "coursematerials"("uniqueid") ON DELETE CASCADE ON UPDATE CASCADE;
