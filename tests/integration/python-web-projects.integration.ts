import assert from "node:assert/strict";
import { test } from "node:test";
import { Worker } from "node:worker_threads";
import { logicProjects } from "../../content/python/exercises/python-logic-projects";
import { evaluateAttempt, type JudgeTest } from "../../src/lib/evaluation";
import { validateProjectSolution } from "../../src/lib/project";
import { observeProject, type ProjectRunner } from "../../src/lib/python-project";
import { decodeReport, observation } from "../../src/lib/python-protocol";
import { availableRuntime, runCode } from "../../src/server/execution/piston";
import { judgeOwnTests, judgeProject } from "../../src/server/execution/judge";

const run: ProjectRunner = async request => {
  const worker = new Worker(new URL("../support/pyodide-project.mjs", import.meta.url), { workerData: request, execArgv: [] });
  try {
    const text = await new Promise<string>((resolve, reject) => {
      worker.once("message", resolve);
      worker.once("error", () => reject(new Error("Fallo del intérprete.")));
      worker.once("exit", () => reject(new Error("Intérprete interrumpido.")));
    });
    return observation(decodeReport(text, request), 0);
  } finally { await worker.terminate(); }
};

test("C10–C12 · proyectos completos en Pyodide y Piston, sin servir referencias ni casos", { timeout: 1800000 }, async t => {
  const runtime = await availableRuntime("python");
  let total = 0, reopened = 0, own = 0;
  for (const entry of logicProjects) {
    const definition = entry.project;
    if (!definition) continue;
    const programs = { starter: definition.files, solution: entry.solutionFiles, alternative: entry.alternativeFiles, mistake: entry.mistakeFiles };
    for (const [kind, source] of Object.entries(programs)) {
      const files = validateProjectSolution(definition, source);
      const label: string = entry.id + " · " + kind;
      const tests: JudgeTest[] = entry.tests.map((fixture, order) => ({ ...fixture, order, visible: false }));
      const observations = [];
      const statuses = [];
      for (const fixture of tests) {
        const outputs = fixture.expectedFiles?.map(file => file.path) ?? [];
        const web = await observeProject(run, definition, files, fixture.input, outputs);
        assert.equal(web.state, "done", label);
        observations.push(web);
        const piston = await runCode("python", runtime, "", fixture.input, "FUNCTION", "", { definition, files });
        statuses.push(judgeProject(piston, fixture, "FUNCTION").status);
        total++;
        if (definition.verifyPersistence) reopened++;
      }
      const verdict = evaluateAttempt({ mode: "FUNCTION", tests }, observations, "preview");
      assert.deepEqual(verdict.results.map(item => item.status), statuses, label);
      assert.equal(verdict.status, ["solution", "alternative"].includes(kind) ? "PASSED" : "FAILED", label);
      assert.equal(verdict.counts, false);
      if (definition.testEntrypoint) {
        const web = await observeProject(run, definition, files, [], [], true);
        const piston = await runCode("python", runtime, "", [], "FUNCTION", "", { definition, files, purpose: "tests" });
        assert.equal(web.state === "done" ? "passed" : web.state === "exception" && web.error === "AssertionError" ? "assertion" : "runtime",
          judgeOwnTests(piston).status, label);
        own++;
      }
    }
    t.diagnostic(entry.id + " verificado.");
  }
  assert.deepEqual({ total, reopened, own }, { total: 320, reopened: 108, own: 16 });
});
