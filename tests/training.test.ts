import assert from "node:assert/strict";
import { test } from "node:test";
import { isDeepStrictEqual } from "node:util";
import { logicRoute } from "../prisma/python-logic-edition";
import { trainingPilot } from "../prisma/python-training";
import { trainingBank, trainingExpansion, trainingVariants } from "../prisma/python-training-expansion";
import { logicSlug, logicSlugs } from "../src/lib/python-logic-curriculum";
import { levels } from "../src/lib/types";
import { chooseChallenge, eligibleChallenges } from "../src/lib/training";

const all = logicSlugs.map(slug => ({ slug, solved: true }));

test("E2 · 50 retos exclusivos y cuatro variantes con antecedentes en la edición activa", () => {
  assert.deepEqual(levels.map(level => trainingPilot.filter(item => item.level === level).length), [5, 5, 5, 5]);
  assert.deepEqual(levels.map(level => trainingExpansion.filter(item => item.level === level).length), [7, 9, 8, 6]);
  assert.deepEqual(trainingVariants.map(item => item.level), [...levels]);
  assert.equal(new Set(trainingBank.map(item => item.id)).size, 54);
  assert.equal(new Set(trainingBank.map(item => item.family + "/" + item.variant)).size, 54);
  assert.equal(new Set(trainingBank.map(item => item.task)).size, 54);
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
    const base = trainingExpansion.find(item => item.id === variant.baseId);
    assert.ok(base, variant.id);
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
