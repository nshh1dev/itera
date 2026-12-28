import type { ExecutionResult } from "./types";
import { isPracticeCase, isTrainingPrediction, type PracticeCase } from "./practice-case";
import { isValidProjectFileList, type ProjectFile } from "./project";

type Context = { variantId: string; diagnosticItemId?: string };
type Answer = { code: string; files?: never; prediction?: never }
  | { files: ProjectFile[]; code?: never; prediction?: never }
  | { prediction: string; code?: never; files?: never };
export type ExecutionRequest = Context & Answer & { mode: "examples" | "submit" | "tests" | "custom"; custom?: PracticeCase; idempotencyKey: string };
type PendingExecution = { version: 1; request?: ExecutionRequest; id?: string; uncertain?: boolean };
type Storage = Pick<globalThis.Storage, "getItem" | "setItem" | "removeItem">;
type State = { pending: PendingExecution | null; result: ExecutionResult | null; completedRequest?: ExecutionRequest; error: string; storageError: string; completed: number };

export function readPendingExecution(raw: string | null, context: Context): PendingExecution | null {
  if (!raw) return null;
  // Compatibilidad con la clave anterior de práctica: solo contenía el id remoto.
  if (!["null", "true", "false"].includes(raw) && !raw.startsWith("{") && /^[\w-]{1,100}$/.test(raw)) return { version: 1, id: raw };
  try {
    const value = JSON.parse(raw) as PendingExecution;
    if (value.version !== 1 || (value.id !== undefined && (typeof value.id !== "string" || !/^[\w-]{1,100}$/.test(value.id)))) return null;
    const request = value.request;
    const validFiles = request?.code === undefined && isValidProjectFileList(request?.files);
    const validCode = request?.files === undefined && typeof request?.code === "string" && request.code.length > 0 && request.code.length <= 30000;
    const validAnswer = request?.prediction === undefined ? validCode !== validFiles
      : isTrainingPrediction(request.prediction) && request.code === undefined && request.files === undefined &&
        request.mode === "submit" && !request.diagnosticItemId && context.variantId.startsWith("training-");
    if (request && (request.variantId !== context.variantId || request.diagnosticItemId !== context.diagnosticItemId || !validAnswer || (request.mode === "tests" && !validFiles) || !["examples", "submit", "tests", "custom"].includes(request.mode) || (request.mode === "custom" ? !isPracticeCase(request.custom) || validFiles || !!request.diagnosticItemId : !!request.custom) || typeof request.idempotencyKey !== "string" || !/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(request.idempotencyKey))) return null;
    return request || value.id ? { version: 1, request, id: value.id, uncertain: !!request && !value.id } : null;
  } catch { return null; }
}

// El transporte y el almacenamiento se inyectan para probar respuestas inciertas
// sin servidor ni sandbox. La instantánea no vuelve a leer el código del editor.
export function createExecutionTracker(options: Context & { key: string; userId?: string; storage: () => Storage; fetch: typeof fetch; initialResult?: ExecutionResult | null }) {
  let state: State = { pending: null, result: options.initialResult ?? null, error: "", storageError: "", completed: 0 };
  let inFlight = false;
  let failures = 0;
  const listeners = new Set<() => void>();
  const update = (patch: Partial<State>) => { state = { ...state, ...patch }; listeners.forEach(listener => listener()); };
  function persist(pending: PendingExecution) {
    try { options.storage().setItem(options.key, JSON.stringify({ ...pending, uncertain: !pending.id })); update({ storageError: "" }); return true; }
    catch { update({ storageError: "No se pudo guardar el seguimiento del intento en este navegador. No cierres esta página hasta recuperar el resultado." }); return false; }
  }
  try {
    const raw = options.storage().getItem(options.key);
    state.pending = readPendingExecution(raw, options);
    if (raw && !state.pending) state.storageError = "No se pudo leer el seguimiento anterior. No se ha enviado ningún programa nuevo.";
  } catch { state.storageError = "No se puede leer el seguimiento de intentos en este navegador."; }
  if (!state.pending && options.initialResult?.status === "RUNNING") state.pending = { version: 1, id: options.initialResult.id };

  function finish(patch: Partial<State>) {
    // Si falla la limpieza, la recarga solo volverá a consultar el mismo intento.
    try {
      const saved = readPendingExecution(options.storage().getItem(options.key), options);
      const pending = state.pending;
      if (saved && ((saved.id && saved.id === pending?.id) || (saved.request && saved.request.idempotencyKey === pending?.request?.idempotencyKey))) options.storage().removeItem(options.key);
      update({ storageError: "" });
    }
    catch { update({ storageError: "El resultado está disponible, pero no se pudo retirar su seguimiento local. Al recargar se consultará el mismo intento." }); }
    failures = 0;
    update({ pending: null, ...patch });
  }

  return {
    subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; },
    getSnapshot: () => state,
    getDelay: () => failures ? Math.min(1000 * 2 ** Math.min(failures - 1, 5), 30000) : 1000,
    start(response: string | { prediction: string }, mode: ExecutionRequest["mode"], files?: ProjectFile[], custom?: PracticeCase) {
      if (mode === "custom" ? !isPracticeCase(custom) || !!files || !!options.diagnosticItemId : !!custom) return false;
      if (state.pending || inFlight) return false;
      // Releer antes de reservar evita ignorar un intento abierto en otra pestaña.
      try {
        const raw = options.storage().getItem(options.key);
        const existing = readPendingExecution(raw, options);
        if (existing) { update({ pending: existing, result: null, completedRequest: undefined, error: "Recuperando el intento pendiente, sin enviar el código actual." }); return false; }
        if (raw) { update({ error: "El seguimiento anterior no es válido. Revisa los intentos recientes antes de iniciar otro." }); return false; }
      } catch { update({ error: "No se ha enviado el programa: habilita el almacenamiento del navegador y vuelve a intentarlo." }); return false; }
      let answer: Answer;
      if (typeof response !== "string") {
        if (mode !== "submit" || files || options.diagnosticItemId || !options.variantId.startsWith("training-") || !isTrainingPrediction(response.prediction)) return false;
        answer = { prediction: response.prediction };
      } else {
        if (files ? response.length > 0 || !isValidProjectFileList(files) : !response.trim() || mode === "tests") { update({ error: "La instantánea del intento no es válida." }); return false; }
        answer = files ? { files: files.map(file => ({ ...file })) } : { code: response };
      }
      const pending: PendingExecution = { version: 1, request: { variantId: options.variantId, ...(options.diagnosticItemId ? { diagnosticItemId: options.diagnosticItemId } : {}), ...answer, mode, ...(custom ? { custom } : {}), idempotencyKey: crypto.randomUUID() } };
      // Si no podemos persistir ANTES del POST, no creamos un intento irrecuperable.
      if (!persist(pending)) { update({ error: "No se ha enviado el programa. Habilita el almacenamiento y vuelve a intentarlo." }); return false; }
      failures = 0; update({ pending, result: null, completedRequest: undefined, error: "" }); return true;
    },
    async step() {
      const pending = state.pending;
      if (!pending || inFlight) return;
      inFlight = true;
      let feedback = "No pudimos confirmar el estado de tu intento.";
      try {
        const response = pending.id
          ? await options.fetch(`/api/executions/${encodeURIComponent(pending.id)}`, { cache: "no-store", signal: AbortSignal.timeout(8000) })
          : await options.fetch("/api/executions", {
            method: "POST", body: JSON.stringify(pending.request), signal: AbortSignal.timeout(15000),
            // También al recuperar un POST sin respuesta. La vista recuerda
            // la cuenta de origen sin cambiar las copias locales anteriores.
            headers: { "Content-Type": "application/json", ...(options.userId && { "X-Itera-Account": options.userId }) },
          });
        const payload = await response.json();
        if (!response.ok) {
          // Solo un rechazo explícito del POST libera la instantánea. Un GET
          // fallido (incluso sesión caducada) nunca autoriza una nueva evaluación.
          if (!pending.id && !pending.uncertain && [400, 401, 403, 404, 409, 413, 429, 503].includes(response.status)) {
            finish({ error: typeof payload.error === "string" ? payload.error : "No se pudo iniciar la ejecución." }); return;
          }
          if (response.status === 401) {
            feedback = !pending.id && typeof payload.error === "string"
              ? payload.error : "Inicia sesión para consultar tu intento.";
          }
          throw new Error(feedback);
        }
        if (!pending.id) {
          if (typeof payload.id !== "string" || !/^[\w-]{1,100}$/.test(payload.id)) throw new Error("Respuesta de inicio incompleta.");
          const accepted = { ...pending, id: payload.id };
          update({ pending: accepted, error: "" }); persist(accepted);
        } else {
          if (payload.id !== pending.id || !["RUNNING", "PASSED", "FAILED", "ERROR"].includes(payload.status) || !Array.isArray(payload.results)) throw new Error("Respuesta de evaluación incompleta.");
          if (payload.status !== "RUNNING") {
            // Solo en memoria: al recuperar por id puede no haber copia del envío.
            finish({ result: payload, completedRequest: pending.request, error: "", completed: state.completed + 1 });
            return;
          }
          update({ error: "" });
        }
        failures = 0;
      } catch {
        failures++;
        if (!pending.id && !pending.uncertain) {
          const uncertain = { ...pending, uncertain: true };
          update({ pending: uncertain }); persist(uncertain);
        }
        update({ error: `${feedback} Conservamos el intento y reintentaremos automáticamente, sin enviar otra solución.` });
      } finally { inFlight = false; }
    },
  };
}
