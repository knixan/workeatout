-- CreateEnum
CREATE TYPE "DiaryMeal" AS ENUM ('frukost', 'lunch', 'middag', 'kvallsmat', 'mellanmal');

-- CreateEnum
CREATE TYPE "FoodLogSource" AS ENUM ('menu', 'food', 'barcode', 'manual');

-- CreateEnum
CREATE TYPE "FoodLogUnit" AS ENUM ('portion', 'g');

-- CreateTable
CREATE TABLE "Food" (
    "id" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "kcal" DOUBLE PRECISION NOT NULL,
    "protein" DOUBLE PRECISION NOT NULL,
    "carbs" DOUBLE PRECISION NOT NULL,
    "fat" DOUBLE PRECISION NOT NULL,
    "sourceVersion" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Food_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FoodProduct" (
    "barcode" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "brand" TEXT,
    "kcal" DOUBLE PRECISION,
    "protein" DOUBLE PRECISION,
    "carbs" DOUBLE PRECISION,
    "fat" DOUBLE PRECISION,
    "fetchedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FoodProduct_pkey" PRIMARY KEY ("barcode")
);

-- CreateTable
CREATE TABLE "FoodDiary" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "consentedAt" TIMESTAMP(3) NOT NULL,
    "consentVersion" INTEGER NOT NULL,
    "kcalGoal" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FoodDiary_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FoodLogEntry" (
    "id" TEXT NOT NULL,
    "diaryId" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "meal" "DiaryMeal" NOT NULL,
    "name" TEXT NOT NULL,
    "source" "FoodLogSource" NOT NULL,
    "amount" DECIMAL(6,1) NOT NULL,
    "unit" "FoodLogUnit" NOT NULL,
    "kcalPerBase" DOUBLE PRECISION NOT NULL,
    "proteinPerBase" DOUBLE PRECISION NOT NULL,
    "carbsPerBase" DOUBLE PRECISION NOT NULL,
    "fatPerBase" DOUBLE PRECISION NOT NULL,
    "recipeId" TEXT,
    "foodId" INTEGER,
    "barcode" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FoodLogEntry_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "FoodDiary_userId_key" ON "FoodDiary"("userId");

-- CreateIndex
CREATE INDEX "FoodLogEntry_diaryId_date_idx" ON "FoodLogEntry"("diaryId", "date");

-- CreateIndex
CREATE INDEX "FoodLogEntry_recipeId_idx" ON "FoodLogEntry"("recipeId");

-- CreateIndex
CREATE INDEX "FoodLogEntry_foodId_idx" ON "FoodLogEntry"("foodId");

-- CreateIndex
CREATE INDEX "FoodLogEntry_barcode_idx" ON "FoodLogEntry"("barcode");

-- AddForeignKey
ALTER TABLE "FoodDiary" ADD CONSTRAINT "FoodDiary_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FoodLogEntry" ADD CONSTRAINT "FoodLogEntry_diaryId_fkey" FOREIGN KEY ("diaryId") REFERENCES "FoodDiary"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FoodLogEntry" ADD CONSTRAINT "FoodLogEntry_recipeId_fkey" FOREIGN KEY ("recipeId") REFERENCES "Recipe"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FoodLogEntry" ADD CONSTRAINT "FoodLogEntry_foodId_fkey" FOREIGN KEY ("foodId") REFERENCES "Food"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FoodLogEntry" ADD CONSTRAINT "FoodLogEntry_barcode_fkey" FOREIGN KEY ("barcode") REFERENCES "FoodProduct"("barcode") ON DELETE SET NULL ON UPDATE CASCADE;
