import assert from "node:assert/strict";
import { test } from "node:test";
import { logicRoute } from "../prisma/python-logic-edition";
import { trainingPilot } from "../prisma/python-training";
import { logicSlug, logicSlugs } from "../src/lib/python-logic-curriculum";
import { levels } from "../src/lib/types";
import { chooseChallenge, eligibleChallenges } from "../src/lib/training";

const all = logicSlugs.map(slug => ({ slug, solved: true }));

test("E1 · cinco retos por nivel, exclusivos y con antecedentes de la edición activa", () => {
  assert.deepEqual(levels.map(level => trainingPilot.filter(item => item.level === level).length), [5, 5, 5, 5]);
  assert.equal(new Set(trainingPilot.map(item => item.id)).size, 20);
  assert.equal(new Set(trainingPilot.map(item => item.family + "/" + item.variant)).size, 20);
  for (const item of trainingPilot) {
    assert.ok(!logicRoute.some(step => step.task === item.task || step.title === item.title), item.id);
    assert.ok(logicRoute.some(step => item.requires.includes(step.id) && step.skill === item.skill), item.id);
    for (const missing of item.requires) {
      const catalog = all.map(row => ({ ...row, solved: row.slug !== logicSlug(missing) }));
      assert.ok(!eligibleChallenges(trainingPilot, catalog).includes(item), item.id);
    }
  }
  assert.deepEqual(eligibleChallenges(trainingPilot, all), trainingPilot);
  assert.deepEqual(eligibleChallenges(trainingPilot, []), []);
  assert.deepEqual(eligibleChallenges(trainingPilot, all.map(row => ({ ...row, solved: false }))), []);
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
