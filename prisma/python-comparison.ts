import { isDeepStrictEqual } from "node:util";
import { catalogRevisionFingerprint, type VersionContent } from "./editorial-revision";
import type { Bundle } from "./python-transition";

function index({ release, sources }: Bundle) {
  const steps = release.modules.flatMap(unit => unit.steps.map((step, position) => ({
    ...step, path: unit.path, module: unit.slug, position,
  })));
  return new Map(sources.map(({ slug, content, category }, order) =>
    [slug, { ...steps[order], order, category, content }]));
}

// Una revisión humana no puede transferir aprobados a otro juez ni a un
// proyecto con archivos incompatibles. La igualdad de casos tampoco prueba
// por sí sola que se siga pidiendo el mismo razonamiento.
function contract(content: VersionContent) {
  const [variant] = content.variants;
  return {
    runtime: content.runtimeMode, concept: content.conceptRule ?? "", project: variant.project,
    type: variant.typeContract ?? "",
    tests: variant.tests.map(({ input, expected, expectedFiles, expectedPersistence }) =>
      ({ input, expected, expectedFiles, expectedPersistence })),
  };
}

export function compareBundles(before: Bundle | undefined, after: Bundle) {
  const previous: ReturnType<typeof index> = before ? index(before) : new Map();
  const next = index(after);
  const added: string[] = [], revised: string[] = [], moved: string[] = [], retained: string[] = [];
  const retired = [...previous.keys()].filter(slug => !next.has(slug));
  const conflicts: string[] = [];
  const review = after.release.review;
  const same = before?.release.id === after.release.id;
  if (before && !same && review?.from !== before.release.fingerprint) conflicts.push("La revisión no corresponde a la entrega instalada.");
  for (const [slug, item] of next) {
    const prior = previous.get(slug);
    if (!prior) { added.push(slug); continue; }
    if (prior.order !== item.order || prior.module !== item.module || prior.path !== item.path) moved.push(slug);
    if (prior.category !== item.category || catalogRevisionFingerprint(prior.content) !== catalogRevisionFingerprint(item.content)) revised.push(slug);
    if (prior.skill !== item.skill || !isDeepStrictEqual(contract(prior.content), contract(item.content))) {
      conflicts.push(`${slug}: cambia la habilidad o el contrato. Asigna otra identidad.`);
    } else if (revised.includes(slug) && !review?.equivalent.includes(slug)) {
      conflicts.push(`${slug}: falta revisar la equivalencia.`);
    } else retained.push(slug);
  }
  if (before && !same) {
    for (const slug of retired) if (!review?.retire.includes(slug)) conflicts.push(`${slug}: retirada sin revisar.`);
    if (review?.equivalent.some(slug => !revised.includes(slug)) || review?.retire.some(slug => !retired.includes(slug))) {
      conflicts.push("Hay decisiones de revisión ajenas a los cambios.");
    }
  }
  const changed = new Set([...revised, ...moved, ...added]);
  const dependencies = [...next.values()].filter(({ content }) => {
    const project = content.variants[0].project as { previousStep?: string } | undefined;
    return content.prerequisiteSlugs.some(id => changed.has(id)) || (project?.previousStep && changed.has(project.previousStep));
  }).map(item => item.slug);
  const paths = [...new Set([...next.values()].map(item => item.path))].map(path => {
    const steps = [...next.values()].filter(item => item.path === path);
    return { path, before: [...previous.values()].filter(item => item.path === path).length,
      after: steps.length, retained: steps.filter(item => retained.includes(item.slug)).length };
  });
  const modules = after.release.structure?.modules.filter(unit => !isDeepStrictEqual(unit,
    before?.release.structure?.modules.find(block => block.slug === unit.slug))).map(unit => unit.slug) ?? [];
  const retiredModules = before?.release.modules.filter(unit => !after.release.modules.some(block => block.slug === unit.slug))
    .map(unit => unit.slug) ?? [];
  return { added, revised, moved, retired, retained, dependencies, paths, modules, retiredModules, conflicts };
}
