import assert from "node:assert/strict";
import { test } from "node:test";
import { assertTestTarget } from "../../scripts/browser-suites.mjs";
import { baseline, extension, projectSlug } from "../support/catalog-update";
import { structures } from "../../content/python/curriculum/python-logic-curriculum";
import { copyEquivalentDrafts, logicSnapshot, prepareLogicEdition, previewLogicEdition } from "../../prisma/python-logic-install";
import { planPythonActivation } from "../../prisma/python-transition";
import { getPracticeNavigation } from "../../src/server/practice/navigation";
import { getExercise } from "../../src/server/catalog";
import { practicePaths } from "../../src/lib/language-curriculum";
import { trainingHistory, trainingWork } from "../../src/server/training/history";
import { trainingEdition } from "../../src/server/training/content";
import { db } from "../../src/server/db";

assertTestTarget(process.env, "evolution");

// El lanzador proporciona una base ficticia nueva. Nunca llamar al activador.
test("PostgreSQL · preparar, comparar y recuperar dos cuentas sin cambiar la edición", async () => {
  const next = extension();
  const bundles = [baseline, next];
  structures.push(next.release.structure!);
  try {
    await db.user.createMany({ data: ["ana", "bea"].map(id => ({ id, name: id, email: id + "@example.test" })) });
    const initial = await getPracticeNavigation("ana", "python");
    const route = initial.paths.find(item => item.slug === "desde-cero")!;
    assert.equal(route.items.length, 55);
    const passed = (userId: string, exerciseId: string) => ({ userId, exerciseId, language: "python", firstPassedAt: new Date(), attempts: 1 });
    await db.progress.createMany({ data: [...route.items.map(item => passed("ana", item.exerciseId)), passed("bea", route.items[0].exerciseId)] });
    const first = baseline.sources[0].slug;
    const favorite = { userId: "ana", exerciseId: route.items[0].exerciseId, language: "python" };
    await db.exerciseFavorite.create({ data: favorite });
    const project = (await getExercise(projectSlug, "python"))!.version.variants[0];
    const files = (project.project as { files: { path: string; content: string }[] }).files;
    const plain = (await getExercise(first, "python"))!.version.variants[0];
    for (const userId of ["ana", "bea"]) {
      await db.draft.create({ data: { userId, variantId: plain.id, code: "# " + userId, revision: 7 } });
      await db.draft.create({ data: { userId, variantId: project.id, code: "", files } });
    }
    const running = await db.submission.create({ data: { userId: "ana", variantId: project.id, idempotencyKey: "en-curso", files, code: "", mode: "submit" } });
    const session = await db.trainingSession.create({ data: {
      userId: "ana", edition: trainingEdition, challengeId: "retirado", version: 2, challengeTitle: "Mi reto anterior",
      code: "# entrenamiento", favorite: true,
    } });
    const before = await db.exerciseVersion.count();
    const { checked: preview } = await db.$transaction(async tx => {
      await tx.$executeRaw`SET TRANSACTION READ ONLY`;
      return previewLogicEdition(tx, bundles);
    }, { timeout: 30000 });
    assert.equal(preview.missing.length, 8);
    assert.equal(await db.exerciseVersion.count(), before);
    assert.equal(await prepareLogicEdition(db, bundles), 8);
    assert.equal(await prepareLogicEdition(db, bundles), 0);
    const { checked, snapshot } = await logicSnapshot(db, bundles);
    assert.equal(checked.active, false);
    assert.equal((await getPracticeNavigation("ana", "python")).paths.find(path => path.slug === route.slug)!.items.length, 55);
    assert.equal((await getExercise(first, "python", "ana"))!.version.variants[0].drafts[0].code, "# ana");
    const future = checked.target.map(item => ({ ...item, catalogEdition: next.release.id }));
    assert.equal(future.find(item => item.slug === first)?.id, favorite.exerciseId);
    assert.equal((await getExercise(first, "python", "ana"))!.favorite, true);
    assert.equal((await getExercise(first, "python", "bea"))!.favorite, false);
    const steps = practicePaths([route], future, "python")[0].items;
    const count = (userId: string) => db.progress.count({ where: {
      userId, language: "python", firstPassedAt: { not: null }, exerciseId: { in: steps.map(item => item.exerciseId) },
    } });
    assert.equal(steps.length, 60);
    assert.equal(await count("ana"), 55);
    assert.equal(await count("bea"), 1);
    await assert.rejects(db.$transaction(async tx => {
      for (const slug of [first, projectSlug]) {
        const prior = checked.base.find(row => row.slug === slug)!;
        const id = snapshot.find(entry => entry.slug === slug)!.version.variants[0].id;
        assert.equal(await copyEquivalentDrafts(tx, prior.versionId, id), 2);
        assert.equal(await copyEquivalentDrafts(tx, prior.versionId, id), 0);
        const drafts = await tx.draft.findMany({ where: { variantId: id }, orderBy: { userId: "asc" } });
        if (slug === first) assert.deepEqual(drafts.map(d => d.code), ["# ana", "# bea"]);
        else assert.deepEqual(drafts.map(d => d.files), [files, files]);
      }
      throw new Error("Interrupción simulada");
    }), /Interrupción simulada/);
    assert.equal(await db.draft.count(), 4);
    assert.deepEqual(await db.submission.findUnique({ where: { id: running.id } }), running);
    assert.equal((await trainingHistory("ana", true, 1)).entries[0].title, "Mi reto anterior");
    assert.equal(await trainingWork("bea", session.id), null);
    assert.equal((await trainingWork("ana", session.id))!.code, "# entrenamiento");
    const candidate = snapshot[0].version;
    await db.exerciseVersion.update({ where: { id: candidate.id }, data: { title: "Edición local" } });
    await assert.rejects(logicSnapshot(db, bundles), /colisión/);
    assert.throws(() => planPythonActivation(checked, { ...checked, editionId: "otra" }), /cambió/);
    assert.equal(await db.exercise.count({ where: { published: true } }), 295);
    assert.equal(await db.progress.count(), 56);
  } finally { structures.pop(); await db.$disconnect(); }
});
