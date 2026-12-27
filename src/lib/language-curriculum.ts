import { pythonCurriculumSlugs, pythonCurriculumUnits, hasPythonCurriculum, publishedStructure, type CatalogIdentity } from "./python-curriculum";
import { logicV1, stepSlugs } from "../../content/python/curriculum/python-logic-curriculum";
import type { Language } from "./types";
import { pythonPathCopy } from "./python-route-copy";

export function isOptionalStep(slug: string, structure = logicV1) {
  return structure.modules.some(unit => unit.path === "un-paso-mas" && unit.slugs.includes(slug));
}

export function officialCatalog<T extends CatalogIdentity>(catalog: T[]) {
  const structure = publishedStructure(catalog);
  if (!structure && !hasPythonCurriculum(catalog)) return catalog;
  const official = new Set(structure ? stepSlugs(structure) : pythonCurriculumSlugs);
  return catalog.filter(item => official.has(item.slug));
}

// Las relaciones personalizadas se conservan para el catálogo y para otras
// rutas. En las cuatro oficiales solo se cuentan los pasos del manifiesto.
export function practicePaths<T extends { slug: string; items: { exerciseId: string }[] }>(
  paths: T[], catalog: (CatalogIdentity & { id: string })[], language: Language,
) {
  const result = languagePaths(paths, catalog, language);
  if (language !== "python" || !hasPythonCurriculum(catalog)) return result;
  const ids = new Set(officialCatalog(catalog).map(item => item.id));
  const routes = new Set((publishedStructure(catalog)?.modules ?? pythonCurriculumUnits).map(unit => unit.path));
  return result.map(path => routes.has(path.slug) ? { ...path, items: path.items.filter(item => ids.has(item.exerciseId)) } : path);
}

// Solo cuentan las fichas de la edición, no las actividades propias ni el archivo.
export function logicMilestone(catalog: readonly { slug: string; solved: boolean }[], justPassed?: string) {
  const structure = publishedStructure(catalog);
  if (!structure) return;
  const logicSlugs = stepSlugs(structure);
  if (justPassed && !logicSlugs.includes(justPassed)) return;
  const solved = new Set(catalog.filter(item => item.solved).map(item => item.slug));
  if (justPassed) solved.add(justPassed);
  const pending = logicSlugs.filter(slug => !solved.has(slug));
  if (!pending.length) return "all";
  if (pending.every(slug => isOptionalStep(slug, structure))) return "main";
}

// No proyectar borradores: el catálogo recibido debe contener solo variantes publicadas.
export function orderLanguageCatalog<T extends { slug: string }>(catalog: T[], language: Language): T[] {
  if (language !== "python") return catalog;
  const logic = publishedStructure(catalog);
  if (!logic && !hasPythonCurriculum(catalog)) return catalog;
  const ranks = new Map((logic ? stepSlugs(logic) : pythonCurriculumSlugs).map((slug, index) => [slug, index]));
  return [...catalog].sort((a, b) => (ranks.get(a.slug) ?? ranks.size) - (ranks.get(b.slug) ?? ranks.size));
}

export function languagePaths<T extends { slug: string; items: { exerciseId: string }[] }>(paths: T[], catalog: readonly { id: string; slug: string }[], language: Language): T[] {
  if (language !== "python") return paths;
  const logic = publishedStructure(catalog);
  if (!logic && !hasPythonCurriculum(catalog)) return paths;
  const ids = new Map(catalog.map(entry => [entry.slug, entry.id]));
  if (logic) {
    const idsInEdition = new Set(stepSlugs(logic));
    const custom = new Set(catalog.filter(item => !idsInEdition.has(item.slug)).map(item => item.id));
    return paths.map(path => ({
      ...path, ...logic.paths[path.slug],
      items: [
        ...logic.modules.filter(unit => unit.path === path.slug).flatMap(unit => unit.slugs.map(slug => ({ exerciseId: ids.get(slug)! }))),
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
