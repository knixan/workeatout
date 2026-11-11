-- Kalla såser: en ny sorts recept och en valfri sås till lunch och middag i
-- menyn. Bara nya enum-värden – inget raderas eller ändras.
ALTER TYPE "Meal" ADD VALUE 'kall_sas';

-- AFTER: ordningen i enum-typen är ordningen i UI:t (såsen direkt efter måltiden).
ALTER TYPE "MealSlot" ADD VALUE 'lunch_sas' AFTER 'lunch';
ALTER TYPE "MealSlot" ADD VALUE 'middag_sas' AFTER 'middag';
