// Solo código editorial fijo de la auditoría local, un intérprete por llamada.
import { parentPort, workerData } from "node:worker_threads";
import { readFileSync } from "node:fs";
import { loadPyodide } from "pyodide";

try {
  const python = await loadPyodide({ jsglobals: Object.create(null), stdin: () => null, stdout() {}, stderr() {} });
  python.runPython(readFileSync(new URL("../../src/lib/python-driver.py", import.meta.url), "utf8"));
  python.globals.set("payload", JSON.stringify(workerData));
  const text = python.runPython(`
with contextlib.redirect_stdout(io.StringIO()) as out, contextlib.redirect_stderr(io.StringIO()) as err:
    result = observe(json.loads(payload))
json.dumps(dict(result=result, stdout=out.getvalue(), stderr=err.getvalue()), allow_nan=False)
`);
  parentPort.postMessage(text);
} catch {
  // No transportar trazas, contenido ni entradas privadas en los errores.
  parentPort.postMessage(null);
}
