import type { Json, RuntimeMode } from "./types";

export type PracticeCase = { input: Json; expected: Json };

// Las fichas de predicción muestran uno o dos enteros, uno por línea.
export function isTrainingPrediction(value: unknown): value is string {
  return typeof value === "string" && value.length <= 80 && /^-?\d+[ \t]*(?:\r?\n-?\d+)?$/.test(value.trimEnd());
}

function valid(value: unknown, depth = 0): boolean {
  if (depth > 16) return false;
  if (typeof value === "number") return Number.isFinite(value) && Math.abs(value) <= Number.MAX_SAFE_INTEGER;
  if (typeof value === "string") return !/[\u0000\uD800-\uDFFF]/u.test(value);
  if (!value || typeof value !== "object") return value === null || typeof value === "boolean";
  return Object.entries(value).every(([key, child]) => valid(key, depth + 1) && valid(child, depth + 1));
}

export function isPracticeCase(value: unknown): value is PracticeCase {
  if (!value || typeof value !== "object" || !("input" in value) || !("expected" in value)) return false;
  return Object.keys(value).length === 2 && valid(value) && JSON.stringify(value).length <= 8192;
}

export function practiceCase(input: string, expected: string, mode: RuntimeMode): PracticeCase | null {
  try {
    const data = mode === "PROGRAM" ? { input, expected } : { input: JSON.parse(input), expected: JSON.parse(expected) };
    return isPracticeCase(data) ? data : null;
  } catch { return null; }
}

export function savedPracticeCase(results: unknown): PracticeCase | null {
  if (!Array.isArray(results) || !results[0]) return null;
  const { input, expected } = results[0];
  const data = { input, expected };
  return isPracticeCase(data) ? data : null;
}
