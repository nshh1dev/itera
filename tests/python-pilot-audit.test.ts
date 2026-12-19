import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { logicPilot, pilotSamples } from "../prisma/python-logic-pilot";
import { conceptMessages, satisfiesConcept } from "../src/lib/concept-validation";
import { editorialSchema } from "../src/lib/editorial";
import { executionSummary } from "../src/lib/execution-feedback";
import { pythonConceptParser } from "../src/server/execution/concept-parsers";
import { judgeProgram } from "../src/server/execution/judge";

const entries = [...logicPilot, ...pilotSamples];

test("L1: las fichas cumplen el contrato de programa y solo recuperan decisiones anteriores de la ruta", () => {
  const previous = new Map<string, string>();
  for (const entry of entries) {
    for (const id of entry.requires) assert.ok(previous.has(id), `${entry.id} requiere ${id}`);
    const slug = (id: string) => `piloto-${id.toLowerCase().replace(".", "-")}`;
    // Proyección solo para validar, sin asignar identidades de publicación.
    editorialSchema.parse({
      ...entry, slug: slug(entry.id), category: "Fundamentos", level: "INITIATION", runtimeMode: "PROGRAM",
      description: entry.objective, statement: `${entry.task}\n\nAntes de resolver:\n${entry.theory}`,
      practiceGoals: [entry.exitQuestion], prerequisites: entry.requires.map(id => previous.get(id)),
      prerequisiteSlugs: entry.requires.map(slug), commonErrors: [entry.commonError], constraints: [],
      python: { starter: entry.starter, solution: entry.solution, explanation: entry.explanation },
    });
    if (logicPilot.includes(entry)) previous.set(entry.id, entry.title);
  }
  assert.equal(previous.size, 10);
  assert.equal(new Set(entries.map(entry => entry.id)).size, entries.length);
});

test("L1: los ensayos exigen evidencia de cada decisión, incluso al saltar A02", () => {
  const samplesAfter = (ids: string[]) => pilotSamples
    .filter(sample => sample.trainable && sample.requires.every(id => ids.includes(id)))
    .map(sample => sample.id);
  const order = logicPilot.map(entry => entry.id);
  assert.deepEqual(samplesAfter(order.slice(0, 3)), ["V01"]);
  assert.deepEqual(samplesAfter(order.slice(0, 6)), ["V01", "V02"]);
  assert.deepEqual(samplesAfter(order), ["V01", "V02", "V03"]);
  assert.deepEqual(samplesAfter(order.filter(id => !id.startsWith("A02"))), ["V01"]);
  assert.deepEqual(samplesAfter(["A03.4"]), []);
});

test("L1: ambas soluciones pasan, la plantilla se ejecuta y un error plausible falla por salida o concepto", () => {
  // Solo programas fijos del repositorio. Cada ejecución recibe una entrada y un ámbito nuevos.
  const kinds = ["solution", "alternative", "starter", "mistake"] as const;
  const runner = `import contextlib, io, json, sys
entries, kinds = json.load(sys.stdin)
results = []
for entry in entries:
    for kind in kinds:
        source = entry[kind]
        outputs = []
        for case in entry["tests"]:
            sys.stdin = io.StringIO(case["input"])
            with contextlib.redirect_stdout(io.StringIO()) as output:
                exec(compile(source, entry["id"] + ":" + kind, "exec"), {})
            outputs.append(output.getvalue())
        sys.stdin = io.StringIO(json.dumps(source))
        with contextlib.redirect_stdout(io.StringIO()) as parsed:
            exec(${JSON.stringify(pythonConceptParser)}, {})
        results.append([outputs, json.loads(parsed.getvalue())])
print(json.dumps(results))`;
  const run = spawnSync(process.env.PYTHON_BIN || "python", ["-c", runner], {
    input: JSON.stringify([entries, kinds]), encoding: "utf8", timeout: 15000,
  });
  assert.equal(run.status, 0, run.stderr || String(run.error));
  const results: [string[], unknown][] = JSON.parse(run.stdout);
  for (const [i, entry] of entries.entries()) {
    for (const [j, kind] of kinds.entries()) {
      const [outputs, program] = results[i * kinds.length + j];
      const cases = entry.tests.map((item, order) => judgeProgram(
        { stdout: outputs[order], stderr: "", signal: null, code: 0 }, { ...item, order },
      ));
      const passedCount = cases.filter(item => item.passed).length;
      const passes = passedCount === cases.length;
      const concept = !entry.conceptRule || satisfiesConcept(program, entry.conceptRule);
      assert.equal(passes && concept, kind === "solution" || kind === "alternative", `${entry.id}: ${kind}`);

      if (kind !== "mistake" || !logicPilot.includes(entry)) continue;
      const message = passes && entry.conceptRule ? conceptMessages[entry.conceptRule] : null;
      const summary = executionSummary({
        id: entry.id, mode: "submit", status: "FAILED", results: cases, passedCount, totalCount: cases.length, message,
      }, "PROGRAM", false);
      if (["A02.2", "A03.2", "A03.4"].includes(entry.id)) {
        assert.match(summary.title, /falta aplicar el concepto/, entry.id);
        assert.equal(`La salida coincide. ${summary.detail}`, message);
      } else {
        assert.match(summary.title, /Primera diferencia/, entry.id);
        if (entry.id === "A01.3") assert.match(summary.detail, /salto de línea y recibiste un espacio/);
        if (entry.id === "A02.3") assert.match(summary.detail, /línea 2, columna 1/);
        if (entry.id === "A03.1") assert.match(summary.title, /Comprobación 2/);
      }
    }
  }
});
