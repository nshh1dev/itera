import { Prisma, type PrismaClient } from "../src/generated/prisma/client";
import { ensurePythonPaths, readPythonEditions } from "./python-install";
import { editions } from "../content/python/exercises/python-logic-edition";
import { structures } from "../content/python/curriculum/python-logic-curriculum";
import { isDeepStrictEqual } from "node:util";
import { validateMaterials } from "./python-material";
import { inspectPythonTransition, planPythonActivation, planPythonDrafts, requireReviewed, type Bundle } from "./python-transition";

const transaction = { timeout: 120000, isolationLevel: Prisma.TransactionIsolationLevel.Serializable };

function target(bundles: readonly Bundle[]) {
  const { release, sources } = bundles.at(-1)!;
  if (!isDeepStrictEqual(bundles.map(item => item.release.structure), structures)) {
    throw new Error("Las entregas no coinciden con las estructuras públicas.");
  }
  validateMaterials(bundles);
  return { release, sources, history: bundles.slice(0, -1) };
}

export async function prepareLogicEdition(db: PrismaClient, bundles = editions) {
  const { release, sources, history } = target(bundles);
  return db.$transaction(async tx => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(742902)`;
    const rows = await readPythonEditions(tx, sources.map(entry => entry.slug));
    const drafts = planPythonDrafts(release, sources, rows, history);
    for (const data of drafts) {
      const existing = rows.find(row => row.slug === data.slug);
      if (existing) await tx.exerciseVersion.create({ data: { ...data.versions.create, exerciseId: existing.id } });
      else await tx.exercise.create({ data });
    }
    return drafts.length;
  }, transaction);
}

export async function previewLogicEdition(db: Prisma.TransactionClient, bundles = editions) {
  const { release, sources, history } = target(bundles);
  const rows = await readPythonEditions(db, sources.map(entry => entry.slug));
  const checked = inspectPythonTransition(release, sources, rows, history);
  return { rows, checked };
}

export async function logicSnapshot(db: Prisma.TransactionClient, bundles = editions) {
  const { rows, checked } = await previewLogicEdition(db, bundles);
  requireReviewed(checked);
  if (checked.missing.length) throw new Error("Preparación incompleta.");
  const versions = new Map(rows.flatMap(row => row.versions.map(version => [version.id, version] as const)));
  return { checked, snapshot: checked.target.map(({ versionId, slug }) => ({ slug, version: versions.get(versionId)! })) };
}

// El original sigue ligado a la variante evaluada. Una repetición o una
// pestaña concurrente nunca debe reemplazar la copia que ya tenga el alumno.
export async function copyEquivalentDrafts(tx: Prisma.TransactionClient, versionId: string, variantId: string) {
  return tx.$executeRaw`
    INSERT INTO "Draft" ("id", "userId", "variantId", "code", "files", "revision", "updatedAt")
    SELECT gen_random_uuid()::text, d."userId", ${variantId}, d.code, d.files, 1, d."updatedAt"
    FROM "Draft" d JOIN "ExerciseVariant" v ON v.id = d."variantId"
    WHERE v."versionId" = ${versionId} AND v.language = 'python'
    ON CONFLICT ("userId", "variantId") DO NOTHING`;
}

export async function activateLogicEdition(db: PrismaClient, checked: Awaited<ReturnType<typeof logicSnapshot>>["checked"], bundles = editions) {
  return db.$transaction(async tx => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(742902)`;
    const current = await logicSnapshot(tx, bundles);
    const { archive, publish } = planPythonActivation(checked, current.checked);
    if (!publish.length) return;
    const catalogEdition = checked.release.id;
    await tx.exercise.updateMany({ where: { id: { in: archive } }, data: {
      published: false, ...(checked.editionId && { catalogEdition: checked.editionId }),
    } });
    const revised = checked.base.filter(row => checked.changes.revised.includes(row.slug));
    if (revised.length) {
      await tx.exerciseVersion.updateMany({ where: { id: { in: revised.map(row => row.versionId) } }, data: { published: false } });
      // Solo una equivalencia revisada, con el mismo proyecto, puede heredar
      // una copia. Se conserva el original y nunca se pisa otro borrador.
      for (const prior of revised) {
        const next = current.snapshot.find(entry => entry.slug === prior.slug)!;
        const variantId = next.version.variants[0].id;
        await copyEquivalentDrafts(tx, prior.versionId, variantId);
        const category = checked.target.find(entry => entry.slug === prior.slug)!.category;
        await tx.exercise.update({ where: { id: prior.id }, data: { category } });
      }
    }
    await tx.exerciseVersion.updateMany({ where: { id: { in: publish.map(item => item.versionId) } }, data: { published: true } });
    await tx.exercise.updateMany({ where: { id: { in: publish.map(item => item.id) } }, data: { published: true, catalogEdition } });
    await ensurePythonPaths(tx, checked.target.map(({ id, slug }) => ({ id, slug, catalogEdition })));
  }, transaction);
}
