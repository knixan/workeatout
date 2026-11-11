-- Menyn är inte längre knuten till en vecka: dagarna heter Dag 1–7 och
-- användaren väljer hur många. Veckostarten behövs inte – ta bort den
-- (mindre data att spara). Raderar bara kolumnen, inte menyerna.
ALTER TABLE "MealPlan" DROP COLUMN "weekStart";
