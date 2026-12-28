// Validación de fuentes sin Prisma ni escrituras: no preparar ni activar catálogo.
// Solo código editorial fijo, siempre en Piston mediante el adaptador real.
import "dotenv/config";
import assert from "node:assert/strict";
import { test } from "node:test";
import { editions } from "../../content/python/exercises/python-logic-edition";
import { inspectPythonTransition, requireReviewed } from "../../prisma/python-transition";
import { validateMaterials } from "../../prisma/python-material";
import { buildPreview, previewFiles, sourceFor } from "../../scripts/python-web-catalog";
import type { Json } from "../../src/lib/types";
import { validateProjectDefinition, validateProjectSolution, validateExpectedProjectFiles, validateProjectPersistence } from "../../src/lib/project";
import { availableRuntime, runCode } from "../../src/server/execution/piston";
import { checkConcept } from "../../src/server/execution/concepts";
import { judge, judgeProgram, judgeProject } from "../../src/server/execution/judge";

const enabled = process.env.ITERA_PYTHON_CATALOG === "1";
test("A03.2 · variar el origen distingue dos lecturas de un panel fijo", { skip: !enabled }, async () => {
  const { content } = editions[0].sources.find(item => item.slug === "python-logica-a03-2")!;
  assert.equal(content.conceptRule, "variable");
  const runtime = await availableRuntime("python");
  // Caracteriza la regla histórica: comprueba algún uso, no ambas dependencias.
  for (const [first, second] of [["salidas", "salidas"], ["salidas", "3"], ["3", "salidas"], ["3", "3"]]) {
    for (const value of [3, 4]) {
      const code = `salidas = ${value}\nprint(${first})\nprint(${second})`;
      const output = await runCode("python", runtime, code, "", "PROGRAM");
      const both = first === "salidas" && second === "salidas";
      assert.equal(output.code, 0);
      assert.equal(output.stdout.trim() === `${value}\n${value}`, value === 3 || both);
      assert.equal(await checkConcept("python", code, content.conceptRule) === null, first !== "3" || second !== "3");
    }
  }
});

test("las propuestas web admiten las dos soluciones en Piston", { skip: !enabled }, async () => {
  const preview = buildPreview();
  previewFiles(preview);
  const runtime = await availableRuntime("python");
  let observations = 0;
  for (const [i, { checks }] of preview.details.entries()) {
    if (!checks.length) continue;
    const card = preview.index.cards[i];
    const source = sourceFor(card);
    const evaluate = card.runtime === "PROGRAM" ? judgeProgram : judge;
    for (const [order, check] of checks.entries()) {
      for (const program of [source.solution, source.alternative]) {
        const output = await runCode("python", runtime, program, check.input, card.runtime);
        assert.ok(evaluate(output, { ...check, order, visible: false }).passed, card.id);
        observations++;
      }
    }
  }
  assert.equal(observations, 14);
});

test("catálogo Python completo en Piston, sin base de datos", {
  skip: enabled ? false : "Requiere ITERA_PYTHON_CATALOG=1 y Piston real preparado",
  timeout: 1200000,
}, async t => {
  const { release: logicRelease, sources: logicSources } = editions.at(-1)!;
  validateMaterials(editions);
  requireReviewed(inspectPythonTransition(logicRelease, logicSources, [], editions.slice(0, -1)));
  const size = logicRelease.modules.reduce((total, unit) => total + unit.steps.length, 0);
  assert.equal(logicSources.length, size);
  assert.equal(new Set(logicSources.map(entry => entry.slug)).size, size);
  const runtime = await availableRuntime("python"); // Sin infraestructura falla.
  let cases = 0, projects = 0, programs = 0, concepts = 0;
  for (const entry of logicSources) await t.test(entry.slug, { timeout: 120000 }, async () => {
    const version = entry.content;
    const variant = version.variants[0];
    assert.equal(variant.language, "python");
    const mode = version.runtimeMode ?? "FUNCTION";
    const project = variant.project ? validateProjectDefinition(variant.project) : undefined;
    const files = project ? validateProjectSolution(project, variant.solutionFiles) : undefined;
    const alternative = project && variant.alternative ? validateProjectSolution(project, variant.alternativeFiles) : undefined;
    if (project) projects++;
    if (mode === "PROGRAM") programs++;
    if (version.conceptRule) concepts++;
    assert.equal(await checkConcept("python", variant.solution, version.conceptRule ?? ""), null, `${entry.slug}: concepto de referencia`);
    if (variant.alternative) assert.equal(await checkConcept("python", variant.alternative, version.conceptRule ?? ""), null, `${entry.slug}: concepto de alternativa`);
    let solved = true;
    for (const fixture of variant.tests) {
      const input = fixture.input as Json;
      const expectedPersistence = project?.verifyPersistence ? fixture.expectedPersistence as Json : undefined;
      if (project) validateProjectPersistence(project, mode, input, expectedPersistence);
      const expected = { ...fixture, input, expected: fixture.expected as Json, visible: false,
        expectedPersistence, expectedFiles: project && fixture.expectedFiles ? validateExpectedProjectFiles(project, fixture.expectedFiles) : undefined };
      const evaluate = (output: Awaited<ReturnType<typeof runCode>>) => project ? judgeProject(output, expected, mode)
        : mode === "PROGRAM" ? judgeProgram(output, expected) : judge(output, expected);
      const reference = evaluate(await runCode("python", runtime, variant.solution, input, mode, "", project ? { definition: project, files: files! } : undefined));
      assert.ok(reference.passed, `${entry.slug}: referencia, caso ${fixture.order + 1} (${reference.status})`);
      if (variant.alternative) {
        const other = evaluate(await runCode("python", runtime, variant.alternative, input, mode, "", project ? { definition: project, files: alternative! } : undefined));
        assert.ok(other.passed, `${entry.slug}: alternativa, caso ${fixture.order + 1} (${other.status})`);
      }
      const starter = evaluate(await runCode("python", runtime, variant.starter, input, mode, "", project ? { definition: project, files: project.files } : undefined));
      assert.ok(!["runtime", "timeout", "assertion"].includes(starter.status) && (project || !starter.error), `${entry.slug}: plantilla ejecutable, caso ${fixture.order + 1} (${starter.status})`);
      solved &&= starter.passed;
      cases++;
    }
    if (solved && version.conceptRule) solved = !(await checkConcept("python", variant.starter, version.conceptRule));
    assert.equal(solved, false, `${entry.slug}: la plantilla no debe resolver la actividad`);
  });
  t.diagnostic(JSON.stringify({ runtime: runtime.version, activities: logicSources.length, cases, projects, programs, concepts }));
});
