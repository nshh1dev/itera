// Un único caso por intérprete. No se carga ningún paquete a partir de imports.
async function boot(assets) {
  if (self.origin !== "null") throw new Error("Se requiere un origen opaco.");
  const [{ loadPyodide }, { default: createPyodideModule }] = await Promise.all([
    import(assets["pyodide.mjs"]), import(assets["pyodide.asm.mjs"]),
  ]);
  // Pyodide pide estas dos URL incluso con el módulo JS y el lockfile inyectados.
  // No delegar en fetch nativo: la CSP del marco prohíbe toda conexión.
  const indexURL = "https://pyodide.invalid/";
  self.fetch = async url => {
    if (String(url) === indexURL + "pyodide.asm.wasm") {
      return new Response(assets["pyodide.asm.wasm"], { headers: { "Content-Type": "application/wasm" } });
    }
    if (String(url) === indexURL + "python_stdlib.zip") return new Response(assets["python_stdlib.zip"]);
    throw new Error("Recurso no incluido en la prueba.");
  };
  const python = await loadPyodide({
    indexURL, packageBaseUrl: indexURL, createPyodideModule,
    lockFileContents: assets["pyodide-lock.json"],
    jsglobals: Object.create(null), stdin: () => null,
  });
  python.runPython(assets["run.py"]);
  python.globals.set("concept_parser", assets["concept.py"]);
  self.fetch = self.Worker = self.SharedWorker = undefined;
  self.onmessage = ({ data }) => {
    self.onmessage = null;
    try {
      const report = execute(python, data);
      self.postMessage({ type: "result", report });
    } catch {
      self.postMessage({ type: "error" });
    }
  };
  self.postMessage({ type: "ready", version: python.runPython("import sys; sys.version.split()[0]") });
}

function execute(python, { sample, bytes: allowance }) {
  let remaining = allowance;
  function capture() {
    const bytes = new Uint8Array(remaining);
    let length = 0;
    return {
      write(chunk) {
        if (chunk.length > remaining) {
          if (remaining >= 0) self.postMessage({ type: "limit" });
          remaining = -1;
          return chunk.length;
        }
        bytes.set(chunk, length);
        length += chunk.length;
        remaining -= chunk.length;
        return chunk.length;
      },
      text: () => new TextDecoder().decode(bytes.subarray(0, length)),
    };
  }
  const stdout = capture();
  const stderr = capture();
  python.setStdout(stdout);
  python.setStderr(stderr);
  python.globals.set("case_json", JSON.stringify(sample));
  const result = python.runPython("run_case(case_json)");
  // Conservar incluso -0.0 hasta que el coordinador lea el informe.
  return `{"result":${result},"stdout":${JSON.stringify(stdout.text())},"stderr":${JSON.stringify(stderr.text())}}`;
}

self.onmessage = ({ data }) => {
  self.onmessage = null;
  boot(data).catch(() => self.postMessage({ type: "error" }));
};
