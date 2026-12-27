import type { ExerciseCard } from "./types";

type Practice = { exerciseId: string; attempts: number; lastAttemptAt: Date };

export function reviewPriority(days: number, help: boolean, effort: boolean) {
  if (days < 1 || (!help && !effort && days < 7)) return;
  const reason = help ? "Consultaste una ayuda" : effort ? "Hiciste varios intentos" : "Hace " + days + " días que no lo practicas";
  return { reason, priority: days + (help ? 7 : 0) + (effort ? 3 : 0) };
}

export function suggestedReviews(catalog: ExerciseCard[], records: Practice[], assisted: Set<string>, now: number) {
  const byId = new Map(records.map(record => [record.exerciseId, record]));
  return catalog.flatMap(exercise => {
    const record = byId.get(exercise.id);
    if (!exercise.solved || !record) return [];
    const latest = Math.max(record.lastAttemptAt.getTime(), exercise.lastSubmissionAt ? Date.parse(exercise.lastSubmissionAt) : 0);
    const days = Math.floor((now - latest) / 86400000);
    const suggestion = reviewPriority(days, assisted.has(exercise.id), record.attempts >= 3);
    return suggestion ? [{ exercise, ...suggestion }] : [];
  }).sort((a, b) => b.priority - a.priority || a.exercise.order - b.exercise.order);
}
