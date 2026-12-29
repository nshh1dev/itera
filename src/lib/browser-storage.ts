import {
  activityKey, advance, emptyData, entryKey, personalAttempt, personalEntry, personalFiles, personalRef,
  type Activity, type Attempt, type AttemptInput, type Draft, type Outcome, type PersonalData,
  type PersonalEntry, type Progress, type SaveState, type Work,
} from "./browser-work";
import type { Filters } from "./training";

const stores = ["drafts", "attempts", "progress", "entries", "state"] as const;
type Store = typeof stores[number];
const database = "itera-personal";
export const storageVersion = 1;

function request<T>(operation: IDBRequest<T>) {
  return new Promise<T>((resolve, reject) => {
    operation.onsuccess = () => resolve(operation.result);
    operation.onerror = () => reject(operation.error);
  });
}

// Solo esperar solicitudes de la propia transacción dentro de action. La
// confirmación de put por sí sola no descarta un aborto posterior por cuota.
async function transaction<T>(db: IDBDatabase, names: readonly Store[], mode: IDBTransactionMode,
  action: (tx: IDBTransaction) => Promise<T>): Promise<T> {
  const tx = db.transaction([...names], mode);
  const done = new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error ?? new DOMException("Escritura interrumpida.", "AbortError"));
  });
  try {
    const value = await action(tx);
    await done;
    return value;
  } catch (error) {
    try { tx.abort(); } catch { /* La transacción ya terminó. */ }
    await done.catch(() => {});
    throw error;
  }
}

async function state(tx: IDBTransaction): Promise<SaveState> {
  return (await request(tx.objectStore("state").get("current"))) ?? emptyData().state;
}

async function change(tx: IDBTransaction) {
  const next = await state(tx);
  next.change++;
  await request(tx.objectStore("state").put(next, "current"));
  return next.change;
}

export function openStorage(onClose?: () => void): Promise<BrowserStorage> {
  return new Promise((resolve, reject) => {
    const opening = indexedDB.open(database, storageVersion);
    let blocked = false;
    opening.onblocked = () => {
      blocked = true;
      reject(new DOMException("Cierra las demás pestañas de Itera y vuelve a intentarlo.", "BlockedError"));
    };
    opening.onupgradeneeded = () => {
      if (blocked) return opening.transaction?.abort();
      const db = opening.result;
      db.createObjectStore("drafts", { keyPath: "id" }).createIndex("activity", "key");
      db.createObjectStore("attempts", { keyPath: "id" }).createIndex("status", "status");
      for (const name of ["progress", "entries", "state"]) db.createObjectStore(name);
    };
    opening.onerror = () => reject(opening.error);
    opening.onsuccess = () => {
      const db = opening.result;
      if (blocked) return db.close();
      db.onversionchange = db.onclose = () => {
        db.close();
        onClose?.();
      };
      resolve(new BrowserStorage(db));
    };
  });
}

export async function withStorage<T>(action: (db: BrowserStorage) => Promise<T>) {
  const db = await openStorage();
  try { return await action(db); }
  finally { db.close(); }
}

export function notifyReaders() {
  window.dispatchEvent(new Event("itera:personal"));
  try {
    const channel = new BroadcastChannel("itera:personal");
    channel.postMessage("changed");
    channel.close();
  } catch { /* Se vuelve a leer al recuperar el foco. */ }
}

export class BrowserStorage {
  private db: IDBDatabase;

  constructor(db: IDBDatabase) { this.db = db; }

  close() { this.db.close(); }

  snapshot(): Promise<PersonalData> {
    return transaction(this.db, stores, "readonly", async tx => {
      const [drafts, attempts, progress, entries, current] = await Promise.all([
        request(tx.objectStore("drafts").getAll()), request(tx.objectStore("attempts").getAll()),
        request(tx.objectStore("progress").getAll()), request(tx.objectStore("entries").getAll()), state(tx),
      ]);
      return { drafts, attempts, progress, entries, state: current };
    });
  }

  overview(ref: Activity) {
    return transaction(this.db, ["drafts", "state", "progress", "entries"], "readonly", async tx => {
      const items: Draft[] = await request(tx.objectStore("drafts").index("activity").getAll(activityKey(ref)));
      const progress: Progress[] = await request(tx.objectStore("progress").getAll());
      const favorite = await request(tx.objectStore("entries").get("favorite:" + activityKey(ref)));
      return { drafts: items.sort((a, b) => b.changed - a.changed), state: await state(tx), progress, favorite: !!favorite?.active };
    });
  }

  routeSummary() {
    return transaction(this.db, ["drafts", "progress", "entries", "state"], "readonly", async tx => {
      const progress: Progress[] = await request(tx.objectStore("progress").getAll());
      const entries: PersonalEntry[] = await request(tx.objectStore("entries").getAll());
      const started = new Set<string>();
      await new Promise<void>((resolve, reject) => {
        const cursor = tx.objectStore("drafts").index("activity").openKeyCursor(null, "nextunique");
        cursor.onerror = () => reject(cursor.error);
        cursor.onsuccess = () => {
          if (!cursor.result) return resolve();
          started.add(String(cursor.result.key));
          cursor.result.continue();
        };
      });
      return { progress, started, entries, state: await state(tx) };
    });
  }

  save(ref: Activity, base: Draft | undefined, work: Work): Promise<Draft> {
    const identity = personalRef(ref);
    const files = personalFiles(work.files);
    const note = work.note;
    const key = activityKey(identity);
    return transaction(this.db, ["drafts", "state"], "readwrite", async tx => {
      const drafts = tx.objectStore("drafts");
      const current: Draft | undefined = base && await request(drafts.get(base.id));
      // Comparación y escritura bajo el mismo bloqueo de IndexedDB. Si otra
      // pestaña avanzó, esta edición continúa en su propia versión.
      const match = current && activityKey(current.ref) === key && current.revision === base?.revision;
      if (match && current.note === note && JSON.stringify(current.files) === JSON.stringify(files)) return current;
      const draft = {
        id: match ? current.id : crypto.randomUUID(), ref: identity, key,
        revision: match ? current.revision + 1 : 1, changed: await change(tx), files, note,
      };
      await request(drafts.put(draft));
      return draft;
    });
  }

  record(value: PersonalEntry) {
    const entry = personalEntry(value);
    return transaction(this.db, ["entries", "state"], "readwrite", async tx => {
      const entries = tx.objectStore("entries");
      const key = entryKey(entry);
      const previous: PersonalEntry | undefined = await request(entries.get(key));
      if (entry.kind === "help" && previous?.kind === "help") {
        entry.opened = [...new Set([...previous.opened, ...entry.opened])];
      }
      if (JSON.stringify(previous) === JSON.stringify(entry)) return;
      await request(entries.put(entry, key));
      await change(tx);
    });
  }

  // Comparar y cambiar el reto bajo el mismo bloqueo en todas las pestañas.
  // El envío pendiente y el borrador anterior conservan su identidad.
  acceptTraining(expected: Activity | undefined, ref: Activity, title: string, filters: Filters) {
    if (ref.mode !== "training" || !ref.session || ref.session === "preview") throw new Error("Falta la sesión.");
    return transaction(this.db, ["entries", "state"], "readwrite", async tx => {
      const store = tx.objectStore("entries");
      const entries: PersonalEntry[] = await request(store.getAll());
      const current = entries.find(entry => entry.kind === "training" && entry.status === "active");
      if ((current?.kind === "training" ? activityKey(current.ref) : null) !== (expected ? activityKey(expected) : null)) return;
      if (current?.kind === "training") {
        await request(store.put({ ...current, status: "skipped" }, entryKey(current)));
      }
      const order = await change(tx);
      const next = personalEntry({ kind: "training", ref, status: "active", filters, order });
      const visit = personalEntry({ kind: "visit", ref, title, openedAt: new Date().toISOString() });
      await request(store.add(next, entryKey(next)));
      await request(store.add(visit, entryKey(visit)));
      return await request<PersonalEntry[]>(store.getAll());
    });
  }

  private updateState(update: (value: SaveState) => void) {
    return transaction(this.db, ["state"], "readwrite", async tx => {
      const value = await state(tx);
      update(value);
      await request(tx.objectStore("state").put(value, "current"));
      return value;
    });
  }

  reminders(enabled: boolean) {
    return this.updateState(value => { value.reminders = enabled; });
  }

  requestedCopy(revision: number) {
    return this.updateState(value => {
      // Una edición de otra pestaña posterior a la foto sigue pendiente.
      value.downloaded = Math.max(value.downloaded, Math.min(revision, value.change));
    });
  }

  private async begin(input: AttemptInput) {
    return transaction(this.db, ["attempts", "state"], "readwrite", async tx => {
      const attempts = tx.objectStore("attempts");
      const existing: Attempt | undefined = await request(attempts.get(input.id));
      if (existing) {
        if (JSON.stringify(personalAttempt(existing)) !== JSON.stringify(input)) {
          throw new Error("El identificador ya corresponde a otro envío.");
        }
        return { attempt: existing, created: false };
      }
      const attempt: Attempt = { ...input, started: new Date().toISOString(), ended: null, status: "running" };
      await request(attempts.add(attempt));
      await change(tx);
      return { attempt, created: true };
    });
  }

  private finish(id: string, status: Outcome) {
    return transaction(this.db, ["attempts", "progress", "entries", "state"], "readwrite", async tx => {
      const attempts = tx.objectStore("attempts");
      const attempt: Attempt = await request(attempts.get(id));
      if (attempt.status !== "running") return attempt;
      attempt.status = status;
      attempt.ended = new Date().toISOString();
      await request(attempts.put(attempt));
      const progress = tx.objectStore("progress");
      const key = activityKey(attempt.ref);
      const previous: Progress | undefined = await request(progress.get(key));
      const help = await request(tx.objectStore("entries").get("help:" + key));
      const next = advance(previous, attempt, !!help?.opened.length);
      if (next) await request(progress.put(next, key));
      await change(tx);
      return attempt;
    });
  }

  // El navegador libera el bloqueo si la pestaña desaparece. No se mantiene
  // una transacción abierta mientras se ejecuta la función del coordinador.
  async run(input: AttemptInput, evaluate: (snapshot: AttemptInput) => Promise<Outcome>): Promise<Attempt> {
    const snapshot = personalAttempt(input);
    return await navigator.locks.request("itera:attempt:" + snapshot.id, async () => {
      const { attempt, created } = await this.begin(snapshot);
      if (attempt.status !== "running") return attempt;
      if (!created) return this.finish(attempt.id, "interrupted");
      let result: Outcome;
      try { result = await evaluate(snapshot); }
      catch { result = "error"; }
      return this.finish(attempt.id, result);
    });
  }

  async recoverInterrupted() {
    const ids = await transaction(this.db, ["attempts"], "readonly", tx =>
      request(tx.objectStore("attempts").index("status").getAllKeys("running")));
    for (const id of ids) {
      await navigator.locks.request("itera:attempt:" + id, { ifAvailable: true }, async lock => {
        if (lock) await this.finish(String(id), "interrupted");
      });
    }
  }
}
