import { createHash } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { editorialSchema, publicationMetadataSchema } from "../src/lib/editorial";
import { pathOptions } from "../src/lib/path-navigation";
import { pythonCurriculumUnits } from "../src/lib/python-curriculum";
import { logicV1, type LogicStructure } from "../content/python/curriculum/python-logic-curriculum";
import { validateProjectDefinition, validateProjectSolution } from "../src/lib/project";
import type { PythonEdition } from "../src/lib/python-edition";
import { catalogRevisionFingerprint, type VersionContent } from "./editorial-revision";
import { archivedPython } from "./python-archive";
import { compareBundles } from "./python-comparison";
import { pythonDraft } from "./python-install";
import { knownPythonReleases, pythonReleaseFingerprint } from "./python-releases";

export type Source = { slug: string; category: string; content: VersionContent };
type Version = Parameters<typeof catalogRevisionFingerprint>[0] & { id: string; number: number; published: boolean };
type Installed = { id: string; slug: string; catalogEdition?: string | null; published: boolean; category: string; versions: Version[] };
export type PythonRelease = PythonEdition & {
  fingerprint: string;
  structure?: LogicStructure;
  review?: { from: string; equivalent: string[]; retire: string[] };
};
export type Bundle = { release: PythonRelease; sources: readonly Source[] };

// Los archivos de fichas se pueden ordenar por tema. Solo el manifiesto
// público establece la posición del módulo y de cada identidad.
export function assembleEdition(structure: LogicStructure, entries: readonly (Source & { skill: string })[],
  review: NonNullable<PythonRelease["review"]>, fingerprint: string): Bundle {
  const bySlug = new Map(entries.map(entry => [entry.slug, entry]));
  const sources: Source[] = [];
  const modules = structure.modules.map(({ slug, path, slugs }) => ({
    slug, path, steps: slugs.map(id => {
      const entry = bySlug.get(id);
      if (!entry) throw new Error(`${id}: falta la ficha o aparece dos veces.`);
      bySlug.delete(id);
      sources.push({ slug: id, category: entry.category, content: entry.content });
      return { slug: id, skill: entry.skill };
    }),
  }));
  if (bySlug.size || sources.length !== entries.length) throw new Error("Fichas repetidas o fuera del recorrido.");
  return { sources, release: { id: structure.id, modules, structure, review, fingerprint } };
}

// La huella histórica cubre el contenido por slug, independientemente del orden.
// La nueva entrega también fija el orden, las categorías y la decisión que acredita cada paso.
export function pythonEditionFingerprint(edition: Omit<PythonRelease, "fingerprint">, sources: readonly Source[]) {
  const sequence = edition.modules.map(unit => [unit.slug, unit.path, unit.steps.map(step => [step.slug, step.skill])]);
  const categories = sources.map(source => [source.slug, source.category]);
  const metadata = edition.structure ? [edition.structure, edition.review] : [];
  return createHash("sha256").update(JSON.stringify([edition.id, sequence, categories, pythonReleaseFingerprint(sources), ...metadata])).digest("hex");
}

// El manifiesto aprobado es independiente del lote recibido. No deducir que
// una edición está completa a partir del número de borradores encontrados.
function validateRelease(release: PythonRelease, sources: readonly Source[]) {
  editorialSchema.shape.slug.parse(release.id);
  const structure = release.structure;
  if (structure) {
    const layout = structure.modules.map(({ slug, path, slugs }) => ({ slug, path, slugs }));
    if (structure.id !== release.id || !isDeepStrictEqual(layout, release.modules.map(({ slug, path, steps }) =>
      ({ slug, path, slugs: steps.map(step => step.slug) })))) throw new Error("La estructura pública difiere del manifiesto.");
    for (const [i, path] of pathOptions.entries()) {
      const ids = structure.diagnostics[path.level];
      if (!structure.paths[path.slug]?.description.trim() || ids?.length !== 3 || new Set(ids).size !== 3 ||
        ids.some((slug, j) => {
          const item = sources.find(source => source.slug === slug);
          const expected = j === 2 ? pathOptions[i + 1] ?? path : path;
          return item?.content.level !== expected.level || item.content.variants[0]?.project;
        })) throw new Error(`${path.slug}: faltan descripción o ejercicios válidos para el diagnóstico.`);
    }
  }
  const modules = new Set(pythonCurriculumUnits.map(unit => unit.slug));
  const reserved = new Set(archivedPython.map(([slug]) => slug));
  const paths = [...new Set(release.modules.map(module => module.path))];
  if (!isDeepStrictEqual(paths, pathOptions.map(path => path.slug))) throw new Error("Faltan rutas o están desordenadas.");
  const previous = new Set<string>();
  let position = 0;
  let pathOrder = -Infinity;
  for (const unit of release.modules) {
    const path = pathOptions.find(path => path.slug === unit.path)!;
    editorialSchema.shape.slug.parse(unit.slug);
    if (modules.has(unit.slug) || !unit.steps.length || path.order < pathOrder) {
      throw new Error(`${unit.slug}: módulo repetido, vacío o fuera de orden.`);
    }
    pathOrder = path.order;
    modules.add(unit.slug);
    for (const { slug, skill } of unit.steps) {
      if (reserved.has(slug) || previous.has(slug)) throw new Error(`${slug}: identidad de ejercicio reutilizada.`);
      editorialSchema.shape.slug.parse(skill);
      const source = sources[position++];
      if (source?.slug !== slug || source.content.level !== path.level) throw new Error(`${slug}: edición incompleta o desordenada.`);
      const content = source.content;
      const [python] = content.variants;
      if (content.variants.length !== 1 || python.language !== "python") throw new Error(`${slug}: se requiere una variante Python.`);
      if (content.prerequisiteSlugs.some(id => !previous.has(id))) throw new Error(`${slug}: antecedente ajeno o posterior.`);
      if (structure) {
        const block = structure.modules.find(item => item.slug === unit.slug)!;
        if (block.level !== path.level || !block.title.trim() || !block.objective.trim() || !block.question.trim() ||
            !content.theory?.trim() || content.prerequisites.length !== content.prerequisiteSlugs.length ||
            !python.tests.some(test => test.visible) || python.tests.some((test, i) => test.order !== i)) {
          throw new Error(`${slug}: falta material del módulo, concepto o ejemplo público.`);
        }
        if (python.project) {
          const project = validateProjectDefinition(python.project);
          if (project.previousStep && !previous.has(project.previousStep)) throw new Error(`${slug}: proyecto previo inválido.`);
          if (python.alternative) validateProjectSolution(project, python.alternativeFiles);
        }
        if (python.alternativeFiles && (!python.project || !python.alternative)) throw new Error(`${slug}: alternativa sin proyecto.`);
      }
      publicationMetadataSchema.parse(content);
      editorialSchema.parse({
        ...content, slug, category: source.category, python, tests: python.tests,
        projects: { python: python.project }, projectSolutions: { python: python.solutionFiles },
      });
      previous.add(slug);
    }
  }
  if (position !== sources.length || pythonEditionFingerprint(release, sources) !== release.fingerprint) {
    throw new Error("El lote no coincide con la entrega aprobada.");
  }
}

// Exercise.published afecta a todos los lenguajes. Comprobar también las
// variantes compartidas que quedarían fuera de la huella exclusiva de Python.
function legacySnapshot(bySlug: Map<string, Installed>) {
  const rows = archivedPython.flatMap(([slug, category, sharedFingerprint]) => {
    const row = bySlug.get(slug);
    if (!row) return [];
    if (row.category !== category || !row.versions.length || row.versions.some(version => !version.published)) {
      throw new Error(`${slug}: edición local o borrador pendiente.`);
    }
    const versions = [...row.versions].sort((a, b) => b.number - a.number);
    const latest = versions[0];
    if (!latest.variants.some(variant => variant.language === "python")) throw new Error(`${slug}: falta la revisión Python.`);
    const shared = versions.find(version => version.variants.some(variant => variant.language !== "python"));
    if (shared && catalogRevisionFingerprint(shared) !== sharedFingerprint) {
      throw new Error(`${slug}: revisión compartida desconocida.`);
    }
    return [{ slug, id: row.id, published: row.published, versionId: latest.id, sharedId: shared?.id,
      content: { ...latest, variants: latest.variants.filter(variant => variant.language === "python") } }];
  });
  if (!rows.length) return null;
  const fingerprint = pythonReleaseFingerprint(rows);
  if (rows.length !== archivedPython.length || !knownPythonReleases.has(fingerprint) ||
      rows.some(row => row.published !== rows[0].published)) {
    throw new Error("La edición anterior está incompleta o contiene cambios locales.");
  }
  return { fingerprint, published: rows[0].published, entries: rows.map(({ slug, id, versionId, sharedId }) => ({ slug, id, versionId, sharedId })) };
}

// Representación escrita antes de separar teoría y alternativas. Solo se
// reconoce en v1 y por igualdad completa, nunca por título o cantidad.
export function originalContent(content: VersionContent): VersionContent {
  return {
    ...content, statement: `${content.statement}\n\nAntes de resolver:\n${content.theory}`, theory: undefined,
    variants: content.variants.map(v => ({ ...v, alternative: undefined, alternativeFiles: undefined })),
  };
}

function matches(version: Version, source: Source, original: Bundle | undefined) {
  const first = version.number === 1 && version.theory == null && original?.sources.find(item => item.slug === source.slug);
  const compatible = first && catalogRevisionFingerprint(first.content) === catalogRevisionFingerprint(source.content);
  const content = compatible ? originalContent(source.content) : source.content;
  return catalogRevisionFingerprint(version) === catalogRevisionFingerprint(content);
}

export function inspectPythonTransition(release: PythonRelease, sources: readonly Source[], installed: readonly Installed[],
  history: readonly Bundle[] = []) {
  const candidate = { release, sources };
  const bundles = [...history, candidate];
  const original = bundles.find(bundle => bundle.release.id === logicV1.id);
  for (const bundle of bundles) validateRelease(bundle.release, bundle.sources);
  const bySlug = new Map(installed.map(row => [row.slug, row]));
  if (bySlug.size !== installed.length || new Set(installed.map(row => row.id)).size !== installed.length ||
      new Set(bundles.map(item => item.release.id)).size !== bundles.length) throw new Error("Identidades duplicadas en la instalación.");
  const legacy = legacySnapshot(bySlug);
  const known = new Set(bundles.flatMap(bundle => bundle.sources.map(source => source.slug)));
  const managed = installed.filter(row => known.has(row.slug) || row.catalogEdition != null);
  const published = managed.filter(row => row.published);
  const first = published[0];
  const editionId = first && (first.catalogEdition ?? bundles[0].release.id);
  const current = bundles.find(bundle => bundle.release.id === editionId);
  if (published.length && (!current || legacy?.published || current.sources.length !== published.length ||
      published.some(row => (row.catalogEdition ?? null) !== (first.catalogEdition ?? null)))) {
    throw new Error("Publicación incompleta o mezclada con la anterior.");
  }
  if (!current && legacy && !legacy.published) throw new Error("La edición anterior ya estaba retirada.");
  const active = current === candidate;
  const changes = compareBundles(current, candidate);
  if (legacy?.published) {
    changes.retired = legacy.entries.map(row => row.slug);
    changes.retiredModules = pythonCurriculumUnits.map(unit => unit.slug);
    for (const path of changes.paths) {
      path.before = pythonCurriculumUnits.filter(unit => unit.path === path.path).reduce((n, unit) => n + unit.steps.length, 0);
    }
  }
  // Incluso una base vacía debe rechazar identidades recicladas o una
  // decisión de equivalencia que no corresponda a su entrega de origen.
  const retired = new Set<string>();
  for (const [i, prior] of history.entries()) {
    const next = bundles[i + 1];
    const diff = compareBundles(prior, next);
    if (prior !== current || next !== candidate) changes.conflicts.push(...diff.conflicts);
    for (const slug of diff.added) if (retired.has(slug)) changes.conflicts.push(`${slug}: identidad retirada reutilizada.`);
    for (const slug of diff.retired) retired.add(slug);
  }
  const old = new Map(current?.sources.map(entry => [entry.slug, entry]));
  const targetSlugs = new Set(sources.map(entry => entry.slug));
  if (current?.sources.some(item => !bySlug.get(item.slug)?.published)) throw new Error("Publicación incompleta o mezclada.");
  const archive = current ? changes.retired.map(slug => bySlug.get(slug)!.id) : legacy?.entries.map(entry => entry.id) ?? [];
  const base = [];
  for (const row of managed) {
    const prior = old.get(row.slug);
    const live = row.versions.filter(version => version.published);
    if (!prior && !row.published && row.catalogEdition && !targetSlugs.has(row.slug)) {
      const origin = history.find(item => item.release.id === row.catalogEdition);
      const saved = origin?.sources.find(item => item.slug === row.slug);
      if (!saved || live.length !== 1 || row.category !== saved.category || !matches(row.versions[0], saved, original)) {
        throw new Error(`${row.slug}: archivo local desconocido.`);
      }
      continue;
    }
    if (!!prior !== row.published || live.length !== Number(!!prior) || (!prior && (!targetSlugs.has(row.slug) || row.catalogEdition))) {
      throw new Error(`${row.slug}: publicación incompleta o colisión local.`);
    }
    if (prior) {
      const [version] = live;
      if (row.category !== prior.category || !matches(version, prior, original)) throw new Error(`${row.slug}: colisión o borrador distinto.`);
      if (row.versions.length !== version.number + Number(!row.versions[0].published) ||
          row.versions.some((v, i) => v.number !== row.versions.length - i ||
            (v.number < version.number && !history.some(bundle => bundle.sources.some(entry =>
              entry.slug === row.slug && matches(v, entry, original)))))) {
        throw new Error(`${row.slug}: revisión local desconocida.`);
      }
      if (!changes.revised.includes(row.slug) && row.versions[0] !== version) throw new Error(`${row.slug}: borrador pendiente.`);
      base.push({ id: row.id, slug: row.slug, versionId: version.id, number: version.number, digest: catalogRevisionFingerprint(version) });
    }
  }
  const missing: string[] = [];
  const target = sources.flatMap(entry => {
    const { slug, category } = entry;
    const row = bySlug.get(slug);
    const revision = changes.revised.includes(slug);
    if (!row || (revision && row.versions[0].published)) { missing.push(slug); return []; }
    const [version] = row.versions;
    if (!version || (!old.has(slug) && (row.versions.length !== 1 || version.number !== 1 || row.category !== category)) ||
        !matches(version, entry, original)) throw new Error(`${slug}: colisión o borrador distinto.`);
    return [{ slug, category, id: row.id, versionId: version.id, published: version.published, digest: catalogRevisionFingerprint(version) }];
  });
  return { release: structuredClone(release), missing, legacy, target, active, changes, base, archive, editionId };
}

export function requireReviewed(checked: ReturnType<typeof inspectPythonTransition>) {
  if (checked.changes.conflicts.length) throw new Error(checked.changes.conflicts.join(" "));
}

export function planPythonDrafts(release: PythonRelease, sources: readonly Source[], installed: readonly Installed[], history: readonly Bundle[] = []) {
  const checked = inspectPythonTransition(release, sources, installed, history);
  requireReviewed(checked);
  return sources.flatMap((entry, order) => {
    if (!checked.missing.includes(entry.slug)) return [];
    const prior = checked.base.find(row => row.slug === entry.slug);
    return [pythonDraft(entry, order, (prior?.number ?? 0) + 1)];
  });
}

export function planPythonActivation(
  checked: ReturnType<typeof inspectPythonTransition>,
  current: ReturnType<typeof inspectPythonTransition>,
) {
  requireReviewed(current);
  if (checked.missing.length || current.missing.length) throw new Error("Preparación incompleta.");
  if (!isDeepStrictEqual(checked, current)) throw new Error("La instalación cambió durante la validación.");
  if (current.active) return { archive: [], publish: [] };
  return { archive: current.archive, publish: current.target.map(({ id, versionId }) => ({ id, versionId })) };
}
