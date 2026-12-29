import { decodeReport } from "./python-protocol";

// Un canal por taller. Al abandonar un ejercicio se descarta el marco y su worker.
export function createPython(manifestIntegrity = "") {
  let assets;
  let sequence = 0;
  const frame = document.createElement("iframe");
  const lifetime = new AbortController();
  frame.hidden = true;
  frame.sandbox = "allow-scripts";
  const connection = new Promise(resolve => {
    function connect(event) {
      if (event.source !== frame.contentWindow || event.origin !== "null" ||
          event.data !== "itera:frame" || event.ports.length !== 1) return;
      window.removeEventListener("message", connect);
      resolve(event.ports[0]);
    }
    window.addEventListener("message", connect, { signal: lifetime.signal });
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
    // No mezclar los recursos de otra entrega con el juez de la pestaña abierta.
    const response = await fetch("/manifest.json", { signal, integrity: manifestIntegrity, credentials: "omit", redirect: "error" });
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
  async function once(sample, signal, status = () => {}, budget = { ms: 3000, bytes: 65536 }) {
    if (signal.aborted) return { state: "cancelled" };
    if (budget.ms <= 0) return { state: "timeout" };
    if (!frame.isConnected) return { state: "disconnected" };
    const id = ++sequence;
    const start = performance.now();
    const loading = new AbortController();
    const cancel = AbortSignal.any([signal, loading.signal, lifetime.signal]);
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
            timer = setTimeout(() => loading.abort(), budget.ms);
            status("running");
            channel.postMessage({ type: "run", id, sample, bytes: budget.bytes });
          } else if (running !== undefined && ["result", "limit"].includes(data.type)) {
            resolve(data);
          } else reject(new Error("Respuesta inesperada"));
        };
        channel.postMessage({ type: "start", id, assets });
      });
      const data = await Promise.race([response, aborted]);
      if (data.type === "limit") return { state: "limit" };
      const report = decodeReport(data.report, sample);
      budget.ms -= performance.now() - running;
      budget.bytes -= new TextEncoder().encode(report.stdout + report.stderr).length;
      if (budget.ms < 0) return { state: "timeout" };
      if (budget.bytes < 0) return { state: "limit" };
      return { state: report.error ? "exception" : "done", version, report,
        download: downloaded - start, startup: running - downloaded, execution: performance.now() - running };
    } catch {
      if (lifetime.signal.aborted) return { state: "cancelled" };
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

  function dispose() {
    lifetime.abort();
    frame.remove();
    void connection.then(port => port.close());
  }
  return { once, dispose };
}
