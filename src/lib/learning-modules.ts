import { curriculumSlug, curriculumUnits } from "./curriculum-v2";
import type { Language } from "./types";
import { pythonCurriculumUnits, pythonStepSlug, pythonGroupForUnit, publishedStructure } from "./python-curriculum";
import { pythonModuleCopy } from "./python-route-copy";
import { logicV1, type LogicStructure } from "../../content/python/curriculum/python-logic-curriculum";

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
const logicBlocks = (structure: LogicStructure): LearningModule[] => structure.modules.map(unit => ({
  ...unit, readiness: [unit.question], theory: "", examples: { python: "", javascript: "", typescript: "" },
}));
export function modulesForPath(path: string, language?: Language, catalog: readonly { slug: string }[] = []) {
  const structure = language === "python" && publishedStructure(catalog);
  const python = structure ? logicBlocks(structure) : pythonModules;
  return (language === "python" ? python : learningModules).filter(unit => unit.path === path);
}
export function moduleForExercise(slug: string, language?: Language, structure = logicV1) {
  if (language === "python") return logicBlocks(structure).find(unit => unit.slugs.includes(slug)) ?? pythonModules.find(unit => unit.slugs.includes(slug));
  return learningModules.find(unit => unit.slugs.includes(slug));
}
export function stepsForPath(path: string) { return modulesForPath(path).flatMap(unit => unit.slugs); }
