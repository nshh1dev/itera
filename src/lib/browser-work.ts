import type { ProjectFile } from "./project";
import type { Filters } from "./training";

// La sesión de práctica forma parte de la identidad. Nunca se usa el título,
// la posición en el catálogo ni el número de revisión del borrador como clave.
export type Activity = {
  edition: string;
  mode: "route" | "training" | "diagnosis";
  activity: string;
  variant: string;
  session: string | null;
  version: number | null;
};

export function activityKey(ref: Activity) {
  return JSON.stringify([ref.edition, ref.mode, ref.activity, ref.variant, ref.session, ref.version]);
}

export type Work = { files: ProjectFile[]; note: string };
export type Draft = Work & { id: string; ref: Activity; revision: number; changed: number };
export type Versions = { judge: string | null; pyodide: string | null; python: string | null };
export type Outcome = "passed" | "failed" | "cancelled" | "interrupted" | "error" | "inconclusive";
export type AttemptInput = {
  id: string;
  ref: Activity;
  versions: Versions;
  purpose: "check" | "example";
  files: ProjectFile[];
};
export type Attempt = AttemptInput & {
  started: string;
  ended: string | null;
  status: "running" | Outcome;
};
export type Progress = { ref: Activity; checks: number; firstPass: string | null; lastAttempt: string; assisted?: boolean };

export type PersonalEntry =
  | { kind: "visit"; ref: Activity; title: string; openedAt: string }
  | { kind: "favorite"; ref: Activity; active: boolean }
  | { kind: "help"; ref: Activity; opened: string[] }
  | { kind: "training"; ref: Activity; status: "active" | "skipped" | "completed"; filters?: Filters; order?: number }
  | { kind: "diagnosis"; ref: Activity; answer: string }
  | { kind: "goal"; mode: "route" | "training"; weekly: number }
  | { kind: "preferences"; editor: "simple" | "monaco"; sound: boolean; theme: "light" | "dark" | "system" };

export function entryKey(entry: PersonalEntry) {
  if (entry.kind === "preferences") return entry.kind;
  if (entry.kind === "goal") return entry.kind + ":" + entry.mode;
  return entry.kind + ":" + activityKey(entry.ref);
}

export type SaveState = { change: number; downloaded: number; reminders: boolean };
export type PersonalData = {
  drafts: Draft[];
  attempts: Attempt[];
  progress: Progress[];
  entries: PersonalEntry[];
  state: SaveState;
};

export function emptyData(): PersonalData {
  return { drafts: [], attempts: [], progress: [], entries: [], state: { change: 0, downloaded: 0, reminders: true } };
}

export function needsCopy(state: SaveState) {
  return state.reminders && state.change > state.downloaded;
}

export function advance(previous: Progress | undefined, attempt: Attempt, usedHelp?: boolean): Progress | undefined {
  if (attempt.purpose !== "check" || (attempt.status !== "passed" && attempt.status !== "failed")) return;
  const assisted = previous?.firstPass ? previous.assisted : attempt.status === "passed" ? usedHelp : undefined;
  return {
    ref: attempt.ref, checks: (previous?.checks ?? 0) + 1,
    firstPass: previous?.firstPass ?? (attempt.status === "passed" ? attempt.id : null),
    ...(assisted !== undefined && { assisted }),
    lastAttempt: attempt.id,
  };
}

// Selección explícita al escribir y al descargar. No serializar el catálogo,
// el objeto del ejecutor, campos de cuenta ni los archivos de solo lectura.
export function personalRef({ edition, mode, activity, variant, session, version }: Activity): Activity {
  return { edition, mode, activity, variant, session, version };
}

export function personalFiles(files: ProjectFile[]) {
  return files.filter(file => !file.readOnly).map(({ path, content }) => ({ path, content }));
}

export function personalEntry(entry: PersonalEntry): PersonalEntry {
  const { kind } = entry;
  switch (kind) {
    case "visit": return { kind, ref: personalRef(entry.ref), title: entry.title, openedAt: entry.openedAt };
    case "goal": return { kind, mode: entry.mode, weekly: entry.weekly };
    case "preferences": return { kind, editor: entry.editor, sound: entry.sound, theme: entry.theme };
    case "favorite": return { kind, ref: personalRef(entry.ref), active: entry.active };
    case "help": return { kind, ref: personalRef(entry.ref), opened: [...entry.opened] };
    case "training": return { kind, ref: personalRef(entry.ref), status: entry.status,
      ...(entry.order !== undefined && { order: entry.order }),
      ...(entry.filters && { filters: { level: entry.filters.level, family: entry.filters.family, mode: entry.filters.mode } }) };
    case "diagnosis": return { kind, ref: personalRef(entry.ref), answer: entry.answer };
    default: throw new Error("Dato personal no reconocido.");
  }
}

export function personalAttempt(input: AttemptInput): AttemptInput {
  const { id, ref, purpose, files, versions: { judge, pyodide, python } } = input;
  return { id, ref: personalRef(ref), purpose, files: personalFiles(files), versions: { judge, pyodide, python } };
}

export type PendingWork = Work & { ref: Activity };

export function personalCopy(data: PersonalData, pending?: PendingWork) {
  return {
    format: "itera", version: 1, created: new Date().toISOString(),
    revision: data.state.change, reminders: data.state.reminders,
    drafts: data.drafts.map(({ id, ref, revision, changed, files, note }) =>
      ({ id, ref: personalRef(ref), revision, changed, files: personalFiles(files), note })),
    attempts: data.attempts.map(attempt => ({
      ...personalAttempt(attempt), started: attempt.started, ended: attempt.ended, status: attempt.status,
    })),
    progress: data.progress.map(({ ref, checks, firstPass, lastAttempt, assisted }) =>
      ({ ref: personalRef(ref), checks, firstPass, lastAttempt, assisted })),
    entries: data.entries.map(personalEntry),
    ...(pending && { unsaved: { ref: personalRef(pending.ref), files: personalFiles(pending.files), note: pending.note } }),
  };
}
