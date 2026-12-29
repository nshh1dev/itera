import { createPython } from "./browser-python.mjs";
import { observation, type PythonRequest } from "./python-protocol";
import { evaluateAttempt, judgeVersion, type Observation } from "./evaluation";
import { lessonContract, supportedProgram, type BrowserLesson } from "./browser-route";
import { checkTrial, trialError, type Trial } from "./browser-trials";
import { notifyReaders, withStorage } from "./browser-storage";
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

async function check(python: ReturnType<typeof createPython>, lesson: BrowserLesson | Trial, request: ExecutionRequest, signal: AbortSignal) {
  async function execute(sample: PythonRequest, budget?: { ms: number; bytes: number }): Promise<Observation> {
    const run = await python.once(sample, signal, undefined, budget);
    return run.report ? observation(run.report, run.execution)
      : { state: run.state as "cancelled" | "limit" | "timeout" | "unavailable" | "invalid" | "disconnected" };
  }
  if ("kind" in lesson) return checkTrial(lesson, request, execute);
  const source = request.code!;
  const contract = lessonContract(lesson);
  const observations: Observation[] = [];
  for (const test of contract.tests) {
    const sample: PythonRequest = contract.mode === "PROGRAM"
      ? { mode: "PROGRAM", source, input: String(test.input) }
      : { mode: "FUNCTION", source, input: test.input, captureArgument: false };
    const result = await execute(sample);
    observations.push(result);
    if (result.state !== "done" && result.state !== "exception") break;
  }
  return evaluateAttempt(contract, observations, "route");
}

// Cambiar de reto puede dejar un envío anterior trabajando en esta pestaña.
// La recarga voluntaria debe esperar también a su escritura en IndexedDB.
let activeChecks = 0;
const checkListeners = new Set<() => void>();
export const checking = () => activeChecks > 0;
export function watchChecks(notify: () => void) {
  checkListeners.add(notify);
  return () => { checkListeners.delete(notify); };
}

export function browserExecution(lesson: BrowserLesson | Trial, book: BrowserNotebook) {
  const trial = "kind" in lesson;
  const ref = book.activity;
  const listeners = new Set<() => void>();
  let state: State = { python: "loading", firstPass: false, pending: null, completed: 0, result: null, error: "", storageError: "" };
  function update(patch: Partial<State>) {
    state = { ...state, ...patch };
    listeners.forEach(listener => listener());
  }
  let python: ReturnType<typeof createPython> | undefined;
  let version: string | undefined;
  let active: AbortController | undefined;
  let detached = false;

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
      python = createPython(process.env.NEXT_PUBLIC_ITERA_PYTHON);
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

  async function submit(engine: ReturnType<typeof createPython>, pythonVersion: string, request: ExecutionRequest, task: AbortController) {
    const id = request.idempotencyKey;
    let result: ExecutionResult | null = null;
    let notice: string | undefined;
    try {
      // La conexión del editor se cierra al cambiar de reto. El envío mantiene
      // la suya hasta que su propia transacción haya terminado.
      const attempt = await withStorage(db => db.run({
        id, ref, files: request.files ?? (request.prediction !== undefined
          ? [{ path: "respuesta.txt", content: request.prediction }] : [{ path: "main.py", content: request.code! }]),
        purpose: trial ? "example" : "check",
        versions: { judge: judgeVersion, pyodide: "314.0.8", python: pythonVersion },
      }, async (): Promise<Outcome> => {
        const verdict = await check(engine, lesson, request, task.signal);
        if (task.signal.aborted) return "cancelled";
        const { results, message, status } = verdict;
        const interrupted = status === "ERROR" || status === "INCONCLUSIVE";
        result = {
          id, mode: request.mode, status: interrupted ? "ERROR" : status, results, message,
          passedCount: results.filter(t => t.passed).length, totalCount: results.length,
        };
        if (interrupted) {
          notice = message;
          return status === "INCONCLUSIVE" ? "inconclusive" : "error";
        }
        return status === "PASSED" ? "passed" : "failed";
      }));
      notifyReaders();
      if (!detached) await book.refresh();
      if (active !== task) return;
      const firstPass = book.progress.some(item => activityKey(item.ref) === activityKey(ref) && item.firstPass === id);
      if (attempt.status === "cancelled") notice = "Comprobación detenida. Tu progreso se conserva.";
      const error = result || notice ? "" : "No se pudo terminar la comprobación.";
      update({ pending: null, completedRequest: request, result, firstPass, error, notice,
        python: attempt.status === "error" ? "unavailable" : "ready", completed: state.completed + 1 });
    } catch {
      if (active === task) update({ pending: null, error: "No se pudo guardar el intento. Conserva tu código y vuelve a comprobar la solución." });
    } finally {
      activeChecks--;
      checkListeners.forEach(notify => notify());
      if (detached) dispose();
    }
  }

  const start: Tracker["start"] = (source, mode, files, custom) => {
    if (state.pending || state.python !== "ready" || !python || !version || typeof source !== "string") return false;
    const answer = files ? { files } : trial && lesson.kind === "prediction" ? { prediction: source } : { code: source };
    const request: ExecutionRequest = { ...answer, variantId: lesson.slug, mode, custom, idempotencyKey: crypto.randomUUID() };
    const error = trial ? trialError(lesson, request)
      : mode !== "submit" || files || !supportedProgram(lesson.mode, source)
        ? "Este ensayo solo comprueba el cálculo de la plantilla. Conserva las dos líneas y usa la variable, enteros de hasta tres cifras y hasta tres operaciones (+, - o *)." : "";
    if (error) {
      update({ result: null, completedRequest: undefined, firstPass: false, notice: undefined, error });
      return false;
    }
    const task = active = new AbortController();
    activeChecks++;
    checkListeners.forEach(notify => notify());
    update({ pending: { version: 1, request }, completedRequest: undefined, result: null, error: "", notice: undefined, firstPass: false });
    void submit(python, version, request, task);
    return true;
  };

  return {
    getSnapshot: () => state,
    subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; },
    start, prepare, dispose, stop: () => active?.abort(),
    leave() {
      if (ref.mode === "training" && state.pending) detached = true;
      else dispose();
    },
  };
}
