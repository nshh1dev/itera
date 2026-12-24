import "dotenv/config";
import { assertTestTarget } from "../../scripts/browser-suites.mjs";
import { readFile } from "node:fs/promises";
import { validateProjectDefinition, validateProjectSnapshot, validateProjectSolution } from "../../src/lib/project";
import { createHash } from "node:crypto";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { test } from "node:test";
import assert from "node:assert/strict";
import { PrismaPg } from "@prisma/adapter-pg";
import { Prisma, PrismaClient } from "../../src/generated/prisma/client";
import { devProfiles, assertDevelopmentDatabase } from "../../scripts/dev-users-data";

test("seed local: idempotencia, historial coherente y cuentas ajenas intactas", async () => {
  assertTestTarget(process.env, "profiles");
  assertDevelopmentDatabase(process.env);
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
  const run = () => promisify(execFile)(process.execPath, ["node_modules/tsx/dist/cli.mjs", "scripts/dev-users.ts", "--apply"], { env: process.env });
  // Solo devuelve una huella; los hashes de contraseña no se imprimen ni en fallos.
  async function snapshot() {
    const rows = await Promise.all([
      db.user.findMany({ orderBy: { id: "asc" } }), db.account.findMany({ orderBy: { id: "asc" } }),
      db.userPreference.findMany({ orderBy: { userId: "asc" } }), db.session.findMany({ orderBy: { id: "asc" } }),
      db.progress.findMany({ orderBy: { id: "asc" } }), db.submission.findMany({ orderBy: { id: "asc" } }),
      db.draft.findMany({ orderBy: { id: "asc" } }), db.auditLog.findMany({ orderBy: { id: "asc" } }),
      db.helpUsage.findMany({ orderBy: { id: "asc" } }), db.accountActionLimit.findMany({ orderBy: { userId: "asc" } }),
      db.practiceContext.findMany({ orderBy: [{ userId: "asc" }, { exerciseId: "asc" }, { language: "asc" }] }),
    ]);
    return createHash("sha256").update(JSON.stringify(rows)).digest("hex");
  }
  const manifest = ".local/dev-users.json";
  const legacy = process.env.ITERA_E2E_LEGACY === "1";
  try {
    // Solo la base efímera de esta suite. Un correo ocupado impide crear incluso el primer perfil.
    const other = await db.user.create({ data: { id: "ajena", name: "Otra cuenta", email: "admin@itera.example.test" } });
    const original = await snapshot();
    await assert.rejects(run(), /sin marca de propiedad/);
    assert.equal(await snapshot(), original);
    await assert.rejects(readFile(manifest), { code: "ENOENT" });
    await db.user.delete({ where: { id: other.id } });
    const last = await db.exercise.findFirstOrThrow({ where: { published: true }, orderBy: { order: "desc" } });
    await db.exercise.update({ where: { id: last.id }, data: { slug: "fuera-del-recorrido" } });
    await assert.rejects(run(), /edición completa/);
    assert.equal(await db.user.count(), 0);
    await assert.rejects(readFile(manifest), { code: "ENOENT" });
    await db.exercise.update({ where: { id: last.id }, data: { slug: last.slug } });
    await run();
    const fingerprint = async () => createHash("sha256").update(await readFile(manifest)).digest("hex");
    const credentials = await fingerprint();
    await db.user.update({ where: { id: "itera-dev-v1-nuevo" }, data: { name: "Nombre elegido después" } });
    const before = await snapshot();
    const again = await run();
    assert.match(again.stdout, /Perfiles creados: 0/);
    assert.equal(await snapshot(), before);
    assert.equal(await fingerprint(), credentials);
    const ids = devProfiles.map(profile => `itera-dev-v1-${profile.key}`);
    assert.equal(await db.user.count({ where: { id: { in: ids } } }), 10);
    assert.equal(await db.progress.count({ where: { userId: ids[0] } }), 0);
    const progress = await db.progress.findMany({ where: { userId: { in: ids } } });
    assert.deepEqual(ids.map(id => progress.filter(row => row.userId === id && row.firstPassedAt).length),
      legacy ? [0, 8, 50, 92, 194, 50, 0, 30, 38, 16] : [0, 13, 72, 103, 245, 57, 0, 43, 47, 22]);
    assert.deepEqual(ids.map(id => progress.filter(row => row.userId === id && !row.firstPassedAt).length), [0, 2, 2, 2, 2, 2, 2, 2, 2, 2]);
    for (const row of progress) {
      const attempts = await db.submission.findMany({ where: { userId: row.userId, variant: { language: row.language, version: { exerciseId: row.exerciseId } }, mode: "submit", status: { in: ["PASSED", "FAILED"] } }, orderBy: { finishedAt: "asc" }, select: { status: true, finishedAt: true } });
      assert.equal(row.attempts, attempts.length);
      assert.equal(row.firstPassedAt?.toISOString(), attempts.find(attempt => attempt.status === "PASSED")?.finishedAt?.toISOString());
      assert.equal(row.lastAttemptAt.toISOString(), attempts.at(-1)?.finishedAt?.toISOString());
    }
    const projects = await db.submission.findMany({ where: { userId: "itera-dev-v1-avanzado", files: { not: Prisma.DbNull } },
      select: { code: true, files: true, status: true, variant: { select: { project: true, solutionFiles: true } } } });
    // Tres entregas por proyecto resuelto; en lógica siguen dos proyectos pendientes.
    assert.equal(projects.length, legacy ? 18 * 3 : 2 * 3 + 2);
    const drafts = await db.draft.findMany({ where: { userId: "itera-dev-v1-avanzado", files: { not: Prisma.DbNull } },
      select: { code: true, files: true, variant: { select: { project: true } } } });
    assert.equal(drafts.length, legacy ? 0 : 2);
    for (const draft of drafts) {
      assert.equal(draft.code, "");
      assert.deepEqual(draft.files, validateProjectDefinition(draft.variant.project).files);
    }
    for (const submission of projects) {
      assert.equal(submission.code, "");
      const project = validateProjectDefinition(submission.variant.project);
      const files = validateProjectSnapshot(project, submission.files);
      if (submission.status === "PASSED") assert.deepEqual(files, validateProjectSolution(project, submission.variant.solutionFiles));
      else assert.match(files.find(file => file.path === project.entrypoint)!.content, /raise RuntimeError/);
    }
    const submissions = await db.submission.findMany({ where: { userId: { in: ids } }, select: { results: true } });
    for (const submission of submissions) for (const result of submission.results as { visible: boolean; input?: unknown; expected?: unknown; actual?: unknown }[]) if (!result.visible) {
      assert.equal(result.input, undefined); assert.equal(result.expected, undefined); assert.equal(result.actual, undefined);
    }
  } finally { await db.$disconnect(); }
});
