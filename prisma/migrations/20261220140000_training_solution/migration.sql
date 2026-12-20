-- No atribuir autonomía a sesiones anteriores, donde la consulta no se registraba.
ALTER TABLE "TrainingSession" ADD COLUMN "solutionUsed" BOOLEAN;
ALTER TABLE "TrainingSession" ALTER COLUMN "solutionUsed" SET DEFAULT false;
