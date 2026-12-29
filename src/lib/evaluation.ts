import { firstDifference, firstTextDifference, outputLines } from "./json-diff";
import { conceptMessages, conceptRules, satisfiesConcept, type ConceptRule } from "./concept-validation";
import { portableValue } from "./python-protocol";
import type { Json, RuntimeMode, TestResult } from "./types";

export const judgeVersion = "python-web-1";
type FileData = { path: string; content: string };
export type JudgeTest = {
  order: number; visible: boolean; input: Json; expected: Json;
  expectedFiles?: FileData[] | null; expectedPersistence?: Json;
};
type Output = { stdout: string; value?: Json; files?: FileData[]; persistence?: Json };

// Igualdad de valores JSON. No construir explicaciones ni serializar los casos privados.
export function sameValue(a: Json, b: Json): boolean {
  if (Object.is(a, b)) return true;
  if (!a || !b || typeof a !== "object" || typeof b !== "object") return false;
  if (Array.isArray(a)) return Array.isArray(b) && a.length === b.length && a.every((item, i) => sameValue(item, b[i]));
  if (Array.isArray(b)) return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every(key => Object.hasOwn(b, key) && sameValue(a[key], b[key]));
}

// Punto de encuentro de los adaptadores. Aquí la consola ya está separada del retorno.
export function compareCase(mode: RuntimeMode, test: JudgeTest, output: Output): TestResult {
  const actual = mode === "PROGRAM" ? outputLines(output.stdout) : output.value;
  const expected = mode === "PROGRAM" ? outputLines(String(test.expected ?? "")) : test.expected;
  const files = output.files?.slice().sort((a, b) => a.path.localeCompare(b.path));
  const wanted = (test.expectedFiles ?? []).map(({ path, content }) => ({ path, content })).sort((a, b) => a.path.localeCompare(b.path));
  const persisted = test.expectedPersistence === undefined ||
    (output.persistence !== undefined && sameValue(output.persistence, test.expectedPersistence));
  const passed = actual !== undefined && sameValue(actual, expected) && sameValue(files ?? [], wanted) && persisted;
  const result: TestResult = { index: test.order + 1, visible: test.visible, passed, status: passed ? "passed" : "wrong" };
  if (!test.visible) return result;
  result.input = test.input;
  result.expected = test.expected;
  result.actual = actual;
  if (mode === "PROGRAM" || output.stdout) result.output = output.stdout;
  if (test.expectedFiles) result.expectedFiles = test.expectedFiles;
  if (files) result.actualFiles = files;
  if (!persisted) result.error = "El resultado del segundo proceso no coincide con la persistencia esperada.";
  return result;
}

export type Observation =
  | ({ state: "done"; argument?: Json; stderr: string; duration: number } & Output)
  | { state: "exception"; error: string; stdout: string; stderr: string; duration: number }
  | { state: "unsupported" | "unavailable" | "cancelled" | "timeout" | "limit" | "fileLimit" | "invalid" | "disconnected" };

export type Contract = {
  mode: RuntimeMode;
  tests: JudgeTest[];
  preserveArgument?: boolean;
  concept?: { activity: "GUIDED"; rule: ConceptRule };
};
type Purpose = "route" | "training" | "preview" | "examples" | "own-tests" | "custom" | "diagnostic";
type Status = "PASSED" | "FAILED" | "INCONCLUSIVE" | "ERROR";
const interruption = {
  unavailable: "No se pudo iniciar Python a tiempo.",
  cancelled: "Se detuvo la comprobación.",
  timeout: "La ejecución agotó el tiempo.",
  limit: "Se superó el límite de consola.",
  fileLimit: "Los archivos generados superan el límite de 20 archivos o 32 KiB en total.",
  invalid: "No se pudo leer la respuesta de Python.",
  disconnected: "Se perdió la conexión con Python.",
};

// La lista de casos y su propósito son del coordinador, nunca del intérprete.
// Una interrupción invalida el intento entero aunque ya hubiera una diferencia.
export function evaluateAttempt(contract: Contract, observations: Observation[], purpose: Purpose, ast?: unknown) {
  const { mode, tests, concept, preserveArgument } = contract;
  const results: TestResult[] = [];
  function finish(status: Status, message?: string) {
    const counts = (purpose === "route" || purpose === "training") && (status === "PASSED" || status === "FAILED");
    return { version: judgeVersion, status, results, counts, message };
  }
  for (const observation of observations) {
    if (observation.state !== "done" && observation.state !== "exception" && observation.state !== "unsupported") {
      return finish("ERROR", `${interruption[observation.state]} Vuelve a intentarlo.`);
    }
  }
  if (!tests.length || tests.length !== observations.length || (mode === "PROGRAM" && preserveArgument)) {
    return finish("INCONCLUSIVE", "Faltan comprobaciones del ejercicio.");
  }
  if (tests.some(test => !portableValue(test.input) || !portableValue(test.expected) ||
      (test.expectedPersistence !== undefined && !portableValue(test.expectedPersistence)) ||
      (mode === "PROGRAM" && (typeof test.input !== "string" || typeof test.expected !== "string")))) {
    return finish("INCONCLUSIVE", "Hay datos del ejercicio que no se pueden comparar.");
  }
  for (const [i, test] of tests.entries()) {
    const observation = observations[i];
    if (observation.state === "exception") {
      const result: TestResult = { index: test.order + 1, visible: test.visible, passed: false, status: "runtime" };
      if (test.visible) Object.assign(result, { input: test.input, expected: test.expected, error: observation.error });
      results.push(result);
      continue;
    }
    if (observation.state !== "done") return finish("INCONCLUSIVE", "Python produjo un valor que no se puede comparar sin perder información.");
    if ((mode === "FUNCTION" && !portableValue(observation.value)) ||
        (preserveArgument && !portableValue(observation.argument)) ||
        (test.expectedFiles && !observation.files) ||
        (test.expectedPersistence !== undefined && !portableValue(observation.persistence))) {
      return finish("INCONCLUSIVE", "Faltan datos para comprobar el resultado.");
    }
    const result = compareCase(mode, test, observation);
    if (preserveArgument && !sameValue(test.input, observation.argument!)) {
      result.passed = false;
      result.status = "wrong";
      if (test.visible) result.error = "La función dejó cambios en la entrada. Conserva el valor recibido.";
    }
    results.push(result);
  }
  const wrong = results.find(result => !result.passed);
  if (wrong) {
    if (!wrong.visible || wrong.error) return finish("FAILED", wrong.error);
    const difference = mode === "PROGRAM"
      ? firstTextDifference(String(wrong.expected), String(wrong.actual))
      : firstDifference(wrong.expected!, wrong.actual!);
    return finish("FAILED", difference?.message ?? "Revisa los archivos generados.");
  }
  if (concept) {
    if (mode !== "PROGRAM" || concept.activity !== "GUIDED" || !conceptRules.includes(concept.rule) || !Array.isArray(ast)) {
      return finish("INCONCLUSIVE", "Falta verificar la técnica indicada en el ejercicio.");
    }
    const satisfied = satisfiesConcept(ast, concept.rule, "portable");
    if (satisfied === null) return finish("INCONCLUSIVE", "No se pudo comprobar la técnica con esta forma de escribir el programa.");
    if (!satisfied) return finish("FAILED", conceptMessages[concept.rule]);
  }
  return finish("PASSED");
}
