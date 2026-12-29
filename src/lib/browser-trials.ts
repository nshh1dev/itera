import type { Activity } from "./browser-work";
import type { ExecutionRequest } from "./execution-tracker";
import { evaluateAttempt, judgeVersion, type Observation, type JudgeTest } from "./evaluation";
import { outputLines } from "./json-diff";
import { isPracticeCase, isTrainingPrediction } from "./practice-case";
import { validateProjectSnapshot, type ProjectDefinition, type ProjectFile } from "./project";
import { observeProject } from "./python-project";
import type { PythonRequest } from "./python-protocol";
import type { PublicExample } from "./public-examples";
import type { ActivityType, Json, Level, RuntimeMode, TestResult } from "./types";
import type { StudyGuide } from "../../content/python/learning-guides";
import type { TrainingApproach } from "./training";

export type BrowserPath = { slug: string; title: string; description: string; level: Level; diagnostics: readonly string[] };
export type BrowserModule = { slug: string; path: string; title: string; objective: string; question: string; slugs: readonly string[] };
export type BrowserCard = {
  id: string; title: string; level: Level; version: number; minutes: number; objective: string;
  origin: "route" | "training"; family: string; grade: number; baseId?: string; skill: string;
  approach?: TrainingApproach; pathSlug?: string;
};
export type BrowserConcept = {
  edition: string; slug: string; title: string; skill: string; label: string; caption: string;
  explanation: string; example: { input: Json; expected: Json };
};

export type Trial = {
  slug: string; title: string; objective: string; level: Level; minutes: number;
  statement: string; theory: string; hints: string[]; commonErrors: string[];
  version: number; starter: string;
  guide: StudyGuide; concepts: BrowserConcept[]; pathSlug?: string; activityType: ActivityType;
  previous?: string; next?: string;
} & (
  | { kind: "single"; origin: "route" | "training"; runtime: RuntimeMode; examples: PublicExample[] }
  | { kind: "project"; project: ProjectDefinition; examples: PublicExample[] }
  | { kind: "prediction"; program: string }
  | { kind: "counterexample" }
);

export function catalogRef(slug: string, version: number, training: boolean): Activity {
  return { edition: "python-web-p1-v1", activity: slug, version,
    mode: training ? "training" : "route", session: training ? "preview" : null, variant: "python" };
}

export function trialRef(trial: Trial): Activity {
  return catalogRef(trial.slug, trial.version, trial.kind === "single" ? trial.origin === "training" : trial.kind !== "project");
}

// Reglas deducidas de las dos consignas públicas. No se importa el banco.
export function proposal(slug: string, candidate: string) {
  const chars = [...candidate];
  if (slug === "T121" && /^[ab][ab-]{0,5}$/.test(candidate) && !candidate.endsWith("-")) {
    return { reference: candidate.split(/-+/).length, defective: candidate.split("-").length };
  }
  if (slug === "T122" && /^[abc]{1,5}$/.test(candidate)) {
    return { reference: chars.length - new Set(chars).size, defective: chars.filter((c, i) => c === chars[i - 1]).length };
  }
  return null;
}

// Ensayo cerrado. Nunca compilar una edición arbitraria del cuaderno.
// Las sustituciones se basan exclusivamente en texto de las plantillas públicas.
export function supportedSnapshot(project: ProjectDefinition, snapshot: ProjectFile[]) {
  const files = validateProjectSnapshot(project, snapshot);
  return files.every(({ path, content }, i) => {
    const original = project.files[i].content;
    const text = content.replace(/\r\n/g, "\n").trimEnd();
    if (text === original.trimEnd()) return true;
    if (path === project.testEntrypoint && text.startsWith(original.trimEnd() + "\n")) {
      const additions = text.slice(original.trimEnd().length + 1).split("\n");
      return additions.length <= 4 && additions.every(line => {
        if (original.startsWith("from reglas import pagar\n")) return /^assert pagar\(\d, \d\) == \d$/.test(line);
        if (original.startsWith("from reglas import viajar\n")) return /^assert viajar\(\d, \[-?\d(, -?\d){0,3}\]\) == \d$/.test(line);
        return original.startsWith("from reglas import atender\n") &&
          /^assert atender\(juegos, \{"id": "[ABX]", "orden": "(prestar|devolver)"\}\) == (True|False)$/.test(line);
      });
    }
    return [
      ["pagar(precio, saldo)", "pagar(saldo, precio)"],
      ["if precio < saldo:", "if precio <= saldo:"],
      ["json.dump(data, archivo)", "json.dump(ficha, archivo)"],
      ['ficha = {"saldo": 2}', "ficha = cargar()"],
      ["pagar(3, data)", 'pagar(ficha["saldo"], data)'],
    ].some(([before, after]) => original.includes(before) && text === original.replace(before, after).trimEnd());
  });
}

export function trialError(trial: Trial, request: ExecutionRequest) {
  if (trial.kind === "single") {
    if (request.mode !== "examples" || request.code?.replace(/\r\n/g, "\n").trimEnd() !== trial.starter.trimEnd()) {
      return "En esta ficha solo se ejecuta la plantilla original. Tu edición se conserva en el cuaderno.";
    }
  } else if (trial.kind === "project") {
    if (request.mode === "submit" || (request.mode === "tests" && !trial.project.testEntrypoint) ||
        (request.mode === "custom" && (!isPracticeCase(request.custom) ||
          (trial.project.verifyPersistence && !Array.isArray(request.custom.input))))) return "Revisa el tipo de entrada y la modalidad del proyecto.";
    if (!request.files || !supportedSnapshot(trial.project, request.files)) {
      return "Esta vista previa ejecuta la plantilla y cambios concretos de la consigna. Puedes guardar otros cambios sin ejecutarlos.";
    }
  } else if (trial.kind === "prediction") {
    if (request.mode !== "submit" || !isTrainingPrediction(request.prediction)) return "Escribe tu predicción con un número por línea.";
  } else if (!["examples", "submit"].includes(request.mode) || !request.code || !/^print\((['"])[abc-]{1,12}\1\)$/.test(request.code.trimEnd())) {
    return "Usa un solo print con una cadena de hasta 12 caracteres entre comillas. Puedes usar a, b, c y guiones.";
  }
}

// Conservar el estado devuelto y empezar un turno sin acciones. No adjuntar
// al catálogo la respuesta de la segunda ejecución de la instalación.
export function reopening(expected: Json): Json {
  if (typeof expected === "number") return expected;
  if (expected && typeof expected === "object" && !Array.isArray(expected) && "rechazados" in expected) {
    return { ...expected, rechazados: 0 };
  }
  throw new Error("Revisa la regla de reapertura del proyecto.");
}

type Runner = (request: PythonRequest, budget?: { ms: number; bytes: number }) => Promise<Observation>;
type Verdict = ReturnType<typeof evaluateAttempt>;

function feedback(result: TestResult): Verdict {
  return { version: judgeVersion, counts: false,
    status: result.passed ? "PASSED" : "FAILED", message: undefined, results: [result] };
}

export async function checkTrial(trial: Trial, request: ExecutionRequest, run: Runner): Promise<Verdict> {
  const error = trialError(trial, request);
  if (error) throw new Error(error);
  const { mode, custom } = request;
  const base = { index: 1, visible: true, input: "" };
  if (trial.kind === "single") {
    const tests = trial.examples.map((example, order) => ({ ...example, visible: true, order }));
    const observations: Observation[] = [];
    for (const { input } of tests) {
      // El intérprete recibe siempre el texto revisado, nunca el borrador libre.
      const result = await run(trial.runtime === "FUNCTION"
        ? { mode: "FUNCTION", source: trial.starter, input, captureArgument: false }
        : { mode: "PROGRAM", source: trial.starter, input: String(input) });
      observations.push(result);
      if (result.state !== "done" && result.state !== "exception") break;
    }
    return evaluateAttempt({ mode: trial.runtime, tests }, observations, "examples");
  }
  if (trial.kind !== "project") {
    const prediction = trial.kind === "prediction";
    const source = prediction ? trial.program : request.code!.trimEnd();
    const result = await run({ mode: "PROGRAM", source, input: "" });
    const test = { order: 0, visible: true, input: "", expected: request.prediction ?? "" };
    const verdict = evaluateAttempt({ mode: "PROGRAM", tests: [test] }, [result], "preview");
    if (result.state === "exception" && prediction) return { ...verdict, status: "ERROR", results: [], message: "No se pudo verificar el programa fijo." };
    if (prediction || result.state !== "done") return verdict;
    const actual = outputLines(result.stdout);
    const comparison = proposal(trial.slug, actual);
    const passed = !!comparison && comparison.reference !== comparison.defective;
    return feedback({ ...base, actual, output: result.stdout, counterexample: comparison, passed, status: passed ? "passed" : "wrong" });
  }
  const { project, examples } = trial;
  const outputs = [...new Set(examples.flatMap(test => test.expectedFiles?.map(file => file.path) ?? []))];
  if (mode === "tests") {
    const result = await observeProject(run, project, request.files!, [], [], true);
    if (result.state !== "done" && result.state !== "exception") return evaluateAttempt({ mode: "FUNCTION", tests: [] }, [result], "own-tests");
    const passed = result.state === "done";
    const error = result.state === "exception" ? result.error : undefined;
    return feedback({ ...base, passed, status: passed ? "passed" : error === "AssertionError" ? "assertion" : "runtime", error, output: result.stdout });
  }
  const personal = mode === "custom";
  const tests: JudgeTest[] = personal ? [{ input: custom!.input, expected: custom!.expected, order: 0, visible: true }]
    : examples.map((example, order) => ({ ...example, order, visible: true,
      ...(project.verifyPersistence && { expectedPersistence: reopening(example.expected) }) }));
  const observations: Observation[] = [];
  for (const test of tests) {
    const result = await observeProject(run, project, request.files!, test.input, outputs);
    // En el caso personal solo se pide predecir el retorno de la primera llamada.
    observations.push(personal && result.state === "done" ? { ...result, files: undefined } : result);
    if (result.state !== "done" && result.state !== "exception") break;
  }
  return evaluateAttempt({ mode: "FUNCTION", tests }, observations, personal ? "custom" : "examples");
}
