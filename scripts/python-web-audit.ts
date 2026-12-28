// Ensayo privado: solo referencias fijas del repositorio. No leer código de la instalación.
import { readFileSync } from "node:fs";
import { loadPyodide } from "pyodide";
import { evaluateAttempt, judgeVersion, type Contract, type JudgeTest } from "../src/lib/evaluation";
import { decodeReport, observation, portableValue, type PythonRequest } from "../src/lib/python-protocol";
import { pythonConceptParser } from "../src/server/execution/concept-parsers";
import { sourceFor, type Preview } from "./python-web-catalog";

const driver = readFileSync(new URL("../src/lib/python-driver.py", import.meta.url), "utf8");
const kinds = ["solution", "alternative", "starter", "mistake"] as const;
type Kind = typeof kinds[number];
const preserve = new Set(["C08.2", "C08.3", "C08.4", "C08.5", "C08.6", "D08.6", "D08.7"]);

// Solo para este lote de confianza: se comparte el arranque, cada caso deserializa
// su propia entrada. En el navegador también se renueva el intérprete por caso.
export async function auditInterpreter() {
  const py = await loadPyodide({ jsglobals: Object.create(null), stdin: () => null, stdout() {}, stderr() {} });
  py.runPython(`${driver}
def capture(payload):
    with contextlib.redirect_stdout(io.StringIO()) as out, contextlib.redirect_stderr(io.StringIO()) as err:
        result = observe(json.loads(payload))
    return json.dumps(dict(result=result, stdout=out.getvalue(), stderr=err.getvalue()), allow_nan=False)
`);
  py.globals.set("concept_parser", pythonConceptParser);
  function run(request: PythonRequest) {
    py.globals.set("payload", JSON.stringify(request));
    const start = performance.now();
    const report = decodeReport(py.runPython("capture(payload)"), request);
    return { report, observed: observation(report, performance.now() - start) };
  }
  return { run, pyodide: py.version, python: py.runPython("sys.version.split()[0]") as string };
}

type ComparePublic = (id: string, kind: Kind, results: boolean[], concept: boolean) => void;

export async function auditPreview({ index, inventory, details }: Preview, compare?: ComparePublic) {
  const runtime = await auditInterpreter();
  const parser = await auditInterpreter();
  const entries = inventory.map((row, i) => {
    if (row.kind !== "single") return { ...row, audit: null };
    const entry = sourceFor(index.cards[i]);
    const { examples, checks } = details[i];
    const candidate = [...examples, ...checks];
    const cases: JudgeTest[] = [...entry.tests, ...candidate].map(({ input, expected }, order) => {
      if (!portableValue(input) || !portableValue(expected)) throw new Error(`${row.id}: datos sin conversión exacta.`);
      return { input, expected, order, visible: false };
    });
    const rule = "conceptRule" in entry && entry.conceptRule;
    if (rule && row.mode !== "GUIDED") throw new Error(`${row.id}: técnica fuera de una práctica guiada.`);
    const preserveArgument = preserve.has(entry.id);
    const contract: Contract = {
      mode: row.runtime, tests: cases, preserveArgument,
      concept: rule ? { rule, activity: "GUIDED" } : undefined,
    };
    function inspect(source: string, tests: JudgeTest[]) {
      try {
        const observations = tests.map(({ input }) => {
          const request: PythonRequest = row.runtime === "FUNCTION"
            ? { source, input, mode: "FUNCTION", captureArgument: preserveArgument }
            : { source, input: String(input), mode: "PROGRAM" };
          return runtime.run(request).observed;
        });
        const ast = rule ? parser.run({ source, mode: "AST" }).report.ast : undefined;
        return { observations, ast };
      } catch {
        // Las trazas del intérprete pueden contener código o entradas reservadas.
        throw new Error(`${row.id}: error al ensayar las referencias en Pyodide.`);
      }
    }
    const runs = kinds.map(kind => {
      const { observations, ast } = inspect(entry[kind], cases);
      const result = evaluateAttempt(contract, observations, "preview", ast);
      if (result.results.length !== cases.length || observations.some(item => item.state !== "done") ||
          result.status === "INCONCLUSIVE" || result.status === "ERROR") {
        throw new Error(`${row.id}: observación incompleta (${kind}).`);
      }
      const split = entry.tests.length;
      const passed = result.results.map(test => test.passed);
      const projected = passed.slice(split);
      const preview = projected.every(Boolean);
      const candidateResult = evaluateAttempt({ ...contract, tests: cases.slice(split) }, observations.slice(split), "preview", ast);
      const withConcept = candidateResult.status === "PASSED";
      const valid = kind === "solution" || kind === "alternative";
      const reference = evaluateAttempt({ ...contract, tests: cases.slice(0, split) }, observations.slice(0, split), "preview", ast);
      if ((reference.status === "PASSED") !== valid || (valid && !withConcept)) {
        throw new Error(`${row.id}: discrepancia en la auditoría de Python (${kind}).`);
      }
      compare?.(row.id, kind, projected, withConcept);
      return { examplesOnly: projected.slice(0, examples.length).every(Boolean), preview, withConcept };
    });
    if (preserveArgument) {
      // Conservar una copia del retorno correcto, pero dejar una modificación
      // en el argumento real. La regla nueva debe ser la única que la detecta.
      const mutation = `${entry.solution}
import copy
original_solve = solve
def solve(data):
    answer = copy.deepcopy(original_solve(data))
    if isinstance(data, list): data.append(0)
    elif 'mapa' in data: data['mapa'][0][0] = 9
    else: data.clear()
    return answer`;
      const tests = cases.slice(entry.tests.length);
      const { observations } = inspect(mutation, tests);
      const changed = evaluateAttempt({ ...contract, tests }, observations, "preview");
      const returned = evaluateAttempt({ ...contract, tests, preserveArgument: false }, observations, "preview");
      if (returned.status !== "PASSED" || changed.status !== "FAILED" || changed.results.some(test => test.passed)) {
        throw new Error(`${row.id}: la conservación de entrada no se pudo verificar.`);
      }
    }
    const [, , starter, mistake] = runs;
    return { ...row, audit: {
      referencesAccepted: true, starterRejected: !starter.preview, preserveArgument,
      mistakeRejectedByExamples: !mistake.examplesOnly, mistakeRejected: !mistake.preview,
      mistakeRejectedWithConcept: !mistake.withConcept,
    } };
  });
  return { judgeVersion, pyodide: runtime.pyodide, python: runtime.python, entries };
}
