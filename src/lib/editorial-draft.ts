import type { ActivityType, AvailableLanguage, Level, RuntimeMode } from "./types";

type EditorialVariant = {
  starter: string;
  solution: string;
  explanation: string;
  statement?: string;
  typeContract?: string;
};

export type EditorialData = {
  id?: string;
  versionId?: string;
  versionNumber?: number;
  // published describe esta versión; exercisePublished controla la visibilidad de la ficha.
  published?: boolean;
  exercisePublished?: boolean;
  slug: string;
  title: string;
  description: string;
  statement: string;
  objective: string;
  prerequisites: string[];
  practiceGoals: string[];
  prerequisiteSlugs: string[];
  complexity: string;
  commonErrors: string[];
  activityType: ActivityType;
  runtimeMode: RuntimeMode;
  conceptRule?: string;
  category: string;
  level: Level;
  minutes: number;
  hints: string[];
  constraints: string[];
  python: EditorialVariant;
  projects: Record<AvailableLanguage, string>;
  projectSolutions: Record<AvailableLanguage, string>;
  tests: string;
};

export function editorialHasChanges(data: EditorialData, initial: EditorialData) {
  const content = (value: EditorialData) => JSON.stringify({ ...value, id: undefined, versionId: undefined, versionNumber: undefined, published: undefined, exercisePublished: undefined });
  return content(data) !== content(initial);
}

// Valida la forma, no las reglas de publicación: una copia recuperable puede
// contener campos vacíos, JSON incompleto o una referencia todavía sin terminar.
export function readEditorialDraft(raw: string | null, initial: EditorialData): EditorialData | null {
  try {
    if (!raw || raw.length > 10_000_000) return null;
    const saved = JSON.parse(raw) as Record<string, unknown>;
    if (!saved || typeof saved !== "object") return null;
    const strings = ["slug", "title", "description", "statement", "objective", "complexity", "activityType", "runtimeMode", "category", "level", "tests"] as const;
    const arrays = ["prerequisites", "practiceGoals", "prerequisiteSlugs", "commonErrors", "hints", "constraints"] as const;
    if (strings.some(key => typeof saved[key] !== "string")) return null;
    if (arrays.some(key => !Array.isArray(saved[key]) || !(saved[key] as unknown[]).every(value => typeof value === "string"))) return null;
    if (typeof saved.minutes !== "number" || !Number.isFinite(saved.minutes)) return null;
    if (saved.conceptRule !== undefined && typeof saved.conceptRule !== "string") return null;
    const variant = saved.python;
    if (!variant || typeof variant !== "object") return null;
    const fields = variant as Record<string, unknown>;
    if (["starter", "solution", "explanation"].some(key => typeof fields[key] !== "string")) return null;
    if (["statement", "typeContract"].some(key => fields[key] !== undefined && typeof fields[key] !== "string")) return null;
    for (const field of ["projects", "projectSolutions"] as const) {
      const value = saved[field];
      if (value === undefined) continue;
      if (!value || typeof value !== "object" || Array.isArray(value)) return null;
      const byLanguage = value as Record<string, unknown>;
      if (typeof byLanguage.python !== "string") return null;
    }
    // Nunca restaurar identidad, permisos ni estado de publicación desde el navegador.
    const restored = { ...initial };
    for (const key of [...strings, ...arrays, "minutes", "conceptRule", "python"] as const) {
      Object.assign(restored, { [key]: saved[key] });
    }
    for (const key of ["projects", "projectSolutions"] as const) if (saved[key] !== undefined) restored[key] = { python: (saved[key] as { python: string }).python };
    if (initial.id) restored.slug = initial.slug;
    return restored;
  } catch { return null; }
}
