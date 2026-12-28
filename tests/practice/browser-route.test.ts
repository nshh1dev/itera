import assert from "node:assert/strict";
import { test } from "node:test";
import { lessonContract, lessonRef, lessons, supportedProgram } from "../../src/lib/browser-route";
import { explanation } from "../../src/lib/browser-route-help";
import { advance, type Attempt } from "../../src/lib/browser-work";

test("el ensayo tiene un programa y una función con tres ejemplos públicos y respuestas calculables", () => {
  assert.deepEqual(lessons.map(lesson => lesson.mode), ["PROGRAM", "FUNCTION"]);
  for (const lesson of lessons) {
    assert.ok(supportedProgram(lesson.mode, lesson.starter));
    assert.ok(supportedProgram(lesson.mode, explanation(lesson.slug)!.code));
    const { tests } = lessonContract(lesson);
    assert.equal(tests.length, 3);
    assert.equal(new Set(tests.map(test => test.input)).size, 3);
    for (const sample of tests) {
      assert.equal(sample.visible, true);
      assert.equal(Number(sample.expected), Number(sample.input) + Number(sample.input));
      assert.equal(typeof sample.expected, lesson.mode === "PROGRAM" ? "string" : "number");
    }
  }
});

test("solo se comprueban cálculos de las dos plantillas, sin modificar el texto del borrador", () => {
  const program = (expression: string) => supportedProgram("PROGRAM", "pares = int(input())\r\nprint(" + expression + ")\r\n");
  for (const expression of ["pares + pares", "2*pares", "pares * 2 + 9 - 9", "101"]) assert.ok(program(expression));
  for (const expression of ["", "literas", "pares / 2", "1000", "01", "pares + 1 + 2 + 3 + 4", "pares ** 2", "pares)\nprint(pares"]) {
    assert.equal(program(expression), false);
  }
  assert.ok(supportedProgram("FUNCTION", "def solve(literas):\n    print(literas + literas)"));
  assert.equal(supportedProgram("FUNCTION", "def solve(literas):\nreturn literas * 2"), false);
  assert.equal(supportedProgram("FUNCTION", lessons[0].starter), false);
});

test("las ayudas posteriores al primer acierto no cambian el progreso ni reclasifican datos anteriores", () => {
  const attempt: Attempt = {
    id: "primero", ref: lessonRef(lessons[0]), files: [], status: "passed", purpose: "check",
    started: "", ended: "", versions: { judge: null, python: null, pyodide: null },
  };
  for (const assisted of [true, false, undefined]) {
    const first = advance(undefined, attempt, assisted);
    const next = advance(first, { ...attempt, id: "segundo" }, true);
    assert.equal(next?.assisted, assisted);
    assert.equal(next?.firstPass, "primero");
    assert.equal(next?.checks, 2);
  }
});
