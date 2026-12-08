-- AlterEnum
ALTER TYPE "FoodLogSource" ADD VALUE 'ai';

-- AlterTable
ALTER TABLE "FoodDiary" ADD COLUMN     "aiConsentVersion" INTEGER,
ADD COLUMN     "aiConsentedAt" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "GeminiCredential" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "ciphertext" TEXT NOT NULL,
    "iv" TEXT NOT NULL,
    "authTag" TEXT NOT NULL,
    "keyVersion" INTEGER NOT NULL DEFAULT 1,
    "lastFour" TEXT NOT NULL,
    "validatedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GeminiCredential_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "GeminiCredential_userId_key" ON "GeminiCredential"("userId");

-- AddForeignKey
ALTER TABLE "GeminiCredential" ADD CONSTRAINT "GeminiCredential_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
