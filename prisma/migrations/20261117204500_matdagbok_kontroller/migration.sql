-- Tillagt för hand: CHECK-villkor för matdagboken (Prisma kan inte uttrycka
-- dem i schemat). Samma gränser som zod-schemana i src/lib/schemas/food-log.ts.
ALTER TABLE "FoodLogEntry" ADD CONSTRAINT "FoodLogEntry_amount_check" CHECK ("amount" > 0);
ALTER TABLE "FoodLogEntry" ADD CONSTRAINT "FoodLogEntry_nutrition_check" CHECK (
  "kcalPerBase" >= 0 AND "proteinPerBase" >= 0 AND "carbsPerBase" >= 0 AND "fatPerBase" >= 0
);
ALTER TABLE "FoodDiary" ADD CONSTRAINT "FoodDiary_kcalGoal_check" CHECK ("kcalGoal" IS NULL OR "kcalGoal" BETWEEN 1 AND 10000);
