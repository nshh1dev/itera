import { samples } from "./samples.mjs";
import { decodeReport, observation } from "./python-protocol";
import { evaluateAttempt } from "./evaluation";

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
  if (signal.aborted) return { state: "cancelled" };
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
    const report = decodeReport(data.report, sample);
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
  const { source, concept } = sample;
  const request = "argument" in sample
    ? { source, mode: "FUNCTION", input: sample.argument, captureArgument: true, module: sample.module }
    : { source, mode: "PROGRAM", input: sample.input ?? "" };
  const test = { input: request.input, expected: sample.expected ?? "", visible: true, order: 0 };
  if (key === "project") {
    test.expectedFiles = [{ path: "cuenta.txt", content: "13" }];
    test.expectedPersistence = [13, 1];
  }
  const contract = { mode: request.mode, tests: [test], preserveArgument: sample.preserveArgument,
    concept: concept && { rule: concept, activity: "GUIDED" } };
  const first = await once(request, signal, status);
  const observed = first.report ? observation(first.report, first.execution) : { state: first.state };
  function finish(run, result, ast) {
    return { ...run, verdict: evaluateAttempt(contract, [result], "preview", ast) };
  }
  if (observed.state !== "done") return finish(first, observed);
  if (concept) {
    // El programa nunca comparte módulos ni variables con el analizador.
    const analysis = await once({ mode: "AST", source }, signal, status);
    if (!analysis.report) return finish(analysis, { state: analysis.state });
    return finish(first, observed, analysis.report.ast);
  }
  if (key !== "project") return finish(first, observed);
  const reopened = await once({ ...request, input: [], file: first.report.file }, signal, status);
  const second = reopened.report ? observation(reopened.report, reopened.execution) : { state: reopened.state };
  return finish({ ...reopened, first: first.report }, second.state === "done"
    ? { ...observed, persistence: second.value, files: second.files } : second);
}
