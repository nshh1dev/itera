import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { isDeepStrictEqual } from "node:util";
import { logicProjects } from "../../content/python/exercises/python-logic-projects";
import { validateProjectSolution, type ProjectDefinition, type ProjectFile } from "../../src/lib/project";
import type { Json, TestResult } from "../../src/lib/types";
import { projectExecutionFiles } from "../../src/server/execution/harness";
import { judgeOwnTests, judgeProject } from "../../src/server/execution/judge";
import { mapLimit, processConcurrency, runProcess } from "../support/processes";

// Exclusivamente fuentes editoriales fijas. El conductor real abre solve([]) en
// otro proceso cuando corresponde. Cada caso y cada variante tienen disco nuevo.
async function execute(project: ProjectDefinition, snapshot: ProjectFile[], input: Json, own = false) {
  const files = projectExecutionFiles("python", snapshot, project, own ? "tests" : "FUNCTION");
  const cwd = mkdtempSync(join(tmpdir(), "itera-logica-"));
  try {
    for (const file of files) writeFileSync(join(cwd, file.name), file.content);
    const result = await runProcess(process.env.PYTHON_BIN || "python", [files[0].name], {
      cwd, input: JSON.stringify(input), timeout: 15000, maxBuffer: 512 * 1024,
    });
    assert.ifError(result.error);
    return { code: result.status, signal: result.signal, stdout: result.stdout, stderr: result.stderr };
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
}

const projects = logicProjects.filter(entry => entry.project);

test("C10–C12: el conductor contrasta programas completos, archivos finales y reapertura sin filtrar casos privados", async () => {
  assert.equal(projects.length, 13);
  assert.deepEqual(projects.filter(e => e.project?.verifyPersistence).map(e => e.id), ["C11.5", "C11.6", "C12.5", "C12.6"]);
  for (const entry of projects) {
    assert.ok(entry.project);
    const project = entry.project;
    const programs = {
      starter: project.files, solution: entry.solutionFiles,
      alternative: entry.alternativeFiles, mistake: entry.mistakeFiles,
    };
    for (const kind of ["starter", "solution", "alternative", "mistake"] as const) {
      const snapshot = validateProjectSolution(project, programs[kind]);
      const label: string = `${entry.id}: ${kind}`;
      assert.equal(snapshot.find(f => f.path === project.entrypoint)?.content, entry[kind], label);
      const results: TestResult[] = await mapLimit(entry.tests, processConcurrency, async (fixture, order) => {
        const output = await execute(project, snapshot, fixture.input);
        const result = judgeProject(output, { ...fixture, order }, "FUNCTION");
        assert.ok(result.status === "passed" || result.status === "wrong", `${label}, caso ${order + 1}: ${result.status}`);
        if (!fixture.visible) assert.deepEqual(Object.keys(result).sort(), ["index", "passed", "status", "visible"], label);
        return result;
      });
      if (kind === "solution" || kind === "alternative") {
        assert.equal(results.findIndex(r => !r.passed), -1, label);
      } else {
        assert.ok(results.some(r => r.visible && !r.passed), label);
        if (["C11.3", "C11.5", "C12.5"].includes(entry.id)) {
          // El saldo o los préstamos parecen correctos si solo miramos la primera respuesta.
          for (const r of results.filter(r => r.visible)) assert.deepEqual(r.actual, r.expected, label);
          if (project.verifyPersistence) assert.ok(results.some(r => r.visible && r.error?.includes("segundo proceso")), label);
        }
      }
    }
  }
});

test("C10 y C12: las pruebas propias correctas pasan y detectan la regresión de la regla sin depender de main.py", async () => {
  const withTests = projects.filter(e => e.project?.testEntrypoint);
  assert.deepEqual(withTests.map(e => e.id), ["C10.5", "C10.6", "C12.4", "C12.5"]);
  for (const entry of withTests) {
    assert.ok(entry.project);
    for (const files of [entry.solutionFiles, entry.alternativeFiles]) {
      const result = judgeOwnTests(await execute(entry.project, files, [], true));
      assert.equal(result.status, "passed", entry.id);
      // C12.5 tiene la regla protegida; su prueba se contrasta con el defecto de C12.4.
      const source = entry.id === "C12.5" ? projects.find(e => e.id === "C12.4")! : entry;
      assert.ok(source.project);
      const regressions = [source.mistakeFiles];
      // Cobrar de más y rechazar un pago exacto son fallos independientes.
      if (entry.id === "C10.5") regressions.push(source.project.files);
      if (source.id === "C12.4") {
        // El aviso es correcto, pero la segunda petición deshace el primer préstamo.
        const lostLoan = `
original = atender
def atender(juegos, ficha):
    aceptada = original(juegos, ficha)
    if not aceptada and ficha["orden"] == "prestar" and ficha["id"] in juegos:
        juegos[ficha["id"]] = "libre"
    return aceptada`;
        regressions.push(source.solutionFiles.map(f => f.path === "reglas.py" ? { ...f, content: f.content + lostLoan } : f));
      }
      const tests = files.find(f => f.path === "pruebas.py")!;
      for (const broken of regressions) {
        const regression = broken.map(file => file.path === tests.path ? tests : file);
        const detected = judgeOwnTests(await execute(source.project, regression, [], true));
        assert.equal(detected.status, "assertion", entry.id);
      }
    }
  }
});

test("C11: las referencias consultan el recurso de apertura, no una constante igual al ejemplo", async () => {
  // Solo en la auditoría: se prepara otro manifiesto, no se edita un recurso protegido de un envío.
  for (const entry of projects.filter(e => e.project?.files.some(f => f.path === "inicial.json"))) {
    assert.ok(entry.project);
    for (const saldo of [0, 3]) {
      const files = entry.project.files.map(f => f.path === "inicial.json" ? { ...f, content: JSON.stringify({ saldo }) } : f);
      const project = { ...entry.project, files };
      for (const source of [entry.solutionFiles, entry.alternativeFiles]) {
        const snapshot = validateProjectSolution(project, source.filter(f => !f.readOnly));
        const output = await execute(project, snapshot, 1);
        const after = saldo === 0 ? 0 : 2;
        const expected = entry.id === "C11.4" ? { antes: saldo, despues: after } : after;
        const expectedFiles = entry.id === "C11.2" ? [] : [{ path: "estado.json", content: `{"saldo": ${after}}` }];
        assert.ok(judgeProject(output, { input: 1, expected, expectedFiles, visible: false, order: 0 }, "FUNCTION").passed, entry.id);
      }
    }
  }
});

test("C11–C12: al reabrir se conserva solo el estado, nunca el informe de rechazos", () => {
  const persistent = projects.filter(entry => entry.project?.verifyPersistence);
  for (const entry of persistent) {
    for (const fixture of entry.tests) {
      assert.ok(Array.isArray(fixture.input));
      assert.equal(fixture.expectedFiles?.length, 1);
      const [file] = fixture.expectedFiles;
      assert.equal(file.path, "estado.json");
      const state = JSON.parse(file.content);
      assert.ok(!("rechazados" in state));
      if (entry.id === "C11.5") {
        assert.deepEqual(state, { saldo: fixture.expected });
        assert.equal(fixture.expectedPersistence, fixture.expected);
      } else {
        const result = fixture.expected;
        assert.ok(result && typeof result === "object" && !Array.isArray(result));
        assert.deepEqual(state, entry.id === "C11.6" ? { saldo: result.saldo } : result.juegos ?? result.libres);
        assert.deepEqual(fixture.expectedPersistence, { ...result, rechazados: 0 });
      }
    }
  }
  const closing = persistent.find(e => e.id === "C12.5")!;
  const sequence = [{ id: "A", orden: "prestar" }, { id: "A", orden: "prestar" }, { id: "B", orden: "prestar" }, { id: "A", orden: "devolver" }];
  const fixture = closing.tests.find(t => t.visible && isDeepStrictEqual(t.input, sequence));
  const juegos = { A: "libre", B: "prestado" };
  assert.deepEqual(fixture?.expected, { juegos, rechazados: 1 });
  assert.deepEqual(fixture?.expectedPersistence, { juegos, rechazados: 0 });
});
