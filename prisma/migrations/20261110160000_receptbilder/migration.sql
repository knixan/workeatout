-- Receptbilder (#25): uppladdningar registreras i "Upload", och receptets bild
-- är en främmande nyckel dit i stället för en fri URL. "imageUrl" var tom
-- (ingen bild hade laddats upp), så ingen data försvinner.

-- AlterTable
ALTER TABLE "Recipe" DROP COLUMN "imageUrl",
ADD COLUMN     "imageKey" TEXT;

-- CreateTable
CREATE TABLE "Upload" (
    "key" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Upload_pkey" PRIMARY KEY ("key")
);

-- CreateIndex
CREATE INDEX "Upload_createdAt_idx" ON "Upload"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "Recipe_imageKey_key" ON "Recipe"("imageKey");

-- AddForeignKey
ALTER TABLE "Recipe" ADD CONSTRAINT "Recipe_imageKey_fkey" FOREIGN KEY ("imageKey") REFERENCES "Upload"("key") ON DELETE RESTRICT ON UPDATE CASCADE;
