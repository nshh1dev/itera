import assert from "node:assert/strict";
import { test } from "node:test";
import {
  activityKey, advance, emptyData, entryKey, needsCopy, personalCopy,
  type Activity, type Attempt, type PersonalEntry,
} from "../../src/lib/browser-work";

const ref: Activity = {
  edition: "demo", mode: "route", activity: "a", variant: "python", session: null, version: 1,
};
const attempt: Attempt = {
  id: "first", ref, purpose: "check", status: "passed", started: "2026-12-28T10:00:00Z",
  ended: "2026-12-28T10:00:01Z", files: [{ path: "main.py", content: "print(1)" }],
  versions: { judge: null, pyodide: null, python: null },
};

test("la identidad separa edición, actividad, variante, revisión, modo y sesión", () => {
  const changes: Partial<Activity>[] = [{}, { edition: "otra" }, { mode: "training" }, { mode: "diagnosis" },
    { activity: "b" }, { variant: "v2" }, { version: 2 }, { version: null }, { session: "1" }, { session: "2" }];
  assert.equal(new Set(changes.map(change => activityKey({ ...ref, ...change }))).size, changes.length);
  assert.notEqual(activityKey({ ...ref, edition: "a:b", activity: "c" }), activityKey({ ...ref, edition: "a", activity: "b:c" }));
  assert.notEqual(entryKey({ kind: "goal", mode: "route", weekly: 2 }), entryKey({ kind: "goal", mode: "training", weekly: 2 }));
});

test("solo las comprobaciones concluyentes actualizan el progreso y se conserva el primer aprobado", () => {
  for (const status of ["running", "cancelled", "interrupted", "inconclusive", "error"] as const) {
    assert.equal(advance(undefined, { ...attempt, status }), undefined);
  }
  assert.equal(advance(undefined, { ...attempt, purpose: "example" }), undefined);
  const failed = advance(undefined, { ...attempt, id: "zero", status: "failed" });
  assert.equal(failed?.firstPass, null);
  const passed = advance(failed, attempt);
  assert.deepEqual(advance(passed, { ...attempt, id: "again" }), {
    ref, checks: 3, firstPass: "first", lastAttempt: "again",
  });
});

test("la copia legible conserva versiones desconocidas y selecciona solo los campos personales", () => {
  const raw = { ...ref, version: null, solution: "reservado" };
  const files = [
    { path: "main.py", content: "# ñ", tests: ["reservado"] },
    { path: "solo-lectura.py", content: "reservado", readOnly: true },
  ];
  const entry = { kind: "favorite" as const, ref: raw, active: true, secret: "reservado" };
  const entries: PersonalEntry[] = [entry, { kind: "help", ref, opened: ["hint"] },
    { kind: "training", ref: { ...ref, mode: "training", session: "test" }, status: "active" },
    { kind: "diagnosis", ref: { ...ref, mode: "diagnosis" }, answer: "2" },
    { kind: "goal", mode: "route", weekly: 5 }, { kind: "preferences", editor: "simple", sound: true, theme: "light" }];
  const draft = { id: "one", ref: raw, files, note: "Mi nota", revision: 1, changed: 1, password: "reservado" };
  const old = { ...attempt, files, ref: raw, token: "reservado", versions: { ...attempt.versions, hidden: "reservado" } };
  const data = { ...emptyData(), drafts: [draft], attempts: [old], progress: [advance(undefined, old)!], entries };
  const copy = personalCopy(data, draft);
  assert.doesNotMatch(JSON.stringify(copy), /reservado|solo-lectura/);
  assert.equal(copy.attempts[0].ref.version, null);
  assert.deepEqual(copy.attempts[0].versions, { judge: null, python: null, pyodide: null });
  assert.deepEqual(copy.unsaved?.files, [{ path: "main.py", content: "# ñ" }]);
  assert.equal(copy.entries.length, 6);
  assert.equal(copy.drafts[0].note, "Mi nota");
});

test("el aviso solo se muestra con cambios posteriores a la última descarga solicitada", () => {
  const { state } = emptyData();
  assert.equal(needsCopy(state), false);
  assert.equal(needsCopy({ ...state, change: 1 }), true);
  assert.equal(needsCopy({ ...state, change: 1, reminders: false }), false);
  assert.equal(needsCopy({ ...state, change: 1, downloaded: 1 }), false);
});
