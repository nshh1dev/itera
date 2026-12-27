import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { Prisma, type PrismaClient } from "../../src/generated/prisma/client";
import { logicSources } from "../../content/python/exercises/python-logic-edition";
import { archivedPython } from "../../prisma/python-archive";
import type { VersionContent } from "../../prisma/editorial-revision";
import { knownPythonReleases, pythonReleaseFingerprint } from "../../prisma/python-releases";
import { inspectPythonTransition, planPythonActivation, planPythonDrafts, pythonEditionFingerprint } from "../../prisma/python-transition";
import { hasPracticeEvidence, projectPythonEdition } from "../../src/lib/python-edition";
import { pathOptions } from "../../src/lib/path-navigation";
import { logicSnapshot, prepareLogicEdition, activateLogicEdition } from "../../prisma/python-logic-install";
import { baseline, extension } from "../support/catalog-update";
import { structures } from "../../content/python/curriculum/python-logic-curriculum";
import { originalContent } from "../../prisma/python-transition";
import { publishedStructure } from "../../src/lib/python-curriculum";
import { logicMilestone, practicePaths, officialCatalog } from "../../src/lib/language-curriculum";
import { afterPassing } from "../../src/lib/learning-paths";
import { checkedProfilePaths, profilePaths } from "../../scripts/dev-users-data";
import { lessonText } from "../../src/lib/lesson-language";
import { resolveConcepts, validateMaterials } from "../../prisma/python-material";
import { compareBundles } from "../../prisma/python-comparison";

type Version = VersionContent & { id: string; number: number; published: boolean };
type Exercise = { id: string; slug: string; category: string; order: number; published: boolean; versions: Version[] };
type CreateVersion = Omit<Version, "id" | "variants"> & { variants: { create: (Omit<VersionContent["variants"][number], "tests"> & { tests: { create: VersionContent["variants"][number]["tests"] } })[] } };
const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value, (_key, value) => value === Prisma.JsonNull ? null : value));

// Doble transaccional: prueba contratos del importador, no PostgreSQL ni Piston.
function memoryDatabase() {
  let rows: Exercise[] = [];
  let failCopy = false;
  const paths = new Map<string, string[]>();
  let next = 1000;
  const version = (data: CreateVersion): Version => clone({ ...data, id: `v${next++}`, variants: data.variants.create.map(variant => ({ ...variant, tests: variant.tests.create })) });
  const connection = () => ({
    $executeRaw: async (sql: TemplateStringsArray) => {
      if (failCopy && sql.join("").includes('INSERT INTO "Draft"')) throw new Error("Interrupción al copiar");
      return 1;
    },
    learningPath: {
      upsert: async ({ create, update }: { create: { slug: string; items: { create: { exerciseId: string }[] } }; update: unknown }) => {
        assert.deepEqual(update, {});
        if (!paths.has(create.slug)) paths.set(create.slug, create.items.create.map(item => item.exerciseId));
      },
    },
    exercise: {
      findMany: async () => clone(rows),
      create: async ({ data }: { data: Omit<Exercise, "id" | "versions"> & { versions: { create: CreateVersion } } }) => {
        const row = { ...data, id: `e${next++}`, versions: [version(data.versions.create)] };
        rows.push(row);
        return row;
      },
      update: async ({ where, data }: { where: { id: string }; data: Partial<Exercise> }) => Object.assign(rows.find(row => row.id === where.id)!, data),
      updateMany: async ({ where, data }: { where: { id: { in: string[] } }; data: Partial<Exercise> }) => {
        for (const row of rows) if (where.id.in.includes(row.id)) Object.assign(row, data);
      },
    },
    exerciseVersion: {
      create: async ({ data }: { data: CreateVersion & { exerciseId: string } }) => {
        const row = rows.find(item => item.id === data.exerciseId)!;
        row.versions.unshift(version(data));
      },
      update: async ({ where, data }: { where: { id: string }; data: Partial<Version> }) => Object.assign(rows.flatMap(row => row.versions).find(version => version.id === where.id)!, data),
      updateMany: async ({ where, data }: { where: { id: { in: string[] } }; data: Partial<Version> }) => {
        for (const version of rows.flatMap(row => row.versions)) if (where.id.in.includes(version.id)) Object.assign(version, data);
      },
    },
  });
  const db = {
    ...connection(),
    $transaction: async <T,>(operation: (tx: ReturnType<typeof connection>) => Promise<T>) => {
      const before = clone(rows);
      try { return await operation(connection()); }
      catch (error) { rows = before; throw error; }
    },
  } as unknown as PrismaClient;
  return { db, paths, rows: () => rows, interrupt: (value: boolean) => { failCopy = value; } };
}

test("Fase 3 · 55/55 → 55/60 → 60/60, dos cuentas, archivo, revisiones y repetición", async () => {
  const next = extension();
  const releases = [baseline, next];
  const memory = memoryDatabase();
  const { db, paths, rows } = memory;
  await prepareLogicEdition(db);
  await activateLogicEdition(db, (await logicSnapshot(db)).checked);
  const route = paths.get("desde-cero")!;
  const ana = new Set(route);
  const archived = rows().find(row => row.slug === next.release.review!.retire[0])!;
  ana.add(archived.id);
  const bea = new Set(route.slice(0, 1));
  const attempts = rows().map(row => row.versions[0].id);
  const published = (account: Set<string>) => rows().filter(row => row.published).map(row =>
    ({ ...row, solved: account.has(row.id), title: row.versions.find(v => v.published)!.title }));
  const path = { slug: "desde-cero", items: route.map(exerciseId => ({ exerciseId })) };
  const view = (account: Set<string>) => {
    const catalog = published(account);
    const ids = practicePaths([path], catalog, "python")[0].items;
    const items = ids.map(item => catalog.find(e => e.id === item.exerciseId)!);
    return [items.filter(item => item.solved).length, items.length];
  };
  structures.push(next.release.structure!);
  try {
    assert.deepEqual(view(ana), [55, 55]);
    assert.equal(publishedStructure([...published(ana), { slug: next.sources[0].slug }])?.id, baseline.release.id);
    assert.equal(await prepareLogicEdition(db, releases), 8);
    assert.equal(await prepareLogicEdition(db, releases), 0);
    assert.deepEqual(view(ana), [55, 55]);
    const { checked } = await logicSnapshot(db, releases);
    assert.equal(checked.changes.retained.length, 294);
    assert.equal(checked.changes.revised.length, 2);
    assert.equal(checked.changes.moved.length, 294);
    assert.equal(checked.changes.added.length, 6);
    assert.equal(checked.changes.retired.length, 1);
    const pending = rows().find(row => !row.published)!;
    pending.versions[0].title += " local";
    await assert.rejects(activateLogicEdition(db, checked, releases), /colisión/);
    assert.deepEqual(view(ana), [55, 55]);
    rows().find(row => row.slug === pending.slug)!.versions[0].title = pending.versions[0].title.slice(0, -6);
    memory.interrupt(true);
    await assert.rejects(activateLogicEdition(db, checked, releases), /Interrupción al copiar/);
    assert.deepEqual(view(ana), [55, 55]);
    assert.equal(rows().filter(row => row.published).length, 295);
    memory.interrupt(false);
    await activateLogicEdition(db, checked, releases);
    assert.deepEqual(view(ana), [55, 60]);
    assert.deepEqual(view(bea), [1, 60]);
    const catalog = published(ana);
    const structure = publishedStructure(catalog)!;
    assert.equal(structure.modules[0].title, next.release.structure!.modules[0].title);
    assert.equal(structure.id, next.release.id);
    const sequence = structure.modules.filter(unit => unit.path === path.slug).flatMap(unit => unit.slugs);
    assert.ok(afterPassing(sequence.at(-1)!, sequence, catalog, "python")?.href.includes(sequence[0]));
    assert.equal(logicMilestone(catalog), undefined);
    const stored = profilePaths(false).map(item => ({ slug: item.slug, items: item.slugs.map(slug => ({ exercise: { slug } })) }));
    assert.deepEqual(checkedProfilePaths(new Set(catalog.map(row => row.slug)), stored, false, structure.id)[0].slugs, sequence);
    for (const slug of sequence.slice(0, 5)) ana.add(catalog.find(row => row.slug === slug)!.id);
    assert.deepEqual(view(ana), [60, 60]);
    assert.deepEqual(view(bea), [1, 60]);
    assert.equal(rows().find(row => row.slug === checked.changes.retired[0])!.published, false);
    assert.ok(ana.has(archived.id));
    assert.equal(catalog.some(item => item.id === archived.id), false);
    assert.equal(catalog.find(row => row.slug === "ensayo-otra-logica")!.solved, false);
    assert.ok(attempts.every(id => rows().some(row => row.versions.some(v => v.id === id))));
    assert.equal(await prepareLogicEdition(db, releases), 0);
    await activateLogicEdition(db, (await logicSnapshot(db, releases)).checked, releases);
    assert.equal(rows().length, 301);
    assert.equal(officialCatalog([...catalog, { ...catalog[0], slug: "personalizado", catalogEdition: undefined }]).length, 300);
  } finally { structures.pop(); }
});

test("Fase 3 · una instalación original de 295 mantiene su huella y rechaza cambios sin revisar", () => {
  const original = logicSources.map(({ slug, category, content }, i) => ({
    id: slug, slug, category, published: true,
    versions: [{ ...originalContent(content), id: `v${i}`, number: 1, published: true }],
  }));
  const old = original.map(row => ({ ...row, content: row.versions[0] }));
  const { id, modules } = baseline.release;
  assert.equal(pythonEditionFingerprint({ id, modules }, old), "c8a727940e4fc7a52b97ea22a37fd4b2c0578271893101cba1d52a48e50297ef");
  assert.equal(inspectPythonTransition(baseline.release, logicSources, original).active, true);
  const { release, sources } = extension();
  release.review!.equivalent = [];
  release.modules[0].steps[5].skill = "otra-habilidad";
  release.fingerprint = pythonEditionFingerprint(release, sources);
  const preview = inspectPythonTransition(release, sources, original, [baseline]);
  assert.match(preview.changes.conflicts.join(" "), /otra identidad.*equivalencia/);
  assert.throws(() => planPythonDrafts(release, sources, original, [baseline]), /otra identidad/);
  original[0].versions[0].title += " local";
  assert.throws(() => inspectPythonTransition(release, sources, original, [baseline]), /colisión/);
});

test("Fase 3 · una aprobación textual no puede convalidar cambios de juez ni de archivos", () => {
  const next = extension();
  const source = (id: string) => next.sources.find(item => item.slug === id)!.content;
  const [plain, project] = next.release.review!.equivalent;
  source(plain).variants[0].tests[0].expected = "otro resultado";
  source(project).variants[0].project = { entrypoint: "otro.py" };
  const panels = "python-logica-a03-2";
  source(panels).conceptRule = "";
  next.release.review!.equivalent.push(panels);
  const diff = compareBundles(baseline, next);
  for (const slug of [plain, project, panels]) {
    assert.equal(diff.retained.includes(slug), false);
    assert.ok(diff.conflicts.some(error => error.startsWith(slug) && error.includes("otra identidad")));
  }
});

test("Fase 3 · teoría explícita, ejemplos públicos y conceptos del banco sin soluciones", () => {
  validateMaterials([baseline]);
  const text = "Consigna\n\nAntes de resolver:\nEste encabezado es parte de la consigna.";
  assert.deepEqual(lessonText(text, "Teoría", true), { statement: text, theory: "Teoría" });
  assert.equal(lessonText(text, null, true).statement, "Consigna");
  const [concept] = resolveConcepts(baseline, [logicSources[0].slug]);
  assert.deepEqual(Object.keys(concept.example), ["input", "expected"]);
  assert.ok(concept.explanation && !("solution" in concept) && !("tests" in concept));
  assert.throws(() => resolveConcepts(baseline, ["desconocido"]), /falta un concepto/);
});

// El contenido de prueba no constituye una entrega instalable. Solo el doble de
// esta prueba reconoce su huella. El código de producción no admite excepciones.
function previousRows(): Exercise[] {
  return archivedPython.map(([slug, category], index) => ({
    slug, category, id: 'anterior-' + index, order: index, published: true,
    versions: [{ ...clone(logicSources[0].content), id: 'previa-' + index, number: 1, published: true }],
  }));
}

function previousInstallation(t: TestContext) {
  const memory = memoryDatabase();
  const rows = previousRows();
  const fingerprint = pythonReleaseFingerprint(rows.map(row => ({ slug: row.slug, content: row.versions[0] })));
  assert.equal(knownPythonReleases.has(fingerprint), false);
  t.mock.method(knownPythonReleases, "has", (value: string) => value === fingerprint);
  memory.rows().push(...rows);
  memory.paths.set('desde-cero', rows.map(row => row.id));
  return memory;
}

test("L8: una base nueva solo recibe las 295 actividades de lógica en el orden de las cuatro rutas", async () => {
  const { db, rows, paths } = memoryDatabase();
  rows().length = 0;
  assert.equal(await prepareLogicEdition(db), 295);
  assert.equal(await prepareLogicEdition(db), 0);
  assert.equal(paths.size, 0);
  assert.ok(rows().every(row => !row.published && !row.versions[0].published));
  const { checked } = await logicSnapshot(db);
  assert.equal(checked.legacy, null);
  await activateLogicEdition(db, checked);
  assert.equal(await prepareLogicEdition(db), 0);
  assert.equal(rows().length, 295);
  assert.ok(rows().every(row => row.published && row.versions[0].published));
  assert.deepEqual([...paths.values()].map(ids => ids.length), [55, 68, 72, 100]);
  assert.deepEqual([...paths.values()].flat(), checked.target.map(item => item.id));
});

test("las 224 identidades anteriores se archivan intactas al publicar las 295 nuevas", async t => {
  const { db, rows } = previousInstallation(t);
  const before = clone(rows());
  assert.equal(before.length, 224);
  assert.equal(await prepareLogicEdition(db), 295);
  const { checked } = await logicSnapshot(db);
  const last = rows().at(-1)!;
  const original = last.versions[0].title;
  last.versions[0].title = "Edición local";
  await assert.rejects(activateLogicEdition(db, checked), /borrador distinto/);
  assert.deepEqual(rows().filter(row => row.published), before);
  rows().at(-1)!.versions[0].title = original;
  await activateLogicEdition(db, checked);
  assert.deepEqual(rows().filter(row => !row.published), before.map(row => ({ ...row, published: false })));
  assert.equal(rows().filter(row => row.published && row.versions[0].published).length, 295);
});

// L2 usa una edición ficticia mínima. No da identidad de publicación al piloto.
function fixture() {
  const sources = pathOptions.map(({ level }, index) => ({
    slug: `ensayo-reto-${index}`, category: "Fundamentos",
    content: { ...clone(logicSources[0].content), level, prerequisiteSlugs: index ? [`ensayo-reto-${index - 1}`] : [] },
  }));
  const edition = {
    id: "ensayo",
    modules: pathOptions.map(({ slug }, index) => ({
      slug: `ensayo-modulo-${index}`, path: slug, steps: [{ slug: sources[index].slug, skill: `decision-${index}` }],
    })),
  };
  const release = { ...edition, fingerprint: pythonEditionFingerprint(edition, sources) };
  const drafts: Exercise[] = sources.map(({ slug, category, content }, index) => ({
    slug, category, id: `nuevo-${index}`, order: index, published: false,
    versions: [{ ...clone(content), id: `revision-${index}`, number: 1, published: false }],
  }));
  const inspect = (rows: Exercise[]) => inspectPythonTransition(release, sources, rows);
  const project = (rows: Exercise[], paths = new Map<string, string[]>()) => projectPythonEdition(release,
    rows.filter(row => row.published && row.versions.some(version => version.published &&
      version.variants.some(variant => variant.language === "python"))).map(({ id, slug }) => ({ id, slug })),
    [...paths].map(([slug, ids]) => ({ slug, items: ids.map(exerciseId => ({ exerciseId })) })),
  );
  return { sources, release, drafts, inspect, project };
}

// Solo el doble aplica el plan. La segunda lectura y todas las escrituras
// comparten transacción, incluso si se interrumpe después de archivar.
function rehearse(memory: ReturnType<typeof memoryDatabase>, batch: ReturnType<typeof fixture>,
  checked: ReturnType<typeof inspectPythonTransition>, interrupt = false) {
  return memory.db.$transaction(async tx => {
    const plan = planPythonActivation(checked, batch.inspect(memory.rows()));
    for (const id of plan.archive) await tx.exercise.update({ where: { id }, data: { published: false } });
    if (interrupt) throw new Error("Activación interrumpida");
    for (const { id, versionId } of plan.publish) {
      await tx.exerciseVersion.update({ where: { id: versionId }, data: { published: true } });
      await tx.exercise.update({ where: { id }, data: { published: true } });
    }
    return plan;
  });
}

test("L2: preparar, interrumpir y repetir conserva el recorrido, el archivo y los datos personalizados", async t => {
  const memory = previousInstallation(t);
  const previous = clone(memory.rows());
  const custom = { ...clone(previous[0]), slug: "logica-local", id: "local" };
  custom.versions = [{ ...custom.versions[0], id: "version-local" }];
  memory.rows().push(clone(custom));
  memory.paths.get("desde-cero")!.push(custom.id);
  const batch = fixture();
  const project = () => batch.project(memory.rows(), memory.paths);
  const before = project();
  assert.equal(before.catalog.length, 225);
  assert.equal(before.catalog[0].slug, archivedPython[0][0]);
  assert.equal(before.active, null);
  const prepare = () => planPythonDrafts(batch.release, batch.sources, memory.rows());
  const initial = prepare();
  assert.equal(initial.length, 4);
  await memory.db.exercise.create({ data: initial[0] });
  assert.deepEqual(project(), before);
  const partial = batch.inspect(memory.rows());
  assert.equal(partial.changes.paths.reduce((total, path) => total + path.before, 0), 224);
  assert.equal(partial.changes.retired.length, 224);
  assert.equal(partial.missing.length, 3);
  assert.throws(() => planPythonActivation(partial, partial), /incompleta/);
  for (const data of prepare().reverse()) await memory.db.exercise.create({ data });
  assert.deepEqual(prepare(), []);
  const checked = batch.inspect(memory.rows());
  assert.deepEqual(checked.missing, []);
  assert.deepEqual(project(), before);
  await assert.rejects(rehearse(memory, batch, checked, true), /interrumpida/);
  assert.deepEqual(project(), before);
  const plan = await rehearse(memory, batch, checked);
  assert.equal(plan.archive.length, 224);
  assert.equal(plan.publish.length, 4);
  assert.deepEqual(memory.rows().slice(0, 224), previous.map(row => ({ ...row, published: false })));
  assert.deepEqual(memory.rows().find(row => row.id === custom.id), custom);
  const after = project();
  assert.equal(after.active?.id, "ensayo");
  assert.deepEqual(after.catalog.map(entry => entry.slug), [...batch.sources.map(entry => entry.slug), custom.slug]);
  const [a, b, c, d] = plan.publish.map(entry => entry.id);
  assert.deepEqual(after.paths.map(path => path.items.map(item => item.exerciseId)), [[a, "local"], [b], [c], [d]]);
  // Un envío de una pestaña anterior puede terminar después del cambio.
  const late = { userId: "ana", language: "python", exerciseId: previous[0].id, firstPassedAt: new Date() };
  assert.equal(memory.rows().find(row => row.id === late.exerciseId)?.published, false);
  assert.equal(hasPracticeEvidence(after, { edition: "ensayo", requires: batch.release.modules[0].steps }, "ana", [late]), false);
  assert.equal(after.catalog.some(entry => entry.id === late.exerciseId), false);
  const done = batch.inspect(memory.rows());
  assert.deepEqual(await rehearse(memory, batch, done), { archive: [], publish: [] });
});

test("L2: una identidad local, una revisión ajena o una mezcla detienen el cambio sin sobrescribirlas", () => {
  const { drafts, inspect, project } = fixture();
  const previous = previousRows();
  assert.throws(() => inspect(previous.slice(1)), /incompleta/);
  assert.throws(() => inspect(previous), /cambios locales/);
  const local = { ...clone(previous[0].versions[0]), id: "compartida", number: 0 };
  local.variants.push({ ...local.variants[0], language: "javascript", starter: "cambio local" });
  previous[0].versions.push(local);
  assert.throws(() => inspect(previous), /compartida desconocida/);
  previous[0].versions.pop();
  previous[0].versions[0].published = false;
  assert.throws(() => inspect(previous), /borrador pendiente/);
  previous[0].versions[0].published = true;
  previous[0].versions[0].description = "Modificación local";
  assert.throws(() => inspect(previous), /cambios locales/);
  const checked = inspect(drafts);
  drafts[0].versions[0].id = "otra-revision";
  assert.throws(() => planPythonActivation(checked, inspect(drafts)), /cambió/);
  drafts[0].versions[0].description = "Conservar este borrador editorial";
  assert.throws(() => inspect(drafts), /colisión/);
  drafts[1].published = drafts[1].versions[0].published = true;
  assert.throws(() => project(drafts), /incompleta/);
  assert.throws(() => project([...previous, ...drafts]), /dos ediciones/);
});

test("L2: el manifiesto rechaza identidades recicladas, pasos ausentes y requisitos de otra edición", () => {
  const { release, sources, inspect } = fixture();
  assert.throws(() => inspectPythonTransition(release, sources.slice(0, 3), []), /incompleta/);
  const first = release.modules[0];
  const initial = clone(first);
  first.slug = "instrucciones";
  assert.throws(() => inspect([]), /módulo repetido/);
  first.slug = initial.slug;
  first.steps[0].slug = "python-constante";
  assert.throws(() => inspect([]), /reutilizada/);
  first.steps[0].slug = initial.steps[0].slug;
  first.steps[0].skill = "habilidad-distinta";
  assert.throws(() => inspect([]), /entrega aprobada/);
  first.steps[0].skill = initial.steps[0].skill;
  sources[1].content.prerequisiteSlugs = ["logica-saludo"];
  assert.throws(() => inspect([]), /antecedente/);
  sources[1].content.prerequisiteSlugs = [];
  assert.throws(() => inspect([]), /entrega aprobada/);
});

test("L2: instalación limpia y evidencia de práctica por edición, ejercicio, habilidad, lenguaje y cuenta", async () => {
  const memory = memoryDatabase();
  const batch = fixture();
  memory.rows().length = 0;
  memory.rows().push(...batch.drafts);
  const reference = { edition: batch.release.id, requires: batch.release.modules.slice(0, 2).flatMap(module => module.steps) };
  const passed = { userId: "ana", exerciseId: "nuevo-0", language: "python", firstPassedAt: new Date() };
  const second = { ...passed, exerciseId: "nuevo-1" };
  assert.equal(hasPracticeEvidence(batch.project(memory.rows()), reference, "ana", [passed, second]), false);
  const plan = await rehearse(memory, batch, batch.inspect(memory.rows()));
  assert.deepEqual(plan.archive, []);
  const active = batch.project(memory.rows());
  assert.equal(active.paths.length, 4);
  assert.deepEqual(active.paths.flatMap(path => path.items.map(item => item.exerciseId)), active.catalog.map(item => item.id));
  for (const other of [{ exerciseId: "anterior" }, { userId: "otra" }, { language: "javascript" }, { firstPassedAt: null }]) {
    assert.equal(hasPracticeEvidence(active, reference, "ana", [passed, { ...second, ...other }]), false);
  }
  assert.equal(hasPracticeEvidence(active, { ...reference, edition: "anterior" }, "ana", [passed, second]), false);
  assert.equal(hasPracticeEvidence(active, { ...reference, requires: [{ slug: "ensayo-reto-0", skill: "otra" }] }, "ana", [passed]), false);
  assert.equal(hasPracticeEvidence(active, reference, "ana", [passed, second]), true);
});
