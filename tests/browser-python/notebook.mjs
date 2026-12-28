import { BrowserNotebook } from "./browser-notebook";
import { needsCopy } from "./browser-work";

const ref = { edition: "ensayo", mode: "route", activity: "saludo", variant: "python", session: null, version: 1 };
const get = id => document.getElementById(id);
const files = new Map([[get("main"), "main.py"], [get("extra"), "saludo.py"]]);
const fields = [...files.keys(), get("note")];
const reminders = get("reminders");
const download = get("download");
const book = new BrowserNotebook(ref, render);
let previous;

function render() {
  const status = get("status");
  status.dataset.state = book.error ? "error" : book.dirty ? "saving" : book.draft ? "saved" : "empty";
  status.textContent = book.error || (book.dirty ? "Guardando…" : book.draft
    ? "Guardado en este navegador." : "Tus cambios se guardarán al escribir.");
  get("failure").hidden = !book.error;
  reminders.checked = book.state.reminders;
  reminders.disabled = !!book.error;
  get("reminder").hidden = !needsCopy(book.state);

  const others = book.alternatives;
  const key = others.map(item => item.changed).join(",");
  if (key === previous) return;
  previous = key;
  get("notice").textContent = others.length ? "Hay otra versión del proyecto. Puedes seguir escribiendo." : "";
  get("versions").hidden = !others.length;
  get("copies").replaceChildren(...others.map(item => {
    const pre = document.createElement("pre");
    const files = item.files.map(file => file.path + "\n" + file.content);
    pre.textContent = ["Versión " + item.changed, ...files, "Mi apunte\n" + item.note].join("\n\n");
    return pre;
  }));
}

async function start() {
  get("retry").disabled = true;
  await book.open();
  if (book.draft && !book.dirty) {
    for (const [field, path] of files) {
      field.value = book.draft.files.find(file => file.path === path)?.content ?? "";
    }
    get("note").value = book.draft.note;
  }
  for (const field of fields) field.disabled = false;
  get("retry").disabled = download.disabled = false;
}

for (const field of fields) {
  field.oninput = () => {
    get("feedback").textContent = "";
    book.edit({
      files: [...files].map(([field, path]) => ({ path, content: field.value })),
      note: get("note").value,
    });
  };
}
get("retry").onclick = async () => {
  await start();
  get("main").focus();
};
reminders.onchange = () => void book.reminders(reminders.checked);
download.onclick = async () => {
  download.disabled = true;
  try {
    const { partial, unsaved } = await book.download(json => {
      const link = document.createElement("a");
      link.href = URL.createObjectURL(new Blob([json], { type: "application/json" }));
      link.download = "mi-progreso-itera.json";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    });
    get("feedback").textContent = partial ? "Copia parcial solicitada. Solo incluye lo disponible en esta pestaña."
      : unsaved ? "Copia solicitada con los cambios pendientes de guardar." : "Descarga solicitada. Comprueba el archivo.";
  } catch {
    get("feedback").textContent = "No se pudo preparar la copia. Conserva tu texto y vuelve a intentarlo.";
  } finally { download.disabled = false; }
};

window.addEventListener("focus", () => void book.refresh());
window.addEventListener("beforeunload", event => {
  if (book.dirty) {
    event.preventDefault();
    event.returnValue = true;
  }
});
window.addEventListener("pagehide", event => {
  if (!event.persisted) book.close();
});
await start();
