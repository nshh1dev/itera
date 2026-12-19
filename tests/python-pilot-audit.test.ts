import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { logicCalculations } from "../prisma/python-logic-calculations";
import { logicDecisions } from "../prisma/python-logic-decisions";
import { logicPilot, pilotSamples, type Pilot } from "../prisma/python-logic-pilot";
import { logicReadingRoom } from "../prisma/python-logic-reading-room";
import { conceptMessages, satisfiesConcept } from "../src/lib/concept-validation";
import { editorialSchema } from "../src/lib/editorial";
import { executionSummary } from "../src/lib/execution-feedback";
import { pythonConceptParser } from "../src/server/execution/concept-parsers";
import { judgeProgram } from "../src/server/execution/judge";

const route = [...logicPilot, ...logicCalculations, ...logicDecisions, ...logicReadingRoom];
const entries = [...route, ...pilotSamples];

test("Desde cero: las fichas cumplen el contrato de programa y solo recuperan decisiones anteriores de la ruta", () => {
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
    if (route.includes(entry)) previous.set(entry.id, entry.title);
  }
  assert.deepEqual([...previous.keys()], [3, 3, 4, 5, 5, 6, 6, 6, 5, 7, 5].flatMap((count, block) =>
    Array.from({ length: count }, (_, step) => `A${String(block + 1).padStart(2, "0")}.${step + 1}`),
  ));
  assert.equal(new Set(entries.map(entry => entry.id)).size, entries.length);
});

test("Desde cero: cada programa con entrada ofrece un contraste público y no repite casos", () => {
  for (const { id, tests } of route) {
    assert.equal(new Set(tests.map(item => item.input)).size, tests.length, id);
    if (tests.some(item => item.input !== "")) {
      const examples = tests.filter(item => item.visible);
      assert.ok(new Set(examples.map(item => item.expected)).size >= 2, id);
    }
  }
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

test("Desde cero: saltar una práctica excluye solo los repasos que la necesitan", () => {
  const reviewAfter = (completed: string[]) => route
    .filter(entry => entry.trainable && completed.includes(entry.id) && entry.requires.every(id => completed.includes(id)))
    .map(entry => entry.id);
  const order = route.map(entry => entry.id);
  assert.deepEqual(reviewAfter(order), order.filter(id => !["A01.1", "A05.1", "A11.4"].includes(id)));
  assert.ok(reviewAfter(order.filter(id => id !== "A11.4")).includes("A11.5"), "La carga no exige los tres avisos de la sala");
  for (const [missing, blocked, available] of [
    ["A04.4", "A04.5", "A04.3"], ["A05.2", "A05.4", "A04.5"],
    ["A05.3", "A05.5", "A05.4"], ["A06.5", "A06.6", "A06.4"],
    ["A07.5", "A08.3", "A08.2"], ["A08.6", "A10.6", "A08.5"],
    ["A09.3", "A10.5", "A09.5"], ["A10.6", "A10.7", "A10.4"],
    ["A10.7", "A11.3", "A11.2"], ["A11.3", "A11.5", "A11.1"],
  ]) {
    const reviews = reviewAfter(order.filter(id => id !== missing));
    assert.ok(!reviews.includes(blocked), `${blocked} sin ${missing}`);
    assert.ok(reviews.includes(available), available);
  }
});

test("L3.1: el cierre descuenta la reserva una vez, incluso cuando cubre a todos", () => {
  const closing = logicCalculations.at(-1)!;
  const coverage = new Set<string>();
  for (const { input, expected } of closing.tests) {
    const [teams, starters, substitutes, stock] = input.split("\n").map(Number);
    const players = teams * starters + teams * substitutes;
    assert.ok(stock >= 0 && stock <= players);
    assert.equal(Number(expected) + stock, players);
    coverage.add(stock === 0 ? "ninguno" : stock === players ? "todos" : "parte");
  }
  assert.deepEqual(coverage, new Set(["ninguno", "parte", "todos"]));
});

test("L3.2: los ejemplos públicos distinguen las fronteras y alcanzan las tres respuestas", () => {
  const visible = (id: string) => logicDecisions.find(entry => entry.id === id)!.tests.filter(item => item.visible);
  assert.deepEqual(new Set(visible("A07.5").map(item => item.expected)), new Set(["False\nFalse", "True\nFalse", "True\nTrue"]));
  for (const entry of logicDecisions.filter(entry => entry.id.startsWith("A09.") || entry.id === "A10.5")) {
    assert.equal(new Set(visible(entry.id).map(item => item.expected)).size, 3, entry.id);
  }
  for (const [id, edges] of [["A08.3", [1, 2, 3]], ["A09.2", [1, 2, 6, 7]], ["A09.4", [5, 6, 11, 12]], ["A10.4", [8, 9, 16, 17]]] as const) {
    const inputs = visible(id).map(item => Number(item.input));
    for (const edge of edges) assert.ok(inputs.includes(edge), `${id}: ${edge}`);
  }
});

test("L3.2: ambas meriendas y el reparto prueban las cuatro combinaciones de requisitos", () => {
  for (const id of ["A10.1", "A10.2", "A10.7"]) {
    const combinations = new Set<string>();
    for (const { input, expected } of logicDecisions.find(entry => entry.id === id)!.tests) {
      const [a, b] = input.split("\n").map(Number);
      if (id === "A10.7") {
        const limit = Math.min(a, 5);
        assert.equal(expected, b > limit ? `rechazado\n${a}` : `entregado\n${a - b}`);
        combinations.add(`${b <= a}:${b <= 5}`);
      } else {
        const options = Number(a >= 2) + Number(b >= 1);
        assert.equal(expected, options >= (id === "A10.1" ? 2 : 1) ? "True" : "False");
        combinations.add(`${a >= 2}:${b >= 1}`);
      }
    }
    assert.equal(combinations.size, 4, id);
  }
});

type ProgramKind = "solution" | "alternative" | "starter" | "mistake";

// Solo programas fijos del repositorio. Cada ejecución recibe una entrada y un ámbito nuevos.
function runPrograms(exercises: Pilot[], kinds: readonly ProgramKind[]): [string[], unknown][] {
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
    input: JSON.stringify([exercises, kinds]), encoding: "utf8", timeout: 15000,
  });
  assert.equal(run.status, 0, run.stderr || String(run.error));
  return JSON.parse(run.stdout);
}

test("A11: ambas soluciones respetan la admisión completa y el estado en todo el dominio", () => {
  // Oráculo de auditoría, no casos adicionales para el alumno. Cada intento empieza de cero.
  const [free, admission, occupancy, notice, cart] = logicReadingRoom.map(() => new Map<string, string>());
  for (let before = 0; before <= 12; before++) {
    free.set(String(before), String(12 - before));
    for (let group = 1; group <= 12; group++) {
      const input = `${before}\n${group}`;
      const admitted = before + group <= 12 ? group : 0;
      const after = before + admitted;
      admission.set(input, admitted ? "entrar" : "esperar");
      occupancy.set(input, String(after));
      notice.set(input, !admitted ? "esperar" : after === 12 ? "completa" : "disponible");
    }
  }
  for (let capacity = 1; capacity <= 20; capacity++) {
    for (let used = 0; used <= capacity; used++) {
      for (let load = 1; load <= 20; load++) {
        const after = used + load > capacity ? used : used + load;
        cart.set(`${capacity}\n${used}\n${load}`, String(capacity - after));
      }
    }
  }
  const domains = [free, admission, occupancy, notice, cart];
  const exhaustive = logicReadingRoom.map((entry, index) => {
    const domain = domains[index];
    for (const item of entry.tests) assert.equal(item.expected, domain.get(item.input), entry.id);
    if (entry.id === "A11.4") {
      const examples = entry.tests.filter(item => item.visible).map(item => item.input);
      for (const input of ["9\n2", "9\n3", "9\n4", "12\n1"]) assert.ok(examples.includes(input));
    }
    return { ...entry, tests: Array.from(domain, ([input, expected]) => ({ input, expected, visible: false })) };
  });
  const kinds = ["solution", "alternative"] as const;
  const results = runPrograms(exhaustive, kinds);
  for (const [i, entry] of exhaustive.entries()) {
    for (const [j, kind] of kinds.entries()) {
      const [outputs] = results[i * kinds.length + j];
      for (const [order, item] of entry.tests.entries()) {
        assert.equal(outputs[order].trimEnd(), item.expected, `${entry.id}: ${kind}, caso ${order + 1}`);
      }
    }
  }
});

test("Desde cero: ambas soluciones pasan, la plantilla se ejecuta y un error plausible falla por salida o concepto", () => {
  const kinds = ["solution", "alternative", "starter", "mistake"] as const;
  const results = runPrograms(entries, kinds);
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

      if (kind === "starter") assert.ok(cases.some(item => item.visible && !item.passed), entry.id);
      if (kind !== "mistake" || !route.includes(entry)) continue;
      const message = passes && entry.conceptRule ? conceptMessages[entry.conceptRule] : null;
      const summary = executionSummary({
        id: entry.id, mode: "submit", status: "FAILED", results: cases, passedCount, totalCount: cases.length, message,
      }, "PROGRAM", false);
      if (["A02.2", "A03.2", "A03.4", "A05.1"].includes(entry.id)) {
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
