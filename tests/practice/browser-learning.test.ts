import assert from "node:assert/strict";
import { test } from "node:test";
import { browserCatalog } from "../../scripts/python-web-trials";
import { checkTrial, trialError, trialRef } from "../../src/lib/browser-trials";
import { cardRef, destination, personalHistory } from "../../src/lib/browser-learning";
import { diagnosticRef, matchesAnswer, suggestedPath } from "../../src/lib/browser-diagnosis";
import { activityKey, emptyData, personalCopy } from "../../src/lib/browser-work";
import { allChallenges, modes, topics } from "../../src/lib/training";

const { trials, cards, paths, modules } = browserCatalog();

test("las cuatro rutas y el selector comparten la proyección pública y conservan los enlaces de cada paso", () => {
  assert.equal(paths.length, 4);
  assert.equal(modules.length, 49);
  assert.equal(cards.length, 431);
  assert.equal(new Set(cards.map(card => activityKey(cardRef(card)))).size, cards.length);
  assert.equal(cards.filter(card => card.origin === "training").length, 136);
  for (const [index, card] of cards.entries()) {
    const trial = trials[index];
    assert.deepEqual(cardRef(card), trialRef(trial));
    assert.equal(destination(trialRef(trial), cards)?.href, "/ejercicios/" + card.id);
    if (card.origin === "training") {
      assert.ok(Object.hasOwn(topics, card.family));
      assert.ok(card.approach && modes.includes(card.approach.mode));
    } else {
      const steps = modules.filter(unit => unit.path === card.pathSlug).flatMap(unit => unit.slugs);
      const i = steps.indexOf(card.id);
      assert.ok(i >= 0);
      assert.equal(trial.previous, steps[i - 1]);
      assert.equal(trial.next, steps[i + 1]);
    }
  }
  JSON.parse(JSON.stringify(trials), (key, value) => {
    assert.ok(!["tests", "expectedPersistence", "solution", "solutionFiles", "alternative", "counterexample", "mistake"].includes(key));
    return value;
  });
});

test("los ejemplos de un archivo solo ejecutan el texto revisado y nunca conceden un aprobado", async () => {
  const singles = trials.filter(item => item.kind === "single");
  assert.equal(singles.length, 414);
  for (const trial of singles) {
    const request = { code: trial.starter, mode: "examples" as const, variantId: trial.slug, idempotencyKey: "prueba" };
    assert.ok(trialError(trial, { ...request, mode: "submit" }));
    assert.ok(trialError(trial, { ...request, code: trial.starter + "\nprint(123)" }));
    let calls = 0;
    const result = await checkTrial(trial, request, async sample => {
      assert.ok(sample.mode === "PROGRAM" || sample.mode === "FUNCTION");
      assert.equal(sample.source, trial.starter);
      const { expected } = trial.examples[calls++];
      return { state: "done", stdout: sample.mode === "PROGRAM" ? String(expected) : "", value: expected, stderr: "", duration: 0 };
    });
    assert.equal(calls, trial.examples.length);
    assert.equal(result.counts, false);
  }
});

test("una corrección editorial conserva el trabajo y cada cambio de identidad mantiene el antecedente en Historial", () => {
  const card = cards[0];
  const ref = cardRef(card);
  const data = emptyData();
  data.entries.push({ kind: "visit", ref, title: card.title, openedAt: "2026-01-01" }, { kind: "favorite", ref, active: true });
  data.progress.push({ ref, checks: 1, firstPass: "a", lastAttempt: "a" });
  data.drafts.push({ ref, changed: 1, id: "1", files: [{ path: "main.py", content: "texto" }], note: "nota", revision: 2 });
  const [equivalent] = personalHistory(data, [{ ...card, title: "Título revisado" }]);
  assert.equal(equivalent.title, "Título revisado");
  assert.equal(equivalent.favorite, true);
  assert.equal(equivalent.progress?.firstPass, "a");
  assert.equal(equivalent.href, "/ejercicios/" + card.id);
  for (const update of [[], [{ ...card, id: "otra" }], [{ ...card, version: 2 }]]) {
    const [archived] = personalHistory(data, update);
    assert.equal(archived.href, undefined);
    assert.equal(archived.title, card.title);
    assert.deepEqual(archived.drafts, data.drafts);
    assert.equal(archived.favorite, true);
  }
  for (const mismatch of [{ variant: "otra" }, { edition: "otra" }, { session: "otra" }]) {
    assert.equal(destination({ ...ref, ...mismatch }, cards), undefined);
  }
  const training = { ...cardRef(cards.at(-1)!), session: "nueva" };
  assert.equal(destination(training, cards)?.href, "/entrenamiento#nueva");
  assert.equal(destination({ ...training, version: 42 }, cards), undefined);
  data.entries.push({ kind: "training", ref: training, status: "active", filters: { ...allChallenges, family: "orden" }, order: 2 });
  assert.deepEqual(personalCopy(data).entries.at(-1), data.entries.at(-1));
});

test("el diagnóstico orienta con los dos ejemplos iniciales, sin abrir ejercicios ni afectar las métricas", () => {
  for (const path of paths) {
    assert.equal(path.diagnostics.length, 3);
    for (const id of path.diagnostics) {
      const trial = trials.find(item => item.slug === id);
      assert.ok(trial?.kind === "single");
      const question = { ...trial, ...trial.examples[0] };
      assert.ok(matchesAnswer(question, typeof question.expected === "string" ? question.expected : JSON.stringify(question.expected)));
      assert.ok(!matchesAnswer(question, "no sé"));
      const ref = diagnosticRef(path.level, question);
      assert.equal(destination(ref, cards), undefined);
      const data = emptyData();
      data.entries.push({ kind: "diagnosis", ref, answer: "prueba" });
      assert.deepEqual(personalHistory(data, cards), []);
    }
    assert.equal(suggestedPath(path.level, [true, undefined, true]), undefined);
    assert.equal(suggestedPath(path.level, [false, true, false]), path.level);
  }
  assert.equal(suggestedPath("INTERMEDIATE", [false, false, true]), "BEGINNER");
});
