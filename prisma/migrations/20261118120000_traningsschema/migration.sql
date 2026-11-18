-- CreateEnum
CREATE TYPE "TrainingExerciseKind" AS ENUM ('reps', 'time', 'distance');

-- CreateTable
CREATE TABLE "TrainingPlan" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "dayCount" INTEGER NOT NULL DEFAULT 3,
    "dayTitles" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TrainingPlan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TrainingPlanExercise" (
    "id" TEXT NOT NULL,
    "planId" TEXT NOT NULL,
    "day" INTEGER NOT NULL,
    "position" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "exerciseId" TEXT,
    "kind" "TrainingExerciseKind" NOT NULL,
    "sets" INTEGER,
    "reps" INTEGER,
    "repsMax" INTEGER,
    "durationSeconds" INTEGER,
    "durationMaxSeconds" INTEGER,
    "distanceMeters" INTEGER,
    "perSide" BOOLEAN NOT NULL DEFAULT false,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TrainingPlanExercise_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "TrainingPlan_userId_key" ON "TrainingPlan"("userId");

-- CreateIndex
CREATE INDEX "TrainingPlanExercise_planId_day_position_idx" ON "TrainingPlanExercise"("planId", "day", "position");

-- AddForeignKey
ALTER TABLE "TrainingPlan" ADD CONSTRAINT "TrainingPlan_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TrainingPlanExercise" ADD CONSTRAINT "TrainingPlanExercise_planId_fkey" FOREIGN KEY ("planId") REFERENCES "TrainingPlan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Tillagt för hand: CHECK-villkor (Prisma kan inte uttrycka dem i schemat).
-- Samma gränser som zod-schemana i src/lib/schemas/training-plan.ts.
ALTER TABLE "TrainingPlan" ADD CONSTRAINT "TrainingPlan_dayCount_check" CHECK ("dayCount" BETWEEN 1 AND 7);
ALTER TABLE "TrainingPlanExercise" ADD CONSTRAINT "TrainingPlanExercise_day_check" CHECK ("day" BETWEEN 1 AND 7);
ALTER TABLE "TrainingPlanExercise" ADD CONSTRAINT "TrainingPlanExercise_position_check" CHECK ("position" >= 0);
ALTER TABLE "TrainingPlanExercise" ADD CONSTRAINT "TrainingPlanExercise_name_check" CHECK (char_length("name") BETWEEN 1 AND 60);
ALTER TABLE "TrainingPlanExercise" ADD CONSTRAINT "TrainingPlanExercise_note_check" CHECK ("note" IS NULL OR char_length("note") <= 120);
ALTER TABLE "TrainingPlanExercise" ADD CONSTRAINT "TrainingPlanExercise_values_check" CHECK (
  ("sets" IS NULL OR "sets" BETWEEN 1 AND 20) AND
  ("reps" IS NULL OR "reps" BETWEEN 1 AND 100) AND
  ("repsMax" IS NULL OR ("reps" IS NOT NULL AND "repsMax" > "reps" AND "repsMax" <= 100)) AND
  ("durationSeconds" IS NULL OR "durationSeconds" BETWEEN 1 AND 21600) AND
  ("durationMaxSeconds" IS NULL OR ("durationSeconds" IS NOT NULL AND "durationMaxSeconds" > "durationSeconds" AND "durationMaxSeconds" <= 21600)) AND
  ("distanceMeters" IS NULL OR "distanceMeters" BETWEEN 100 AND 100000)
);
-- Rätt fält för typen: set × reps, tid eller sträcka.
ALTER TABLE "TrainingPlanExercise" ADD CONSTRAINT "TrainingPlanExercise_kind_check" CHECK (
  ("kind" = 'reps' AND "sets" IS NOT NULL AND "reps" IS NOT NULL
    AND "durationSeconds" IS NULL AND "durationMaxSeconds" IS NULL AND "distanceMeters" IS NULL) OR
  ("kind" = 'time' AND "durationSeconds" IS NOT NULL
    AND "reps" IS NULL AND "repsMax" IS NULL AND "distanceMeters" IS NULL) OR
  ("kind" = 'distance' AND "distanceMeters" IS NOT NULL
    AND "sets" IS NULL AND "reps" IS NULL AND "repsMax" IS NULL
    AND "durationSeconds" IS NULL AND "durationMaxSeconds" IS NULL AND NOT "perSide")
);
