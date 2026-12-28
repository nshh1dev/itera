// Ensayo privado y local en Node. Solo se compilan los cuatro programas editoriales
// fijos por ficha, nunca texto de la vista previa, del usuario o de la base de datos.
import { loadPyodide } from "pyodide";
import { satisfiesConcept } from "../src/lib/concept-validation";
import { pythonConceptParser } from "../src/server/execution/concept-parsers";
import { judge, judgeProgram } from "../src/server/execution/judge";
import { sourceFor, type Preview } from "./python-web-catalog";

// Intérprete compartido solo para esta auditoría de fuentes de confianza. Cada
// ejecución deserializa su propia entrada. Los resultados esperados quedan en JS.
const driver = `
import contextlib, io, json, sys

def inspect_program(source, inputs, function, concept):
    outputs = []
    program = None
    code = compile(source, 'main.py', 'exec')
    for value in json.loads(inputs):
        scope = {}
        sys.stdin = io.StringIO('' if function else value)
        with contextlib.redirect_stdout(io.StringIO()) as out:
            exec(code, scope)
            if function:
                outputs.append(json.dumps(scope['solve'](value), allow_nan=False))
            else:
                outputs.append(out.getvalue())
    if concept:
        sys.stdin = io.StringIO(json.dumps(source))
        with contextlib.redirect_stdout(io.StringIO()) as out:
            exec(concept_parser, {})
        program = json.loads(out.getvalue())
    return outputs, program

def batch(payload):
    item = json.loads(payload)
    with contextlib.redirect_stderr(io.StringIO()):
        return json.dumps([inspect_program(source, item['inputs'], item['function'], item['concept'])
                           for source in item['programs']])
`;

const kinds = ["solution", "alternative", "starter", "mistake"] as const;

export async function auditPreview({ index, inventory, details }: Preview) {
  const py = await loadPyodide({ jsglobals: Object.create(null), stdin: () => null, stdout() {}, stderr() {} });
  py.globals.set("concept_parser", pythonConceptParser);
  py.runPython(driver);
  const entries = inventory.map((row, i) => {
    if (row.kind !== "single") return { ...row, audit: null };
    const entry = sourceFor(index.cards[i]);
    const { examples, checks } = details[i];
    const candidate = [...examples, ...checks];
    const cases = [...entry.tests, ...candidate];
    const rule = "conceptRule" in entry && entry.conceptRule;
    const evaluate = row.runtime === "FUNCTION" ? judge : judgeProgram;
    py.globals.set("item_json", JSON.stringify({
      programs: kinds.map(kind => entry[kind]), inputs: JSON.stringify(cases.map(test => test.input)),
      function: row.runtime === "FUNCTION", concept: !!rule,
    }));
    let runs: [string[], unknown][];
    try {
      runs = JSON.parse(py.runPython("batch(item_json)"));
    } catch {
      // Una excepción de Python puede incluir la fuente o el valor que causó el fallo.
      throw new Error(`${row.id}: error al ensayar las referencias en Pyodide.`);
    }
    const observations = kinds.map((kind, j) => {
      const [outputs, ast] = runs[j];
      const concept = !rule || satisfiesConcept(ast, rule);
      const passed = cases.map(({ input, expected }, order) => evaluate(
        { code: 0, stdout: outputs[order], stderr: "" },
        { order, visible: false, input, expected },
      ).passed);
      const reference = passed.slice(0, entry.tests.length).every(Boolean) && concept;
      const projected = passed.slice(entry.tests.length);
      const preview = projected.every(Boolean);
      const valid = kind === "solution" || kind === "alternative";
      if (reference !== valid || (valid && !preview)) {
        throw new Error(`${row.id}: discrepancia en la auditoría de Python.`);
      }
      return { examplesOnly: projected.slice(0, examples.length).every(Boolean), preview, withConcept: preview && concept };
    });
    const [, , starter, mistake] = observations;
    return { ...row, audit: {
      referencesAccepted: true, starterRejected: !starter.preview,
      mistakeRejectedByExamples: !mistake.examplesOnly, mistakeRejected: !mistake.preview,
      mistakeRejectedWithConcept: !mistake.withConcept,
    } };
  });
  return { pyodide: py.version, python: py.runPython("sys.version.split()[0]") as string, entries };
}
