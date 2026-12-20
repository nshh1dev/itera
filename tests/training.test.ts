import assert from "node:assert/strict";
import { test } from "node:test";
import { isDeepStrictEqual } from "node:util";
import { logicRoute } from "../prisma/python-logic-edition";
import { trainingPilot } from "../prisma/python-training";
import { trainingBank, trainingExpansion, trainingVariants } from "../prisma/python-training-expansion";
import { secondExpansion } from "../prisma/python-training-second";
import { thirdExpansion } from "../prisma/python-training-third";
import { logicSlug, logicSlugs } from "../src/lib/python-logic-curriculum";
import { levels } from "../src/lib/types";
import { chooseChallenge, eligibleChallenges } from "../src/lib/training";

const all = logicSlugs.map(slug => ({ slug, solved: true }));

test("E2 · 120 retos exclusivos y doce variantes con antecedentes en la edición activa", () => {
  assert.deepEqual(levels.map(level => trainingPilot.filter(item => item.level === level).length), [5, 5, 5, 5]);
  assert.deepEqual(levels.map(level => trainingExpansion.filter(item => item.level === level).length), [7, 9, 8, 6]);
  assert.deepEqual(levels.map(level => secondExpansion.filter(item => item.level === level).length), [4, 9, 11, 6]);
  assert.deepEqual(levels.map(level => thirdExpansion.filter(item => item.level === level).length), [4, 12, 16, 8]);
  assert.deepEqual(levels.map(level => trainingVariants.filter(item => item.level === level).length), [3, 3, 3, 3]);
  const bases = trainingBank.filter(item => !("baseId" in item));
  assert.deepEqual(levels.map(level => bases.filter(item => item.level === level).length), [20, 35, 40, 25]);
  assert.equal(trainingBank.length, 132);
  assert.equal(new Set(trainingBank.map(item => item.title)).size, trainingBank.length);
  assert.equal(new Set(trainingBank.map(item => item.id)).size, trainingBank.length);
  assert.equal(new Set(trainingBank.map(item => item.family + "/" + item.variant)).size, trainingBank.length);
  assert.equal(new Set(trainingBank.map(item => item.task)).size, trainingBank.length);
  for (const item of trainingBank) {
    assert.ok(!logicRoute.some(step => step.task === item.task || step.title === item.title), item.id);
    assert.ok(logicRoute.some(step => item.requires.includes(step.id) && step.skill === item.skill), item.id);
    for (const missing of item.requires) {
      const catalog = all.map(row => ({ ...row, solved: row.slug !== logicSlug(missing) }));
      assert.ok(!eligibleChallenges(trainingBank, catalog).includes(item), `${item.id} sin ${missing}`);
    }
  }
  assert.deepEqual(eligibleChallenges(trainingBank, all), trainingBank);
  assert.deepEqual(eligibleChallenges(trainingBank, []), []);
  assert.deepEqual(eligibleChallenges(trainingBank, all.map(row => ({ ...row, solved: false }))), []);
});

test("E2 · cada variante cambia una decisión observable con el mismo ejemplo público", () => {
  for (const variant of trainingVariants) {
    const base = trainingBank.find(item => item.id === variant.baseId);
    assert.ok(base, variant.id);
    assert.ok(!("baseId" in base), variant.id);
    assert.equal(variant.level, base.level);
    assert.equal(variant.family, base.family);
    assert.equal(variant.runtimeMode, base.runtimeMode);
    assert.equal(variant.version, 1);
    assert.notDeepEqual(variant.hints, base.hints);
    assert.notEqual(variant.explanation, base.explanation);
    assert.ok(variant.tests.some(a => a.visible && base.tests.some(b =>
      b.visible && isDeepStrictEqual(a.input, b.input) && !isDeepStrictEqual(a.expected, b.expected)
    )), variant.id);
  }
});

test("E2 · la selección respeta los pasos omitidos incluso al pedir más dificultad", () => {
  const after = (...ids: string[]) => {
    const solved = new Set(ids.map(logicSlug));
    return eligibleChallenges(trainingBank, all.map(({ slug }) => ({ slug, solved: solved.has(slug) })));
  };
  assert.deepEqual(after("A01.2", "A01.3").map(item => item.id), ["T21"]);
  assert.deepEqual(after("A07.2", "A07.5", "A08.4").map(item => item.id), ["T26"]);
  const current = after("B10.5", "B06.5");
  assert.deepEqual(current.map(item => item.id), ["T36-actual"]);
  assert.equal(chooseChallenge(current, ["T36-actual"], "harder"), null);
  const both = after("B10.5", "B06.5", "B10.7");
  assert.equal(chooseChallenge(both, ["T36-actual"], "harder")?.id, "T36");
  assert.equal(chooseChallenge(both, ["T36"], "easier")?.id, "T36-actual");
  assert.deepEqual(after("A07.1", "A10.2").map(item => item.id), ["T51-relevo"]);
  assert.deepEqual(after("B05.5", "B09.4", "A07.5").map(item => item.id), ["T55"]);
  assert.deepEqual(after("C04.5", "C06.6", "B06.5").map(item => item.id), ["T69-visitas"]);
  assert.deepEqual(after("C04.5", "C07.2", "C06.3", "B06.6").map(item => item.id), ["T69"]);
  const ports = after("D09.6", "D10.2", "D10.3", "D10.5");
  assert.deepEqual(ports.map(item => item.id), ["T77", "T77-ambas"]);
  assert.equal(chooseChallenge(ports, ["T77"], "auto")?.id, "T77-ambas");
  assert.deepEqual(after("A01.1", "A01.2", "A01.3").map(item => item.id), ["T21", "T81"]);
  assert.deepEqual(after("A03.1", "A03.4").map(item => item.id), ["T84-total"]);
  const recording = after("B07.2", "B08.4", "B09.4", "A07.1");
  assert.deepEqual(recording.map(item => item.id), ["T86-cierre"]);
  assert.equal(chooseChallenge(recording, ["T86-cierre"], "harder"), null);
  assert.deepEqual(after("C03.3", "C03.6", "B10.2", "B10.5").map(item => item.id), ["T106", "T106-solas"]);
  assert.deepEqual(after("D04.5", "B09.5", "B07.4").map(item => item.id), ["T113-todos"]);
  assert.deepEqual(after("D04.5", "B09.6", "B04.1").map(item => item.id), ["T113"]);
});

test("E1 · la elección termina sin candidatos y distingue ajuste puntual, variedad y repaso", () => {
  const [first, second, third] = trainingPilot;
  assert.equal(chooseChallenge([], [], "auto"), null);
  assert.equal(chooseChallenge([first], [first.id], "easier"), null);
  assert.equal(chooseChallenge([first], [first.id], "auto"), first);
  assert.equal(chooseChallenge([first, second], [first.id], "harder"), second);
  assert.equal(chooseChallenge([first, second], [second.id], "easier"), first);
  assert.equal(chooseChallenge([first, second, third], [first.id, second.id], "auto"), third);
  assert.equal(chooseChallenge([first, second, third], [third.id, first.id], "auto"), second);
  const family = [first, { ...first, id: "otra" }, second];
  assert.equal(chooseChallenge(family, [], "auto", () => 0.5)?.id, second.id);
  const boundary = trainingPilot.slice(3, 6);
  assert.equal(chooseChallenge(boundary, ["T05", "T04"], "auto")?.id, "T06");
});
