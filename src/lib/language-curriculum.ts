import { pythonCurriculumSlugs, pythonCurriculumUnits, hasPythonCurriculum, activeEdition } from "./python-curriculum";
import { logicModules, logicSlugs, logicPathCopy } from "../../content/python/curriculum/python-logic-curriculum";
import type { Language } from "./types";
import { pythonPathCopy } from "./python-route-copy";

const optionalSlugs = new Set(logicModules.filter(unit => unit.path === "un-paso-mas").flatMap(unit => unit.slugs));

export function isOptionalStep(slug: string) {
  return optionalSlugs.has(slug);
}

// Solo cuentan las fichas de la edición, no las actividades propias ni el archivo.
export function logicMilestone(catalog: readonly { slug: string; solved: boolean }[], justPassed?: string) {
  if (!activeEdition(catalog) || (justPassed && !logicSlugs.includes(justPassed))) return;
  const solved = new Set(catalog.filter(item => item.solved).map(item => item.slug));
  if (justPassed) solved.add(justPassed);
  const pending = logicSlugs.filter(slug => !solved.has(slug));
  if (!pending.length) return "all";
  if (pending.every(isOptionalStep)) return "main";
}

// No proyectar borradores: el catálogo recibido debe contener solo variantes publicadas.
export function orderLanguageCatalog<T extends { slug: string }>(catalog: T[], language: Language): T[] {
  if (language !== "python") return catalog;
  const logic = activeEdition(catalog);
  if (!logic && !hasPythonCurriculum(catalog)) return catalog;
  const ranks = new Map((logic ? logicSlugs : pythonCurriculumSlugs).map((slug, index) => [slug, index]));
  return [...catalog].sort((a, b) => (ranks.get(a.slug) ?? ranks.size) - (ranks.get(b.slug) ?? ranks.size));
}

export function languagePaths<T extends { slug: string; items: { exerciseId: string }[] }>(paths: T[], catalog: readonly { id: string; slug: string }[], language: Language): T[] {
  if (language !== "python") return paths;
  const logic = activeEdition(catalog);
  if (!logic && !hasPythonCurriculum(catalog)) return paths;
  const ids = new Map(catalog.map(entry => [entry.slug, entry.id]));
  if (logic) {
    const custom = new Set(catalog.filter(item => !logicSlugs.includes(item.slug)).map(item => item.id));
    return paths.map(path => ({
      ...path, ...logicPathCopy[path.slug],
      items: [
        ...logicModules.filter(unit => unit.path === path.slug).flatMap(unit => unit.slugs.map(slug => ({ exerciseId: ids.get(slug)! }))),
        ...path.items.filter(item => custom.has(item.exerciseId)),
      ],
    }));
  }
  const curriculumIds = new Set(pythonCurriculumSlugs.flatMap(slug => ids.has(slug) ? [ids.get(slug)!] : []));
  return paths.map(path => {
    const units = pythonCurriculumUnits.filter(unit => unit.path === path.slug);
    if (!units.length) return path;
    const slugs = units.flatMap(unit => unit.steps.map(step => step.key.startsWith("python-") ? step.key : `logica-${step.key}`));
    return { ...path, ...pythonPathCopy[path.slug], items: [
      ...slugs.flatMap(slug => ids.has(slug) ? [{ exerciseId: ids.get(slug)! }] : []),
      ...path.items.filter(item => !curriculumIds.has(item.exerciseId)),
    ] };
  });
}
