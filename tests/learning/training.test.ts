import assert from "node:assert/strict";
import { test } from "node:test";
import { isDeepStrictEqual } from "node:util";
import { logicRoute } from "../../content/python/exercises/python-logic-edition";
import { trainingPilot } from "../../content/python/training/python-training";
import { trainingBank, trainingExpansion, trainingVariants } from "../../content/python/training/python-training-expansion";
import { secondExpansion } from "../../content/python/training/python-training-second";
import { thirdExpansion } from "../../content/python/training/python-training-third";
import { logicSlug, logicSlugs } from "../../content/python/curriculum/python-logic-curriculum";
import { levels } from "../../src/lib/types";
import { allChallenges, drawChallenge, modes, practiceOutcome, topics, trainingVariant, type Practice } from "../../src/lib/training";
import { trainingSkills } from "../../src/lib/training-skills";

function visit(challengeId: string, outcome?: Practice["outcome"]): Practice {
  return { challengeId, version: 1, outcome };
}

function bank(...ids: string[]) {
  return ids.map(id => trainingBank.find(item => item.id === id)!);
}

test("E2–E4 · 124 retos exclusivos y doce variantes con antecedentes en la edición activa", () => {
  assert.deepEqual(levels.map(level => trainingPilot.filter(item => item.level === level).length), [5, 5, 5, 5]);
  assert.deepEqual(levels.map(level => trainingExpansion.filter(item => item.level === level).length), [7, 9, 8, 6]);
  assert.deepEqual(levels.map(level => secondExpansion.filter(item => item.level === level).length), [4, 9, 11, 6]);
  assert.deepEqual(levels.map(level => thirdExpansion.filter(item => item.level === level).length), [4, 12, 16, 8]);
  assert.deepEqual(levels.map(level => trainingVariants.filter(item => item.level === level).length), [3, 3, 3, 3]);
  const bases = trainingBank.filter(item => !("baseId" in item));
  assert.deepEqual(levels.map(level => bases.filter(item => item.level === level).length), [22, 35, 42, 25]);
  assert.equal(trainingBank.length, 136);
  assert.equal(new Set(trainingBank.map(item => item.title)).size, trainingBank.length);
  assert.equal(new Set(trainingBank.map(item => item.id)).size, trainingBank.length);
  assert.equal(new Set(trainingBank.map(item => item.family + "/" + item.variant)).size, trainingBank.length);
  assert.equal(new Set(trainingBank.map(item => item.task)).size, trainingBank.length);
  for (const item of trainingBank) {
    assert.ok(!logicRoute.some(step => step.task === item.task || step.title === item.title), item.id);
    assert.ok(logicRoute.some(step => item.requires.includes(step.id) && step.skill === item.skill), item.id);
    assert.ok(item.requires.every(id => logicSlugs.includes(logicSlug(id))), item.id);
    assert.ok(Object.hasOwn(topics, item.family), item.id);
  }
  assert.deepEqual(new Set(Object.keys(topics)), new Set(trainingBank.map(item => item.family)));
});

test("E4 · las modalidades de predicción y contraejemplo solo se ofrecen con su contrato propio", () => {
  const batch = trainingBank.filter(item => item.approach);
  for (const level of levels) {
    const modes = batch.filter(item => item.level === level).map(item => item.approach?.mode);
    const expected = new Set(["Completar", "Depurar", "Resolver"]);
    if (level === "INITIATION") expected.add("Predecir").add("Comparar soluciones");
    if (level === "INTERMEDIATE") expected.add("Buscar un contraejemplo").add("Descomponer");
    assert.deepEqual(new Set(modes), expected, level);
  }
  const predictions = batch.filter(item => item.approach?.mode === "Predecir");
  assert.deepEqual(predictions.map(item => item.id), ["T123", "T124"]);
  for (const item of predictions) {
    assert.equal(item.runtimeMode, "PROGRAM");
    assert.equal(item.tests.length, 1);
    assert.equal(item.tests[0].input, "");
  }
  const searches = trainingBank.filter(item => item.tests.some(test => test.counterexample));
  assert.deepEqual(searches.map(item => item.id), ["T121", "T122"]);
  assert.deepEqual(batch.filter(item => item.approach?.mode === "Buscar un contraejemplo"), searches);
  assert.equal(new Set(batch.map(item => item.approach?.prompt.trim())).size, batch.length);
  const [books, visits] = bank("T69", "T69-visitas");
  assert.equal(books.approach?.mode, "Resolver");
  assert.equal(visits.approach?.mode, "Resolver");
  assert.notEqual(books.approach.prompt, visits.approach.prompt);
});

test("E5 · cada habilidad tiene un nombre y las variantes respetan los requisitos de ambas fichas", () => {
  assert.deepEqual(new Set(Object.keys(trainingSkills)), new Set(trainingBank.map(item => item.skill)));
  assert.equal(new Set(Object.values(trainingSkills)).size, Object.keys(trainingSkills).length);
  for (const variant of trainingVariants) {
    const [base] = bank(variant.baseId);
    assert.equal(trainingVariant(trainingBank, base), variant);
    assert.equal(trainingVariant(trainingBank, variant), base);
    assert.equal(trainingVariant(trainingBank.filter(item => item !== variant), base), undefined);
  }
  const [trip, exhibit] = bank("T01", "T83");
  assert.equal(trip.skill, exhibit.skill);
  assert.equal(trainingVariant(trainingBank, trip), undefined);
});

test("E4.3 · corregir tras ver la salida no cuenta como acertar una predicción a la primera", () => {
  const first = { solutionUsed: false, review: false, solvedAt: new Date(), attempts: [{ status: "PASSED" }] };
  const corrected = { ...first, attempts: [{ status: "FAILED" }] };
  assert.equal(practiceOutcome(first, true), "passed");
  assert.equal(practiceOutcome({ ...first, review: true }, true), "assisted");
  assert.equal(practiceOutcome({ ...first, solutionUsed: true }, true), "assisted");
  assert.equal(practiceOutcome(corrected, true), "assisted");
  assert.equal(practiceOutcome(corrected, false), "passed");
  assert.equal(practiceOutcome({ ...corrected, solvedAt: null }, true), "failed");
  assert.equal(practiceOutcome({ ...first, solvedAt: null, attempts: [] }, true), undefined);
  assert.equal(practiceOutcome({ ...first, solutionUsed: null }, false), undefined);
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

test("Modo infinito · las 136 fichas son sorteables desde el principio, incluidas las variantes", () => {
  const families = [...new Set(trainingBank.map(item => item.family))];
  for (const expected of trainingBank) {
    const family = trainingBank.filter(item => item.family === expected.family);
    const tickets = [(families.indexOf(expected.family) + 0.5) / families.length,
      (family.indexOf(expected) + 0.5) / family.length];
    const pick = drawChallenge(trainingBank, allChallenges, undefined, [], [], "auto", () => tickets.shift()!);
    assert.deepEqual(pick, { count: 136, contexts: 124, item: expected, review: false });
  }
});

test("Modo infinito · los filtros se intersectan incluso con cero o una opción", () => {
  let empty = 0;
  let single = 0;
  for (const level of levels) for (const family of Object.keys(topics)) for (const mode of modes) {
    const selection = trainingBank.filter(item => item.level === level && item.family === family &&
      (item.approach?.mode ?? "Resolver") === mode);
    const { item, count, contexts } = drawChallenge(trainingBank, { level, family, mode }, undefined, [], [], "auto", () => 0);
    assert.equal(count, selection.length);
    if (contexts === 1) single++;
    if (selection.length === 0) { empty++; assert.equal(item, null); }
    else assert.ok(item && selection.includes(item));
  }
  assert.equal(empty, 763);
  assert.equal(single, 26);
  const [first] = trainingBank;
  assert.equal(drawChallenge([], allChallenges, undefined, [], [], "auto").item, null);
  assert.deepEqual(drawChallenge([first], allChallenges, { ...first }, [], [], "auto"), { item: first, count: 1, contexts: 1, review: true });
  assert.equal(drawChallenge([first], allChallenges, first, [], [], "harder").item, null);
});

test("Modo infinito · recorre el banco, evita contextos recientes y marca los repasos al agotarse", () => {
  const history: Practice[] = [];
  for (let i = 0; i < trainingBank.length; i++) {
    const { item, review } = drawChallenge(trainingBank, allChallenges, undefined, history, [], "auto", () => 0);
    assert.ok(item && !review);
    history.unshift(visit(item.id));
  }
  assert.equal(new Set(history.map(row => row.challengeId)).size, trainingBank.length);
  const result = drawChallenge(trainingBank, allChallenges, undefined, history, [], "auto", () => 0);
  assert.ok(result.item && result.review);
  assert.ok(!history.slice(0, 3).some(row => row.challengeId === result.item!.id));
  const choices = bank("T77", "T77-ambas", "T02");
  assert.equal(drawChallenge(choices, allChallenges, choices[0], [], [], "auto").item, choices[2]);
  assert.equal(drawChallenge(choices, allChallenges, undefined, [], [visit("T77")], "auto").item, choices[2]);
  assert.equal(drawChallenge(choices.slice(0, 2), allChallenges, choices[0], [], [], "auto").item, choices[1]);
  const [one, two] = choices;
  const previous = [visit(one.id), visit(two.id)];
  const repeat = drawChallenge([one, two], allChallenges, undefined, [visit(two.id)], previous, "auto");
  assert.equal(repeat.item, two);
  assert.equal(repeat.review, true);
});

test("Modo infinito · ni los fallos ni las soluciones eligen nivel y las versiones retiradas no cuentan", () => {
  const select = (history: Practice[]) => drawChallenge(trainingBank, allChallenges, undefined, history, [], "auto", () => 0.91);
  assert.deepEqual(select([visit("T01", "failed")]), select([visit("T01", "passed")]));
  assert.deepEqual(select([visit("T01", "assisted")]), select([visit("T01")]));
  assert.deepEqual(select([{ challengeId: "T01", version: 99 }]), select([]));
  assert.deepEqual(select([visit("retirada")]), select([]));
});

test("Modo infinito · el ajuste busca la dificultad más cercana sin salirse del nivel, tema ni modalidad", () => {
  const choices = bank("T36", "T36-actual", "T77");
  const [hard, easy] = choices;
  const filters = { ...allChallenges, family: hard.family, level: hard.level };
  assert.equal(drawChallenge(choices, filters, easy, [], [], "harder").item, hard);
  assert.equal(drawChallenge(choices, filters, hard, [], [], "easier").item, easy);
  assert.equal(drawChallenge(choices, filters, hard, [], [], "harder").item, null);
  assert.equal(drawChallenge(choices, allChallenges, undefined, [], [visit(hard.id)], "harder").item, choices[2]);
  assert.equal(drawChallenge(choices, { ...filters, mode: "Predecir" }, easy, [], [], "harder").item, null);
});
