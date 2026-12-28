import { samples } from "./samples.mjs";

let assets;
let sequence = 0;
const frame = document.createElement("iframe");
frame.hidden = true;
frame.sandbox = "allow-scripts";
const connection = new Promise(resolve => {
  function connect(event) {
    if (event.source !== frame.contentWindow || event.origin !== "null" ||
        event.data !== "itera:frame" || event.ports.length !== 1) return;
    window.removeEventListener("message", connect);
    resolve(event.ports[0]);
  }
  window.addEventListener("message", connect);
  frame.src = "/frame.html";
  document.body.append(frame);
});

// Los tres motores admiten módulos data: en un worker de origen opaco.
// En WebKit los blobs creados en otro origen no siempre son legibles desde ahí.
function moduleURL(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

async function download(signal) {
  const response = await fetch("/manifest.json", { signal });
  if (!response.ok) throw new Error("Manifiesto no disponible");
  const manifest = await response.json();
  const entries = await Promise.all(Object.entries(manifest).map(async ([name, integrity]) => {
    const resource = await fetch(`/runtime/${name}`, { integrity, signal, credentials: "omit", redirect: "error" });
    if (!resource.ok) throw new Error("Recurso no disponible");
    if (name.endsWith(".mjs")) return [name, await moduleURL(await resource.blob())];
    if (name.endsWith(".zip") || name.endsWith(".wasm")) return [name, await resource.arrayBuffer()];
    return [name, await resource.text()];
  }));
  return Object.fromEntries(entries);
}

function decode(text, sample) {
  if (typeof text !== "string" || text.length > 400000) throw new Error();
  const { stdout, stderr, result } = JSON.parse(text);
  if (typeof stdout !== "string" || typeof stderr !== "string" ||
      new TextEncoder().encode(stdout + stderr).length > 65536 ||
      !result || Array.isArray(result) || typeof result !== "object" || JSON.stringify(result).length > 8192) throw new Error();
  // En P0 solo se esperan enteros, listas cortas, el indicador AST y un archivo decimal.
  const numbers = value => Array.isArray(value) && value.length < 16 && value.every(Number.isSafeInteger);
  for (const [key, value] of Object.entries(result)) {
    if (key === "value" && (Number.isSafeInteger(value) || typeof value === "boolean" || numbers(value))) continue;
    if (key === "argument" && numbers(value)) continue;
    if (key === "error" && typeof value === "string" && value.length <= 200) continue;
    if (key === "file" && typeof value === "string" && /^\d{1,8}$/.test(value)) continue;
    throw new Error();
  }
  if (!result.error) {
    if (sample.mode === "ast" && typeof result.value !== "boolean") throw new Error();
    if (sample.argument && (!numbers(result.argument) || result.value === undefined)) throw new Error();
    if (sample.module && !result.file) throw new Error();
  }
  return { stdout, stderr, ...result };
}

// Esperar a que el marco termine el worker antes de permitir otro intento.
function stop(channel, id) {
  return new Promise(resolve => {
    const fallback = setTimeout(() => {
      frame.remove();
      channel.close();
      resolve(false);
    }, 1500);
    channel.onmessage = ({ data }) => {
      if (data?.id !== id || data.type !== "stopped") return;
      clearTimeout(fallback);
      resolve(true);
    };
    channel.postMessage({ type: "stop", id });
  });
}

// Un solo intento activo en la página. El reloj de ejecución empieza al recibir ready.
async function once(sample, signal, status) {
  if (!frame.isConnected) return { state: "disconnected" };
  const id = ++sequence;
  const start = performance.now();
  const loading = new AbortController();
  const cancel = AbortSignal.any([signal, loading.signal]);
  let timer = setTimeout(() => loading.abort(), 30000);
  let channel;
  let running;
  let version;
  status(assets ? "starting" : "loading");
  try {
    const aborted = new Promise((_, reject) => {
      cancel.addEventListener("abort", () => reject(cancel.reason), { once: true });
    });
    const [port, resources] = await Promise.race([Promise.all([connection, assets ?? download(cancel)]), aborted]);
    const downloaded = performance.now();
    channel = port;
    assets = resources;
    cancel.throwIfAborted();
    status("starting");
    const response = new Promise((resolve, reject) => {
      channel.onmessage = ({ data }) => {
        if (data?.id !== id) return;
        if (data.type === "ready" && running === undefined && /^\d+\.\d+\.\d+$/.test(data.version)) {
          version = data.version;
          clearTimeout(timer);
          running = performance.now();
          timer = setTimeout(() => loading.abort(), 3000);
          status("running");
          channel.postMessage({ type: "run", id, sample });
        } else if (running !== undefined && ["result", "limit"].includes(data.type)) {
          resolve(data);
        } else reject(new Error("Respuesta inesperada"));
      };
      channel.postMessage({ type: "start", id, assets });
    });
    const data = await Promise.race([response, aborted]);
    if (data.type === "limit") return { state: "limit" };
    const report = decode(data.report, sample);
    return { state: report.error ? "exception" : "done", version, report,
      download: downloaded - start, startup: running - downloaded, execution: performance.now() - running };
  } catch {
    if (channel && !await stop(channel, id)) return { state: "disconnected" };
    if (signal.aborted) return { state: "cancelled" };
    if (running === undefined) {
      assets = undefined;
      return { state: "unavailable" };
    }
    return { state: loading.signal.aborted ? "timeout" : "invalid" };
  } finally {
    clearTimeout(timer);
    loading.abort();
    if (channel) channel.onmessage = null;
  }
}

export async function run(key, signal, status) {
  const sample = samples[key];
  const first = await once(sample, signal, status);
  if (key !== "project" || first.state !== "done") return first;
  // Intérprete nuevo: volver a entregar las fuentes fijas y solo cuenta.txt.
  const reopened = await once({ ...sample, argument: [], file: first.report.file }, signal, status);
  return { ...reopened, first: first.report };
}
