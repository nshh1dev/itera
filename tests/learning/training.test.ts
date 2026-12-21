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
import { chooseChallenge, eligibleChallenges, practiceOutcome, trainingVariant, type Practice } from "../../src/lib/training";
import { trainingSkills } from "../../src/lib/training-skills";

function visit(challengeId: string, outcome?: Practice["outcome"]): Practice {
  return { challengeId, version: 1, outcome };
}

const all = logicSlugs.map(slug => ({ slug, solved: true }));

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
    for (const missing of item.requires) {
      const catalog = all.map(row => ({ ...row, solved: row.slug !== logicSlug(missing) }));
      assert.ok(!eligibleChallenges(trainingBank, catalog).includes(item), `${item.id} sin ${missing}`);
    }
  }
  assert.deepEqual(eligibleChallenges(trainingBank, all), trainingBank);
  assert.deepEqual(eligibleChallenges(trainingBank, []), []);
  assert.deepEqual(eligibleChallenges(trainingBank, all.map(row => ({ ...row, solved: false }))), []);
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

test("E2 · la selección respeta los pasos omitidos incluso al pedir más dificultad", () => {
  const after = (...ids: string[]) => {
    const solved = new Set(ids.map(logicSlug));
    return eligibleChallenges(trainingBank, all.map(({ slug }) => ({ slug, solved: solved.has(slug) })));
  };
  assert.deepEqual(after("A01.2", "A01.3").map(item => item.id), ["T21"]);
  assert.deepEqual(after("A07.2", "A07.5", "A08.4").map(item => item.id), ["T26"]);
  const current = after("B10.5", "B06.5");
  assert.deepEqual(current.map(item => item.id), ["T36-actual"]);
  assert.equal(chooseChallenge(current, [visit("T36-actual")], "harder"), null);
  const both = after("B10.5", "B06.5", "B10.7");
  assert.equal(chooseChallenge(both, [visit("T36-actual")], "harder")?.id, "T36");
  assert.equal(chooseChallenge(both, [visit("T36")], "easier")?.id, "T36-actual");
  assert.deepEqual(after("A07.1", "A10.2").map(item => item.id), ["T51-relevo"]);
  assert.deepEqual(after("B05.5", "B09.4", "A07.5").map(item => item.id), ["T55"]);
  assert.deepEqual(after("C04.5", "C06.6", "B06.5").map(item => item.id), ["T69-visitas"]);
  assert.deepEqual(after("C04.5", "C07.2", "C06.3", "B06.6").map(item => item.id), ["T69"]);
  const ports = after("D09.6", "D10.2", "D10.3", "D10.5");
  assert.deepEqual(ports.map(item => item.id), ["T77", "T77-ambas"]);
  assert.equal(chooseChallenge(ports, [visit("T77")], "auto")?.id, "T77-ambas");
  assert.deepEqual(after("A01.1", "A01.2", "A01.3").map(item => item.id), ["T21", "T81"]);
  assert.deepEqual(after("A03.1", "A03.4").map(item => item.id), ["T84-total"]);
  const recording = after("B07.2", "B08.4", "B09.4", "A07.1");
  assert.deepEqual(recording.map(item => item.id), ["T86-cierre"]);
  assert.equal(chooseChallenge(recording, [visit("T86-cierre")], "harder"), null);
  assert.deepEqual(after("C03.3", "C03.6", "B10.2", "B10.5").map(item => item.id), ["T106", "T106-solas"]);
  assert.deepEqual(after("D04.5", "B09.5", "B07.4").map(item => item.id), ["T113-todos"]);
  assert.deepEqual(after("D04.5", "B09.6", "B04.1").map(item => item.id), ["T113"]);
});

test("E1 · la elección termina sin candidatos y distingue ajuste puntual, variedad y repaso", () => {
  const [first, second, third] = trainingPilot;
  assert.equal(chooseChallenge([], [], "auto"), null);
  assert.equal(chooseChallenge([first], [visit(first.id)], "easier"), null);
  assert.equal(chooseChallenge([first], [visit(first.id)], "auto"), first);
  assert.equal(chooseChallenge([first, second], [visit(first.id)], "harder"), second);
  assert.equal(chooseChallenge([first, second], [visit(second.id)], "easier"), first);
  assert.equal(chooseChallenge([first, second, third], [visit(first.id), visit(second.id)], "auto"), third);
  assert.equal(chooseChallenge([first, second, third], [visit(third.id), visit(first.id)], "auto"), second);
  const family = [first, { ...first, id: "otra" }, { ...second, grade: first.grade }];
  assert.equal(chooseChallenge(family, [], "auto", () => 0.5)?.id, second.id);
  const boundary = trainingPilot.slice(3, 6);
  // E3 no salta de grado 3 a 1 por cambiar de ruta. T04 es el único vecino.
  assert.equal(chooseChallenge(boundary, [visit("T05"), visit("T04")], "auto")?.id, "T04");
});

function bank(...ids: string[]) {
  return ids.map(id => trainingBank.find(item => item.id === id)!);
}

test("E3 · redistribuye los pesos solo entre finalidades posibles y con un puente real", () => {
  const options = bank("T26", "T24", "T03", "T51", "T51-relevo", "T23", "T04", "T05");
  // T04 recupera A08.4 de T26 y A05.5 de T24. T05 solo coincide con T26.
  const wins = [visit("T26", "passed"), visit("T24", "passed")];
  const mistakes = [visit("T03", "failed"), visit("T51", "failed")];
  function counts(history: Practice[]) {
    const totals: Record<string, number> = {};
    for (let i = 0; i < 6000; i++) {
      const id = chooseChallenge(options, history, "auto", () => (i + 0.5) / 6000)!.id;
      totals[id] = (totals[id] ?? 0) + 1;
    }
    return totals;
  }
  assert.deepEqual(counts([...wins, ...mistakes]), { "T51-relevo": 2400, T23: 1800, T04: 1200, T05: 600 });
  assert.deepEqual(counts([...wins, visit("T03")]), { T23: 3000, T04: 2000, T05: 1000 });
});

test("E3 · una sola oportunidad, una ayuda o una versión retirada no acreditan dos aciertos", () => {
  const options = bank("T26", "T26-salida", "T24", "T23", "T04");
  const pass = visit("T26", "passed");
  for (const previous of [pass, visit("T26-salida", "passed"), visit("T24"), visit("T24", "assisted"),
    { ...visit("T24", "passed"), version: 2 }, visit("retirado", "passed")]) {
    assert.equal(chooseChallenge(options, [pass, previous], "auto", () => 0.99)?.grade, 2);
  }
  assert.equal(chooseChallenge(options, [], "auto", () => 0.99)?.grade, 2);
  assert.equal(chooseChallenge(options, [pass], "harder")?.id, "T04");
});

test("E3 · refuerza solo fallos independientes y recientes en la misma decisión aislada", () => {
  const options = bank("T03", "T51", "T51-relevo", "T23", "T04", "T54");
  const fail = visit("T03", "failed");
  const another = visit("T51", "failed");
  const pick = (...history: Practice[]) => chooseChallenge(options, history, "auto", () => 0)?.id;
  assert.equal(pick(fail, another), "T51-relevo");
  assert.equal(pick(fail, fail), "T23");
  assert.equal(pick(fail, visit("T51", "assisted")), "T23");
  assert.equal(pick(fail, visit("T51-relevo", "passed"), another), "T23");
  assert.equal(pick(another, visit("T51-relevo", "failed")), "T23");
  // T04 y T54 comparten habilidad, pero ambos combinan decisiones.
  const compound = bank("T04", "T54", "T05");
  assert.equal(chooseChallenge(compound, [visit("T04", "failed"), visit("T54", "failed")], "auto", () => 0)?.id, "T05");
});

test("E3 · el apoyo baja un solo grado y no confunde una incidencia con un segundo fallo", () => {
  const options = bank("T92", "T96", "T36-actual", "T88");
  const history = [visit("T92"), visit("T96", "failed")];
  assert.equal(chooseChallenge(options, [...history, visit("T36-actual")], "auto", () => 0)?.id, "T88");
  const support = chooseChallenge(options, [...history, visit("T36-actual", "failed")], "auto", () => 0);
  assert.equal(support?.grade, 2);
  assert.equal(support?.skill, "reiniciar-racha");
});

test("E3 · agotado el grado superior, recupera otra idea en vez de repetir en bucle", () => {
  const options = bank("T17", "T19", "T16", "T45");
  for (const result of ["passed", "failed", "assisted", undefined] as const) {
    assert.equal(chooseChallenge(options, [visit("T17", result), visit("T19")], "auto")?.id, "T16");
  }
});

test("E3 · tras consultar la solución propone transferencia, salvo ajuste manual", () => {
  const options = bank("T01", "T21", "T83", "T02", "T05");
  const history = [visit("T01", "assisted")];
  assert.equal(chooseChallenge(options, history, "auto")?.id, "T83");
  assert.equal(chooseChallenge(options, history, "harder")?.id, "T02");
  assert.equal(chooseChallenge(options, [visit("T01")], "auto")?.id, "T21");
  assert.equal(chooseChallenge(bank("T01", "T05"), history, "harder"), null);
  assert.equal(chooseChallenge(bank("T01", "T05"), history, "auto")?.id, "T01");
});
