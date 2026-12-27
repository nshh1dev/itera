export const languages = ["python", "javascript", "typescript"] as const;
export type Language = (typeof languages)[number];
// Las variantes históricas se conservan para leer catálogos anteriores.
export const availableLanguages = ["python"] as const satisfies readonly Language[];
export type AvailableLanguage = (typeof availableLanguages)[number];
const defaultLanguage: AvailableLanguage = "python";
export function isLanguageAvailable(language: Language): language is AvailableLanguage {
  return (availableLanguages as readonly Language[]).includes(language);
}
export function publicLanguage(value: string | null | undefined): AvailableLanguage {
  return isLanguageAvailable((value ?? "") as Language) ? (value as AvailableLanguage) : defaultLanguage;
}
export const languageNames: Record<Language, string> = { python: "Python", javascript: "JavaScript", typescript: "TypeScript" };
export const levels = ["INITIATION", "BEGINNER", "INTERMEDIATE", "ADVANCED"] as const;
export type Level = (typeof levels)[number];
export const categories = ["Fundamentos", "Cadenas", "Arreglos", "Algoritmos", "Estructuras", "Grafos"] as const;
export const activityNames = { OBSERVATION: "Observación guiada", GUIDED: "Práctica guiada", PRACTICE: "Resolución de un reto", INTEGRATION: "Integración de lo aprendido" } as const;
export type ActivityType = keyof typeof activityNames;
export const levelNames: Record<Level, string> = { INITIATION: "Iniciación", BEGINNER: "Principiante", INTERMEDIATE: "Intermedio", ADVANCED: "Avanzado" };
export type Json = string | number | boolean | null | Json[] | { [key: string]: Json };
export const runtimeModes = ["FUNCTION", "PROGRAM"] as const;
export type RuntimeMode = (typeof runtimeModes)[number];
export const runtimeModeNames: Record<RuntimeMode, string> = { FUNCTION: "Función que devuelve un valor", PROGRAM: "Programa que imprime el resultado" };
// output es la salida del programa (stdout). En modo FUNCTION recoge solo los
// print de depuración; en modo PROGRAM es lo que se compara. Nunca se incluye
// para pruebas ocultas.
export type TestResult = { index: number; visible: boolean; passed: boolean; status: "passed" | "wrong" | "runtime" | "timeout" | "assertion"; input?: Json; expected?: Json; actual?: Json; counterexample?: { reference: number; defective: number } | null; expectedFiles?: { path: string; content: string }[]; actualFiles?: { path: string; content: string }[]; output?: string; error?: string };
export type ExecutionResult = { id: string; status: string; mode: string; passedCount: number; totalCount: number; results: TestResult[]; message?: string | null };
export type ExerciseCard = { id: string; slug: string; catalogEdition?: string | null; category: string; order: number; title: string; description: string; level: Level; minutes: number; runtimeMode: RuntimeMode; solved: boolean; started: boolean; solvedOther: boolean; practiceGoals?: string[]; activityType?: string; lastActivityAt?: string; lastSubmissionAt?: string; continuationAt?: string };
