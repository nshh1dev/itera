import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Examples } from "../../src/components/practice/examples";
import { Results } from "../../src/components/practice/results";
import { TrailSteps } from "../../src/app/(platform)/rutas/[slug]/trail-steps";
import { learningModules } from "../../src/lib/learning-modules";
import { theoryForLanguage } from "../../src/lib/lesson-language";
import { runInNewContext } from "node:vm";
import ts from "typescript";
import type { ExecutionResult, ExerciseCard } from "../../src/lib/types";

test("los ejemplos de programa muestran líneas reales y omiten entradas inexistentes", () => {
  const html = renderToStaticMarkup(createElement(Examples, { runtimeMode: "PROGRAM", examples: [{ input: "", expected: "Hola, mundo!\nSegunda línea\n" }] }));
  assert.match(html, /Hola, mundo!\nSegunda línea\n/);
  assert.doesNotMatch(html, /Entrada|sin entrada|\\n|&quot;/);
  const variable = renderToStaticMarkup(createElement(Examples, { runtimeMode: "PROGRAM", examples: [{ input: "Ana\n", expected: "Hola, Ana\n" }] }));
  assert.match(variable, /Entrada/);
  assert.match(variable, /Ana\n/);
});

test("un programa sencillo muestra su salida una vez y distingue evaluación de ejecución", () => {
  const result: ExecutionResult = { id: "visible", mode: "submit", status: "PASSED", passedCount: 1, totalCount: 1, results: [{ index: 1, visible: true, passed: true, status: "passed", input: "", expected: "Hola, mundo!\n", actual: "Hola, mundo!", output: "Hola, mundo!\n" }] };
  const html = renderToStaticMarkup(createElement(Results, { result, busy: false, error: "", runtimeMode: "PROGRAM" }));
  assert.equal((html.match(/Hola, mundo!/g) ?? []).length, 1);
  assert.match(html, /Salida de tu programa.*Un paso más\. Ejercicio resuelto\./s);
  assert.doesNotMatch(html, /Ejemplo 1|sin entrada|Tus intentos/);
  const examples = renderToStaticMarkup(createElement(Results, { result: { ...result, mode: "examples" }, busy: false, error: "", runtimeMode: "PROGRAM" }));
  assert.match(examples, /Los ejemplos funcionan/);
  assert.doesNotMatch(examples, /Progreso guardado|Tu progreso está guardado/);
});

test("el siguiente ejercicio tiene su acción dentro de la fila de la ruta", () => {
  const exercise: ExerciseCard = { id: "next", slug: "saludo", title: "Muestra un saludo", description: "", category: "Fundamentos", order: 0, level: "INITIATION", minutes: 5, runtimeMode: "PROGRAM", solved: false, started: false, solvedOther: false };
  for (const started of [false, true]) {
    const html = renderToStaticMarkup(createElement(TrailSteps, {
      steps: [{ exercise: { ...exercise, started }, position: 1 }], language: "python", pathSlug: "desde-cero",
      current: exercise.id, logic: true, continuing: false,
    }));
    assert.match(html, /aria-current="step"/);
    assert.match(html, new RegExp(started ? "Continuar" : "Empezar"));
    assert.match(html, /Muestra un saludo/);
    assert.match(html, /ruta=desde-cero/);
  }
});

test("la teoría de los 36 bloques no introduce sintaxis de otro lenguaje", () => {
  assert.equal(learningModules.length, 36);
  for (const lesson of learningModules) {
    const python = theoryForLanguage(lesson, "python");
    assert.doesNotMatch(python, /JavaScript|TypeScript|JS\/TS|console\.log|\bconst\b|\blet\b|\bundefined\b|\bNode\b/, lesson.slug);
    for (const language of ["javascript", "typescript"] as const) assert.doesNotMatch(theoryForLanguage(lesson, language), /Python|\bNone\b|\bprint\(|\blambda\b/, `${lesson.slug}:${language}`);
  }
});

test("el ejemplo de copias anidadas copia filas y conserva la matriz original", () => {
  const lesson = learningModules.find(module => module.slug === "copias-anidadas")!;
  assert.match(lesson.examples.python, /for fila in original:\n\s+copia.append\(list\(fila\)\)/);
  assert.match(lesson.examples.python, /copia\[0\]\[1\] = 11/);
  for (const language of ["javascript", "typescript"] as const) {
    // Solo ejemplos editoriales fijos; nunca contenido de estudiantes.
    const source = ts.transpileModule(lesson.examples[language], { compilerOptions: { target: ts.ScriptTarget.ES2022 } }).outputText;
    const actual = runInNewContext(`${source}\nJSON.stringify({ original, copia });`, { console: { log() {} } }, { timeout: 1000 });
    assert.deepEqual(JSON.parse(actual), { original: [[7, 9], [2, 4]], copia: [[7, 11], [2, 4]] });
  }
});
