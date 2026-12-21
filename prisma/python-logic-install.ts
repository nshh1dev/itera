import { Prisma, type PrismaClient } from "../src/generated/prisma/client";
import { ensurePythonPaths, readPythonEditions } from "./python-install";
import { logicRelease, logicSources } from "../content/python/exercises/python-logic-edition";
import { inspectPythonTransition, planPythonActivation, planPythonDrafts } from "./python-transition";

const transaction = { timeout: 120000, isolationLevel: Prisma.TransactionIsolationLevel.Serializable };

export async function prepareLogicEdition(db: PrismaClient) {
  return db.$transaction(async tx => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(742902)`;
    const drafts = planPythonDrafts(logicRelease, logicSources, await readPythonEditions(tx));
    for (const data of drafts) await tx.exercise.create({ data });
    return drafts.length;
  }, transaction);
}

export async function logicSnapshot(db: Prisma.TransactionClient) {
  const rows = await readPythonEditions(db);
  const checked = inspectPythonTransition(logicRelease, logicSources, rows);
  if (checked.missing.length) throw new Error("Preparación incompleta.");
  const versions = new Map(rows.map(row => [row.id, row.versions[0]]));
  return { checked, snapshot: checked.target.map(({ id, slug }) => ({ slug, version: versions.get(id)! })) };
}

export async function activateLogicEdition(db: PrismaClient, checked: Awaited<ReturnType<typeof logicSnapshot>>["checked"]) {
  return db.$transaction(async tx => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(742902)`;
    const current = await logicSnapshot(tx);
    const { archive, publish } = planPythonActivation(checked, current.checked);
    if (!publish.length) return;
    await tx.exercise.updateMany({ where: { id: { in: archive } }, data: { published: false } });
    await tx.exerciseVersion.updateMany({ where: { id: { in: publish.map(item => item.versionId) } }, data: { published: true } });
    await tx.exercise.updateMany({ where: { id: { in: publish.map(item => item.id) } }, data: { published: true } });
    await ensurePythonPaths(tx, current.checked.target);
  }, transaction);
}
