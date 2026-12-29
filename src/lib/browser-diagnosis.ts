import { firstDifference, outputLines } from "./json-diff";
import { levels, type Json, type Level, type RuntimeMode } from "./types";
import type { Activity } from "./browser-work";

export type Question = {
  slug: string; title: string; version: number; statement: string; starter: string;
  runtime: RuntimeMode; input: Json; expected: Json;
};

export function diagnosticRef(level: Level, item?: Question): Activity {
  return { edition: "python-web-p1-v1", mode: "diagnosis", variant: "resultado-publico",
    version: item?.version ?? 1, session: item ? level : null, activity: item?.slug ?? "nivel" };
}

export function matchesAnswer(item: Question, answer: string) {
  if (item.runtime === "PROGRAM") return outputLines(answer) === outputLines(String(item.expected));
  if (typeof item.expected === "string") return answer.trim() === item.expected;
  try { return !firstDifference(item.expected, JSON.parse(answer)); }
  catch { return false; }
}

// Orientación por lectura de dos ejemplos. El contraste es voluntario.
export function suggestedPath(level: Level, results: (boolean | undefined)[]) {
  const [a, b] = results;
  if (a === undefined || b === undefined) return;
  return a || b ? level : levels[Math.max(0, levels.indexOf(level) - 1)];
}
