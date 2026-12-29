import { samples } from "./samples.mjs";
import { observation } from "./python-protocol";
import { evaluateAttempt } from "./evaluation";

import { createPython } from "./browser-python.mjs";

const { once } = createPython();

export async function run(key, signal, status) {
  const sample = samples[key];
  const { source, concept } = sample;
  const request = key === "project"
    ? { mode: "PROJECT", entrypoint: "main.py", tests: false, input: sample.argument,
      limits: { sourceBytes: 65536, fileBytes: 32768, totalBytes: 32768, files: 20 },
      files: [{ path: "main.py", content: source }, { path: "contador.py", content: sample.module, readOnly: true }] }
    : "argument" in sample
    ? { source, mode: "FUNCTION", input: sample.argument, captureArgument: true }
    : { source, mode: "PROGRAM", input: sample.input ?? "" };
  const test = { input: request.input, expected: sample.expected ?? "", visible: true, order: 0 };
  if (key === "project") {
    test.expectedFiles = [{ path: "cuenta.txt", content: "13" }];
    test.expectedPersistence = [13, 1];
  }
  const contract = { mode: key === "project" ? "FUNCTION" : request.mode, tests: [test], preserveArgument: sample.preserveArgument,
    concept: concept && { rule: concept, activity: "GUIDED" } };
  const budget = { ms: 3000, bytes: 65536 };
  const first = await once(request, signal, status, budget);
  const observed = first.report ? observation(first.report, first.execution) : { state: first.state };
  function finish(run, result, ast) {
    return { ...run, verdict: evaluateAttempt(contract, [result], "preview", ast) };
  }
  if (observed.state !== "done") return finish(first, observed);
  if (concept) {
    // El programa nunca comparte módulos ni variables con el analizador.
    const analysis = await once({ mode: "AST", source }, signal, status);
    if (!analysis.report) return finish(analysis, { state: analysis.state });
    return finish(first, observed, analysis.report.ast);
  }
  if (key !== "project") return finish(first, observed);
  const restore = first.report.files.filter(file => file.path === "cuenta.txt" && /^\d{1,8}$/.test(file.content));
  if (restore.length !== 1 || first.report.files.length !== 1) return finish(first, { state: "invalid" });
  const reopened = await once({ ...request, input: [], restore }, signal, status, budget);
  const second = reopened.report ? observation(reopened.report, reopened.execution) : { state: reopened.state };
  return finish({ ...reopened, first: first.report }, second.state === "done"
    ? { ...observed, persistence: second.value, files: second.files } : second);
}
