import { test } from "node:test";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { logicRelease, logicRoute, logicSources } from "../../content/python/exercises/python-logic-edition";
import { inspectPythonTransition } from "../../prisma/python-transition";
import { languagePaths, orderLanguageCatalog } from "../../src/lib/language-curriculum";
import { modulesForPath } from "../../src/lib/learning-modules";
import { diagnosticRecommendation, logicDiagnostics } from "../../src/lib/learning-profile";
import { pathOptions } from "../../src/lib/path-navigation";
import { hasPracticeEvidence, projectPythonEdition } from "../../src/lib/python-edition";
import { logicSlug, logicSlugs } from "../../content/python/curriculum/python-logic-curriculum";

const published = logicSlugs.map((slug, index) => ({ id: `e-${index}`, slug }));
const personal = { id: "mio", slug: "logica-local" };
const paths = pathOptions.map(({ slug }, i) => ({ slug, items: [{ exerciseId: "retirado" }, ...(i ? [] : [{ exerciseId: personal.id }])] }));

test("L9 · la auditoría y la vista previa solo admiten la edición vigente", () => {
  const preview = (script: string, ...args: string[]) => execFileSync(process.execPath, ["--conditions=react-server", "--import", "tsx", `scripts/${script}.ts`, ...args], {
    encoding: "utf8", stdio: "pipe", env: { ...process.env, DATABASE_URL: "postgresql://127.0.0.1:1/no_conectar" },
  });
  const current = preview("audit-learning-content");
  assert.match(current, /295 ejercicios; .*0 errores de validación/);
  assert.equal(preview("audit-learning-content", "--python"), current);
  for (const flag of ["--legacy", "--shared"]) {
    assert.throws(() => preview("audit-learning-content", flag), /Uso: npm run content:audit/);
  }
  assert.match(preview("content-revisions"), /logica-python-v1: 295 actividades/);
  assert.match(preview("python-catalog"), /logica-python-v1: 295 actividades/);
  assert.throws(() => preview("python-catalog", "--legacy"), /Uso: npm run content:python/);
});

test("L7 · la edición fija el orden, los cuatro niveles y los requisitos de las 295 fichas", () => {
  const clean = inspectPythonTransition(logicRelease, logicSources, []);
  assert.deepEqual(clean.missing, logicSlugs);
  assert.equal(clean.missing.length, 295);
  assert.equal(logicRelease.modules.length, 49);
  assert.equal(logicSources.reduce((sum, source) => sum + source.content.variants[0].tests.length, 0), 1870);
  const changed = [...logicSources];
  changed[0] = { ...changed[0], category: "Arreglos" };
  assert.throws(() => inspectPythonTransition(logicRelease, changed, []), /entrega aprobada/);
  for (const [i, path] of pathOptions.entries()) {
    const modules = modulesForPath(path.slug, "python", published);
    assert.equal(modules.length, [11, 12, 12, 14][i]);
    assert.equal(modules.flatMap(unit => unit.slugs).length, [55, 68, 72, 100][i]);
    const levels = logicDiagnostics[path.level].map(slug => {
      const source = logicSources.find(entry => entry.slug === slug)!;
      assert.ok(!source.content.variants[0].project);
      return source.content.level;
    });
    assert.deepEqual(levels, [path.level, path.level, pathOptions[Math.min(i + 1, 3)].level]);
    assert.equal(diagnosticRecommendation(path.level, ["PASSED", "PASSED", "PASSED"], 3).level, path.level);
  }
});

test("L7 · las rutas y el catálogo conservan lo personalizado y rechazan ediciones parciales o mezcladas", () => {
  const catalog = [personal, ...published.toReversed()];
  const projection = projectPythonEdition(logicRelease, catalog, paths);
  assert.deepEqual(orderLanguageCatalog(catalog, "python"), [...published, personal]);
  assert.deepEqual(languagePaths(paths, catalog, "python").map(route => route.items), projection.paths.map(route => route.items));
  assert.deepEqual(projection.paths.map(route => route.items.length), [56, 68, 72, 100]);
  for (const broken of [published.slice(1), [...published, { id: "retirado", slug: "logica-saludo" }]]) {
    assert.throws(() => orderLanguageCatalog(broken, "python"), /incompleta/);
    assert.throws(() => languagePaths(paths, broken, "python"), /incompleta/);
  }
});

test("L7 · la simulación de repasos exige el propio reto y cada antecedente de la cuenta", () => {
  const projection = projectPythonEdition(logicRelease, published, paths);
  const references = new Map(logicRelease.modules.flatMap(unit => unit.steps.map(step => [step.slug, step] as const)));
  const solved = published.map(item => ({ userId: "ana", exerciseId: item.id, language: "python", firstPassedAt: new Date() }));
  function candidates(progress: typeof solved) {
    return logicRoute.filter(entry => entry.trainable && hasPracticeEvidence(projection, {
      edition: logicRelease.id, requires: [entry.id, ...entry.requires].map(id => references.get(logicSlug(id))!),
    }, "ana", progress)).map(entry => entry.id);
  }
  assert.deepEqual(candidates([]), []);
  assert.deepEqual(candidates([{ ...solved[0], exerciseId: "retirado" }, solved[1], { ...solved[0], userId: "bea" }]), []);
  assert.deepEqual(candidates([solved.at(-1)!]), []);
  assert.deepEqual(candidates([solved[0], solved[2]]), []);
  assert.deepEqual(candidates(solved.slice(0, 3)), ["A01.2", "A01.3"]);
  assert.deepEqual(candidates([solved[0], solved[6], solved[7]]), ["A03.1", "A03.2"]);
  assert.equal(candidates(solved).length, 272);
});
