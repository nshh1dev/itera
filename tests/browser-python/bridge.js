// Documento de origen opaco. El canal se crea aquí, nunca dentro de Python.
const { port1: channel, port2 } = new MessageChannel();
parent.postMessage("itera:frame", "*", [port2]);
let current;
channel.onmessage = ({ data }) => {
  const { id, type } = data;
  if (type === "stop") {
    if (current?.id === id) current.finish({ type: "stopped" });
    else channel.postMessage({ id, type: "stopped" });
    return;
  }
  if (type === "run" && current?.id === id) {
    current.worker.postMessage({ sample: data.sample, bytes: data.bytes });
    return;
  }
  if (type !== "start" || current || !Number.isSafeInteger(id)) return;
  const url = data.assets["worker.mjs"];
  let worker;
  function finish(message) {
    if (current?.id !== id) return;
    worker?.terminate();
    current = null;
    channel.postMessage({ id, ...message });
  }
  current = { id, finish };
  try {
    worker = new Worker(url, { type: "module" });
    current.worker = worker;
    worker.onmessage = ({ data: message }) => {
      if (current?.id !== id) return;
      if (message?.type === "ready" && typeof message.version === "string" && message.version.length < 24) {
        channel.postMessage({ id, type: "ready", version: message.version });
      } else if (message?.type === "result" && typeof message.report === "string" && message.report.length <= 400000) {
        finish({ type: "result", report: message.report });
      } else finish({ type: message?.type === "limit" ? "limit" : "error" });
    };
    worker.onerror = worker.onmessageerror = () => finish({ type: "error" });
    worker.postMessage(data.assets);
  } catch {
    finish({ type: "error" });
  }
};
