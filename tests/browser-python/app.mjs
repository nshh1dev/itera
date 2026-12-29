import { samples } from "./samples.mjs";
import { run } from "./controller.mjs";

const byId = id => document.getElementById(id);
const select = byId("sample");
const editor = byId("editor");
const output = byId("result");
const messages = {
  loading: "Descargando Python…", starting: "Iniciando Python…", running: "Ejecutando…",
  done: "Ejecución completada.", cancelled: "Ejecución detenida.", timeout: "Se alcanzó el límite de 3 segundos.",
  limit: "La consola superó los 64 KiB.", unavailable: "No se pudo iniciar Python. Vuelve a intentarlo.",
  invalid: "No se pudo interpretar la respuesta. Vuelve a intentarlo.",
  disconnected: "Se perdió la conexión con el intérprete. Recarga esta página.",
  idle: "Pulsa Ejecutar para probar la muestra. La primera vez se cargará Python.",
};
let active;
export let last;

function status(state) {
  byId("status").dataset.state = state;
  byId("status").textContent = last?.report?.error ?? messages[state];
}

function controls() {
  const changed = editor.value !== samples[select.value].source;
  byId("run").disabled = Boolean(active || changed);
  select.disabled = Boolean(active);
  byId("stop").disabled = !active;
  byId("reset").hidden = !changed;
  byId("reset").disabled = Boolean(active);
}

function choose() {
  last = null;
  const sample = samples[select.value];
  editor.value = sample.source;
  const info = byId("input");
  info.textContent = [
    sample.input && `Entrada\n${sample.input}`,
    "argument" in sample && `solve(${JSON.stringify(sample.argument)})`,
    sample.module && `contador.py\n${sample.module}`,
  ].filter(Boolean).join("\n\n");
  info.hidden = !info.textContent;
  output.hidden = true;
  status("idle");
  controls();
}

const key = "itera:prueba-python:muestra";
for (const [name, sample] of Object.entries(samples)) select.add(new Option(sample.label, name));
try {
  const saved = localStorage.getItem(key);
  if (Object.hasOwn(samples, saved)) select.value = saved;
} catch { /* La prueba también funciona sin almacenamiento. */ }
select.onchange = byId("reset").onclick = choose;
editor.oninput = controls;
byId("stop").onclick = () => active?.abort();
byId("run").onclick = async () => {
  if (active || editor.value !== samples[select.value].source) return;
  // Basta el identificador para recuperar exactamente la muestra enviada. Nunca guardar texto libre.
  try { localStorage.setItem(key, select.value); } catch { /* Sin recuperación en otra pestaña. */ }
  active = new AbortController();
  last = null;
  output.hidden = true;
  controls();
  try {
    last = await run(select.value, active.signal, status);
    status(last.state);
    if (last.report && !last.report.error) {
      const { stdout, stderr, value, argument, files } = last.report;
      const labels = { PASSED: "Coincide", FAILED: "Revisa el resultado", INCONCLUSIVE: "Comprobación incompleta", ERROR: "Comprobación interrumpida" };
      output.textContent = [
        `Python ${last.version} · ${labels[last.verdict.status]}`, last.verdict.message,
        stdout && `Salida: ${stdout}`, stderr && `Avisos: ${stderr}`,
        last.first && `Primera llamada: ${JSON.stringify(last.first.value)}`,
        value !== undefined && `Retorno: ${JSON.stringify(value)}`,
        argument !== undefined && `Argumento final: ${JSON.stringify(argument)}`, files && `cuenta.txt: ${files[0]?.content}`,
      ].filter(Boolean).join("\n");
      output.hidden = false;
    }
  } finally {
    active = null;
    controls();
  }
};
choose();
