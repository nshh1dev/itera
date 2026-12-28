import { createPython } from "./browser-python.mjs";
import { observation, type PythonRequest } from "./python-protocol";
import { evaluateAttempt, judgeVersion, type Observation } from "./evaluation";
import { lessonContract, lessonRef, supportedProgram, type BrowserLesson } from "./browser-route";
import { activityKey, type Outcome } from "./browser-work";
import type { BrowserNotebook } from "./browser-notebook";
import type { createExecutionTracker, ExecutionRequest } from "./execution-tracker";
import type { ExecutionResult } from "./types";

type Tracker = ReturnType<typeof createExecutionTracker>;
type State = ReturnType<Tracker["getSnapshot"]> & {
  python: "loading" | "ready" | "unavailable";
  firstPass: boolean;
  notice?: string;
};

async function check(python: ReturnType<typeof createPython>, lesson: BrowserLesson, source: string, signal: AbortSignal) {
  const contract = lessonContract(lesson);
  const observations: Observation[] = [];
  for (const test of contract.tests) {
    const sample: PythonRequest = contract.mode === "PROGRAM"
      ? { mode: "PROGRAM", source, input: String(test.input) }
      : { mode: "FUNCTION", source, input: test.input, captureArgument: false };
    const run = await python.once(sample, signal);
    if (!run.report) {
      observations.push({ state: run.state as "cancelled" | "limit" | "timeout" | "unavailable" | "invalid" | "disconnected" });
      break;
    }
    observations.push(observation(run.report, run.execution));
  }
  return evaluateAttempt(contract, observations, "route");
}

export function browserExecution(lesson: BrowserLesson, book: BrowserNotebook) {
  const ref = lessonRef(lesson);
  const listeners = new Set<() => void>();
  let state: State = { python: "loading", firstPass: false, pending: null, completed: 0, result: null, error: "", storageError: "" };
  function update(patch: Partial<State>) {
    state = { ...state, ...patch };
    listeners.forEach(listener => listener());
  }
  let python: ReturnType<typeof createPython> | undefined;
  let version: string | undefined;
  let active: AbortController | undefined;

  function dispose() {
    active?.abort();
    active = undefined;
    python?.dispose();
    python = undefined;
    version = undefined;
  }

  async function prepare() {
    if (state.pending) return;
    dispose();
    const load = active = new AbortController();
    update({ python: "loading", error: "", notice: undefined });
    try {
      python = createPython();
      // Confirmar el arranque en el marco opaco antes de ofrecer la evaluación.
      const ready = await python.once({ mode: "PROGRAM", source: "print(0)", input: "" }, load.signal);
      if (load.signal.aborted) return;
      if (ready.report?.stdout !== "0\n" || !ready.version) throw new Error();
      version = ready.version;
      update({ python: "ready" });
    } catch {
      if (!load.signal.aborted) update({ python: "unavailable" });
    }
  }

  async function submit(engine: ReturnType<typeof createPython>, pythonVersion: string, source: string, id: string, task: AbortController) {
    const db = book.repository;
    const request = state.pending?.request;
    let result: ExecutionResult | null = null;
    let notice: string | undefined;
    try {
      if (!db) throw new Error();
      const attempt = await db.run({
        id, ref, files: [{ path: "main.py", content: source }], purpose: "check",
        versions: { judge: judgeVersion, pyodide: "314.0.8", python: pythonVersion },
      }, async (): Promise<Outcome> => {
        const verdict = await check(engine, lesson, source, task.signal);
        const { results, message, status } = verdict;
        result = {
          id, mode: "submit", status: verdict.counts ? status : "ERROR", results, message,
          passedCount: results.filter(t => t.passed).length, totalCount: lesson.cases.length,
        };
        if (task.signal.aborted) return "cancelled";
        if (!verdict.counts) {
          notice = message;
          return status === "INCONCLUSIVE" ? "inconclusive" : "error";
        }
        return status === "PASSED" ? "passed" : "failed";
      });
      await book.refresh();
      if (active !== task) return;
      const firstPass = book.progress.some(item => activityKey(item.ref) === activityKey(ref) && item.firstPass === id);
      if (attempt.status === "cancelled") notice = "Comprobación detenida. Tu progreso se conserva.";
      const error = result || notice ? "" : "No se pudo terminar la comprobación.";
      update({ pending: null, completedRequest: request, result, firstPass, error, notice,
        python: attempt.status === "error" ? "unavailable" : "ready", completed: state.completed + 1 });
    } catch {
      if (active === task) update({ pending: null, error: "No se pudo guardar el intento. Conserva tu código y vuelve a comprobar la solución." });
    }
  }

  const start: Tracker["start"] = (source, mode) => {
    if (state.pending || state.python !== "ready" || !python || !version || mode !== "submit" || typeof source !== "string") return false;
    if (!supportedProgram(lesson.mode, source)) {
      update({ result: null, completedRequest: undefined, firstPass: false, notice: undefined,
        error: "Este ensayo solo comprueba el cálculo de la plantilla. Conserva las dos líneas y usa la variable, enteros de hasta tres cifras y hasta tres operaciones (+, - o *)." });
      return false;
    }
    const id = crypto.randomUUID();
    const request: ExecutionRequest = { code: source, variantId: lesson.slug, mode, idempotencyKey: id };
    const task = active = new AbortController();
    update({ pending: { version: 1, request }, completedRequest: undefined, result: null, error: "", notice: undefined, firstPass: false });
    void submit(python, version, source, id, task);
    return true;
  };

  return {
    getSnapshot: () => state,
    subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; },
    start, prepare, dispose, stop: () => active?.abort(),
  };
}
