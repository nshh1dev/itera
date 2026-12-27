-- Las filas sin marca conservan la representación histórica (224 o lógica v1).
ALTER TABLE "Exercise" ADD COLUMN "catalogEdition" TEXT;
ALTER TABLE "ExerciseVersion" ADD COLUMN "theory" TEXT;
ALTER TABLE "ExerciseVariant" ADD COLUMN "alternative" TEXT,
                              ADD COLUMN "alternativeFiles" JSONB;
ALTER TABLE "TrainingSession" ADD COLUMN "challengeTitle" TEXT,
                              ADD COLUMN "challengeSkill" TEXT;
