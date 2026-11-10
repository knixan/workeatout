-- CreateEnum
CREATE TYPE "MealSlot" AS ENUM ('frukost', 'mellanmal_1', 'lunch', 'mellanmal_2', 'middag', 'kvallsmat');

-- CreateTable
CREATE TABLE "MealPlan" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "weekStart" DATE NOT NULL,
    "dayCount" INTEGER NOT NULL DEFAULT 7,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MealPlan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MealPlanEntry" (
    "id" TEXT NOT NULL,
    "mealPlanId" TEXT NOT NULL,
    "day" INTEGER NOT NULL,
    "slot" "MealSlot" NOT NULL,
    "recipeId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MealPlanEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ShoppingItemState" (
    "id" TEXT NOT NULL,
    "mealPlanId" TEXT NOT NULL,
    "ingredientId" TEXT NOT NULL,
    "picked" BOOLEAN NOT NULL DEFAULT false,
    "atHome" BOOLEAN NOT NULL DEFAULT false,
    "customAmount" DECIMAL(7,2),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ShoppingItemState_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "MealPlan_userId_key" ON "MealPlan"("userId");

-- CreateIndex
CREATE INDEX "MealPlanEntry_recipeId_idx" ON "MealPlanEntry"("recipeId");

-- CreateIndex
CREATE UNIQUE INDEX "MealPlanEntry_mealPlanId_day_slot_key" ON "MealPlanEntry"("mealPlanId", "day", "slot");

-- CreateIndex
CREATE INDEX "ShoppingItemState_ingredientId_idx" ON "ShoppingItemState"("ingredientId");

-- CreateIndex
CREATE UNIQUE INDEX "ShoppingItemState_mealPlanId_ingredientId_key" ON "ShoppingItemState"("mealPlanId", "ingredientId");

-- AddForeignKey
ALTER TABLE "MealPlan" ADD CONSTRAINT "MealPlan_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MealPlanEntry" ADD CONSTRAINT "MealPlanEntry_mealPlanId_fkey" FOREIGN KEY ("mealPlanId") REFERENCES "MealPlan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MealPlanEntry" ADD CONSTRAINT "MealPlanEntry_recipeId_fkey" FOREIGN KEY ("recipeId") REFERENCES "Recipe"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShoppingItemState" ADD CONSTRAINT "ShoppingItemState_mealPlanId_fkey" FOREIGN KEY ("mealPlanId") REFERENCES "MealPlan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShoppingItemState" ADD CONSTRAINT "ShoppingItemState_ingredientId_fkey" FOREIGN KEY ("ingredientId") REFERENCES "Ingredient"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Tillagt för hand: CHECK-villkor (Prisma kan inte uttrycka dem i schemat).
-- Zod validerar redan i actions – det här är ett skydd i databasen mot fel i koden.
-- Samma gränser som PLAN_DAYS_MIN/PLAN_DAYS_MAX i src/lib/schemas/meal-plan.ts.
ALTER TABLE "MealPlan" ADD CONSTRAINT "MealPlan_dayCount_check" CHECK ("dayCount" BETWEEN 1 AND 7);
ALTER TABLE "MealPlanEntry" ADD CONSTRAINT "MealPlanEntry_day_check" CHECK ("day" BETWEEN 1 AND 7);
ALTER TABLE "ShoppingItemState" ADD CONSTRAINT "ShoppingItemState_customAmount_check" CHECK ("customAmount" IS NULL OR "customAmount" > 0);
