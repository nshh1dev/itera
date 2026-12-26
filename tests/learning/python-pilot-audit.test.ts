import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { isDeepStrictEqual } from "node:util";
import { logicCalculations } from "../../content/python/exercises/python-logic-calculations";
import { logicCoordination } from "../../content/python/exercises/python-logic-coordination";
import { logicDecisions } from "../../content/python/exercises/python-logic-decisions";
import { logicFunctions } from "../../content/python/exercises/python-logic-functions";
import { logicLists } from "../../content/python/exercises/python-logic-lists";
import { logicPilot, pilotSamples } from "../../content/python/exercises/python-logic-pilot";
import { logicProjects } from "../../content/python/exercises/python-logic-projects";
import { logicReadingRoom } from "../../content/python/exercises/python-logic-reading-room";
import { logicRecords } from "../../content/python/exercises/python-logic-records";
import { logicRepetition, solve } from "../../content/python/exercises/python-logic-repetition";
import { logicSequences } from "../../content/python/exercises/python-logic-sequences";
import { logicState } from "../../content/python/exercises/python-logic-state";
import { logicStrategies } from "../../content/python/exercises/python-logic-strategies";
import type { TrainingChallenge } from "../../content/python/training/python-training";
import { counterexamples } from "../../content/python/training/python-training-counterexamples";
import { predictions } from "../../content/python/training/python-training-predictions";
import { trainingBank } from "../../content/python/training/python-training-expansion";
import { thirdExpansion, thirdVariants } from "../../content/python/training/python-training-third";
import { conceptMessages, satisfiesConcept } from "../../src/lib/concept-validation";
import { editorialSchema } from "../../src/lib/editorial";
import { executionSummary } from "../../src/lib/execution-feedback";
import type { Json } from "../../src/lib/types";
import { pythonConceptParser } from "../../src/server/execution/concept-parsers";
import { judge, judgePrediction, judgeProgram } from "../../src/server/execution/judge";

const route = [...logicPilot, ...logicCalculations, ...logicDecisions, ...logicReadingRoom, ...logicRepetition, ...logicLists, ...logicSequences, ...logicState, ...logicFunctions, ...logicRecords, ...logicCoordination, ...logicProjects, ...logicStrategies];
type Exercise = (typeof route)[number];
const entries = [...route, ...pilotSamples, ...trainingBank];

test("Las fichas cumplen su contrato de programa o función y solo recuperan decisiones anteriores de la ruta", () => {
  const previous = new Map<string, string>();
  for (const entry of entries) {
    for (const id of entry.requires) assert.ok(previous.has(id), `${entry.id} requiere ${id}`);
    const slug = (id: string) => `piloto-${id.toLowerCase().replace(".", "-")}`;
    // Proyección solo para validar, sin asignar identidades de publicación.
    editorialSchema.parse({
      ...entry, slug: slug(entry.id), category: "Fundamentos",
      level: "level" in entry ? entry.level : entry.id.startsWith("D") ? "ADVANCED" : entry.id.startsWith("C") ? "INTERMEDIATE" : "runtimeMode" in entry ? "BEGINNER" : "INITIATION",
      runtimeMode: "runtimeMode" in entry ? entry.runtimeMode : "PROGRAM",
      description: entry.objective, statement: `${entry.task}\n\nAntes de resolver:\n${entry.theory}`,
      practiceGoals: [entry.exitQuestion], prerequisites: entry.requires.map(id => previous.get(id)),
      prerequisiteSlugs: entry.requires.map(slug), commonErrors: [entry.commonError], constraints: [],
      python: { starter: entry.starter, solution: entry.solution, explanation: entry.explanation },
      ...("project" in entry && "solutionFiles" in entry ? {
        projects: { python: entry.project }, projectSolutions: { python: entry.solutionFiles },
      } : {}),
    });
    if ("trainable" in entry && route.includes(entry)) previous.set(entry.id, entry.title);
  }
  const steps = (prefix: string, counts: number[]) => counts.flatMap((count, block) =>
    Array.from({ length: count }, (_, step) => `${prefix}${String(block + 1).padStart(2, "0")}.${step + 1}`),
  );
  assert.deepEqual([...previous.keys()], [
    ...steps("A", [3, 3, 4, 5, 5, 6, 6, 6, 5, 7, 5]), ...steps("B", [5, 6, 6, 6, 5, 6, 6, 5, 7, 7, 5, 4]),
    ...steps("C", [6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6]), ...steps("D", [7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 9, 7]),
  ]);
  assert.equal(new Set(entries.map(entry => entry.id)).size, entries.length);
});

test("Cada reto con entrada ofrece un contraste público y no repite casos", () => {
  for (const { id, tests } of [...route, ...trainingBank]) {
    for (const [i, item] of tests.entries()) {
      assert.ok(!tests.slice(0, i).some(previous => isDeepStrictEqual(previous.input, item.input)), id);
    }
    if (tests.some(item => item.input !== "")) {
      const examples = tests.filter(item => item.visible);
      assert.ok(examples.some(item => !isDeepStrictEqual(item.expected, examples[0].expected)), id);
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

test("Saltar una práctica excluye solo los repasos que la necesitan", () => {
  const reviewAfter = (completed: string[]) => route
    .filter(entry => entry.trainable && completed.includes(entry.id) && entry.requires.every(id => completed.includes(id)))
    .map(entry => entry.id);
  const order = route.map(entry => entry.id);
  assert.deepEqual(reviewAfter(order), order.filter(id => !["A01.1", "A05.1", "A11.4", "B01.1", "B04.1", "B07.1", "B12.3", "C01.2", "C03.1", "C04.1", "C08.1", "C10.2", "C11.2", "C12.5", "C12.6", "D01.2", "D03.2", "D05.1", "D06.1", "D07.1", "D08.1", "D12.1", "D14.7"].includes(id)));
  const throughC = order.filter(id => !id.startsWith("D"));
  assert.deepEqual(reviewAfter(throughC), reviewAfter(order).filter(id => !id.startsWith("D")));
  assert.ok(reviewAfter(order.filter(id => id !== "A11.4")).includes("A11.5"), "La carga no exige los tres avisos de la sala");
  for (const [missing, blocked, available] of [
    ["A04.4", "A04.5", "A04.3"], ["A05.2", "A05.4", "A04.5"],
    ["A05.3", "A05.5", "A05.4"], ["A06.5", "A06.6", "A06.4"],
    ["A07.5", "A08.3", "A08.2"], ["A08.6", "A10.6", "A08.5"],
    ["A09.3", "A10.5", "A09.5"], ["A10.6", "A10.7", "A10.4"],
    ["A10.7", "A11.3", "A11.2"], ["A11.3", "A11.5", "A11.1"],
    ["B01.2", "B01.4", "A11.1"], ["B02.5", "B02.6", "B02.3"],
    ["B02.4", "B03.1", "B02.2"], ["B03.4", "B03.6", "B03.3"],
    ["B04.5", "B04.6", "B04.4"], ["B05.4", "B05.5", "B05.3"],
    ["B06.2", "B06.3", "B06.1"], ["B06.4", "B06.6", "B06.3"],
    ["B07.3", "B07.6", "B07.4"], ["B07.6", "B08.3", "B08.2"],
    ["B08.4", "B08.5", "B08.3"], ["B09.3", "B09.4", "B09.2"],
    ["B09.6", "B09.7", "B09.5"], ["B10.2", "B10.3", "B06.5"],
    ["B10.3", "B10.4", "B10.2"], ["B10.5", "B10.6", "B10.4"],
    ["B10.6", "B10.7", "B10.5"], ["B11.2", "B11.3", "B11.1"],
    ["B11.5", "B12.1", "B11.4"], ["B11.3", "B12.2", "B11.4"],
    ["B09.4", "B12.4", "B10.3"], ["B10.4", "B12.4", "B12.1"],
    ["C01.2", "C01.3", "C01.1"], ["C01.4", "C01.5", "C01.3"],
    ["C01.5", "C01.6", "C02.1"], ["C02.1", "C02.2", "C01.3"],
    ["C02.3", "C02.4", "C02.2"], ["C02.4", "C02.5", "C02.6"],
    ["C03.1", "C03.2", "C02.6"], ["C03.3", "C03.4", "C03.2"],
    ["B10.3", "C03.5", "C03.4"], ["B10.7", "C03.6", "C03.5"],
    ["C04.1", "C04.2", "C03.6"], ["C04.4", "C04.6", "C04.5"],
    ["C05.1", "C05.2", "C04.6"], ["C05.2", "C05.3", "C05.1"],
    ["C05.4", "C05.5", "C05.3"], ["C05.5", "C05.6", "C04.6"],
    ["C04.3", "C06.2", "C06.1"], ["C06.2", "C06.3", "C06.1"],
    ["C06.3", "C06.4", "C06.2"], ["C06.5", "C06.6", "C06.4"],
    ["C06.6", "C07.1", "C06.5"], ["C07.1", "C07.2", "C06.6"],
    ["C07.2", "C07.3", "C07.1"], ["C07.3", "C07.4", "C07.2"],
    ["C07.4", "C07.5", "C07.3"], ["C04.6", "C07.6", "C07.5"],
    ["C08.1", "C08.2", "C07.6"], ["C08.2", "C08.3", "C07.5"],
    ["C08.3", "C08.4", "C08.2"], ["C08.5", "C08.6", "C08.4"],
    ["C08.6", "C09.1", "C08.5"], ["C09.1", "C09.2", "C08.6"],
    ["C09.2", "C09.3", "C09.1"], ["C09.3", "C09.4", "C09.2"],
    ["C09.4", "C09.5", "C09.3"], ["C09.5", "C09.6", "C09.4"],
    ["C02.5", "C10.1", "C09.6"], ["C10.2", "C10.3", "C10.1"],
    ["C10.3", "C10.4", "C11.1"], ["C10.4", "C10.5", "C10.3"],
    ["C10.5", "C10.6", "C10.4"], ["C04.4", "C11.1", "C10.6"],
    ["C11.2", "C11.3", "C11.1"], ["C11.3", "C11.4", "C11.1"],
    ["C11.4", "C11.5", "C11.3"], ["C11.5", "C11.6", "C11.4"],
    ["C09.3", "C12.1", "C11.6"], ["C12.1", "C12.2", "C11.6"],
    ["C12.2", "C12.3", "C12.1"], ["C12.3", "C12.4", "C12.2"],
    ["B09.3", "D01.1", "C12.4"], ["D01.2", "D01.3", "D01.1"],
    ["C05.2", "D01.4", "D01.3"], ["D01.4", "D01.5", "D01.3"],
    ["D01.5", "D01.6", "D01.4"], ["D01.3", "D01.7", "D02.1"],
    ["D01.1", "D02.1", "C12.4"], ["D02.1", "D02.2", "D01.7"],
    ["D02.2", "D02.3", "D02.5"], ["D02.3", "D02.4", "D02.5"],
    ["B04.5", "D02.5", "D02.4"], ["D02.5", "D02.6", "D02.4"],
    ["D02.6", "D02.7", "D02.5"], ["D02.1", "D03.1", "D01.6"],
    ["D03.2", "D03.3", "D03.1"], ["D03.3", "D03.4", "D03.1"],
    ["D03.4", "D03.5", "D03.3"], ["D03.5", "D03.6", "D03.4"],
    ["D03.6", "D03.7", "D03.5"],
    ["D01.7", "D04.1", "D03.7"], ["D04.1", "D04.2", "D03.7"],
    ["D04.2", "D04.3", "D04.1"], ["D04.3", "D04.4", "D04.2"],
    ["D04.4", "D04.5", "D04.3"], ["D04.5", "D04.6", "D04.4"],
    ["D04.6", "D04.7", "D04.5"], ["D05.1", "D05.2", "D04.7"],
    ["D05.2", "D05.3", "D04.7"], ["D05.3", "D05.4", "D05.2"],
    ["C08.2", "D05.5", "D05.4"], ["D05.5", "D05.6", "D05.4"],
    ["D05.6", "D05.7", "D05.5"], ["D05.2", "D06.2", "D04.7"],
    ["D06.1", "D06.2", "D05.7"], ["D06.2", "D06.3", "D05.7"],
    ["D06.3", "D06.4", "D06.2"], ["D06.4", "D06.5", "D06.3"],
    ["D06.5", "D06.6", "D06.4"], ["D06.6", "D06.7", "D06.5"],
    ["D07.1", "D07.2", "D06.7"], ["D06.4", "D07.3", "D07.2"],
    ["D07.2", "D07.3", "D06.7"], ["D07.3", "D07.4", "D07.2"],
    ["D06.2", "D07.5", "D07.4"], ["D05.3", "D07.6", "D07.5"],
    ["D07.5", "D07.6", "D07.4"], ["D07.6", "D07.7", "D07.5"],
    ["D08.1", "D08.2", "D07.7"], ["D01.3", "D08.3", "D08.2"],
    ["D08.2", "D08.3", "D07.7"], ["D08.3", "D08.4", "D08.2"],
    ["D08.4", "D08.5", "D08.3"], ["C08.6", "D08.6", "D08.5"],
    ["D08.6", "D08.7", "D08.5"], ["D08.4", "D09.1", "D08.6"],
    ["C05.4", "D09.2", "D09.1"], ["D09.1", "D09.2", "D08.7"],
    ["D09.2", "D09.3", "D09.1"], ["D09.3", "D09.4", "D09.2"],
    ["D09.4", "D09.5", "D09.3"], ["D09.4", "D09.6", "D09.3"],
    ["D09.6", "D09.7", "D09.5"],
    ["D07.6", "D10.1", "D09.7"], ["D09.3", "D10.2", "D09.7"],
    ["D10.1", "D10.2", "D09.7"], ["D10.2", "D10.3", "D10.1"],
    ["C08.2", "D10.4", "D10.3"], ["D09.6", "D10.5", "D10.4"],
    ["D10.5", "D10.6", "D10.4"], ["D10.6", "D10.7", "D10.5"],
    ["D11.1", "D11.2", "D10.7"], ["D10.7", "D11.3", "D11.2"],
    ["D02.4", "D11.4", "D11.3"], ["D11.4", "D11.5", "D11.3"],
    ["D11.5", "D11.6", "D11.4"], ["D11.6", "D11.7", "D11.5"],
    ["D12.1", "D12.2", "D11.7"], ["D06.3", "D12.2", "D11.7"],
    ["D12.2", "D12.3", "D11.7"], ["D12.3", "D12.4", "D12.2"],
    ["D12.4", "D12.5", "D12.3"], ["D12.5", "D12.6", "D12.4"],
    ["D04.7", "D12.7", "D12.5"], ["D12.6", "D12.7", "D12.5"],
    ["D12.7", "D13.1", "D12.6"], ["D13.1", "D13.2", "D12.7"],
    ["C06.3", "D13.3", "D13.2"], ["D06.3", "D13.3", "D13.2"],
    ["D13.2", "D13.3", "D13.1"], ["D13.3", "D13.4", "D13.2"],
    ["D13.4", "D13.5", "D13.3"], ["D08.5", "D13.6", "D13.5"],
    ["D13.6", "D13.7", "D13.5"], ["D13.7", "D13.8", "D13.6"],
    ["D13.8", "D13.9", "D13.7"], ["D13.9", "D14.1", "D13.8"],
    ["D09.3", "D14.1", "D13.9"], ["D14.1", "D14.2", "D13.9"],
    ["D10.3", "D14.3", "D14.2"], ["D14.2", "D14.4", "D14.3"],
    ["D14.3", "D14.5", "D14.2"], ["D14.5", "D14.6", "D14.4"],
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
function runPrograms(exercises: (Exercise | TrainingChallenge)[], kinds: readonly ProgramKind[]): [string[], unknown][] {
  // Un proceso por lote. Cada variante deserializa sus propias entradas, sin
  // compartir objetos mutables ni enviar las respuestas del juez a Python.
  const batch = exercises.map(entry => ({
    id: entry.id,
    programs: Object.fromEntries(kinds.map(kind => [kind, entry[kind]])),
    inputs: JSON.stringify(entry.tests.map(item => item.input)),
    function: "runtimeMode" in entry && entry.runtimeMode === "FUNCTION",
    concept: "conceptRule" in entry && !!entry.conceptRule,
  }));
  const runner = `import contextlib, io, json, sys
results = []
for entry in json.load(sys.stdin):
    for kind, source in entry["programs"].items():
        code = compile(source, entry["id"] + ":" + kind, "exec")
        outputs = []
        for value in json.loads(entry["inputs"]):
            sys.stdin = io.StringIO("" if entry["function"] else value)
            with contextlib.redirect_stdout(io.StringIO()) as output:
                scope = {}
                exec(code, scope)
                if entry["function"]:
                    answer = scope["solve"](value)
                    print(json.dumps(answer, allow_nan=False))
            outputs.append(output.getvalue())
        program = None
        if entry["concept"]:
            sys.stdin = io.StringIO(json.dumps(source))
            with contextlib.redirect_stdout(io.StringIO()) as parsed:
                exec(${JSON.stringify(pythonConceptParser)}, {})
            program = json.loads(parsed.getvalue())
        results.append([outputs, program])
print(json.dumps(results))`;
  const run = spawnSync(process.env.PYTHON_BIN || "python", ["-S", "-c", runner], {
    input: JSON.stringify(batch), encoding: "utf8", timeout: 15000, maxBuffer: 8 * 1024 * 1024,
  });
  assert.equal(run.status, 0, run.stderr || String(run.error));
  return JSON.parse(run.stdout);
}

function checkSolutions(exhaustive: (Exercise | TrainingChallenge)[]) {
  const kinds = ["solution", "alternative"] as const;
  const results = runPrograms(exhaustive, kinds);
  for (const [i, entry] of exhaustive.entries()) {
    const evaluate = "runtimeMode" in entry && entry.runtimeMode === "FUNCTION" ? judge : judgeProgram;
    for (const [j, kind] of kinds.entries()) {
      const [outputs] = results[i * kinds.length + j];
      for (const [order, item] of entry.tests.entries()) {
        const result = evaluate({ stdout: outputs[order], stderr: "", code: 0 }, { ...item, order });
        assert.equal(result.passed, true, `${entry.id}: ${kind}, caso ${order + 1}`);
      }
    }
  }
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
  checkSolutions(exhaustive);
});

test("B01–B03: ambas soluciones devuelven el número correcto en todo el dominio, sin depender de lo impreso", () => {
  // Cálculo independiente de la repetición, solo para la auditoría de las fuentes.
  const rules: Record<string, [number, number, (n: number) => number]> = {
    "B01.1": [0, 12, n => 12 - n],
    "B01.2": [0, 50, n => n + 2],
    "B01.3": [1, 10, n => n * 4 + 2],
    "B01.4": [0, 30, n => n < 3 ? n : n - 3],
    "B01.5": [0, 20, n => Math.max(0, 8 - n)],
    "B02.1": [0, 20, n => n + 6],
    "B02.2": [0, 20, n => n + 6],
    "B02.3": [0, 12, n => 5 + 2 * n],
    "B02.4": [0, 5, n => 10 - 2 * n],
    "B02.5": [0, 12, n => 1 + 3 * n],
    "B02.6": [0, 8, n => 2 ** n],
    "B03.1": [0, 12, n => Math.min(n, 1)],
    "B03.2": [0, 12, n => n + 3 * Math.max(0, Math.ceil((8 - n) / 3))],
    "B03.3": [0, 20, n => n <= 4 ? n : 4 - n % 2],
    "B03.4": [0, 10, n => 10 - (10 - n) % 3],
    "B03.5": [0, 30, n => n % 2],
    "B03.6": [2, 32, n => 2 + (n - 2) % 3],
  };
  const exhaustive = logicRepetition.map(entry => {
    const [min, max, expected] = rules[entry.id];
    for (const item of entry.tests) {
      assert.ok(Number.isInteger(item.input) && item.input >= min && item.input <= max, entry.id);
      assert.equal(item.expected, expected(item.input), entry.id);
    }
    const tests = Array.from({ length: max - min + 1 }, (_, i) => ({ input: min + i, expected: expected(min + i), visible: false }));
    return { ...entry, tests };
  });
  checkSolutions(exhaustive);
});

function lists(min: number, max: number, shortest: number, longest: number) {
  const inputs: number[][] = [];
  function extend(prefix: number[]) {
    if (prefix.length >= shortest) inputs.push(prefix);
    if (prefix.length === longest) return;
    for (let value = min; value <= max; value++) extend([...prefix, value]);
  }
  extend([]);
  return inputs;
}

test("B04–B06: ambas soluciones cubren todas las listas del dominio de cada ficha", () => {
  const shifts = lists(0, 4, 0, 4);
  const openDays = shifts.filter(data => data.length > 0);
  const rounds = lists(-2, 3, 0, 4);
  const sum = (data: number[]) => data.reduce((total, n) => total + n, 0);
  const last = (data: number[]) => data.at(-1) ?? 0;
  const gains = (data: number[]) => data.filter(n => n > 1);
  const rules: Record<string, [number[][], (data: number[]) => number]> = {
    "B04.1": [lists(0, 12, 2, 2), data => 12 - data[0]],
    "B04.2": [lists(0, 4, 3, 3), data => data[1]],
    "B04.3": [openDays, data => data.length - 1],
    "B04.4": [openDays, last],
    "B04.5": [shifts, last],
    "B04.6": [shifts, data => data[1] ?? 2],
    "B05.1": [shifts, last],
    "B05.2": [openDays, sum],
    "B05.3": [shifts, sum],
    "B05.4": [rounds, sum],
    "B05.5": [rounds, data => 5 + sum(data)],
    "B06.1": [rounds, data => data.length],
    "B06.2": [rounds, data => gains(data).length],
    "B06.3": [rounds, data => sum(gains(data))],
    "B06.4": [rounds, data => sum(gains(data))],
    "B06.5": [rounds, data => data.filter(n => n <= 0).length],
    "B06.6": [lists(1, 4, 0, 4), data => sum(data.filter(n => n >= 3))],
  };
  const exhaustive = logicLists.map(entry => {
    const [domain, expected] = rules[entry.id];
    for (const item of entry.tests) {
      assert.ok(domain.some(data => isDeepStrictEqual(data, item.input)), entry.id);
      assert.equal(item.expected, expected(item.input), entry.id);
    }
    const tests = domain.map(input => ({ input, expected: expected(input), visible: false }));
    return { ...entry, tests };
  });
  checkSolutions(exhaustive);
});

function example(id: string, input: Exercise["tests"][number]["input"]) {
  const entry = route.find(item => item.id === id)!;
  return entry.tests.find(item => item.visible && isDeepStrictEqual(item.input, input))?.expected;
}

test("B04–B06: los ejemplos públicos distinguen posición, último dato, total y conteo con las mismas entradas", () => {
  for (const [id, expected] of [
    ["B04.3", 2], ["B04.4", 1], ["B05.1", 1], ["B05.2", 7], ["B06.1", 3], ["B06.2", 2], ["B06.3", 6], ["B06.4", 6],
  ] as const) assert.equal(example(id, [3, 3, 1]), expected, id);
  assert.equal(example("B04.6", [4]), 2);
  assert.equal(example("B04.6", [4, 0]), 0);
  assert.equal(example("B05.4", [3, -2, -2]), -1);
  assert.equal(example("B05.5", []), 5);
  assert.equal(example("B06.4", [3, 1, 3]), 6);
  assert.equal(example("B06.5", [0, 0]), 2);
  assert.equal(example("B06.6", [3, 2, 4]), 7);
});

test("B07–B09: ambas soluciones conservan la forma y el orden, los extremos y los desempates en todo el dominio", () => {
  const changes = lists(-2, 3, 0, 4);
  const scores = lists(0, 3, 0, 4);
  const positive = lists(1, 4, 0, 4);
  const starts = Array.from({ length: 13 }, (_, i) => i);
  const ascending = (n: number) => Array.from({ length: n + 1 }, (_, i) => i);
  const descending = (n: number) => ascending(n).reverse();
  const gains = (data: number[]) => data.filter(n => n > 1);
  type SequenceTest = (typeof logicSequences)[number]["tests"][number];
  function cases<T extends SequenceTest["input"]>(domain: T[], expected: (data: T) => SequenceTest["expected"]): SequenceTest[] {
    return domain.map(input => ({ input, expected: expected(input), visible: false }));
  }
  const temperatures = changes.filter(data => data.length > 0);
  const domains = new Map([
    ["B07.1", cases(starts, n => [12 - n])],
    ["B07.2", cases(changes, data => data)],
    ["B07.3", cases(changes, data => data.map(n => n + 1))],
    ["B07.4", cases(changes, gains)],
    ["B07.5", cases(changes, gains)],
    ["B07.6", cases(positive, data => data.filter(n => n >= 3).map(n => 4 - n))],
    ["B08.1", cases(starts, n => descending(n).slice(0, -1))],
    ["B08.2", cases(starts, ascending)],
    ["B08.3", cases(starts, descending)],
    ["B08.4", cases(starts, n => ascending(n).slice(1))],
    ["B08.5", cases(starts, n => descending(n).slice(1))],
    ["B09.1", cases(scores, data => data.includes(3))],
    ["B09.2", cases(scores.filter(data => data.includes(3)), data => data.indexOf(3))],
    ["B09.3", cases(scores, data => data.indexOf(3))],
    ["B09.4", cases(changes, data => data.findIndex(n => n <= 0))],
    ["B09.5", cases(temperatures, data => Math.max(...data))],
    ["B09.6", cases(temperatures, data => data.indexOf(Math.max(...data)))],
    ["B09.7", cases(positive.filter(data => data.length > 0), data => data.lastIndexOf(Math.min(...data)))],
  ]);
  const exhaustive = logicSequences.map(entry => {
    const tests = domains.get(entry.id);
    assert.ok(tests, entry.id);
    for (const item of entry.tests) {
      const match = tests.find(test => isDeepStrictEqual(test.input, item.input));
      assert.ok(match && isDeepStrictEqual(match.expected, item.expected), entry.id);
    }
    return { ...entry, tests };
  });
  checkSolutions(exhaustive);
});

test("B07–B09: los ejemplos distinguen omisión y corte, visita y consumo, primera y última coincidencia", () => {
  assert.deepEqual(example("B07.1", 12), [0]);
  assert.deepEqual(example("B07.4", [3, 1, 3]), [3, 3]);
  assert.deepEqual(example("B07.5", [3, 1, 2]), [3, 2]);
  assert.deepEqual(example("B07.6", [3, 2, 4]), [1, 0]);
  for (const n of [0, 1, 2]) {
    const floors = Array.from({ length: n + 1 }, (_, i) => n - i);
    assert.deepEqual(example("B08.1", n), floors.slice(0, -1));
    assert.deepEqual(example("B08.3", n), floors);
    assert.deepEqual(example("B08.5", n), floors.slice(1));
  }
  assert.equal(example("B09.1", []), false);
  assert.equal(example("B09.3", [3]), 0);
  assert.equal(example("B09.3", []), -1);
  assert.equal(example("B09.5", [-2, -1]), -1);
  assert.equal(example("B09.6", [1, 3, 3]), 1);
  assert.equal(example("B09.7", [2, 1, 3, 1]), 3);
});

test("B10–B12: ambas soluciones distinguen episodios, rachas y cambios aceptados en secuencia", () => {
  // Para el sensor de hasta 100 lecturas: todos los prefijos de longitud ≤ 9 y series largas de contraste.
  const door = [...lists(0, 1, 0, 9), Array<number>(100).fill(1), Array.from({ length: 100 }, (_, i) => i % 2)];
  const readings = lists(-2, 2, 0, 5);
  const runs = (data: number[]) => data.join("").match(/1+/g) ?? [];
  const longest = (data: number[]) => Math.max(0, ...runs(data).map(run => run.length));
  const prices = lists(1, 4, 0, 4);
  const orders = lists(-5, 5, 0, 4);
  // Comparar el desplazamiento con el margen disponible. Una orden cero cabe aunque no mueva el ascensor.
  function history(changes: number[], start: number, limit: number) {
    let current = start;
    let rejected = 0;
    const values = changes.map(change => {
      if (change < -current || change > limit - current) rejected++;
      else current += change;
      return current;
    });
    return { current, rejected, values };
  }
  const purchases = (data: number[]) => history(data.map(price => -price), 3, 3);
  const lift = (data: number[]) => history(data, 0, 5);
  const rules: Record<string, [number[][], (data: number[]) => boolean | number | number[]]> = {
    "B10.1": [lists(0, 1, 2, 2), ([a, b]) => a + b === 1],
    "B10.2": [door, data => 2 * runs(data).length - (data.at(-1) ?? 0)],
    "B10.3": [door, data => runs(data).length],
    "B10.4": [readings, data => runs(data.map(n => Number(n <= 0))).length],
    "B10.5": [door, data => data.length - data.lastIndexOf(0) - 1],
    "B10.6": [door, longest],
    "B10.7": [readings, data => longest(data.map(n => Number(n >= 0)))],
    "B11.1": [[0, 1, 2, 3].flatMap(balance => [1, 2, 3, 4].map(price => [balance, price])),
      ([balance, price]) => balance < price ? balance : balance - price],
    "B11.2": [prices, data => purchases(data).current],
    "B11.3": [prices, data => purchases(data).rejected],
    "B11.4": [prices, data => purchases(data).values],
    "B11.5": [lists(-2, 2, 0, 4), data => history(data, 2, 4).current],
    "B12.1": [orders, data => lift(data).current],
    "B12.2": [orders, data => lift(data).rejected],
    "B12.3": [orders, data => lift(data).values],
    "B12.4": [lists(0, 3, 0, 5), data => [data.findIndex(n => n <= 1), runs(data.map(n => Number(n <= 1))).length]],
  };
  const exhaustive = logicState.map(entry => {
    const [domain, expected] = rules[entry.id];
    for (const item of entry.tests) {
      assert.ok(domain.some(input => isDeepStrictEqual(input, item.input)), entry.id);
      assert.deepEqual(item.expected, expected(item.input), entry.id);
    }
    const tests = domain.map(input => ({ input, expected: expected(input), visible: false }));
    return { ...entry, tests };
  });
  checkSolutions(exhaustive);
});

test("B10–B12: los ejemplos separan duración y aperturas, aceptar sin moverse y rechazar sin perder el piso", () => {
  const readings = [0, 1, 1, 0, 1];
  assert.equal(example("B10.2", readings), 3);
  assert.equal(example("B10.3", readings), 2);
  assert.equal(example("B10.5", readings), 1);
  assert.equal(example("B10.6", readings), 2);
  assert.equal(example("B10.3", [1, 1, 1]), 1);
  assert.equal(example("B10.6", [1, 1, 1]), 3);
  assert.equal(example("B10.4", [0, 0]), 1);
  assert.equal(example("B11.2", [2, 3, 1]), 0);
  assert.equal(example("B11.3", [2, 3, 1]), 1);
  assert.deepEqual(example("B11.4", [2, 3, 1]), [1, 1, 0]);
  assert.equal(example("B12.1", [3, 4, -1]), 2);
  assert.equal(example("B12.1", [4, 3, -1]), 3);
  for (const middle of [4, 0]) {
    assert.equal(example("B12.2", [3, middle, -1]), middle === 4 ? 1 : 0);
    assert.deepEqual(example("B12.3", [3, middle, -1]), [3, 3, 2]);
  }
  assert.deepEqual(example("B12.3", []), []);
  assert.deepEqual(example("B12.4", [2, 1, 0, 3, 1]), [1, 2]);
  assert.deepEqual(example("B12.4", [1, 1, 0]), [0, 1]);
  assert.deepEqual(example("B12.4", []), [-1, 0]);
});

test("C01–C03: ambas soluciones respetan los límites, la independencia de llamadas y los separadores en todo el dominio", () => {
  const pairs = lists(1, 4, 2, 2);
  const wallets = [0, 1, 2, 3].flatMap(balance => [1, 2, 3, 4].map(price => [balance, price]));
  const prices = lists(1, 4, 0, 4);
  const purchase = (balance: number, price: number) => price > balance ? balance : balance - price;
  const shop = (data: number[], start = 3) => data.reduce(purchase, start);
  function admissions(data: number[], places: number) {
    let accepted = 0;
    for (const size of data) {
      if (size > Math.min(2, places)) continue;
      accepted++;
      places -= size;
    }
    return { places, accepted };
  }
  const lift = (data: number[], start: number) => data.reduce((floor, step) =>
    step < -floor || step > 5 - floor ? floor : floor + step, start);
  const texts = (alphabet: string) => lists(0, alphabet.length - 1, 0, 5)
    .map(indices => indices.map(i => alphabet[i]).join(""));
  const messages = texts("ab -");
  const words = (text: string) => text.match(/[ab]+/g) ?? [];
  type FunctionTest = (typeof logicFunctions)[number]["tests"][number];
  function cases<T extends FunctionTest["input"]>(domain: T[], expected: (data: T) => FunctionTest["expected"]): FunctionTest[] {
    return domain.map(input => ({ input, expected: expected(input), visible: false }));
  }
  const domains = new Map([
    ["C01.1", cases(pairs, data => shop(data))],
    ["C01.2", cases(wallets, ([balance, price]) => purchase(balance, price))],
    ["C01.3", cases(prices, data => shop(data))],
    ["C01.4", cases(prices, data => 1 + shop(data, 2))],
    ["C01.5", cases(prices, data => admissions(data, 3).accepted)],
    ["C01.6", cases(prices, data => {
      const { places, accepted } = admissions(data, 4);
      return [places, data.length - accepted];
    })],
    ["C02.1", cases(pairs, data => data.map(price => purchase(3, price)))],
    ["C02.2", cases(prices, data => [shop(data, 2), shop(data, 3)])],
    ["C02.3", cases(prices, data => data.indexOf(3))],
    ["C02.4", cases(prices, data => {
      // La caja solo se separa de la regla cuando lo que intenta cobrar supera el presupuesto.
      let spent = 0;
      for (const [i, price] of data.entries()) {
        if (price <= 3) spent += price;
        if (spent > 3) return data.slice(0, i + 1);
      }
      return [];
    })],
    ["C02.5", cases(prices, data => shop(data))],
    ["C02.6", cases(lists(-2, 2, 0, 4), data => [lift(data, 0), lift(data, 5)])],
    ["C03.1", cases(texts("ab"), text => text.split("a").length - 1)],
    ["C03.2", cases(messages, text => text.length - words(text).join("").length)],
    ["C03.3", cases(messages, text => words(text).join(""))],
    ["C03.4", cases(messages.filter(text => !/^[ -]/.test(text)), text => words(text)[0] ?? "")],
    ["C03.5", cases(messages, text => words(text).length)],
    ["C03.6", cases(messages, text => Math.max(0, ...words(text).map(word => word.length)))],
  ]);
  const exhaustive = logicFunctions.map(entry => {
    const tests = domains.get(entry.id);
    assert.ok(tests, entry.id);
    for (const item of entry.tests) {
      const match = tests.find(test => isDeepStrictEqual(test.input, item.input));
      assert.ok(match && isDeepStrictEqual(match.expected, item.expected), entry.id);
    }
    return { ...entry, tests };
  });
  checkSolutions(exhaustive);
});

test("C01–C03: los contrastes públicos distinguen saldos compartidos, regresiones y palabras sin cierre", () => {
  assert.equal(example("C01.3", [2, 1]), 0);
  assert.equal(example("C01.4", [2, 1]), 1);
  assert.equal(example("C01.5", [2, 1]), 2);
  assert.deepEqual(example("C02.1", [2, 1]), [1, 2]);
  assert.deepEqual(example("C02.1", [4, 1]), [3, 2]);
  assert.deepEqual(example("C02.2", [1, 2]), [1, 0]);
  assert.equal(example("C02.3", [2, 4]), -1);
  assert.equal(example("C02.3", [2, 3, 4]), 1);
  assert.deepEqual(example("C02.4", [2, 2, 1]), [2, 2]);
  assert.deepEqual(example("C02.4", [2]), []);
  for (const data of [[2, 1], [2, 2]]) {
    assert.equal(example("C02.5", data), example("C01.3", data));
  }
  assert.deepEqual(example("C02.6", [2, -1]), [1, 4]);
  for (const [id, expected] of [["C03.2", 2], ["C03.3", "ab"], ["C03.4", "a"], ["C03.5", 2], ["C03.6", 1]] as const) {
    assert.equal(example(id, "a- b"), expected, id);
  }
  assert.equal(example("C03.4", "aba"), "aba");
  assert.equal(example("C03.5", "--"), 0);
  assert.equal(example("C03.6", "a-bbb"), 3);
  assert.equal(example("C03.6", "aba-b"), 3);
});

test("C02.5: las dos compras de control detectan errores distintos al corregir la caja", () => {
  const entry = logicFunctions.find(item => item.id === "C02.5")!;
  const results = runPrograms([entry], ["starter", "mistake"]);
  for (const [index, [outputs]] of results.entries()) {
    const passes = (prices: number[]) => {
      const order = entry.tests.findIndex(item => item.visible && isDeepStrictEqual(item.input, prices));
      assert.notEqual(order, -1);
      return judge({ stdout: outputs[order], stderr: "", code: 0 }, { ...entry.tests[order], order }).passed;
    };
    // La caja original permite gastar de más; la corrección estricta impide pagar el importe exacto.
    assert.equal(passes([2, 1]), index === 0);
    assert.equal(passes([2, 2]), index === 1);
  }
});

function sequences<T>(items: T[], maxLength = 3) {
  return lists(0, items.length - 1, 0, maxLength).map(indices => indices.map(i => items[i]));
}

test("C04–C06: ambas soluciones distinguen ausencia, identidad, orden y cuentas intercaladas", () => {
  type RecordTest = (typeof logicRecords)[number]["tests"][number];
  function cases<T extends RecordTest["input"]>(domain: T[], expected: (input: T) => RecordTest["expected"]): RecordTest[] {
    return domain.map(input => ({ input, expected: expected(input), visible: false }));
  }
  const balances = [0, 1, 2, 3].map(saldo => ({ saldo }));
  const purchases = balances.flatMap(({ saldo }) => [1, 2, 3, 4].map(precio => ({ precio, saldo })));
  const paid = ({ saldo, precio }: { saldo: number; precio: number }) => precio > saldo ? 0 : precio;
  const cards = (groups: string[]) => groups.flatMap(grupo => [0, 1, 2, 3, 4].map(cantidad => ({ grupo, cantidad })));
  const pair = ["Azul", "Verde"];
  const optional: { grupo: string; cantidad?: number }[] = [...cards(pair), ...pair.map(grupo => ({ grupo }))];
  const two = sequences(cards(pair));
  const three = sequences(cards([...pair, "Rojo"]));
  const texts = (letters: string) => lists(0, letters.length - 1, 0, 5).map(indices => indices.map(i => letters[i]).join(""));
  const marks = texts("abc");
  const names = (rows: { grupo: string }[]) => rows.map(row => row.grupo);
  const count = (values: string[], key: string) => values.filter(value => value === key).length;
  const frequencies = (values: string[], offset = 0) => Object.fromEntries(
    [...new Set(values)].map(key => [key, count(values, key) - offset]),
  );
  const domains = new Map([
    ["C04.1", cases(balances, ({ saldo }) => saldo < 2 ? saldo : saldo - 2)],
    ["C04.2", cases(purchases, purchase => purchase.saldo - paid(purchase))],
    ["C04.3", cases(purchases, purchase => ({ pagado: paid(purchase), saldo: purchase.saldo - paid(purchase) }))],
    ["C04.4", cases(optional, row => row.cantidad ?? -1)],
    ["C04.5", cases(two, rows => rows.map(row => row.cantidad))],
    ["C04.6", cases(sequences(optional), rows => names(rows.filter(row => "cantidad" in row)))],
    ["C05.1", cases(marks.filter(text => text.length === 3), text => new Set(text).size < 3)],
    ["C05.2", cases(marks, text => [...text].findIndex((letter, i) => text.indexOf(letter) < i))],
    ["C05.3", cases(marks, text => text.length - new Set(text).size)],
    ["C05.4", cases(marks, text => [...new Set(text)].join(""))],
    ["C05.5", cases(three, rows => [...new Set(names(rows))])],
    ["C05.6", cases(three, rows => rows.filter((row, i) => names(rows).indexOf(row.grupo) === i).map(row => row.cantidad))],
    ["C06.1", cases(two, rows => pair.map(key => count(names(rows), key)))],
    ["C06.2", cases(two, rows => ({ Azul: 0, Verde: 0, ...frequencies(names(rows)) }))],
    ["C06.3", cases(three, rows => frequencies(names(rows)))],
    ["C06.4", cases(three, rows => frequencies(names(rows), 1))],
    ["C06.5", cases(texts("ab -"), text => frequencies([...text].filter(c => c === "a" || c === "b")))],
    // No se enumeran todos los nombres posibles. Se repiten los patrones con nombres nuevos y mayúsculas distintas.
    ["C06.6", cases([...three, ...sequences(cards(["Sol", "sol", "MontesClaros"])).slice(1)], rows => frequencies(names(rows)))],
  ]);
  const exhaustive = logicRecords.map(entry => {
    const tests = domains.get(entry.id);
    assert.ok(tests, entry.id);
    for (const item of entry.tests) {
      if (entry.id === "C06.6") {
        assert.ok(Array.isArray(item.input) && item.input.length <= 3);
        const groups = item.input.map(({ grupo, cantidad }) => {
          assert.ok(typeof grupo === "string" && /^[a-zA-Z]{1,12}$/.test(grupo));
          assert.ok(typeof cantidad === "number" && Number.isInteger(cantidad) && cantidad >= 0 && cantidad <= 4);
          return grupo;
        });
        assert.deepEqual(item.expected, frequencies(groups));
      } else {
        const match = tests.find(test => isDeepStrictEqual(test.input, item.input));
        assert.ok(match && isDeepStrictEqual(match.expected, item.expected), entry.id);
      }
    }
    return { ...entry, tests };
  });
  checkSolutions(exhaustive);
});

test("C04–C06: los ejemplos separan cero y ausencia, primera visita, vuelta, ficha e importe", () => {
  assert.equal(example("C04.4", { grupo: "Azul" }), -1);
  assert.equal(example("C04.4", { cantidad: 0, grupo: "Azul" }), 0);
  assert.equal(example("C05.1", "aba"), true);
  assert.equal(example("C05.2", "aba"), 2);
  assert.equal(example("C05.3", "aba"), 1);
  assert.equal(example("C05.4", "aba"), "ab");
  const data = [{ grupo: "Azul", cantidad: 4 }, { grupo: "Verde", cantidad: 0 }, { grupo: "Azul", cantidad: 3 }];
  assert.deepEqual(example("C04.5", data), [4, 0, 3]);
  assert.deepEqual(example("C04.6", data), ["Azul", "Verde", "Azul"]);
  assert.deepEqual(example("C05.5", data), ["Azul", "Verde"]);
  assert.deepEqual(example("C05.6", data), [4, 0]);
  assert.deepEqual(example("C06.1", data), [2, 1]);
  assert.deepEqual(example("C06.2", []), { Azul: 0, Verde: 0 });
  assert.deepEqual(example("C06.3", []), {});
  assert.deepEqual(example("C06.4", data), { Azul: 1, Verde: 0 });
  assert.deepEqual(example("C06.4", [data[0], data[2], data[1]]), { Azul: 1, Verde: 0 });
  for (const id of ["C06.2", "C06.3", "C06.6"]) {
    assert.deepEqual(example(id, data), { Azul: 2, Verde: 1 });
  }
});

// Solo para fuentes fijas. En C08 y D08 se observa también la entrada tras la llamada:
// devolver una instantánea correcta no demuestra que se conservara el original.
const observeInput = (source: string) => `${source}\nresolver = solve\ndef solve(data):\n    return [resolver(data), data]`;

function verifyCoordination<T extends Json>(id: string, inputs: T[], expected: (input: T) => Json) {
  const entry = logicCoordination.find(item => item.id === id)!;
  const tests = inputs.map(input => ({ input, expected: expected(input), visible: false }));
  for (const item of entry.tests) {
    const match = tests.find(test => isDeepStrictEqual(test.input, item.input));
    assert.ok(match && isDeepStrictEqual(match.expected, item.expected), entry.id);
  }
  if (id.startsWith("C08.")) {
    checkSolutions([{
      ...entry, solution: observeInput(entry.solution), alternative: observeInput(entry.alternative),
      tests: tests.map(item => ({ ...item, expected: [item.expected, item.input] })),
    }]);
  } else {
    checkSolutions([{ ...entry, tests }]);
  }
  return tests.length;
}

test("C07: los subtotales conservan los ceros y suman el total, incluso con entregas intercaladas", t => {
  type Card = { grupo: string; cantidad: number };
  const amounts = [0, 1, 2, 3, 4];
  const deliveries = (names: string[]) => sequences(names.flatMap(grupo => amounts.map(cantidad => ({ grupo, cantidad }))));
  const sum = (cards: Card[]) => cards.reduce((n, card) => n + card.cantidad, 0);
  const subtotals = (cards: Card[]) => Object.fromEntries([...new Set(cards.map(c => c.grupo))].map(name =>
    [name, sum(cards.filter(c => c.grupo === name))],
  ));
  const report = (cards: Card[]) => ({ grupos: subtotals(cards), total: sum(cards) });
  const samples = [...deliveries(["Azul", "Verde", "Rojo"]), ...deliveries(["Sol", "sol", "MontesClaros"]).slice(1)];
  let count = 0;
  for (const id of ["C07.1", "C07.2", "C07.3", "C07.5"]) {
    // Los nombres no se pueden enumerar todos. Incluir también los del lote fuera de la muestra.
    const domain = [...samples];
    for (const { input } of logicCoordination.find(entry => entry.id === id)!.tests) {
      assert.ok(Array.isArray(input) && input.length <= 3);
      const cards = input.map(row => {
        assert.ok(row && typeof row === "object" && !Array.isArray(row));
        const { grupo, cantidad } = row;
        assert.ok(typeof grupo === "string" && /^[a-zA-Z]{1,12}$/.test(grupo));
        assert.ok(typeof cantidad === "number" && amounts.includes(cantidad));
        return { grupo, cantidad };
      });
      if (!samples.some(sample => isDeepStrictEqual(sample, cards))) domain.push(cards);
    }
    count += verifyCoordination(id, domain, id === "C07.1" || id === "C07.2" ? subtotals : report);
  }
  const parts = lists(0, 7, 2, 2).flatMap(([Azul, Verde]) => Array.from({ length: 15 }, (_, total) => ({ grupos: { Azul, Verde }, total })));
  count += verifyCoordination("C07.4", parts, ({ grupos, total }) => total === grupos.Azul + grupos.Verde);
  const payments: { grupo: string; importe?: number }[] = ["Sol", "Mar"].flatMap(grupo => [
    { grupo }, ...amounts.map(importe => ({ grupo, importe })),
  ]);
  count += verifyCoordination("C07.6", sequences(payments), rows => report(rows.flatMap(({ grupo, importe }) =>
    importe === undefined ? [] : [{ grupo, cantidad: importe }],
  )));
  t.diagnostic(`${count} combinaciones de ficha y entrada`);
});

test("C08: ambas soluciones conservan la entrada real además de las dos versiones devueltas", t => {
  const rounds = lists(0, 3, 0, 3);
  const purchases = [0, 1, 2, 3].flatMap(saldo => [1, 2, 3].map(precio => ({ saldo, precio })));
  const cards = ["Sol", "Mar"].flatMap(grupo => rounds.map(rondas => ({ grupo, rondas })));
  const boxes = ["Azul", "Verde"].flatMap(grupo => lists(0, 3, 2, 2).map(([Azul, Verde]) => ({ grupo, cajas: { Azul, Verde } })));
  let count = verifyCoordination("C08.1", rounds, data => ({ registro: [...data, 0], panel: [...data, 0] }));
  count += verifyCoordination("C08.2", rounds, original => ({ original, copia: [...original, 0] }));
  count += verifyCoordination("C08.3", purchases, original => ({ original, copia: { ...original, precio: original.precio + 1 } }));
  count += verifyCoordination("C08.4", purchases, original => {
    const { saldo, precio } = original;
    return { original, copia: { precio, saldo: saldo < precio ? saldo : saldo - precio } };
  });
  count += verifyCoordination("C08.5", cards, original => ({ original, copia: { ...original, rondas: [...original.rondas, 0] } }));
  count += verifyCoordination("C08.6", boxes, original => {
    const { grupo, cajas: { Azul, Verde } } = original;
    return { original, copia: { grupo, cajas: { Azul: Azul + Number(grupo === "Azul"), Verde: Verde + Number(grupo === "Verde") } } };
  });
  t.diagnostic(`${count} combinaciones de ficha y entrada`);
});

test("C09: cada intento depende solo de las órdenes previas del mismo identificador", t => {
  const actions = ["ocupar", "liberar"];
  const orders = ["A", "B", "X"].flatMap(id => actions.map(orden => ({ id, orden })));
  // Para cada taquilla, la última petición conocida da su estado incluso si era redundante.
  function history(rows: typeof orders) {
    const last = (id: string, end: number) => rows.slice(0, end).findLast(row => row.id === id)?.orden ?? (id === "A" ? "liberar" : "ocupar");
    const state = (id: string) => last(id, rows.length) === "ocupar" ? "ocupada" : "libre";
    const aceptadas = rows.map(({ id, orden }, i) => id !== "X" && orden !== last(id, i));
    return { estado: { A: state("A"), B: state("B") }, aceptadas };
  }
  let count = verifyCoordination("C09.1", orders.filter(row => row.id !== "X"), row => history([row]).estado);
  const pairs = ["libre", "ocupada"].flatMap(actual => actions.map(orden => ({ actual, orden })));
  count += verifyCoordination("C09.2", pairs, ({ actual, orden }) => (actual === "libre") === (orden === "ocupar"));
  count += verifyCoordination("C09.3", orders, row => ({ estado: history([row]).estado, aceptada: history([row]).aceptadas[0] }));
  const all = sequences(orders, 4);
  for (const id of ["C09.4", "C09.5"]) count += verifyCoordination(id, all, history);
  const charges = ["Sol", "Mar", "X"].flatMap(id => [1, 2, 3].map(precio => ({ id, precio })));
  count += verifyCoordination("C09.6", sequences(charges, 4), rows => {
    const aceptadas = rows.map(() => false);
    function balance(name: string, initial: number) {
      let spent = 0;
      rows.forEach(({ id, precio }, i) => {
        if (id === name && spent + precio <= initial) {
          spent += precio;
          aceptadas[i] = true;
        }
      });
      return initial - spent;
    }
    const saldos = { Sol: balance("Sol", 3), Mar: balance("Mar", 2) };
    return { saldos, aceptadas };
  });
  t.diagnostic(`${count} combinaciones de ficha y entrada`);
});

test("C07–C09: contrastes públicos entre contar y sumar, compartir y copiar, rechazar y reiniciar", () => {
  const data = [{ grupo: "Azul", cantidad: 4 }, { grupo: "Verde", cantidad: 0 }, { grupo: "Azul", cantidad: 3 }];
  const grupos = { Azul: 7, Verde: 0 };
  assert.deepEqual(example("C06.6", data), { Azul: 2, Verde: 1 });
  assert.deepEqual(example("C07.1", data), grupos);
  for (const order of [data, [data[0], data[2], data[1]]]) {
    assert.deepEqual(example("C07.2", order), grupos);
    assert.deepEqual(example("C07.3", order), { grupos, total: 7 });
  }
  assert.equal(example("C07.4", { grupos, total: 7 }), true);
  assert.deepEqual(example("C08.1", [2, 1]), { registro: [2, 1, 0], panel: [2, 1, 0] });
  assert.deepEqual(example("C08.2", [2, 1]), { original: [2, 1], copia: [2, 1, 0] });
  const take = { id: "A", orden: "ocupar" };
  const attempts = [take, { id: "B", orden: "liberar" }, take];
  assert.deepEqual(example("C09.5", attempts), { estado: { A: "ocupada", B: "libre" }, aceptadas: [true, true, false] });
  assert.deepEqual(example("C09.5", [...attempts, { id: "A", orden: "liberar" }]), { estado: { A: "libre", B: "libre" }, aceptadas: [true, true, false, true] });
});

test("C12: el turno en memoria y las reglas aisladas conservan los demás juegos o plazas en todas las secuencias", t => {
  const ids = ["A", "B", "X"];
  const games = sequences(ids.flatMap(id => ["prestar", "devolver"].map(orden => ({ id, orden }))), 4);
  const bookings = sequences(ids.flatMap(id => [1, 2, 3].map(plazas => ({ id, plazas }))), 4);
  const loans = games.map(input => {
    // Las peticiones repetidas para un mismo juego no cuentan como cambios.
    let changes = 0;
    function last(key: string) {
      const actions = input.filter(row => row.id === key).map(row => row.orden);
      changes += actions.filter((action, i) => action !== (actions[i - 1] ?? "devolver")).length;
      return actions.at(-1) === "prestar" ? "prestado" : "libre";
    }
    const juegos = { A: last("A"), B: last("B") };
    return { input, expected: { juegos, rechazados: input.length - changes }, visible: false };
  });
  const rooms = bookings.map(input => {
    let accepted = 0;
    function remaining(key: string, total: number) {
      let used = 0;
      for (const row of input.filter(row => row.id === key)) {
        if (used + row.plazas <= total) {
          used += row.plazas;
          accepted++;
        }
      }
      return total - used;
    }
    const libres = { A: remaining("A", 2), B: remaining("B", 3) };
    return { input, expected: { libres, rechazados: input.length - accepted }, visible: false };
  });
  let count = 0;
  for (const id of ["C12.3", "C12.4", "C12.5", "C12.6"]) {
    const entry = logicProjects.find(e => e.id === id)!;
    const domain = id === "C12.6" ? rooms : loans;
    for (const item of entry.tests) {
      const match = domain.find(c => isDeepStrictEqual(c.input, item.input));
      assert.ok(match && isDeepStrictEqual(match.expected, item.expected), id);
    }
    // C12.3 es un archivo único. Después aislamos atender, sin simular almacenamiento.
    // El proyecto completo se ejecuta por separado en python-logic-projects-audit.
    function program(kind: "solution" | "alternative") {
      if (!entry.project) return entry[kind];
      const files = kind === "solution" ? entry.solutionFiles : entry.alternativeFiles;
      const rule = files.find(f => f.path === "reglas.py")!.content;
      const initial = id === "C12.6" ? '{"A": 2, "B": 3}' : '{"A": "libre", "B": "libre"}';
      const key = id === "C12.6" ? "libres" : "juegos";
      return rule + "\n\n" + solve(`estado = ${initial}\nfallos = sum(not atender(estado, f) for f in data)\nreturn {"${key}": estado, "rechazados": fallos}`);
    }
    checkSolutions([{ ...entry, solution: program("solution"), alternative: program("alternative"), tests: domain }]);
    count += domain.length;
  }
  t.diagnostic(`${count} combinaciones de ficha y secuencia`);
});

function strategyAudit() {
  const checks: Exercise[] = [];
  function check<T extends Json>(id: string, inputs: T[], expected: (data: T) => Json) {
    const entry = logicStrategies.find(e => e.id === id)!;
    const tests = inputs.map(input => ({ input, expected: expected(input), visible: false }));
    for (const item of entry.tests) {
      const match = tests.find(c => isDeepStrictEqual(c.input, item.input));
      assert.ok(match && isDeepStrictEqual(match.expected, item.expected), id);
    }
    const preserve = id === "D08.6" || id === "D08.7";
    const programs = preserve ? { solution: observeInput(entry.solution), alternative: observeInput(entry.alternative) } : {};
    checks.push({
      ...entry, ...programs,
      tests: preserve ? tests.map(item => ({ ...item, expected: [item.expected, item.input] })) : tests,
    });
  }
  function finish(blocks: RegExp) {
    assert.deepEqual(checks.map(entry => entry.id), logicStrategies.map(entry => entry.id).filter(id => blocks.test(id)));
    checkSolutions(checks);
    return `${checks.reduce((n, entry) => n + entry.tests.length, 0)} combinaciones de ficha y entrada`;
  }
  return { check, finish };
}

test("D01–D03: ambas estrategias respetan el trabajo pedido, los empates y los descartes en todo el dominio", t => {
  const { check, finish } = strategyAudit();
  const marks = lists(1, 4, 0, 4);
  const groups = lists(1, 3, 0, 3);
  const pairs = groups.flatMap(a => groups.map(b => ({ a, b })));
  const cost = (row: number[], value: number) => row.includes(value) ? row.indexOf(value) + 1 : row.length;
  const repeat = (row: number[]) => row.findIndex((x, i) => row.indexOf(x) < i);
  const distinct = (row: number[]) => new Set(row).size === row.length;
  const comparisons = (n: number) => n < 2 ? 0 : n * (n - 1) / 2;
  check("D01.1", marks, row => cost(row, 2));
  check("D01.2", pairs, ({ a, b }) => [1, 2, 3].reduce((n, x) =>
    n + a.filter(y => y === x).length * b.filter(y => y === x).length, 0));
  check("D01.3", pairs, ({ a, b }) => a.flatMap(x => b.map(y => [x, y])));
  check("D01.4", marks, row => {
    // Antes de la primera repetición se ha revisado cada pareja de posiciones una vez.
    const i = repeat(row);
    return i < 0 ? comparisons(row.length) : comparisons(i) + row.indexOf(row[i]) + 1;
  });
  check("D01.5", marks, row => {
    const i = repeat(row);
    return i < 0 ? [row.length, row.length] : [i + 1, i];
  });
  const plans = marks.filter(distinct).flatMap(marcas => [0, 1, 2, 3, 4].map(espacio => ({ marcas, espacio })));
  check("D01.6", plans, ({ marcas, espacio }) =>
    marcas.length <= espacio && comparisons(marcas.length) > marcas.length ? "libreta" : "lista");
  check("D01.7", pairs, ({ a, b }) => a.map(x => cost(b, x)));

  const sorted = (row: number[]) => row.every((x, i) => !i || x >= row[i - 1]);
  const heights = lists(1, 3, 0, 5);
  const arrivals = heights.filter(sorted).flatMap(fila => [1, 2, 3].map(nueva => ({ fila, nueva })));
  const ordered = pairs.filter(({ a, b }) => sorted(a) && sorted(b));
  // Al ordenar de forma estable, los avisos de a ya preceden a los de b en los empates.
  const timeline = ({ a, b }: { a: number[]; b: number[] }) =>
    [...a.map(value => ({ value, source: "a" })), ...b.map(value => ({ value, source: "b" }))]
      .sort((x, y) => x.value - y.value);
  check("D02.1", heights, row => {
    const end = row.findIndex((x, i) => i > 0 && x < row[i - 1]);
    return end < 0 ? row.length : end;
  });
  check("D02.2", arrivals, ({ fila, nueva }) => fila.filter(x => x <= nueva).length);
  check("D02.3", arrivals, ({ fila, nueva }) => [...fila, nueva].sort((x, y) => x - y));
  check("D02.4", heights, row => [...row].sort((x, y) => x - y));
  check("D02.5", ordered, input => timeline(input)[0]?.source ?? "fin");
  check("D02.6", ordered, input => timeline(input).map(x => x.value));
  check("D02.7", ordered, input => timeline(input).map(x => x.source));

  const indices = [0, 1, 2, 3, 4, 5, 6];
  const intervals = indices.flatMap(inicio => indices.map(fin => ({ inicio, fin })));
  const span = ({ inicio, fin }: { inicio: number; fin: number }) => indices.filter(i => i >= inicio && i <= fin);
  const center = (positions: number[]) => positions[Math.ceil(positions.length / 2) - 1] ?? -1;
  check("D03.1", intervals, input => span(input).length);
  check("D03.2", intervals, input => center(span(input)));
  const queries = lists(1, 5, 0, 6).filter(sorted).flatMap(fila => indices.map(meta => ({ fila, meta })));
  // Mantener índices explícitos permite contrastar el rastro sin actualizar dos extremos.
  function remaining(positions: number[], fila: number[], meta: number) {
    const i = center(positions);
    return positions.filter(p => fila[i] === meta ? p === i : fila[i] < meta ? p > i : p < i);
  }
  check("D03.3", queries, ({ fila, meta }) => remaining([...fila.keys()], fila, meta));
  check("D03.4", queries, ({ fila, meta }) => {
    let positions = [...fila.keys()];
    const trace: number[] = [];
    while (positions.length) {
      const i = center(positions);
      trace.push(i);
      if (fila[i] === meta) break;
      positions = remaining(positions, fila, meta);
    }
    return trace;
  });
  check("D03.5", queries.filter(({ fila }) => distinct(fila)), ({ fila, meta }) => fila.indexOf(meta));
  check("D03.6", queries, ({ fila, meta }) => fila.indexOf(meta));
  check("D03.7", queries.filter(({ meta }) => meta > 0), ({ fila, meta }) => fila.findIndex(x => x >= meta));
  t.diagnostic(finish(/^D0[123]\./));
});

test("D01–D03: los ejemplos públicos distinguen límites de memoria, empates y distintas metas de búsqueda", () => {
  const marcas = [1, 2, 3, 4];
  assert.equal(example("D01.4", marcas), 6);
  assert.deepEqual(example("D01.5", marcas), [4, 4]);
  assert.equal(example("D01.6", { marcas, espacio: 3 }), "lista");
  assert.equal(example("D01.6", { marcas, espacio: 4 }), "libreta");
  assert.equal(example("D01.6", { marcas: [1, 2, 3], espacio: 3 }), "lista");
  assert.deepEqual(example("D02.6", { a: [2], b: [2, 2] }), [2, 2, 2]);
  assert.deepEqual(example("D02.7", { a: [2, 2], b: [2] }), ["a", "a", "b"]);
  const between = { fila: [1, 2, 4, 5], meta: 3 };
  assert.deepEqual(example("D03.3", between), [2, 3]);
  assert.deepEqual(example("D03.4", between), [1, 2]);
  assert.equal(example("D03.5", between), -1);
  assert.equal(example("D03.6", between), -1);
  assert.equal(example("D03.7", between), 2);
  assert.equal(example("D03.6", { fila: [1, 2, 2, 2, 4], meta: 2 }), 1);
});

test("D04–D06: ambas soluciones cubren todos los tramos, órdenes y tamaños del dominio", t => {
  const { check, finish } = strategyAudit();
  const sum = (values: number[]) => values.reduce((total, x) => total + x, 0);
  const ranges = (row: number[]) => row.flatMap((_, start) =>
    row.slice(start).map((_, offset) => [start, start + offset]));
  const part = (row: number[], [start, end]: number[]) => row.slice(start, end + 1);
  const singles = lists(-1, 2, 1, 3).flatMap(datos => ranges(datos).map(tramo => ({ datos, tramo })));
  const requests = singles.flatMap(({ datos, tramo }) =>
    ranges(datos).map(other => ({ datos, tramos: [tramo, other] })));
  const segments = ({ datos, tramos }: typeof requests[number]) => tramos.map(range => part(datos, range));
  check("D04.1", requests, input => [segments(input).map(sum), segments(input).flat().length]);
  check("D04.2", lists(-1, 2, 0, 4), row => [0, ...row.map((_, i) => sum(row.slice(0, i + 1)))]);
  check("D04.3", singles, ({ datos, tramo }) => sum(part(datos, tramo)));
  check("D04.4", requests, input => segments(input).map(sum));
  const widths = lists(-1, 2, 1, 4).flatMap(datos => datos.map((_, i) => ({ datos, ancho: i + 1 })));
  check("D04.5", widths, ({ datos, ancho }) => ranges(datos).map(range => part(datos, range))
    .filter(values => values.length === ancho).map(sum));
  const longest = (row: number[]) => Math.max(0, ...ranges(row).map(range => part(row, range))
    .filter(values => sum(values) <= 1).map(values => values.length));
  check("D04.6", lists(0, 2, 0, 5), longest);
  check("D04.7", lists(-1, 2, 0, 5), longest);

  // Los índices de llegada distinguen incluso fichas del mismo número.
  function attend(orders: number[], undo = false) {
    const pending = new Set<number>();
    const exits = new Map<number, number>();
    const history: number[][] = [];
    const waiting = () => Array.from(pending, i => orders[i]);
    orders.forEach((order, i) => {
      if (order > 0) pending.add(i);
      else if (pending.size) {
        const arrival = undo || order === -1 ? Math.max(...pending) : Math.min(...pending);
        pending.delete(arrival);
        exits.set(i, orders[arrival]);
      }
      history.push(waiting());
    });
    return { exits, history, report: [[...exits.values()], waiting()] };
  }
  const orders = lists(0, 2, 0, 5);
  check("D05.1", lists(1, 2, 0, 4), row => row.filter((_, i) => i + 1 < row.length));
  check("D05.2", orders, row => attend(row, true).report[0]);
  check("D05.3", orders, row => attend(row).report[0]);
  check("D05.4", orders, row => {
    const stack = attend(row, true), queue = attend(row);
    return row.findIndex((_, i) => stack.exits.get(i) !== queue.exits.get(i));
  });
  check("D05.5", orders, row => attend(row).history);
  check("D05.6", orders, row => attend(row, true).report);
  check("D05.7", lists(-1, 2, 0, 5), row => attend(row).report);

  const sizes = [0, 1, 2, 3, 4, 5, 6];
  const seats = (n: number) => n * (n + 1) / 2;
  const prices = lists(1, 3, 0, 5);
  check("D06.1", sizes, seats);
  check("D06.2", sizes, n => sizes.slice(1, n + 1).reverse());
  check("D06.3", sizes, n => sizes.slice(0, n + 1).map(seats));
  check("D06.4", prices, sum);
  check("D06.5", lists(0, 4, 1, 5), row => row.findIndex((n, i) => i > 0 && n >= row[i - 1]));
  check("D06.6", [...sizes, 7, 8], n => Math.ceil(n / 2));
  check("D06.7", prices, row => sum(row.filter((_, i) => (row.length - i) % 2 === 1)));
  t.diagnostic(finish(/^D0[456]\./));
});

test("D04–D06: el contraste público separa exceso provisional, prioridad, espera y retorno", () => {
  const datos = [2, -1, 1], tramos = [[0, 1], [1, 2]];
  assert.deepEqual(example("D04.1", { datos, tramos }), [[1, 0], 4]);
  assert.deepEqual(example("D04.2", datos), [0, 2, 1, 2]);
  assert.deepEqual(example("D04.4", { datos, tramos }), [1, 0]);
  assert.deepEqual(example("D04.5", { datos, ancho: 2 }), [1, 0]);
  assert.equal(example("D04.6", [2, 1]), 1);
  assert.equal(example("D04.7", [2, 1]), 1);
  assert.equal(example("D04.7", [2, -1]), 2);
  const orders = [1, 2, 0, 0];
  assert.deepEqual(example("D05.2", orders), [2, 1]);
  assert.deepEqual(example("D05.3", orders), [1, 2]);
  assert.equal(example("D05.4", orders), 2);
  assert.equal(example("D05.4", [1, 1, 0]), -1);
  assert.deepEqual(example("D05.7", [1, 2, 0, -1]), [[1, 2], []]);
  assert.deepEqual(example("D05.7", [1, 2, -1, 0]), [[2, 1], []]);
  assert.deepEqual(example("D06.2", 0), []);
  assert.deepEqual(example("D06.3", 0), [0]);
  assert.deepEqual(example("D06.2", 3), [3, 2, 1]);
  assert.deepEqual(example("D06.3", 3), [0, 1, 3, 6]);
  assert.equal(example("D06.5", [3, 2, 2, 0]), 2);
  assert.equal(example("D06.5", [3, 1, 0]), -1);
  assert.equal(example("D06.4", [2, 1, 3]), 6);
  assert.equal(example("D06.7", [2, 1, 3]), 5);
});

test("D07: todas las formas de árbol distinguen descendientes, altura, ramas y niveles", t => {
  const { check, finish } = strategyAudit();
  type Tree = { valor: number; hijos: Tree[] };
  // Repartir las fichas que quedan entre cero, uno o dos hijos, manteniendo su orden.
  function trees(n: number): Tree[] {
    const children: Tree[][] = n === 1 ? [[]] : trees(n - 1).map(child => [child]);
    for (let left = 1; left < n - 1; left++) {
      const right = trees(n - 1 - left);
      for (const a of trees(left)) for (const b of right) children.push([a, b]);
    }
    return children.flatMap(hijos => [1, 2].map(valor => ({ valor, hijos })));
  }
  const rooted = [1, 2, 3, 4, 5].flatMap(trees);
  const inputs = [null, ...rooted];
  // Las rutas de índices ordenan hermanos y distinguen fichas de valor idéntico.
  function paths(root: Tree | null) {
    const visits: { path: string; value: number }[] = [];
    function record(n: Tree, path: string) {
      visits.push({ path, value: n.valor });
      n.hijos.forEach((child, i) => record(child, path + i));
    }
    if (root) record(root, "");
    return visits;
  }
  function levels(root: Tree | null) {
    const groups: number[][] = [];
    for (const { path, value } of paths(root)) (groups[path.length] ??= []).push(value);
    return groups;
  }
  check("D07.1", rooted, root => root.hijos.map(child => child.valor));
  check("D07.2", inputs, root => !root ? "vacio" : root.hijos.length ? "rama" : "hoja");
  check("D07.3", inputs, root => paths(root).filter(x => x.path.length > 0).length);
  check("D07.4", inputs, root => levels(root).length);
  check("D07.5", inputs, root => paths(root).map(x => x.value));
  check("D07.6", inputs, levels);
  check("D07.7", inputs, root => Math.max(0, ...levels(root).map(row => row.reduce((a, b) => a + b, 0))));
  t.diagnostic(finish(/^D07\./));
});

function smallMaps() {
  const sizes = [1, 2, 3].flatMap(filas => [1, 2, 3].map(columnas => ({ filas, columnas })));
  const maps = sizes.flatMap(({ filas, columnas }) => lists(0, 1, filas * columnas, filas * columnas)
    .map(bits => Array.from({ length: filas }, (_, i) => bits.slice(i * columnas, (i + 1) * columnas))));
  const cells = maps.flatMap(mapa => mapa.flatMap((row, fila) => row.map((_, columna) => ({ mapa, fila, columna }))));
  return { sizes, maps, cells };
}

test("D08: cada posición de cada rectángulo conserva los límites, las vecinas y el mapa recibido", t => {
  const { check, finish } = strategyAudit();
  const { sizes, maps, cells } = smallMaps();
  const indices = [-1, 0, 1, 2, 3];
  const positions = sizes.flatMap(size => indices.flatMap(fila => indices.map(columna => ({ ...size, fila, columna }))));
  const inside = ({ filas, columnas, fila, columna }: typeof positions[number]) =>
    fila >= 0 && fila < filas && columna >= 0 && columna < columnas;
  type Cell = typeof cells[number];
  // Buscar por distancia en el rectángulo entero, sin generar pasos fuera del plano.
  const touches = (f: number, c: number, p: Pick<Cell, "fila" | "columna">) =>
    Math.abs(f - p.fila) + Math.abs(c - p.columna) === 1;
  function adjacent(p: typeof positions[number]) {
    const rank = ([f, c]: number[]) => f < p.fila ? 0 : c > p.columna ? 1 : f > p.fila ? 2 : 3;
    return positions.filter(q => q.filas === p.filas && q.columnas === p.columnas && inside(q) && touches(q.fila, q.columna, p))
      .map(q => [q.fila, q.columna]).sort((a, b) => rank(a) - rank(b));
  }
  const change = (p: Cell, around: boolean) => [p.mapa, p.mapa.map((row, f) => row.map((x, c) => {
    const selected = around ? touches(f, c, p) : f === p.fila && c === p.columna;
    return x === 0 && selected ? 2 : x;
  }))];
  check("D08.1", cells, ({ mapa, fila, columna }) => mapa[fila][columna]);
  check("D08.2", positions, inside);
  check("D08.3", maps, mapa => mapa.flatMap((row, f) => row.flatMap((x, c) => x ? [[f, c]] : [])));
  check("D08.4", positions.filter(inside), adjacent);
  check("D08.5", cells, p => adjacent({ ...p, filas: p.mapa.length, columnas: p.mapa[0].length })
    .filter(([f, c]) => p.mapa[f][c] === 0));
  check("D08.6", cells, p => change(p, false));
  check("D08.7", cells, p => change(p, true));
  t.diagnostic(finish(/^D08\./));
});

function stationNetworks() {
  const names = [..."abcd"];
  const links = names.flatMap(a => names.filter(b => a !== b).map(b => a + b));
  const distinct = (row: string[]) => new Set(row).size === row.length;
  const undirected = sequences(links.filter(([a, b]) => a < b), 4).filter(distinct);
  const directed = sequences(links, 3).filter(distinct);
  const origins = (rows: string[][]) => rows.flatMap(vias => names.map(origen => ({ vias, origen })));
  const exits = (vias: string[], at: string, oneWay: boolean) => vias.flatMap(([a, b]) =>
    a === at ? [b] : !oneWay && b === at ? [a] : []);
  // Enumerar rutas sin repetir estación. A igual longitud se conserva el orden de las vías.
  function shortest(vias: string[], origin: string, oneWay = false) {
    const paths: string[] = [];
    function extend(path: string) {
      paths.push(path);
      for (const next of exits(vias, path.at(-1)!, oneWay)) if (!path.includes(next)) extend(path + next);
    }
    extend(origin);
    const result = new Map<string, string>();
    for (const path of paths.sort((a, b) => a.length - b.length)) {
      const last = path.at(-1)!;
      if (!result.has(last)) result.set(last, path);
    }
    return result;
  }
  const distances = (vias: string[], origin: string, oneWay = false) =>
    new Map([...shortest(vias, origin, oneWay)].map(([x, path]) => [x, path.length - 1]));
  return { names, undirected, directed, both: origins(undirected), arrows: origins(directed), exits, shortest, distances };
}

test("D09: todas las redes y orígenes respetan el orden de descubrimiento, las zonas y el sentido de las vías", t => {
  const { check, finish } = strategyAudit();
  const { names, undirected, both, arrows, exits, distances } = stationNetworks();
  check("D09.1", undirected, vias => Object.fromEntries(names.map(x => [x, exits(vias, x, false)])));
  check("D09.2", both, ({ vias, origen }) => [...distances(vias, origen)].filter(([, n]) => n === 2).map(([x]) => x));
  check("D09.3", both, ({ vias, origen }) => [...distances(vias, origen).keys()]);
  check("D09.4", both, ({ vias, origen }) => {
    const reachable = distances(vias, origen);
    return names.filter(x => !reachable.has(x));
  });
  // Cada zona tiene una única estación que va primero en orden alfabético.
  check("D09.5", undirected, vias => names.filter(x => [...distances(vias, x).keys()].sort()[0] === x).length);
  check("D09.6", arrows, ({ vias, origen }) => [...distances(vias, origen, true).keys()]);
  check("D09.7", arrows, ({ vias, origen }) => {
    const forward = distances(vias, origen, true);
    return names.filter(x => x !== origen && forward.has(x) && distances(vias, x, true).has(origen));
  });
  t.diagnostic(finish(/^D09\./));
});

test("D07–D09: los ejemplos públicos separan rama y nivel, fila y columna, ida y vuelta", () => {
  const leaf = (valor: number) => ({ valor, hijos: [] });
  const tree = { valor: 1, hijos: [{ valor: 2, hijos: [leaf(1)] }, leaf(2)] };
  assert.equal(example("D07.2", null), "vacio");
  assert.equal(example("D07.2", leaf(1)), "hoja");
  assert.deepEqual(example("D07.5", tree), [1, 2, 1, 2]);
  assert.deepEqual(example("D07.6", tree), [[1], [2, 2], [1]]);
  assert.equal(example("D07.7", tree), 4);
  const corner = { filas: 2, columnas: 3, fila: 1, columna: 2 };
  assert.equal(example("D08.2", corner), true);
  assert.equal(example("D08.2", { ...corner, filas: 3, columnas: 2 }), false);
  const mapa = [[0, 1, 0], [0, 0, 1]];
  const start = { mapa, fila: 0, columna: 0 };
  assert.deepEqual(example("D08.5", start), [[1, 0]]);
  assert.deepEqual(example("D08.7", start), [mapa, [[0, 1, 0], [2, 0, 1]]]);
  const shared = { origen: "a", vias: ["ac", "ab", "bd", "cd"] };
  assert.deepEqual(example("D09.2", shared), ["d"]);
  assert.deepEqual(example("D09.3", shared), ["a", "c", "b", "d"]);
  const line = { origen: "c", vias: ["ab", "bc"] };
  assert.deepEqual(example("D09.3", line), ["c", "b", "a"]);
  assert.deepEqual(example("D09.6", line), ["c"]);
  assert.deepEqual(example("D09.7", { origen: "a", vias: line.vias }), []);
  assert.deepEqual(example("D09.7", { origen: "a", vias: [...line.vias, "ca"] }), ["b", "c"]);
});

test("D10: los caminos simples determinan las capas, el primer mínimo y la ausencia de viaje", t => {
  const { check, finish } = strategyAudit();
  const { names, both, directed, shortest, distances } = stationNetworks();
  const trips = both.flatMap(row => names.map(destino => ({ ...row, destino })));
  check("D10.1", both, ({ vias, origen }) => {
    const layers: string[][] = [];
    for (const [station, depth] of distances(vias, origen)) (layers[depth] ??= []).push(station);
    return layers;
  });
  check("D10.2", both, ({ vias, origen }) => Object.fromEntries(distances(vias, origen)));
  check("D10.3", trips, ({ vias, origen, destino }) => distances(vias, origen).get(destino) ?? -1);
  check("D10.4", trips, ({ vias, origen, destino }) => [...(shortest(vias, origen).get(destino) ?? "")]);
  check("D10.5", directed.map(vias => ({ vias })), ({ vias }) => distances(vias, "a", true).get("d") ?? -1);
  const times = lists(1, 3, 1, 3);
  const sum = (row: number[]) => row.reduce((a, b) => a + b, 0);
  check("D10.6", times.flatMap(a => times.map(b => ({ a, b }))), ({ a, b }) =>
    sum(a) === sum(b) ? "empate" : sum(a) < sum(b) ? "a" : "b");
  check("D10.7", lists(1, 3, 2, 2), row => [1, 2, 3, 4, 5].find(n => n > sum(row)) ?? -1);
  t.diagnostic(finish(/^D10\./));
});

// En orden de inclusión antes que omisión, sin compartir estado entre ramas.
function selections(size: number) {
  return lists(0, 1, size, size).reverse().map(bits => bits.flatMap((bit, i) => bit ? [i] : []));
}

test("D11: elegir por cierre alcanza el máximo de todas las agendas posibles con y sin pausa", t => {
  const { check, finish } = strategyAudit();
  const slots = lists(0, 4, 2, 2).filter(([a, b]) => a < b);
  const schedules = sequences(slots, 4);
  const ordered = schedules.filter(row => row.every(([a], i) => !i || row[i - 1][0] <= a));
  const subsets = [0, 1, 2, 3, 4].map(selections);
  // Probar cada subconjunto por compatibilidad entre parejas, sin suponer la regla de cierre.
  const maximum = (row: number[][], gap: number) => Math.max(...subsets[row.length].map(indices =>
    indices.every(i => indices.every(j => i === j || row[i][1] + gap <= row[j][0] || row[j][1] + gap <= row[i][0]))
      ? indices.length : 0));
  check("D11.1", ordered.filter(row => row.length === 2), ([a, b]) => a[1] <= b[0]);
  check("D11.2", ordered, row => {
    const chosen: number[][] = [];
    for (const slot of row) if (chosen.every(([, end]) => end <= slot[0])) chosen.push(slot);
    return chosen;
  });
  check("D11.3", lists(1, 4, 3, 3).filter(([a, b, c]) => a < b && b < c), ([a, b]) =>
    [1, 2, 3, 4].find(end => end > a && end > b)!);
  check("D11.4", schedules, row => [...row].sort((a, b) => a[1] - b[1]));
  check("D11.5", schedules, row => maximum(row, 0));
  // Elegir por duración y desempatar por llegada puede bloquear dos turnos compatibles.
  const byDuration = (row: number[][]) => {
    const chosen: number[][] = [];
    for (const [a, b] of [...row].sort(([x, y], [u, v]) => (y - x) - (v - u))) {
      if (chosen.every(([start, end]) => b <= start || end <= a)) chosen.push([a, b]);
    }
    return chosen.length;
  };
  const examples = logicStrategies.find(entry => entry.id === "D11.5")!.tests;
  assert.ok(examples.some(item => byDuration(item.input as number[][]) < Number(item.expected)));
  const starts = lists(0, 4, 0, 3);
  const changes = lists(0, 4, 2, 2).filter(([a, b]) => a >= b)
    .flatMap(([antes, ahora]) => starts.map(inicios => ({ antes, ahora, inicios })));
  check("D11.6", changes, ({ antes, ahora, inicios }) => inicios.filter(h => h >= ahora && h < antes));
  check("D11.7", schedules, row => maximum(row, 1));
  t.diagnostic(finish(/^D11\./));
});

test("D12: cada selección conserva sus posiciones y solo se corta en el primer exceso", t => {
  const { check, finish } = strategyAudit();
  const counts = [0, 1, 2, 3];
  const choices = counts.flatMap(indice => selections(indice).map(elegidos => ({ indice, elegidos })));
  check("D12.1", choices, ({ indice, elegidos }) => [[...elegidos, indice], elegidos]);
  check("D12.2", counts, selections);
  check("D12.3", counts, selections);
  check("D12.4", lists(0, 4, 2, 2).map(([personas, plazas]) => ({ personas, plazas })),
    ({ personas, plazas }) => selections(personas).filter(row => row.length === plazas));
  const loads = lists(1, 3, 0, 4).flatMap(pesos => [0, 1, 2, 3, 4, 5].map(meta => ({ pesos, meta })));
  const total = (values: number[], indices: number[]) => indices.reduce((sum, i) => sum + values[i], 0);
  check("D12.5", loads, ({ pesos, meta }) => selections(pesos.length).filter(row => total(pesos, row) === meta));
  // Con pesos positivos, quitar la última elección de un primer exceso deja un peso permitido.
  check("D12.6", loads, ({ pesos, meta }) => selections(pesos.length).filter(row =>
    total(pesos, row) > meta && total(pesos, row.slice(0, -1)) <= meta));
  check("D12.7", lists(-2, 2, 0, 4), values => selections(values.length).filter(row => row.length && !total(values, row)));
  t.diagnostic(finish(/^D12\./));
});

test("D10–D12: los ejemplos visibles distinguen empates, intercambios y decisiones reversibles", () => {
  const trip = { origen: "a", destino: "d", vias: ["ac", "ab", "bd", "cd"] };
  assert.equal(example("D10.3", { ...trip, vias: [], destino: "a" }), 0);
  assert.equal(example("D10.3", { ...trip, vias: [] }), -1);
  assert.deepEqual(example("D10.4", trip), ["a", "c", "d"]);
  assert.deepEqual(example("D10.4", { ...trip, vias: ["ab", "ac", "bd", "cd"] }), ["a", "b", "d"]);
  assert.equal(example("D10.6", { a: [3], b: [1, 1] }), "b");
  const agenda = [[0, 4], [1, 2], [2, 3]];
  assert.deepEqual(example("D11.2", agenda), [[0, 4]]);
  assert.equal(example("D11.5", agenda), 2);
  assert.equal(example("D11.7", [[0, 1], [1, 2]]), 1);
  assert.equal(example("D11.7", [[0, 1], [2, 3]]), 2);
  for (const id of ["D12.2", "D12.3"]) assert.deepEqual(example(id, 2), [[0, 1], [0], [1], []]);
  assert.deepEqual(example("D12.6", { pesos: [2, 1], meta: 2 }), [[0, 1]]);
  assert.deepEqual(example("D12.6", { pesos: [2, 1], meta: 1 }), [[0]]);
  assert.deepEqual(example("D12.7", [2, -2]), [[0, 1]]);
});

// En estos mapas caben todos los caminos simples. Ningún mínimo necesita repetir
// una celda. Hasta [f,c] solo los de longitud f+c avanzan siempre a derecha o abajo.
function rescuePaths(mapa: number[][]) {
  const cells = mapa.map((row, f) => row.map((wall, c) => ({ f, c, wall, times: [] as number[] })));
  const all = cells.flat();
  type Point = typeof all[number];
  function visit(point: Point, previous: Point[]) {
    if (point.wall || previous.includes(point)) return;
    point.times.push(previous.length);
    for (const next of all) {
      if (Math.abs(point.f - next.f) + Math.abs(point.c - next.c) === 1) visit(next, [...previous, point]);
    }
  }
  visit(cells[0][0], []);
  return cells.map(row => row.map(({ f, c, times }) => ({
    position: [f, c], minutes: times.length ? Math.min(...times) : -1,
    routes: times.filter(time => time === f + c).length,
  })));
}

test("D13: cada salto y cada paso permitido aportan una vez, incluso en el origen", t => {
  const { check, finish } = strategyAudit();
  const heights = [0, 1, 2, 3, 4, 5, 6, 7];
  const histories = lists(1, 2, 0, 3);
  const height = (steps: number[]) => steps.reduce((n, jump) => n + jump, 0);
  const jumps = lists(1, 2, 0, 7);
  const arrivals = heights.map(n => jumps.filter(path => height(path) === n));
  const counts = arrivals.map(paths => paths.length);
  check("D13.1", histories.flatMap(a => histories.map(b => ({ a, b }))), ({ a, b }) => height(a) === height(b));
  check("D13.2", heights, n => counts[n]);
  check("D13.3", heights, n => {
    const pending = [n], known = new Set<number>(), reused = [];
    while (pending.length) {
      const level = pending.pop()!;
      if (known.has(level)) reused.push(level);
      else {
        // Los niveles disminuyen estrictamente. Una segunda visita siempre llega tras cerrar la primera.
        known.add(level);
        if (level >= 2) pending.push(level - 2, level - 1);
      }
    }
    return [counts[n], reused];
  });
  check("D13.4", heights, n => counts.slice(0, n + 1));
  check("D13.5", heights, n => [counts[n], Math.min(...arrivals[n].map(path => path.length))]);
  check("D13.6", lists(0, 1, 0, 6), broken => arrivals.slice(0, broken.length + 1).map(paths =>
    paths.filter(path => path.every((_, i) => !broken[height(path.slice(0, i + 1)) - 1])).length));
  const { sizes, maps, cells } = smallMaps();
  check("D13.7", cells, ({ mapa, fila, columna }) => mapa[fila][columna] ? [] : mapa.flatMap((row, f) =>
    row.flatMap((wall, c) => !wall && ((f + 1 === fila && c === columna) || (f === fila && c + 1 === columna))
      ? [[f, c]] : [])));
  check("D13.8", sizes, ({ filas, columnas }) => rescuePaths(Array.from({ length: filas }, () => Array(columnas).fill(0)))
    .map(row => row.map(point => point.routes)));
  check("D13.9", maps, mapa => rescuePaths(mapa).at(-1)!.at(-1)!.routes);
  t.diagnostic(finish(/^D13\./));
});

test("D14: alcance, mínimo y rutas en todos los mapas con campamento libre y cada pareja de avisos", t => {
  const { check, finish } = strategyAudit();
  const domain = smallMaps();
  const maps = domain.maps.filter(mapa => !mapa[0][0]);
  const paths = new Map(maps.map(mapa => [mapa, rescuePaths(mapa)]));
  const results = (mapa: number[][]) => paths.get(mapa)!;
  const cells = domain.cells.filter(({ mapa }) => paths.has(mapa));
  const alerts = maps.flatMap(mapa => {
    const points = results(mapa).flat().map(p => p.position);
    return points.flatMap(a => points.map(b => ({ mapa, avisos: [a, b] })));
  });
  const reachable = ({ mapa, avisos }: typeof alerts[number]) => avisos.map(([f, c], index) =>
    ({ index, minutes: results(mapa)[f][c].minutes })).filter(p => p.minutes >= 0);
  check("D14.1", maps, mapa => results(mapa).flat().filter(p => p.minutes >= 0).map(p => p.position));
  check("D14.2", alerts, row => reachable(row).map(p => p.index));
  check("D14.3", cells, ({ mapa, fila, columna }) => results(mapa)[fila][columna].minutes);
  check("D14.4", alerts, row => reachable(row).sort((a, b) => a.minutes - b.minutes || a.index - b.index)[0]?.index ?? -1);
  check("D14.5", cells, ({ mapa, fila, columna }) => results(mapa)[fila][columna].routes);
  check("D14.6", maps, mapa => results(mapa).flat().filter(p => p.minutes >= 0 && !p.routes).map(p => p.position));
  check("D14.7", cells, ({ mapa, fila, columna }) => {
    const { minutes, routes } = results(mapa)[fila][columna];
    return [routes ? "camilla" : minutes < 0 ? "aislado" : "a pie", minutes, routes];
  });
  t.diagnostic(finish(/^D14\./));
});

test("D13–D14: los ejemplos públicos separan reutilizar, contar y llegar por un rodeo", () => {
  assert.equal(example("D13.1", { a: [2], b: [1, 1] }), true);
  assert.equal(example("D13.1", { a: [1], b: [2] }), false);
  assert.deepEqual(example("D13.3", 4), [5, [1, 2]]);
  assert.deepEqual(example("D13.5", 4), [5, 2]);
  assert.deepEqual(example("D13.6", [1, 0]), [1, 0, 1]);
  assert.deepEqual(example("D13.6", [1, 1, 0]), [1, 0, 0, 0]);
  const open = [[0, 0, 0], [0, 0, 0]], detour = [[0, 1, 0], [0, 0, 0]];
  const target = { mapa: detour, fila: 0, columna: 2 };
  assert.equal(example("D13.9", detour), 1);
  assert.equal(example("D14.3", target), 4);
  assert.equal(example("D14.4", { mapa: detour, avisos: [[0, 2], [1, 1]] }), 1);
  assert.equal(example("D14.5", target), 0);
  assert.deepEqual(example("D14.6", detour), [[0, 2]]);
  assert.deepEqual(example("D14.7", { ...target, mapa: open }), ["camilla", 2, 1]);
  assert.deepEqual(example("D14.7", target), ["a pie", 4, 0]);
  assert.deepEqual(example("D14.7", { ...target, fila: 1 }), ["camilla", 3, 1]);
  assert.deepEqual(example("D14.7", { mapa: [[0]], fila: 0, columna: 0 }), ["camilla", 0, 1]);
  assert.deepEqual(example("D14.7", { mapa: [[0, 1], [1, 0]], fila: 1, columna: 1 }), ["aislado", -1, 0]);
});

test("E2 · las dos soluciones de cada pareja respetan sus reglas en dominios pequeños", t => {
  const checks: TrainingChallenge[] = [];
  function pair<T extends Json>(ids: [string, string], inputs: T[], answers: (input: T) => [Json, Json]) {
    for (const [index, id] of ids.entries()) {
      const entry = trainingBank.find(item => item.id === id);
      assert.ok(entry, id);
      const tests = inputs.map(input => ({ input, expected: answers(input)[index], visible: false }));
      checks.push({ ...entry, tests });
    }
  }

  // Todas las longitudes de fila permitidas, incluidas diferencias de cero, uno y dos.
  const queues = lists(0, 30, 2, 2).map(row => row.join("\n"));
  pair(["T26", "T26-salida"], queues, input => {
    const [entry, exit] = input.split("\n").map(Number);
    const lead = exit - entry;
    return [lead < 0 ? "si" : "no", lead >= 2 ? "si" : "no"];
  });

  pair(["T36", "T36-actual"], lists(0, 1, 0, 9), hours => {
    // Cada ventana de tres unos produce una unidad en su última hora.
    let current = 0, best = 0;
    for (const [i, wind] of hours.entries()) {
      if (!wind) current = 0;
      else if (hours[i - 2] && hours[i - 1]) current++;
      best = Math.max(best, current);
    }
    return [best, current];
  });

  pair(["T39", "T39-ultima"], sequences(["a", "b", "|"], 6).map(chars => chars.join("")), text => {
    const words = text.match(/[ab]+/g) ?? [];
    const size = Math.max(0, ...words.map(word => word.length));
    const winners = words.filter(word => word.length === size);
    return [winners[0] ?? "", winners.at(-1) ?? ""];
  });

  // Todas las formas de hasta cuatro niveles con cero, uno o dos hijos por nodo.
  type Meter = { valor: number; hijos: Meter[] };
  function meters(depth: number): Meter[] {
    const children = depth === 1 ? [] : meters(depth - 1);
    return sequences(children, 2).map((hijos, i) => ({ valor: 1 + i % 90, hijos }));
  }
  pair(["T48", "T48-ramas"], meters(4), root => {
    let leaves = 0, branches = 0, level = [root];
    while (level.length) {
      for (const node of level) {
        if (node.hijos.length) branches += node.valor;
        else leaves += node.valor;
      }
      level = level.flatMap(node => node.hijos);
    }
    return [leaves, branches];
  });
  pair(["T51", "T51-relevo"], Array.from({ length: 24 }, (_, h) => String(h)), hour => [
    (Number(hour) + 2) % 24 < 8 ? "True" : "False",
    ["6", "22"].includes(hour) ? "True" : "False",
  ]);
  pair(["T55", "T55-ultima"], sequences([-5, 0, 2, 3, 5], 4), moves => {
    const awarded = moves.map((_, i) => moves.slice(0, i + 1).reduce((n, x) => n + x, 0) >= 5);
    return [awarded.indexOf(true), awarded.lastIndexOf(true)];
  });
  const visits = ["a", "A"].flatMap(sala => [0, 1, 3].map(libros => ({ sala, libros })));
  pair(["T69", "T69-visitas"], sequences(visits), rows => {
    const loans: Record<string, number> = {}, deliveries: Record<string, number> = {};
    for (const room of new Set(rows.map(row => row.sala))) {
      const amounts = rows.filter(row => row.sala === room).map(row => row.libros);
      deliveries[room] = amounts.filter(Boolean).length;
      loans[room] = amounts.reduce((sum, n) => sum + n, 0) - deliveries[room];
    }
    return [loans, deliveries];
  });
  // Cada subconjunto de los doce enlaces dirigidos, con los caminos simples como referencia.
  const { names, distances } = stationNetworks();
  const edges = names.flatMap(a => names.filter(b => b !== a).map(b => a + b));
  const networks = Array.from({ length: 2 ** edges.length }, (_, mask) => edges.filter((_, i) => mask & (1 << i)));
  pair(["T77", "T77-ambas"], networks, edges => {
    const paths = distances(edges, "a", true);
    const times = ["c", "d"].flatMap(port => paths.has(port) ? [paths.get(port)!] : []);
    return [times.length ? Math.min(...times) : -1, times.length === 2 ? Math.max(...times) : -1];
  });
  pair(["T84", "T84-total"], lists(0, 9, 3, 3).map(row => row.join("\n")), input => {
    const [north, middle, south] = input.split("\n").map(Number);
    const total = north + middle + south;
    return [`${total - south}\n${total - north}`, String(total)];
  });
  pair(["T86", "T86-cierre"], sequences([0, 1, 5], 6), audio => {
    const take = audio.filter((_, i) => !audio.slice(0, i).includes(0));
    return [take.filter(Boolean), take];
  });
  pair(["T106", "T106-solas"], sequences(["a", "b", "c"], 6).map(row => row.join("")), text => {
    const letters = [...text];
    const starts = letters.flatMap((c, i) => c !== text[i-1] ? [i] : []);
    const sounds = (echo: boolean) => starts.filter(i => (text[i] === text[i+1]) === echo).map(i => text[i]).join("");
    return [sounds(true), sounds(false)];
  });
  pair(["T113", "T113-todos"], sequences([0, 1, 9], 7).filter(row => row.length >= 3), ratings => {
    const totals = ratings.slice(2).map((x, i) => ratings[i] + ratings[i+1] + x);
    const best = totals.flatMap((n, i) => totals.every(other => n >= other) ? [i] : []);
    return [best[0], best];
  });
  checkSolutions(checks);
  t.diagnostic(`${checks.reduce((n, item) => n + item.tests.length, 0)} combinaciones de ficha y entrada`);
});

test("E2.2 · ambas soluciones cubren todas las entradas de las cámaras, el traslado, el vale y los saltos", t => {
  const checks: TrainingChallenge[] = [];
  function verify<T extends Json>(id: string, inputs: T[], answer: (input: T) => Json) {
    const entry = trainingBank.find(item => item.id === id);
    assert.ok(entry, id);
    checks.push({ ...entry, tests: inputs.map(input => ({ input, expected: answer(input), visible: false })) });
  }
  verify("T52", ["lista", "apagada"].flatMap(a => ["lista", "apagada"].map(b => `${a}\n${b}`)),
    input => input.includes("lista") ? "False" : "True");
  verify("T53", lists(0, 8, 3, 3).map(row => row.join("\n")), input => {
    const [top, bottom, boxes] = input.split("\n").map(Number);
    const moved = boxes <= Math.min(top, 8 - bottom) ? boxes : 0;
    return `${top - moved}\n${bottom + moved}`;
  });
  verify("T54", lists(0, 20, 2, 2).filter(([, price]) => price > 0).map(row => row.join("\n")), input => {
    const [balance, price] = input.split("\n").map(Number);
    const change = balance - price + (price < 8 ? 0 : 3);
    return String(change < 0 ? balance : change);
  });
  // Enumerar secuencias completas sin usar la tabla de estados de la solución.
  const counts = Array<number>(16).fill(0);
  function visit(position: number, steps: string) {
    if (position >= counts.length || steps.includes("22")) return;
    counts[position]++;
    visit(position + 1, steps + "1");
    visit(position + 2, steps + "2");
  }
  visit(0, "");
  verify("T79", [...counts.keys()], n => counts[n]);
  checkSolutions(checks);
  t.diagnostic(`${checks.reduce((n, item) => n + item.tests.length, 0)} combinaciones de ficha y entrada`);
});

test("E2.3 · contrastar las demás fichas con entrada frente a cálculos independientes", t => {
  const checks: TrainingChallenge[] = [];
  function verify<T extends Json>(id: string, inputs: T[], answer: (input: T) => Json) {
    const entry = thirdExpansion.find(item => item.id === id);
    assert.ok(entry, id);
    checks.push({ ...entry, tests: inputs.map(input => ({ input, expected: answer(input), visible: false })) });
  }
  const sum = (row: number[]) => row.reduce((a, b) => a + b, 0);
  const range = (size: number) => Array.from({ length: size }, (_, i) => i);
  const marks = sequences([0, 1, 2, 5], 4);
  verify("T83", lists(0, 2, 3, 3).map(row => row.map(i => ["01", "A B", "Mar"][i]).join("\n")), text =>
    text.split("\n").slice(0, 2).reverse().join("\n"));
  verify("T85", range(21), n => ["roja", "azul"][n % 2]);
  verify("T87", marks, row => row.filter(n => n >= 2).slice(0, 3));
  verify("T88", marks, row => row.flatMap((n, i) => Array(n).fill(i + 1)));
  verify("T89", range(31), n => range(n + 1).filter(i => i % 3 === 0 || i === n));
  verify("T90", marks, row => {
    const totals = row.map((_, i) => sum(row.slice(0, i + 1)));
    return range(Math.floor(sum(row) / 6)).map(i => totals.findIndex(n => n >= 6 * (i + 1)) + 1);
  });
  verify("T91", marks, row => row.slice(1).map((n, i) => n - row[i]));
  verify("T92", lists(0, 1, 0, 8), row => (row.join("").match(/1+/g) ?? []).map(run => run.length));
  verify("T93", marks, row => row.filter(Boolean).filter((_, i) => i % 2 === 0));
  verify("T94", marks, row => row.map((_, i) => row.slice(0, i + 1).filter(Boolean).at(-1) ?? 1));
  verify("T95", marks, row => row.join("").split("0").slice(0, -1).map(box => sum([...box].map(Number))));
  verify("T96", marks, row => row.slice(row.lastIndexOf(0) + 1));
  verify("T97", range(10), n => [2*n, n < 3 ? 2*n : 6]);
  verify("T98", lists(0, 9, 2, 2), row => [sum(row.map(n => Math.min(6, n))), Math.min(6, sum(row))]);
  verify("T99", sequences([0, 1, 2, 5, 6, 9]), row => [sum(row.filter(n => n >= 2 && n <= 5)), row.filter(n => n < 2 || n > 5)]);
  verify("T100", lists(1, 6, 0, 4), row => {
    const visit = (rooms: number[], time = 6): number => {
      if (!rooms.length) return 0;
      const [first, ...rest] = rooms;
      return first > time ? visit(rest, time) : 1 + visit(rest, time - first);
    };
    return ["vuelta", "igual", "ida"][1 + Math.sign(visit(row) - visit([...row].reverse()))];
  });
  verify("T101", sequences([1, 4, 5, 6, 9]), row => row.flatMap((n, i) => n === 5 ? [i] : []));
  verify("T102", marks, row => row.slice(0, 1 + row.findIndex((_, i) => sum(row.slice(0, i + 1)) === 5)));
  verify("T103", sequences([0, 2, 3, 6, 7, 8]), row => [2, 7].map(n => row.filter(x => x === n).length));
  const texts = sequences(["a", "b", "-"], 5).map(row => row.join(""));
  verify("T104", texts, text => text.match(/[ab]+/g)?.join("-") ?? "");
  verify("T105", texts, text => text.match(/[ab](?=-|$)/g)?.join("") ?? "");
  verify("T107", texts, text => text.replace(/[ab]+/g, word => [...word].reverse().join("")));
  verify("T108", texts, text => text.split("-").map(word => [...new Set(word)].join("")).join(""));
  verify("T109", marks, row => [row, row.map((x, i) => i === row.indexOf(0) ? 1 : x)]);
  verify("T110", lists(0, 5, 4, 4).map(([a, b, c, d]) => ({ ocupadas: [a, b], lote: [c, d] })), ({ ocupadas, lote }) => {
    const next = ocupadas.map((x, i) => x + lote[i]);
    return [ocupadas, Math.max(...next) <= 5 ? next : ocupadas];
  });
  verify("T111", sequences([-1, 0, 1, 2], 5), row => {
    // El borrador se compone del último guardado y las escrituras desde la última restauración.
    const saved: number[] = [], pending: number[] = [];
    for (const x of row) {
      if (x === 0) saved.push(...pending);
      if (x <= 0) pending.length = 0;
      else pending.push(x);
    }
    return [saved, saved.concat(pending)];
  });
  verify("T112", lists(0, 9, 2, 2).flatMap(mesas => range(5).map(n => ({ mesas, grupo: n + 1 }))), ({ mesas, grupo }) =>
    [mesas, mesas.map((n, i) => i === mesas.indexOf(Math.min(...mesas)) ? n + grupo : n)]);
  verify("T114", sequences([-2, 0, 1, 2], 4), row =>
    row.flatMap((_, i) => sum(row.slice(0, i)) === sum(row.slice(i + 1)) ? [i] : []));
  verify("T115", lists(1, 4, 0, 4), row =>
    [1, 2, 3, 4].flatMap(turn => row.flatMap((n, i) => n === turn ? [i] : [])));
  verify("T116", sequences([-1, 0, 1, 2], 5), row => {
    const versions: number[][] = [[]];
    let i = 0;
    for (const x of row) {
      if (x > 0) versions.splice(i + 1, versions.length, [...versions[i], x]);
      i = Math.max(0, Math.min(versions.length - 1, i + (x === 0 ? -1 : 1)));
    }
    return versions[i];
  });
  verify("T117", sequences([1, 2, 9], 4), row => row.concat(row.map((_, i) => -sum(row.slice(i))).reverse()));
  verify("T118", lists(0, 1, 0, 10), row =>
    row.flatMap((a, i) => row.flatMap((b, j) => a && b && j-i > 1 ? [[i, j]] : [])));
  // Prefijos que admiten al menos una continuación válida, sin calcular cotas.
  const teams = lists(0, 1, 3, 12);
  const possible = new Set<string>();
  for (const team of teams.filter(row => sum(row) === 3)) {
    for (let i = 1; i <= team.length; i++) possible.add(`${team.length}:${team.slice(0, i).join("")}`);
  }
  verify("T119", teams, row => row.findIndex((_, i) => !possible.has(`${row.length}:${row.slice(0, i+1).join("")}`)));
  verify("T120", lists(1, 6, 0, 4), row => {
    const sizes = range(2 ** row.length).map(mask => row.filter((_, i) => mask & (1 << i)))
      .filter(selected => sum(selected) === 6).map(selected => selected.length);
    const best = Math.min(...sizes);
    return sizes.length ? [best, sizes.filter(n => n === best).length] : [-1, 0];
  });
  const paired = new Set(thirdVariants.map(item => item.baseId));
  assert.deepEqual(checks.map(item => item.id), thirdExpansion
    .filter(item => !paired.has(item.id) && item.tests.some(test => test.input !== "")).map(item => item.id));
  checkSolutions(checks);
  t.diagnostic(`${checks.reduce((n, item) => n + item.tests.length, 0)} combinaciones de ficha y entrada`);
});

test("E4 · las dos correcciones conservan los aciertos en los cuatro retos de depuración", t => {
  const checks: TrainingChallenge[] = [];
  function verify<T extends Json>(id: string, inputs: T[], expected: (input: T) => Json) {
    const entry = trainingBank.find(item => item.id === id);
    assert.equal(entry?.approach?.mode, "Depurar", id);
    assert.ok(entry);
    checks.push({ ...entry, tests: inputs.map(input => ({ input, expected: expected(input), visible: false })) });
  }
  const range = (size: number) => Array.from({ length: size }, (_, i) => i);
  verify("T24", [0, 4, 99].flatMap(n => range(1000).map(code => `${n}\n${String(code).padStart(3, "0")}`)), input => {
    const [packages, door] = input.split("\n");
    return `${door}\n${Number(packages) + 1}`;
  });
  verify("T28", range(11), height => height < 7 ? height + 3 : 10);
  // Cada cambio entre tierra y vacío cruza una valla, también en los extremos.
  const crossings = (line: number[]) => [0, ...line, 0].filter((v, i, row) => i && v !== row[i - 1]).length;
  verify("T49", smallMaps().maps, map => {
    const columns = map[0].map((_, j) => map.map(row => row[j]));
    return [...map, ...columns].reduce((total, line) => total + crossings(line), 0);
  });
  verify("T64", range(51).flatMap(normal => [{ normal }, ...range(51).map(oferta => ({ normal, oferta }))]),
    item => "oferta" in item ? { precio: item.oferta, especial: true } : { precio: item.normal, especial: false });
  checkSolutions(checks);
  t.diagnostic(`${checks.reduce((n, entry) => n + entry.tests.length, 0)} combinaciones de ficha y entrada`);
});

test("E4.2 · solo se acepta una propuesta del dominio que separe las dos reglas", t => {
  const [words, visits] = counterexamples;
  for (const entry of [words, visits]) {
    const [item] = entry.tests;
    assert.equal(entry.tests.length, 1);
    assert.ok(item.visible && item.input === "" && typeof item.expected === "string" && item.counterexample);
    const check = (stdout: string) => judgeProgram({ stdout, stderr: "", code: 0 }, { ...item, order: 0 });
    const alphabet = entry === words ? ["a", "b", "-"] : ["a", "b", "c"];
    let valid = 0, accepted = 0;
    // Incluye el vacío, los extremos prohibidos y una longitud más de la permitida.
    for (const row of sequences(alphabet, entry === words ? 7 : 6)) {
      const text = row.join("");
      const result = check(text + "\r\n");
      const allowed = row.length > 0 && (entry === words
        ? row.length <= 6 && row[0] !== "-" && row.at(-1) !== "-" : row.length <= 5);
      let reference = 0, defective = 0;
      if (entry === words) {
        reference = (text.match(/[ab]+/g) ?? []).length;
        defective = 1 + row.filter(c => c === "-").length;
      } else {
        reference = row.filter((c, i) => row.indexOf(c) < i).length;
        defective = text.length - text.replace(/(.)\1+/g, "$1").length;
      }
      assert.deepEqual(result.counterexample, allowed ? { reference, defective } : null, text);
      assert.equal(result.passed, allowed && reference !== defective, text);
      if (allowed) valid++;
      if (result.passed) accepted++;
    }
    assert.deepEqual([accepted, valid], entry === words ? [108, 486] : [228, 363]);
    t.diagnostic(`${entry.id}: ${accepted} contraejemplos de ${valid} entradas válidas`);
    const witness = entry === words ? "a--b" : "aba";
    assert.equal(check(witness + "  \n\n").passed, true, "normalización de PROGRAM");
    for (const invalid of [" " + witness, witness + "x", "a b", "á", witness + "\n" + witness, item.expected]) {
      const result = check(invalid);
      assert.equal(result.counterexample, null);
      assert.equal(result.passed, false);
    }
    const output = { stdout: witness, stderr: "privado", code: 0 };
    const hidden = { ...item, order: 0, visible: false };
    assert.deepEqual(judgeProgram(output, hidden), { index: 1, visible: false, status: "passed", passed: true });
    for (const failure of [{ code: 1 }, { signal: "SIGTERM" }, { status: "TO" }]) {
      const result = judgeProgram({ ...output, ...failure }, hidden);
      assert.deepEqual(result, { index: 1, visible: false, passed: false, status: "status" in failure ? "timeout" : "runtime" });
    }
  }
});

test("E4.3 · se compara la predicción con la ejecución fija y no se califica un programa defectuoso", () => {
  const programs = runPrograms(predictions, ["starter", "mistake"]);
  const answers = ["8\n5", "10"];
  for (const [index, entry] of predictions.entries()) {
    const answer = answers[index];
    assert.equal(entry.approach?.mode, "Predecir");
    assert.deepEqual(entry.tests, [{ input: "", expected: answer, visible: true }]);
    const test = { ...entry.tests[0], order: 0 };
    const output = { stdout: programs[index * 2][0][0], code: 0, stderr: "" };
    const wrong = programs[index * 2 + 1][0][0].trimEnd();
    const result = judgePrediction(output, test, wrong);
    assert.equal(result.passed, false);
    assert.equal(result.expected, wrong);
    assert.equal(result.actual, answer);
    assert.equal(judgePrediction(output, test, answer.replace("\n", "\r\n") + "  \n").passed, true);
    assert.equal(judgePrediction(output, test, answers[1 - index]).passed, false);
    for (const patch of [{ code: 1 }, { status: "TO" }, { stdout: wrong }]) {
      assert.throws(() => judgePrediction({ ...output, ...patch }, test, wrong));
    }
    assert.throws(() => judgePrediction(output, { ...test, visible: false }, answer));
  }
});

test("E4.4 · dos cálculos de la cuerda y dos repartos del trabajo en la bandeja dan el mismo resultado", () => {
  const rope = trainingBank.find(item => item.id === "T02");
  const tray = trainingBank.find(item => item.id === "T99");
  assert.ok(rope && tray);
  assert.equal(rope.approach?.mode, "Comparar soluciones");
  assert.equal(tray.approach?.mode, "Descomponer");

  const lengths = [];
  for (let metres = 2; metres <= 20; metres++) {
    let length = 0;
    for (let rolls = 1; rolls <= 10; rolls++) {
      length += metres;
      if (rolls > 1) length--;
      lengths.push({ input: `${rolls}\n${metres}`, expected: String(length), visible: false });
    }
  }
  const trays = [...lists(0, 9, 0, 3), [6, 5, 1, 2, 6, 5, 1, 2, 0, 9, 8, 7]];
  checkSolutions([
    { ...rope, tests: lengths },
    { ...tray, tests: trays.map(input => {
      const accepts = (weight: number) => [2, 3, 4, 5].includes(weight);
      const grams = input.filter(accepts).reduce((sum, weight) => sum + weight, 0);
      return { input, expected: [grams, input.filter(weight => !accepts(weight))], visible: false };
    }) },
  ]);
});

test("Las dos soluciones pasan, la plantilla se ejecuta y un error plausible falla por salida o concepto", () => {
  const kinds = ["solution", "alternative", "starter", "mistake"] as const;
  // Los proyectos necesitan el conductor de archivos y el segundo proceso, no exec de main.py aislado.
  const singleFile = entries.filter(entry => !("project" in entry && entry.project));
  const results = runPrograms(singleFile, kinds);
  for (const [i, entry] of singleFile.entries()) {
    for (const [j, kind] of kinds.entries()) {
      const [outputs, program] = results[i * kinds.length + j];
      const evaluate = "runtimeMode" in entry && entry.runtimeMode === "FUNCTION" ? judge : judgeProgram;
      const cases = entry.tests.map((item, order) => evaluate(
        { stdout: outputs[order], stderr: "", signal: null, code: 0 }, { ...item, order },
      ));
      const passedCount = cases.filter(item => item.passed).length;
      const passes = passedCount === cases.length;
      const concept = !("conceptRule" in entry && entry.conceptRule) || satisfiesConcept(program, entry.conceptRule);
      // Solo en la observación explícita se entrega el programa completo y de solo lectura.
      const observation = kind === "starter" && "approach" in entry && entry.approach?.mode === "Predecir";
      assert.equal(passes && concept, observation || kind === "solution" || kind === "alternative", `${entry.id}: ${kind}`);

      if (kind === "starter" && !observation) {
        assert.ok(cases.some(item => item.visible && !item.passed), entry.id);
        if ("approach" in entry && entry.approach?.mode === "Depurar") {
          assert.ok(cases.some(item => item.visible && item.passed), `${entry.id}: falta un acierto visible que conservar`);
        }
      }
      if ("runtimeMode" in entry) {
        if (entry.id === "B01.2" && (kind === "starter" || kind === "alternative")) {
          const first = cases[0];
          assert.equal(first.output, "5");
          assert.equal(first.actual, kind === "starter" ? null : 5);
          assert.equal(first.passed, kind === "alternative");
          for (const item of cases.filter(result => !result.visible)) {
            assert.equal(item.output, undefined);
            assert.equal(item.actual, undefined);
          }
        }
        if (kind === "mistake") assert.ok(cases.some(item => item.visible && !item.passed), entry.id);
        continue;
      }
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
