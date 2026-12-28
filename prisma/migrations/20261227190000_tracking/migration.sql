-- Las prácticas antiguas solo tienen fecha de creación conocida.
ALTER TABLE "TrainingSession" ADD COLUMN "openedAt" TIMESTAMP(3);

CREATE TABLE "ExerciseFavorite" (
    "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "exerciseId" TEXT NOT NULL REFERENCES "Exercise"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "language" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY ("userId", "exerciseId", "language")
);
