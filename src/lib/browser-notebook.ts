import { openStorage, type BrowserStorage } from "./browser-storage";
import { activityKey, emptyData, personalCopy, type Activity, type Draft, type Work } from "./browser-work";

export function storageMessage(error: unknown) {
  switch ((error as DOMException)?.name) {
    case "QuotaExceededError": return "No queda espacio para guardar.";
    case "SecurityError":
    case "NotAllowedError": return "El navegador ha bloqueado el almacenamiento.";
    case "BlockedError": return "Cierra las demás pestañas de Itera y vuelve a intentarlo.";
    case "VersionError": return "Hay una versión más reciente de tus datos. Actualiza Itera.";
    default: return "No se pudo confirmar el guardado en este navegador.";
  }
}

// Un editor por actividad. Una notificación invalida la lista de alternativas,
// nunca el texto ni la selección del editor activo.
export class BrowserNotebook {
  private ref: Activity;
  private notify: () => void;
  private storage?: BrowserStorage;
  private channel?: BroadcastChannel;
  private base?: Draft;
  private pending?: Work;
  private writing = false;
  private overview = { drafts: [] as Draft[], state: emptyData().state };
  private sessionKey: string;
  private closed = false;
  error = "";

  constructor(ref: Activity, notify: () => void) {
    this.ref = ref;
    this.notify = notify;
    this.sessionKey = "itera:personal:" + activityKey(ref);
    try {
      this.channel = new BroadcastChannel("itera:personal");
      this.channel.onmessage = () => void this.refresh();
    } catch { /* Al recuperar el foco se vuelve a consultar IndexedDB. */ }
  }

  get draft() { return this.base; }
  get dirty() { return !!this.pending; }
  get state() { return this.overview.state; }
  get alternatives() {
    return this.overview.drafts.filter(d => d.id !== this.base?.id || d.revision !== this.base.revision);
  }

  private fail(error: unknown) {
    this.error = storageMessage(error);
    this.notify();
  }

  async open() {
    this.storage?.close();
    this.storage = undefined;
    this.error = "";
    try {
      const storage = await openStorage(() => {
        this.storage = undefined;
        this.fail(new Error());
      });
      if (this.closed) return storage.close();
      this.storage = storage;
      await storage.recoverInterrupted();
      this.overview = await storage.overview(this.ref);
      if (!this.pending && !this.base) {
        let preferred: string | null = null;
        try { preferred = sessionStorage.getItem(this.sessionKey); } catch { /* Se ofrece la más reciente. */ }
        this.base = this.overview.drafts.find(d => d.id === preferred) ?? this.overview.drafts[0];
      } else if (this.base && !this.overview.drafts.some(d => d.id === this.base?.id)) {
        // Si se perdió el almacén, el reintento explícito recupera el texto visible.
        this.pending ??= { files: this.base.files, note: this.base.note };
        this.base = undefined;
      }
      if (this.pending) await this.flush();
    } catch (error) {
      this.fail(error);
    }
    this.notify();
  }

  async refresh() {
    const storage = this.storage;
    if (!storage) return;
    try {
      const next = await storage.overview(this.ref);
      if (this.storage === storage) {
        this.overview = next;
        this.notify();
      }
    } catch (error) { this.fail(error); }
  }

  edit(work: Work) {
    this.pending = structuredClone(work);
    this.notify();
    void this.flush();
  }

  private async flush() {
    if (this.writing || !this.storage || this.error) return;
    this.writing = true;
    try {
      while (this.pending && !this.closed) {
        const work = this.pending;
        this.base = await this.storage.save(this.ref, this.base, work);
        try { sessionStorage.setItem(this.sessionKey, this.base.id); } catch { /* Las versiones siguen en IndexedDB. */ }
        if (work === this.pending) this.pending = undefined;
        this.channel?.postMessage("changed");
      }
    } catch (error) {
      this.fail(error);
    } finally {
      this.writing = false;
    }
    await this.refresh();
  }

  async reminders(enabled: boolean) {
    if (!this.storage) return;
    try {
      this.overview.state = await this.storage.reminders(enabled);
      this.channel?.postMessage("changed");
      this.notify();
    } catch (error) { this.fail(error); }
  }

  async download(requestDownload: (json: string) => void) {
    const storage = this.storage;
    const atClick = this.pending;
    let data;
    try { data = await storage?.snapshot(); }
    catch (error) { this.fail(error); }
    const work = this.pending ?? atClick;
    const pending = work && { ref: this.ref, ...work };
    const copy = personalCopy(data ?? { ...emptyData(), ...this.overview }, pending);
    requestDownload(JSON.stringify({ ...copy, partial: !data }, null, 2));
    if (storage && data && !pending) {
      try {
        this.overview.state = await storage.requestedCopy(copy.revision);
        this.channel?.postMessage("changed");
        this.notify();
      } catch (error) { this.fail(error); }
    }
    return { partial: !data, unsaved: !!pending };
  }

  close() {
    this.closed = true;
    this.channel?.close();
    this.storage?.close();
  }
}
