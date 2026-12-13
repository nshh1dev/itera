import type { ExerciseCard } from "./types";
import type { LearningModule } from "./learning-modules";

export function moduleSkills(modules: LearningModule[], exercises: ExerciseCard[]) {
  const bySlug = new Map(exercises.map(item => [item.slug, item]));
  return modules.flatMap(unit => {
    const entries = unit.slugs.flatMap(slug => bySlug.get(slug) ?? []);
    if (!entries.length) return [];
    const done = entries.filter(entry => entry.solved).length;
    const target = entries.find(entry => !entry.solved && entry.started) ?? entries.find(entry => !entry.solved) ?? entries[entries.length - 1];
    const state = done === entries.length ? "Practicado" : done || target.started ? "En curso" : "Pendiente";
    return [{ unit, done, total: entries.length, target, state }];
  });
}
