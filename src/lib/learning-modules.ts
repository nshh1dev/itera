import { curriculumSlug, curriculumUnits } from "./curriculum-v2";
import type { Language } from "./types";
import { pythonCurriculumUnits, pythonStepSlug, pythonGroupForUnit } from "./python-curriculum";
import { pythonModuleCopy } from "./python-route-copy";
import { logicMarker, logicModules } from "../../content/python/curriculum/python-logic-curriculum";

export type LearningModule = {
  slug: string; path: string; title: string; objective: string; theory: string;
  examples: Record<Language, string>; readiness: string[]; slugs: string[]; group?: string; question?: string;
};

export const learningModules: LearningModule[] = curriculumUnits.map(unit => ({
  slug: unit.slug, path: unit.path, title: unit.title,
  objective: unit.readiness.map(goal => goal.replace(/^Puedo /, "")).join(" · "),
  theory: unit.theory, examples: unit.examples, readiness: unit.readiness,
  slugs: unit.steps.map(step => curriculumSlug(step.key)),
}));
const pythonModules: LearningModule[] = pythonCurriculumUnits.map(unit => ({
  slug: unit.slug, path: unit.path, title: unit.title, theory: unit.theory, examples: unit.examples,
  objective: pythonModuleCopy[unit.slug]?.description ?? unit.readiness.map(goal => goal.replace(/^Puedo /, "")).join(" · "), readiness: unit.readiness,
  slugs: unit.steps.map(step => pythonStepSlug(step.key)), group: pythonGroupForUnit(unit.slug),
}));
// En lógica la teoría y los ejemplos pertenecen a la versión de cada ejercicio.
const modules: LearningModule[] = logicModules.map(unit => ({
  ...unit, readiness: [unit.question], theory: "", examples: { python: "", javascript: "", typescript: "" },
}));
export function modulesForPath(path: string, language?: Language, catalog: readonly { slug: string }[] = []) {
  const python = catalog.some(entry => entry.slug === logicMarker) ? modules : pythonModules;
  return (language === "python" ? python : learningModules).filter(unit => unit.path === path);
}
export function moduleForExercise(slug: string, language?: Language) {
  if (language === "python") return modules.find(unit => unit.slugs.includes(slug)) ?? pythonModules.find(unit => unit.slugs.includes(slug));
  return learningModules.find(unit => unit.slugs.includes(slug));
}
export function stepsForPath(path: string) { return modulesForPath(path).flatMap(unit => unit.slugs); }
