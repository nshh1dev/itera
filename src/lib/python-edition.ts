import { languagePaths, orderLanguageCatalog } from "./language-curriculum";
import { pathOptions } from "./path-navigation";
import { pythonCurriculumSlugs } from "./python-curriculum";

export type PythonEdition = {
  id: string;
  modules: { slug: string; path: string; steps: { slug: string; skill: string }[] }[];
};

type Entry = { id: string; slug: string };
type Path = { slug: string; items: { exerciseId: string }[] };

// Como en getCatalog, solo se reciben ejercicios y versiones Python publicados.
// El manifiesto es público y no contiene plantillas, pruebas ni referencias privadas.
export function projectPythonEdition(edition: PythonEdition, published: Entry[], paths: Path[]) {
  const ids = new Map(published.map(entry => [entry.slug, entry.id]));
  const steps = edition.modules.flatMap(module => module.steps);
  const present = steps.filter(step => ids.has(step.slug)).length;
  if (!present) {
    return {
      active: null, catalog: orderLanguageCatalog(published, "python"),
      paths: languagePaths(paths, published, "python"),
    };
  }
  if (present !== steps.length || pythonCurriculumSlugs.some(slug => ids.has(slug))) {
    throw new Error("Publicación Python incompleta o con dos ediciones activas.");
  }

  const ordered = steps.map(({ slug }) => ({ slug, id: ids.get(slug)! }));
  const curriculum = new Set(ordered.map(entry => entry.id));
  const custom = published.filter(entry => !curriculum.has(entry.id));
  const extra = new Set(custom.map(entry => entry.id));
  const routes = pathOptions.map(({ slug }) => paths.find(path => path.slug === slug) ?? { slug, items: [] });
  routes.push(...paths.filter(path => !pathOptions.some(option => option.slug === path.slug)));
  return {
    active: { id: edition.id, modules: edition.modules }, catalog: [...ordered, ...custom],
    paths: routes.map(path => ({
      ...path,
      items: [
        ...edition.modules.filter(module => module.path === path.slug)
          .flatMap(module => module.steps.map(step => ({ exerciseId: ids.get(step.slug)! }))),
        ...path.items.filter(item => extra.has(item.exerciseId)),
      ],
    })),
  };
}

// Un antecedente editorial se vincula a una práctica concreta de la edición.
// Los diagnósticos y los intentos sin aprobar no son evidencia de esa decisión.
export function hasPracticeEvidence(
  projection: ReturnType<typeof projectPythonEdition>,
  reference: { edition: string; requires: { slug: string; skill: string }[] },
  userId: string,
  progress: readonly { userId: string; exerciseId: string; language: string; firstPassedAt: Date | null }[],
) {
  if (projection.active?.id !== reference.edition || !reference.requires.length) return false;
  const skills = new Map(projection.active.modules.flatMap(module => module.steps.map(step => [step.slug, step.skill] as const)));
  const solved = new Set(progress.filter(row => row.userId === userId && row.language === "python" && row.firstPassedAt)
    .map(row => row.exerciseId));
  const practiced = new Set(projection.catalog.filter(entry => solved.has(entry.id)).map(entry => entry.slug));
  return reference.requires.every(({ slug, skill }) => skills.get(slug) === skill && practiced.has(slug));
}
