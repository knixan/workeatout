-- Större portioner (#68, #69): varje ingrediens får en roll (kolhydrat,
-- protein eller fast) och menyn en portionsnivå. Bara nya kolumner med
-- default – inget raderas.
CREATE TYPE "PortionRole" AS ENUM ('kolhydrat', 'protein', 'fast');

CREATE TYPE "PortionLevel" AS ENUM ('standard', 'storre', 'annu_storre', 'storst');

ALTER TABLE "Ingredient" ADD COLUMN "portionRole" "PortionRole" NOT NULL DEFAULT 'fast';

ALTER TABLE "MealPlan" ADD COLUMN "portionLevel" "PortionLevel" NOT NULL DEFAULT 'standard';

-- Roller för ingredienserna som redan finns (samma som i prisma/seed-data/ingredients.ts).
-- Namnen är normaliserade (gemener). Det som inte står här blir 'fast' och
-- kan ändras i admin.
UPDATE "Ingredient" SET "portionRole" = 'kolhydrat' WHERE "name" IN (
  'potatis', 'sötpotatis', 'knäckebröd', 'riskakor', 'fullkornstortilla',
  'havregryn', 'müsli', 'quinoa', 'råris', 'fullkornsris', 'svart ris', 'ris',
  'bönpasta'
);

UPDATE "Ingredient" SET "portionRole" = 'protein' WHERE "name" IN (
  'kycklingfilé', 'kalkonfilé', 'kalkonpålägg', 'mager kalkonfärs',
  'nötfärs 5 %', 'lövbiff', 'viltskav', 'fläskfilé', 'lax', 'torsk',
  'skalade räkor', 'ägg', 'äggvita', 'lättkvarg', 'grekisk yoghurt 0–2 %',
  'keso', 'tonfisk i vatten', 'proteinpulver', 'kasein'
);
