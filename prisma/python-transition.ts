import { createHash } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { editorialSchema, publicationMetadataSchema } from "../src/lib/editorial";
import { pathOptions } from "../src/lib/path-navigation";
import { pythonCurriculumUnits } from "../src/lib/python-curriculum";
import type { PythonEdition } from "../src/lib/python-edition";
import { catalogRevisionFingerprint, seedVersionContent, type VersionContent } from "./editorial-revision";
import { logicExercises } from "../content/legacy/shared/logic-content";
import { pythonCatalog } from "../content/legacy/python/python-content";
import { pythonDraft } from "./python-install";
import { knownPythonReleases, pythonReleaseFingerprint } from "./python-releases";

type Source = { slug: string; category: string; content: VersionContent };
type Version = Parameters<typeof catalogRevisionFingerprint>[0] & { id: string; number: number; published: boolean };
type Installed = { id: string; slug: string; published: boolean; category: string; versions: Version[] };
export type PythonRelease = PythonEdition & { fingerprint: string };

// La huella histórica cubre el contenido por slug, independientemente del orden.
// La nueva entrega también fija el orden, las categorías y la decisión que acredita cada paso.
export function pythonEditionFingerprint(edition: PythonEdition, sources: readonly Source[]) {
  const sequence = edition.modules.map(unit => [unit.slug, unit.path, unit.steps.map(step => [step.slug, step.skill])]);
  const categories = sources.map(source => [source.slug, source.category]);
  return createHash("sha256").update(JSON.stringify([edition.id, sequence, categories, pythonReleaseFingerprint(sources)])).digest("hex");
}

// El manifiesto aprobado es independiente del lote recibido. No deducir que
// una edición está completa a partir del número de borradores encontrados.
function validateRelease(release: PythonRelease, sources: readonly Source[]) {
  editorialSchema.shape.slug.parse(release.id);
  const modules = new Set(pythonCurriculumUnits.map(unit => unit.slug));
  const reserved = new Set(pythonCatalog.map(entry => entry.slug));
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
  const rows = pythonCatalog.flatMap(({ slug, category }) => {
    const row = bySlug.get(slug);
    if (!row) return [];
    if (row.category !== category || !row.versions.length || row.versions.some(version => !version.published)) {
      throw new Error(`${slug}: edición local o borrador pendiente.`);
    }
    const versions = [...row.versions].sort((a, b) => b.number - a.number);
    const latest = versions[0];
    if (!latest.variants.some(variant => variant.language === "python")) throw new Error(`${slug}: falta la revisión Python.`);
    const shared = versions.find(version => version.variants.some(variant => variant.language !== "python"));
    if (shared) {
      const seed = logicExercises.find(entry => entry.slug === slug);
      if (!seed || catalogRevisionFingerprint(shared) !== catalogRevisionFingerprint(seedVersionContent(seed))) {
        throw new Error(`${slug}: revisión compartida desconocida.`);
      }
    }
    return [{ slug, id: row.id, published: row.published, versionId: latest.id, sharedId: shared?.id,
      content: { ...latest, variants: latest.variants.filter(variant => variant.language === "python") } }];
  });
  if (!rows.length) return null;
  const fingerprint = pythonReleaseFingerprint(rows);
  if (rows.length !== pythonCatalog.length || !knownPythonReleases.includes(fingerprint) ||
      rows.some(row => row.published !== rows[0].published)) {
    throw new Error("La edición anterior está incompleta o contiene cambios locales.");
  }
  return { fingerprint, published: rows[0].published, entries: rows.map(({ slug, id, versionId, sharedId }) => ({ slug, id, versionId, sharedId })) };
}

// L2 calcula los cambios sobre una lectura completa, sin cliente de base de
// datos ni permisos de publicación. Las únicas altas posibles son borradores.
export function inspectPythonTransition(release: PythonRelease, sources: readonly Source[], installed: readonly Installed[]) {
  validateRelease(release, sources);
  const bySlug = new Map(installed.map(row => [row.slug, row]));
  if (bySlug.size !== installed.length || new Set(installed.map(row => row.id)).size !== installed.length) {
    throw new Error("Identidades duplicadas en la instalación.");
  }
  const legacy = legacySnapshot(bySlug);
  const missing: string[] = [];
  const target = sources.flatMap(({ slug, category, content }) => {
    const row = bySlug.get(slug);
    if (!row) {
      missing.push(slug);
      return [];
    }
    const [version] = row.versions;
    if (row.category !== category || row.versions.length !== 1 || version.number !== 1 ||
        row.published !== version.published || catalogRevisionFingerprint(version) !== catalogRevisionFingerprint(content)) {
      throw new Error(`${slug}: colisión o borrador distinto.`);
    }
    return [{ slug, category, id: row.id, versionId: version.id, published: row.published }];
  });
  const active = target.some(entry => entry.published);
  if (active && (missing.length || target.some(entry => !entry.published) || legacy?.published)) {
    throw new Error("Publicación incompleta o mezclada con la anterior.");
  }
  if (!active && legacy && !legacy.published) throw new Error("La edición anterior ya estaba retirada.");
  return { release: structuredClone(release), missing, legacy, target, active };
}

export function planPythonDrafts(release: PythonRelease, sources: readonly Source[], installed: readonly Installed[]) {
  const { missing } = inspectPythonTransition(release, sources, installed);
  return sources.flatMap((entry, order) => missing.includes(entry.slug) ? [pythonDraft(entry, order)] : []);
}

// Comparar con una segunda lectura antes de calcular las dos partes del cambio
// atómico. Nunca retirar por prefijo ni cambiar versiones o datos de alumnos.
export function planPythonActivation(
  checked: ReturnType<typeof inspectPythonTransition>,
  current: ReturnType<typeof inspectPythonTransition>,
) {
  if (checked.missing.length || current.missing.length) throw new Error("Preparación incompleta.");
  if (!isDeepStrictEqual(checked, current)) throw new Error("La instalación cambió durante la validación.");
  if (current.active) return { archive: [], publish: [] };
  return {
    archive: current.legacy?.entries.map(entry => entry.id) ?? [],
    publish: current.target.map(({ id, versionId }) => ({ id, versionId })),
  };
}
