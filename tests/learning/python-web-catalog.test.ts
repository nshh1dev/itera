import assert from "node:assert/strict";
import { test } from "node:test";
import { isDeepStrictEqual } from "node:util";
import { logicSlug, logicV1 } from "../../content/python/curriculum/python-logic-curriculum";
import { logicRoute } from "../../content/python/exercises/python-logic-edition";
import { trainingBank } from "../../content/python/training/python-training-expansion";
import { auditPreview } from "../../scripts/python-web-audit";
import { buildPreview, previewFiles } from "../../scripts/python-web-catalog";

const preview = buildPreview();
const { index, details, inventory } = preview;
const files = previewFiles(preview);
const sources = [...logicRoute, ...trainingBank];

test("P1: dos procedencias, identidad de v1 y ninguna acreditación", () => {
  assert.equal(index.sourceEdition, logicV1.id);
  assert.notEqual(index.edition, index.sourceEdition);
  assert.equal(index.preview, true);
  assert.equal(index.grantsProgress, false);
  assert.ok(index.cards.every(card => card.contract === "pending"));
  assert.equal(index.modules.length, 49);
  const routes = index.cards.filter(card => card.origin === "route");
  const training = index.cards.filter(card => card.origin === "training");
  assert.equal(routes.length, 295);
  assert.deepEqual(routes.map(card => card.id), index.modules.flatMap(unit => unit.slugs));
  assert.deepEqual(index.paths.map(path => path.diagnostics), index.paths.map(path => logicV1.diagnostics[path.level]));
  assert.equal(training.length, 136);
  assert.equal(training.filter(card => card.baseId).length, 12);
  assert.deepEqual(training.map(card => [card.id, card.version]), trainingBank.map(entry => [entry.id, entry.version]));
  for (const card of training.filter(card => card.baseId)) assert.ok(training.some(base => base.id === card.baseId && !base.baseId));
  const fields = ["cases", "examples", "hidden", "withheld", "proposals"] as const;
  const totals = (origin: string) => fields.map(field =>
    inventory.filter(row => row.origin === origin).reduce((n, row) => n + row[field], 0));
  assert.deepEqual(totals("route"), [1870, 1025, 845, 0, 3]);
  assert.deepEqual(totals("training"), [798, 331, 463, 4, 4]);
  assert.equal(files.size, 432);
  assert.equal(files.has("inventory.json"), false);
  assert.ok(isDeepStrictEqual(previewFiles(buildPreview()), files));
  const routeIds = new Set(routes.map(card => card.id));
  assert.ok(details.every(detail => detail.requires.every(id => routeIds.has(id))));
});

test("cada detalle contiene solo ejemplos visibles y ninguna propuesta reutiliza entradas de origen", () => {
  const forbidden = new Set(["solution", "solutionFiles", "alternative", "alternativeFiles", "mistake", "mistakeFiles",
    "explanation", "tests", "expectedPersistence", "counterexample", "audit", "conceptRule", "hidden", "visible"]);
  for (const text of files.values()) JSON.parse(text, (key, value) => {
    assert.ok(!forbidden.has(key), "Se filtró un campo editorial");
    return value;
  });
  for (const [i, entry] of sources.entries()) {
    const row = inventory[i];
    const detail = details[i];
    const text = files.get(index.cards[i].path)!;
    assert.ok(isDeepStrictEqual(JSON.parse(text), JSON.parse(JSON.stringify(detail))), row.id);
    const withheld = row.kind === "prediction" || row.kind === "counterexample";
    const visible = withheld ? [] : entry.tests.filter(item => item.visible);
    assert.equal(detail.examples.length, visible.length, row.id);
    for (const [j, example] of detail.examples.entries()) {
      const expected = visible[j];
      assert.ok(isDeepStrictEqual(example.input, expected.input) && isDeepStrictEqual(example.expected, expected.expected), row.id);
      assert.ok(isDeepStrictEqual(example.expectedFiles, "expectedFiles" in expected ? expected.expectedFiles : undefined), row.id);
      assert.ok(!entry.tests.some(t => !t.visible && isDeepStrictEqual(t.input, example.input)), row.id);
    }
    for (const check of detail.checks) assert.ok(!entry.tests.some(t => isDeepStrictEqual(check.input, t.input)), row.id);
    if (row.kind === "prediction") {
      assert.ok(!text.includes(JSON.stringify(entry.tests[0].expected)), row.id);
      assert.ok("predictionProgram" in detail && detail.predictionProgram === entry.starter);
      assert.ok(!("starter" in detail));
    }
    if (withheld) assert.equal(detail.checks.length, 0);
    if (row.kind !== "project") {
      for (const privateText of [entry.solution, entry.alternative, entry.explanation]) {
        assert.ok(!text.includes(JSON.stringify(privateText)), row.id);
      }
    }
  }
});

test("los 13 proyectos solo llevan el manifiesto inicial aunque main.py coincida con la referencia", () => {
  const projects = inventory.filter(row => row.kind === "project");
  assert.equal(projects.length, 13);
  assert.equal(projects.filter(row => row.ownTests).length, 4);
  assert.equal(projects.reduce((sum, row) => sum + row.fileCases, 0), 35);
  assert.equal(projects.reduce((sum, row) => sum + row.persistenceCases, 0), 27);
  assert.deepEqual(projects.filter(row => row.persistence).map(row => row.id), ["C11.5", "C11.6", "C12.5", "C12.6"].map(logicSlug));
  for (const [i, entry] of logicRoute.entries()) {
    if (!("project" in entry && entry.project)) continue;
    const detail = details[i];
    assert.ok("project" in detail && isDeepStrictEqual(detail.project, entry.project), entry.id);
    assert.ok(!("starter" in detail));
    for (const reference of [entry.solutionFiles, entry.alternativeFiles]) {
      assert.ok(reference.some(file => !entry.project!.files.some(f => f.path === file.path && f.content === file.content)), entry.id);
    }
  }
});

test("una alteración incluso dentro de JSON, una ayuda o un archivo impide generar el paquete", () => {
  for (const mutate of [
    (copy: typeof preview) => Object.assign(copy.index.cards[0], { solution: "dato privado" }),
    (copy: typeof preview) => { copy.details[0].examples[0].input = { extra: [{ secret: "dato privado" }] }; },
    (copy: typeof preview) => { copy.details[0].hints[0] = "dato privado"; },
    (copy: typeof preview) => { copy.details[0].examples.push({ input: "adicional", expected: "oculto" }); },
    (copy: typeof preview) => { copy.index.cards[1].path = copy.index.cards[0].path; },
    (copy: typeof preview) => { copy.index.cards[0].path = "../archivo.json"; },
    (copy: typeof preview) => {
      const project = copy.details.find(detail => "project" in detail && detail.project)!;
      if ("project" in project) project.project!.files[0].content = "dato privado";
    },
  ]) {
    const copy = structuredClone(preview);
    mutate(copy);
    assert.throws(() => previewFiles(copy), /vista previa|Ruta de ficha/);
  }
});

test("Pyodide en Node: la salida sola no detecta cuatro errores conceptuales", async () => {
  const result = await auditPreview(preview);
  assert.equal(result.python, "3.14.2");
  assert.equal(result.judgeVersion, "python-web-1");
  const checked = result.entries.filter(row => row.audit !== null);
  assert.equal(checked.length, 414);
  assert.equal(checked.filter(row => row.runtime === "PROGRAM").length, 78);
  assert.equal(checked.filter(row => row.runtime === "FUNCTION").length, 336);
  assert.equal(checked.filter(row => row.conceptRule).length, 5);
  assert.deepEqual(checked.filter(row => row.audit?.preserveArgument).map(row => row.id),
    ["C08.2", "C08.3", "C08.4", "C08.5", "C08.6", "D08.6", "D08.7"].map(logicSlug));
  assert.equal(checked.filter(row => row.audit?.mistakeRejectedByExamples).length, 410);
  assert.equal(checked.reduce((sum, row) => sum + row.cases, 0), 2584);
  assert.equal(checked.reduce((sum, row) => sum + row.proposals, 0), 7);
  assert.ok(checked.every(row => row.audit?.referencesAccepted && row.audit.starterRejected && row.audit.mistakeRejectedWithConcept));
  assert.deepEqual(checked.filter(row => !row.audit?.mistakeRejected).map(row => row.id), ["A02.2", "A03.2", "A03.4", "A05.1"].map(logicSlug));
  assert.equal(result.entries.filter(row => !row.audit && row.phase === "P5").length, 17);
});
