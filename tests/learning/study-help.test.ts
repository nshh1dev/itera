import assert from "node:assert/strict";
import { test } from "node:test";
import { logicSlug, logicV1 } from "../../content/python/curriculum/python-logic-curriculum";
import { editions, logicRelease, logicSources } from "../../content/python/exercises/python-logic-edition";
import { learningReviewSources } from "../../content/python/exercises/python-learning-review";
import { routeGuide, trainingGuide } from "../../content/python/learning-guides";
import { trainingBank } from "../../content/python/training/python-training-expansion";
import { bankConcepts, resolveConcepts } from "../../prisma/python-material";
import { compareBundles } from "../../prisma/python-comparison";
import { inspectPythonTransition, pythonEditionFingerprint } from "../../prisma/python-transition";

const sample = `A01.1 A01.2 A01.3 A02.1 A02.2 A02.3 A03.1 A03.2 A03.3 A03.4 A04.1 A11.1 A11.5 B01.1 B01.2 B09.7 B10.1 B10.2 B10.3 B10.4 C06.6 C07.1 C07.2 C12.4 C12.5 C12.6 D13.9 D14.1 D14.2 D14.3 D14.4 D14.5 D14.6 D14.7`.split(" ").map(logicSlug);

test("cada paso de la muestra explica sus antecedentes y solo compara estrategias revisadas de su entrega", () => {
  let previous = 0;
  for (const slug of sample) {
    const { content } = logicSources.find(entry => entry.slug === slug)!;
    const guide = routeGuide(logicV1.id, slug);
    assert.ok(guide.steps && guide.steps.length >= 2, slug);
    assert.deepEqual(routeGuide("otra", slug), {});
    const concepts = resolveConcepts(editions[0], content.prerequisiteSlugs);
    previous += concepts.length;
    for (const concept of concepts) {
      assert.notEqual(concept.label, concept.title, concept.slug);
      const source = logicSources.find(item => item.slug === concept.slug)!;
      const first = source.content.variants[0].tests.find(test => test.visible)!;
      assert.deepEqual(concept.example, { input: first.input, expected: first.expected });
    }
    if (guide.comparison) {
      const [variant] = content.variants;
      assert.ok(variant.alternative && variant.alternative !== variant.solution, slug);
      assert.deepEqual(Object.keys(guide.comparison), ["first", "second", "tradeoff"]);
    }
  }
  assert.equal(previous, 101);
  assert.equal(routeGuide(logicV1.id, logicSlug("A01.1")).comparison, undefined);
  assert.match(routeGuide(logicV1.id, logicSlug("D14.5")).comparison!.tradeoff, /repite.*tabla/);
  assert.deepEqual(logicSources.filter(source => source.content.conceptRule).map(source => source.slug),
    ["A02.2", "A02.3", "A03.2", "A03.4", "A05.1"].map(logicSlug));
});

test("las lecturas y los minutos de las ilustraciones corresponden al ejemplo público", () => {
  for (const id of ["B10.2", "B10.3"]) {
    const slug = logicSlug(id);
    const { content } = logicSources.find(item => item.slug === slug)!;
    const example = content.variants[0].tests.find(test => test.visible)!;
    const values = routeGuide(logicV1.id, slug).trace!.points.map(([, value]) => Number(value));
    assert.equal(values[0], 0);
    assert.deepEqual(values.slice(1), example.input);
    const events = values.slice(1).filter((value, i) => id === "B10.2" ? value !== values[i] : value > values[i]);
    assert.equal(events.length, example.expected);
  }
  for (const id of ["T77", "T77-ambas"]) {
    const item = trainingBank.find(entry => entry.id === id)!;
    const example = item.tests.find(test => test.visible)!;
    const islands = trainingGuide(id, item.version).trace!.points.map(([, island]) => island);
    assert.deepEqual(islands.slice(1).map((island, i) => islands[i] + island), example.input);
    const times = ["c", "d"].map(port => islands.indexOf(port));
    assert.equal(id === "T77" ? Math.min(...times) : Math.max(...times), example.expected);
  }
});

test("el banco distingue variantes y no resuelve una predicción ni un contraejemplo al explicar", () => {
  for (const item of trainingBank) {
    const guide = trainingGuide(item.id, item.version);
    if (item.approach?.mode === "Predecir" || item.approach?.mode === "Buscar un contraejemplo") {
      assert.ok(guide.steps);
      assert.equal(guide.comparison, undefined);
      assert.ok(!JSON.stringify(guide).includes(item.explanation));
    }
    if (item.id === "T77" || item.id === "T77-ambas") {
      assert.equal(bankConcepts(editions[0], item).length, 4);
      assert.equal(guide.steps!.at(-1)![0], item.id === "T77" ? "Basta un puerto" : "Hacen falta ambos");
      assert.ok(guide.comparison);
      assert.deepEqual(trainingGuide(item.id, item.version + 1), {});
    }
  }
});

test("las cinco propuestas y los cuatro títulos de antecedentes conservan el contrato y quedan sin aprobar", () => {
  const sources = learningReviewSources();
  const id = "ensayo-aprendizaje";
  const release = { ...logicRelease, id, structure: { ...logicV1, id }, review: { from: logicRelease.fingerprint, equivalent: [], retire: [] } };
  release.fingerprint = pythonEditionFingerprint(release, sources);
  inspectPythonTransition(release, sources, [], [editions[0]]);
  const changes = compareBundles(editions[0], { release, sources });
  assert.deepEqual(changes.revised, ["A01.1", "A01.2", "A01.3", "A03.2", "A04.1", "A04.4", "A09.3", "C12.5", "D14.7"].map(logicSlug));
  assert.deepEqual(changes.conflicts, changes.revised.map(slug => `${slug}: falta revisar la equivalencia.`));
  assert.equal(pythonEditionFingerprint(logicRelease, logicSources), logicRelease.fingerprint);
  assert.match(sources[0].content.statement, /Comprobar solución/);
  assert.equal(sources[1].content.title, "La puerta cerrada");
  assert.ok(!editions.some(bundle => bundle.release.id === id));
});
