import { test } from "node:test";
import assert from "node:assert/strict";
import { Prisma, type PrismaClient } from "../../src/generated/prisma/client";
import { logicExercises } from "../../content/legacy/shared/logic-content";
import { seedVersionContent, type VersionContent } from "../../prisma/editorial-revision";
import { preparePythonCatalog, pythonSnapshot, activatePythonCatalog } from "../../prisma/python-install";
import { pythonCatalog } from "../../content/legacy/python/python-content";
import { knownPythonReleases, pythonReleaseFingerprint } from "../../prisma/python-releases";
import { inspectPythonTransition, planPythonActivation, planPythonDrafts, pythonEditionFingerprint } from "../../prisma/python-transition";
import { hasPracticeEvidence, projectPythonEdition } from "../../src/lib/python-edition";
import { pathOptions } from "../../src/lib/path-navigation";
import { logicSnapshot, prepareLogicEdition, activateLogicEdition } from "../../prisma/python-logic-install";

type Version = VersionContent & { id: string; number: number; published: boolean };
type Exercise = { id: string; slug: string; category: string; order: number; published: boolean; versions: Version[] };
type CreateVersion = Omit<Version, "id" | "variants"> & { variants: { create: (Omit<VersionContent["variants"][number], "tests"> & { tests: { create: VersionContent["variants"][number]["tests"] } })[] } };
const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value, (_key, value) => value === Prisma.JsonNull ? null : value));

// Doble transaccional: prueba contratos del importador, no PostgreSQL ni Piston.
function memoryDatabase() {
  let rows: Exercise[] = logicExercises.map((entry, index) => ({
    id: `e${index}`, slug: entry.slug, category: entry.category, order: index, published: true,
    versions: [{ ...clone(seedVersionContent(entry)), id: `v${index}`, number: 1, published: true }],
  }));
  const paths = new Map<string, string[]>();
  let next = 1000;
  const version = (data: CreateVersion): Version => clone({ ...data, id: `v${next++}`, variants: data.variants.create.map(variant => ({ ...variant, tests: variant.tests.create })) });
  const connection = () => ({
    $executeRaw: async () => 1,
    learningPath: {
      upsert: async ({ create, update }: { create: { slug: string; items: { create: { exerciseId: string }[] } }; update: unknown }) => {
        assert.deepEqual(update, {});
        if (!paths.has(create.slug)) paths.set(create.slug, create.items.create.map(item => item.exerciseId));
      },
    },
    exercise: {
      findUnique: async ({ where }: { where: { slug: string } }) => clone(rows.find(row => row.slug === where.slug) ?? null),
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
        const row = rows.find(row => row.id === data.exerciseId)!;
        const item = version(data);
        row.versions.unshift(item);
        return item;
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
  return { db, paths, rows: () => rows };
}

test("preparar Python es idempotente y activar conserva versiones compartidas, orden y variantes ajenas", async () => {
  const memory = memoryDatabase();
  const before = clone(memory.rows());
  assert.ok(await preparePythonCatalog(memory.db) >= 48);
  assert.equal(await preparePythonCatalog(memory.db), 0);
  const snapshot = await pythonSnapshot(memory.db);
  assert.equal(snapshot.length, 224);
  for (const row of memory.rows().filter(row => row.slug.startsWith("python-"))) assert.equal(row.published, false);
  await activatePythonCatalog(memory.db, snapshot);
  for (const original of before) {
    const current = memory.rows().find(row => row.id === original.id)!;
    assert.equal(current.order, original.order);
    assert.equal(current.category, original.category);
    assert.deepEqual(current.versions.find(version => version.id === original.versions[0].id), original.versions[0]);
    for (const language of ["javascript", "typescript"]) {
      const active = current.versions.find(version => version.published && version.variants.some(variant => variant.language === language))!;
      assert.equal(active.id, original.versions[0].id);
    }
  }
  assert.equal(memory.rows().filter(row => row.published).length, 224);
  assert.equal(await preparePythonCatalog(memory.db), 0);
});

test("una entrega conocida admite revisiones de fuentes sin autorizar cambios locales ni borradores ajenos", async () => {
  assert.ok(knownPythonReleases.includes(pythonReleaseFingerprint(pythonCatalog)));
  const reverseKeys = (value: unknown): unknown => Array.isArray(value) ? value.map(reverseKeys) : value && typeof value === "object"
    ? Object.fromEntries(Object.entries(value).reverse().map(([key, item]) => [key, reverseKeys(item)])) : value;
  // PostgreSQL jsonb no conserva el orden de propiedades de las fuentes JSON.
  assert.equal(pythonReleaseFingerprint(reverseKeys(clone(pythonCatalog)) as typeof pythonCatalog), pythonReleaseFingerprint(pythonCatalog));
  const memory = memoryDatabase();
  await preparePythonCatalog(memory.db);
  await activatePythonCatalog(memory.db, await pythonSnapshot(memory.db));
  const source = pythonCatalog.find(entry => entry.slug === "python-centinela")!;
  const original = source.content;
  try {
    source.content = { ...original, description: "Practicar una salida anticipada con un centinela explícito." };
    assert.equal(await preparePythonCatalog(memory.db), 1);
    assert.equal(await preparePythonCatalog(memory.db), 0);
    const other = memoryDatabase();
    source.content = original;
    await preparePythonCatalog(other.db);
    await activatePythonCatalog(other.db, await pythonSnapshot(other.db));
    other.rows().find(row => row.slug === source.slug)!.versions[0].description = "Edición local publicada distinta";
    source.content = { ...original, description: "Una revisión posterior de las fuentes editoriales." };
    await assert.rejects(preparePythonCatalog(other.db), /difiere del catálogo/);
  } finally { source.content = original; }
});

test("un borrador distinto revierte el lote completo y conserva el trabajo editorial", async () => {
  const memory = memoryDatabase();
  const row = memory.rows().at(-1)!;
  row.versions.unshift({ ...clone(row.versions[0]), id: "ajeno", number: 2, published: false, description: "Trabajo editorial local distinto" });
  const before = clone(memory.rows());
  await assert.rejects(preparePythonCatalog(memory.db), /borrador distinto/);
  assert.deepEqual(memory.rows(), before);
});

test("una edición publicada local no se sobrescribe y una revisión cambiada no se activa", async () => {
  const memory = memoryDatabase();
  memory.rows().at(-1)!.versions[0].description = "Contenido local que debe conservarse";
  const before = clone(memory.rows());
  await assert.rejects(preparePythonCatalog(memory.db), /difiere del catálogo/);
  assert.deepEqual(memory.rows(), before);
  const clean = memoryDatabase();
  await preparePythonCatalog(clean.db);
  const checked = await pythonSnapshot(clean.db);
  clean.rows().find(row => row.slug === pythonCatalog.at(-1)!.slug)!.versions[0].variants[0].explanation = "Revisión concurrente distinta";
  const modified = clone(clean.rows());
  await assert.rejects(activatePythonCatalog(clean.db, checked), /no coincide/);
  assert.deepEqual(clean.rows(), modified);
});

test("L8: una base nueva solo recibe las 295 actividades de lógica en el orden de las cuatro rutas", async () => {
  const { db, rows, paths } = memoryDatabase();
  rows().length = 0;
  assert.equal(await prepareLogicEdition(db), 295);
  await assert.rejects(preparePythonCatalog(db), /preparada o activa/);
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

test("el instalador histórico publica 224 ejercicios solo de Python y cuatro rutas sin duplicarlas", async () => {
  const memory = memoryDatabase();
  memory.rows().length = 0;
  assert.equal(await preparePythonCatalog(memory.db), 224);
  assert.equal(memory.paths.size, 0);
  const snapshot = await pythonSnapshot(memory.db);
  await activatePythonCatalog(memory.db, snapshot);
  await activatePythonCatalog(memory.db, snapshot);
  assert.deepEqual([...memory.paths.values()].map(ids => ids.length), [32, 74, 82, 36]);
  assert.deepEqual([...memory.paths.values()].flat(), snapshot.map(row => row.exerciseId));
  for (const row of memory.rows()) {
    assert.ok(row.published && row.versions[0].published);
    assert.deepEqual(row.versions[0].variants.map(value => value.language), ["python"]);
    assert.doesNotMatch(JSON.stringify(row.versions[0]), /JavaScript|TypeScript|ambos lenguajes/i, row.slug);
  }
});

test("L7: las 176 revisiones compartidas y las 48 propias se archivan intactas al publicar las 295 nuevas", async () => {
  const { db, rows } = memoryDatabase();
  await preparePythonCatalog(db);
  await activatePythonCatalog(db, await pythonSnapshot(db));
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
    content: { ...clone(pythonCatalog[0].content), level, prerequisiteSlugs: index ? [`ensayo-reto-${index - 1}`] : [] },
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

test("L2: preparar, interrumpir y repetir conserva el recorrido, el archivo y las variantes compartidas", async () => {
  const memory = memoryDatabase();
  await preparePythonCatalog(memory.db);
  await activatePythonCatalog(memory.db, await pythonSnapshot(memory.db));
  const previous = clone(memory.rows());
  const custom = { ...clone(previous[0]), slug: "logica-local", id: "local" };
  custom.versions = [{ ...custom.versions[0], id: "version-local" }];
  memory.rows().push(clone(custom));
  memory.paths.get("desde-cero")!.push(custom.id);
  const batch = fixture();
  const project = () => batch.project(memory.rows(), memory.paths);
  const before = project();
  assert.equal(before.catalog.length, 225);
  assert.equal(before.catalog[0].slug, pythonCatalog[0].slug);
  assert.equal(before.active, null);
  const prepare = () => planPythonDrafts(batch.release, batch.sources, memory.rows());
  const initial = prepare();
  assert.equal(initial.length, 4);
  await memory.db.exercise.create({ data: initial[0] });
  assert.deepEqual(project(), before);
  const partial = batch.inspect(memory.rows());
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
  const previous = pythonCatalog.map(({ slug, category, content }, index) => ({
    slug, category, id: `anterior-${index}`, order: index, published: true,
    versions: [{ ...clone(content), id: `previa-${index}`, number: 1, published: true }],
  }));
  assert.throws(() => inspect(previous.slice(1)), /incompleta/);
  const shared = logicExercises.find(entry => entry.slug === previous[0].slug)!;
  const local = { ...clone(seedVersionContent(shared)), id: "compartida", number: 0, published: true };
  local.variants.find(variant => variant.language === "javascript")!.starter = "cambio local";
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
