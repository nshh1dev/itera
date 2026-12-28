import { samples } from "./samples.mjs";
import { observation } from "./python-protocol";
import { evaluateAttempt } from "./evaluation";

import { createPython } from "./browser-python.mjs";

const { once } = createPython();

export async function run(key, signal, status) {
  const sample = samples[key];
  const { source, concept } = sample;
  const request = "argument" in sample
    ? { source, mode: "FUNCTION", input: sample.argument, captureArgument: true, module: sample.module }
    : { source, mode: "PROGRAM", input: sample.input ?? "" };
  const test = { input: request.input, expected: sample.expected ?? "", visible: true, order: 0 };
  if (key === "project") {
    test.expectedFiles = [{ path: "cuenta.txt", content: "13" }];
    test.expectedPersistence = [13, 1];
  }
  const contract = { mode: request.mode, tests: [test], preserveArgument: sample.preserveArgument,
    concept: concept && { rule: concept, activity: "GUIDED" } };
  const first = await once(request, signal, status);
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
  const reopened = await once({ ...request, input: [], file: first.report.file }, signal, status);
  const second = reopened.report ? observation(reopened.report, reopened.execution) : { state: reopened.state };
  return finish({ ...reopened, first: first.report }, second.state === "done"
    ? { ...observed, persistence: second.value, files: second.files } : second);
}
