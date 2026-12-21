-- Cada favorito conserva la sesión concreta, incluido su borrador y su versión.
ALTER TABLE "TrainingSession" ADD COLUMN "favorite" BOOLEAN NOT NULL DEFAULT false;
