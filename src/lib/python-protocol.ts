import type { Observation } from "./evaluation";
import type { Json } from "./types";

export type PythonRequest =
  | { mode: "PROGRAM"; source: string; input: string }
  | { mode: "FUNCTION"; source: string; input: Json; captureArgument: boolean; module?: string; file?: string }
  | { mode: "AST"; source: string };

// Solo se admiten los tipos comunes a JSON, Python y JavaScript. Las claves se
// conservan sin normalización y los enteros deben tener representación exacta.
export function portableValue(value: unknown, depth = 0): value is Json {
  if (depth > 64) return false;
  if (value === null || typeof value === "boolean") return true;
  if (typeof value === "string") return value.isWellFormed();
  if (typeof value === "number") return Number.isFinite(value) && (!Number.isInteger(value) || Number.isSafeInteger(value));
  if (Array.isArray(value)) return value.every(item => portableValue(item, depth + 1));
  return typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype &&
    Object.entries(value).every(([key, item]) => key.isWellFormed() && portableValue(item, depth + 1));
}

export type PythonReport = {
  stdout: string; stderr: string; value?: Json; argument?: Json; file?: string;
  ast?: Json[]; error?: string; unsupported?: boolean;
};

// Los dos canales de consola son texto. Ni siquiera una línea JSON es un retorno.
export function decodeReport(text: string, request: PythonRequest): PythonReport {
  if (typeof text !== "string" || text.length > 400000) throw new Error("Respuesta demasiado grande.");
  const { stdout, stderr, result } = JSON.parse(text);
  if (typeof stdout !== "string" || typeof stderr !== "string" ||
      new TextEncoder().encode(stdout + stderr).length > 65536 ||
      !result || typeof result !== "object" || Array.isArray(result) ||
      JSON.stringify(result).length > 65536) throw new Error("Respuesta inválida.");
  const keys = Object.keys(result);
  if (keys.length === 1 && result.unsupported === true) return { stdout, stderr, unsupported: true };
  if (request.mode !== "AST" && keys.length === 1 && typeof result.error === "string" && result.error && result.error.length <= 200) {
    return { stdout, stderr, error: result.error };
  }
  if (request.mode === "AST") {
    if (keys.length !== 1 || !Array.isArray(result.ast) || !portableValue(result.ast)) throw new Error("Análisis inválido.");
    return { stdout, stderr, ast: result.ast };
  }
  const fields = request.mode === "FUNCTION"
    ? ["value", ...(request.captureArgument ? ["argument"] : []), ...(request.module ? ["file"] : [])] : [];
  if (keys.length !== fields.length || !fields.every(key => Object.hasOwn(result, key) && portableValue(result[key])) ||
      (fields.includes("file") && (typeof result.file !== "string" || !/^\d{1,8}$/.test(result.file)))) {
    throw new Error("El resultado no corresponde al caso.");
  }
  return { stdout, stderr, ...result };
}

export function observation(report: PythonReport, duration: number): Observation {
  const { stdout, stderr, value, argument, file, error, unsupported } = report;
  if (unsupported) return { state: "unsupported" };
  if (error) return { state: "exception", stdout, stderr, duration, error };
  return { state: "done", stdout, stderr, duration, value, argument,
    ...(file !== undefined && { files: [{ path: "cuenta.txt", content: file }] }) };
}
