import type { ExerciseCard } from "./types";

type Practice = { exerciseId: string; attempts: number; lastAttemptAt: Date };

export function suggestedReviews(catalog: ExerciseCard[], records: Practice[], assisted: Set<string>, now: number) {
  const byId = new Map(records.map(record => [record.exerciseId, record]));
  return catalog.flatMap(exercise => {
    const record = byId.get(exercise.id);
    if (!exercise.solved || !record) return [];
    const latest = Math.max(record.lastAttemptAt.getTime(), exercise.lastSubmissionAt ? Date.parse(exercise.lastSubmissionAt) : 0);
    const days = Math.floor((now - latest) / 86400000);
    const help = assisted.has(exercise.id);
    const effort = record.attempts >= 3;
    if (days < 1 || (!help && !effort && days < 7)) return [];
    const reason = help ? "Consultaste una ayuda" : effort ? "Hiciste varios intentos" : "Hace " + days + " días que no lo practicas";
    return [{ exercise, reason, priority: days + (help ? 7 : 0) + (effort ? 3 : 0) }];
  }).sort((a, b) => b.priority - a.priority || a.exercise.order - b.exercise.order);
}
