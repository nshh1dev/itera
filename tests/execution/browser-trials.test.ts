import assert from "node:assert/strict";
import test from "node:test";
import { trainingBank } from "../../content/python/training/python-training-expansion";
import { logicProjects } from "../../content/python/exercises/python-logic-projects";
import { browserTrials } from "../../scripts/python-web-trials";
import { auditInterpreter } from "../../scripts/python-web-audit";
import { checkTrial, proposal, reopening, supportedSnapshot, trialError, trialRef } from "../../src/lib/browser-trials";
import { observeProject, projectDraft } from "../../src/lib/python-project";
import { projectArtifactLimits, projectLimits, type ProjectDefinition } from "../../src/lib/project";
import { personalFiles } from "../../src/lib/browser-work";
import { decodeReport, type ProjectRequest } from "../../src/lib/python-protocol";

const trials = browserTrials();
const project: ProjectDefinition = {
  version: 1, entrypoint: "turno.py", verifyPersistence: true,
  files: [{ path: "turno.py", content: "def solve(data): return data" }, { path: "datos.txt", content: "3", readOnly: true }],
};
const done = { state: "done" as const, value: 1, stdout: "", stderr: "", duration: 1 };
const files = [{ path: "estado.json", content: "1" }];

test("las 17 fichas salen de la selección pública, separadas del recorrido y sin reglas ni respuestas privadas", () => {
  assert.equal(trials.filter(item => item.kind === "project").length, 13);
  for (const trial of trials) {
    const ref = trialRef(trial);
    assert.equal(ref.edition, "python-web-p1-v1");
    assert.equal(ref.mode, trial.kind === "project" ? "route" : "training");
    JSON.parse(JSON.stringify(trial), (key, value) => {
      assert.ok(!["tests", "expectedPersistence", "counterexample", "solution", "mistake", "alternative", "solutionFiles"].includes(key));
      return value;
    });
    if (trial.kind !== "project") continue;
    assert.deepEqual(projectDraft(trial.project, personalFiles(trial.project.files)), trial.project.files);
    assert.ok(supportedSnapshot(trial.project, trial.project.files));
    assert.equal(trial.project.previousStep, undefined);
    assert.ok(!supportedSnapshot(trial.project, trial.project.files.map(file =>
      file.readOnly ? file : { ...file, content: file.content + "\nprint(0)" })));
  }
  for (const item of logicProjects) {
    if (!item.project?.verifyPersistence) continue;
    for (const fixture of item.tests.filter(t => t.visible)) {
      assert.ok(JSON.stringify(reopening(fixture.expected)) === JSON.stringify(fixture.expectedPersistence), item.id);
    }
  }
});

test("al reabrir se repone la plantilla y solo viajan los datos declarados, con el mismo presupuesto", async () => {
  const calls: ProjectRequest[] = [];
  const observed = await observeProject(async (sample, budget) => {
    calls.push(sample);
    if (calls.length === 1) {
      budget.ms -= 100;
      budget.bytes -= 20;
      return { ...done, files };
    }
    assert.deepEqual(budget, { ms: 2900, bytes: 65516 });
    return { ...done, files: [], value: 2 };
  }, project, project.files, [1], ["estado.json"]);
  assert.deepEqual(calls.map(c => [c.input, c.restore]), [[[1], undefined], [[], files]]);
  assert.ok(calls.every(c => c.entrypoint === "turno.py" && !("expected" in c)));
  assert.deepEqual(observed, { ...done, duration: 2, files: [], persistence: 2 });
  for (const state of ["cancelled", "timeout", "limit", "invalid", "fileLimit"] as const) {
    const result = await observeProject(async sample => sample.restore ? { state } : { ...done, files },
      project, project.files, [], ["estado.json"]);
    assert.deepEqual(result, { state });
  }
});

test("rutas, permisos y límites se verifican antes de ejecutar y antes de devolver datos al segundo intérprete", async () => {
  assert.throws(() => projectDraft(project, []));
  assert.throws(() => projectDraft(project, project.files));
  for (const snapshot of [[project.files[0]], [...project.files, project.files[0]],
    [project.files[0], { path: "datos.txt", content: "4" }],
    [{ path: "turno.py", content: "ñ".repeat(32769) }, project.files[1]]]) {
    await assert.rejects(observeProject(async () => done, project, snapshot, [], []));
  }
  for (const path of ["../a", "datos.txt", "otro.py", "turno.py", "__itera.py", "aux/data"]) {
    await assert.rejects(observeProject(async () => done, project, project.files, [], [path]));
  }
  for (const generated of [[{ path: "datos.txt", content: "1" }], [{ path: "otra.py", content: "" }],
    [...files, ...files], [{ path: "extra.txt", content: "4" }], [{ path: "estado.json", content: "á".repeat(16385) }]]) {
    let n = 0;
    const result = await observeProject(async () => { n++; return { ...done, files: generated }; }, project, project.files, [], ["estado.json"]);
    assert.equal(n, 1);
    assert.ok(result.state === "invalid" || result.state === "unsupported");
  }
});

test("un archivo de pruebas ejecuta su propia entrada y un caso personal solo compara el retorno", async () => {
  const trial = trials.find(item => item.kind === "project" && item.project.testEntrypoint);
  assert.ok(trial?.kind === "project");
  const request = { variantId: trial.slug, idempotencyKey: "sample", files: trial.project.files };
  const withTest = trial.project.files.map(file => file.path !== trial.project.testEntrypoint ? file
    : { ...file, content: file.content + "\nassert pagar(2, 2) == 0" });
  assert.ok(supportedSnapshot(trial.project, withTest));
  assert.ok(!supportedSnapshot(trial.project, withTest.map(file => ({ ...file, content: file.content + "\nprint(1)" }))));
  const own = await checkTrial(trial, { ...request, mode: "tests" }, async sample => {
    assert.ok(sample.mode === "PROJECT" && sample.tests && sample.entrypoint === trial.project.testEntrypoint);
    return { ...done, state: "exception", error: "AssertionError" };
  });
  assert.equal(own.results[0].status, "assertion");
  assert.equal(own.counts, false);
  const custom = await checkTrial(trial, { ...request, mode: "custom", custom: { input: [], expected: 1 } }, async () => ({ ...done, files }));
  assert.equal(custom.status, "PASSED");
  assert.equal(custom.counts, false);
});

test("el protocolo rechaza resultados parciales y el conductor limita archivos generados por bytes y cantidad", async () => {
  const request: ProjectRequest = { mode: "PROJECT", files: project.files, entrypoint: "turno.py", tests: false, input: [],
    limits: { ...projectArtifactLimits, sourceBytes: projectLimits.fileBytes } };
  for (const result of [{ value: 1 }, { value: 1, files, persistence: 2 }, { value: 1, files: [{}] }]) {
    assert.throws(() => decodeReport(JSON.stringify({ stdout: "", stderr: "", result }), request));
  }
  const py = await auditInterpreter();
  for (const [action, state] of [
    ["Path('a').write_text('ñ' * 16384)", "done"],
    ["Path('a').write_text('ñ' * 16385)", "fileLimit"],
    ["for n in range(2): Path(str(n)).write_text('a' * 16385)", "fileLimit"],
    ["for n in range(21): Path(str(n)).write_text('')", "fileLimit"],
    ["Path('datos.txt').write_text('4')", "unsupported"],
    ["raise ValueError()", "exception"],
  ]) {
    const content = "from pathlib import Path\ndef solve(data):\n    " + action + "\n    return 1";
    assert.equal(py.run({ ...request, files: [{ path: "turno.py", content }, project.files[1]] }).observed.state, state);
  }
});

test("Predecir ejecuta solo el programa fijo. Una respuesta no se interpreta ni completa una sesión", async () => {
  for (const trial of trials.filter(item => item.kind === "prediction")) {
    const request = { mode: "submit" as const, variantId: trial.slug, idempotencyKey: "id", prediction: "2\n4" };
    assert.ok(trialError(trial, { ...request, prediction: "print(1)" }));
    const result = await checkTrial(trial, request, async sample => {
      assert.deepEqual(sample, { mode: "PROGRAM", input: "", source: trial.program });
      return { ...done, stdout: "2\n4\n" };
    });
    assert.equal(result.status, "PASSED");
    assert.equal(result.counts, false);
    const failure = await checkTrial(trial, request, async () => ({ ...done, state: "exception", error: "Error" }));
    assert.equal(failure.status, "ERROR");
    assert.equal(failure.counts, false);
  }
});

test("las dos reglas públicas reproducen cada comparación del dominio y rechazan propuestas inválidas", () => {
  for (const trial of trials.filter(item => item.kind === "counterexample")) {
    const entry = trainingBank.find(item => item.id === trial.slug)!;
    const compare = entry.tests[0].counterexample!;
    const [alphabet, length] = trial.slug === "T121" ? ["ab-", 6] as const : ["abc", 5] as const;
    const visit = (candidate: string) => {
      assert.deepEqual(proposal(trial.slug, candidate), compare(candidate));
      if (candidate.length < length) for (const char of alphabet) visit(candidate + char);
    };
    visit("");
    for (const bad of ["ab\na", "a b", "123", "aaaaaaa"]) assert.equal(proposal(trial.slug, bad), null);
  }
});
