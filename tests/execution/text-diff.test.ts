import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { differingLines, firstTextDifference } from "../../src/lib/json-diff";
import { judgeProgram } from "../../src/server/execution/judge";
import { Results } from "../../src/components/practice/results";
import type { ExecutionResult, TestResult } from "../../src/lib/types";

test("la diferencia textual señala la primera línea y columna desde 1", () => {
  assert.deepEqual(firstTextDifference("uno\ndos\ntres", "uno\ndas\ncuatro"), {
    line: 2, column: 2, message: 'En la línea 2, columna 2: se esperaba "o" y recibiste "a".',
  });
  assert.equal(firstTextDifference("Hola", "hola")?.column, 1);
});

test("distingue espacio, tabulación, salto de línea y fin de salida", () => {
  assert.match(firstTextDifference("a b", "a\tb")!.message, /se esperaba un espacio y recibiste una tabulación/);
  assert.match(firstTextDifference("a\nb", "a b")!.message, /se esperaba un salto de línea y recibiste un espacio/);
  assert.match(firstTextDifference("a\nb", "a")!.message, /se esperaba un salto de línea y recibiste el final de la salida/);
  assert.match(firstTextDifference("a", "ab")!.message, /se esperaba el final de la salida y recibiste "b"/);
  assert.equal(firstTextDifference("", "a")?.column, 1);
  assert.equal(firstTextDifference("a", "")?.column, 1);
  assert.match(firstTextDifference("a b", "a\u00a0b")!.message, /U\+00A0/);
});

test("las columnas cuentan puntos Unicode sin partir emojis", () => {
  assert.equal(firstTextDifference("😀áx", "😀áy")?.column, 3);
  assert.match(firstTextDifference("😀", "😃")!.message, /"😀" y recibiste "😃"/);
  assert.equal(firstTextDifference("é", "e\u0301")?.column, 1);
  assert.equal(firstTextDifference("a\r\n😀x", "a\n😀y")?.line, 2);
  assert.equal(firstTextDifference("a\r\n😀x", "a\n😀y")?.column, 2);
});

test("la normalización textual coincide con judgeProgram, también con espacios Unicode", () => {
  const outputs = ["", " ", "\n\n", "a", "a\n", "a \r\n\t\n", "a\rb", "a\nb", "a\r\nb", " a", "a b", "a\tb", "a\u00a0b", "a\u00a0\n", "😀á", "😀a", "é", "e\u0301"];
  for (const expected of outputs) for (const actual of outputs) {
    const result = judgeProgram({ stdout: actual, stderr: "", code: 0 }, { input: "", expected, visible: true, order: 0 });
    assert.equal(firstTextDifference(expected, actual) === null, result.passed, JSON.stringify({ expected, actual }));
    assert.equal(firstTextDifference(expected, result.actual as string) === null, result.passed);
  }
});

test("la explicación está acotada aunque la salida tenga miles de caracteres", () => {
  const prefix = "a".repeat(65535);
  const diff = firstTextDifference(prefix + "x", prefix + "y");
  assert.equal(diff?.column, 65536);
  assert.ok(diff!.message.length < 150);
  const lines = differingLines(prefix + "x", prefix + "y", diff!);
  assert.equal(lines.actual, `…${"a".repeat(16)}y`);
  assert.equal(lines.expected, `…${"a".repeat(16)}x`);
});

test("las líneas de contexto distinguen omisiones, líneas vacías y recortes Unicode", () => {
  const compare = (expected: string, actual: string) => differingLines(expected, actual, firstTextDifference(expected, actual)!);
  assert.deepEqual(compare("uno \r\ndos\n", "uno"), { line: 2, actual: "(sin línea)", expected: "dos" });
  assert.deepEqual(compare("uno", "uno\ndos"), { line: 2, actual: "dos", expected: "(sin línea)" });
  assert.deepEqual(compare("uno\ndos", "uno\n\ndos"), { line: 2, actual: "(línea vacía)", expected: "dos" });
  const long = "😀".repeat(64);
  assert.equal(compare(long + "1", long + "2" + long).actual, `…${"😀".repeat(16)}2${"😀".repeat(23)}…`);
});

function render(results: TestResult[], runtimeMode: "FUNCTION" | "PROGRAM" = "PROGRAM") {
  const result: ExecutionResult = { id: "result", mode: "examples", status: "FAILED", passedCount: 0, totalCount: results.length, results };
  return renderToStaticMarkup(createElement(Results, { result, runtimeMode, busy: false, error: "" }));
}

const visible: TestResult = { index: 1, visible: true, passed: false, status: "wrong", input: "", expected: "uno\ndos\n", actual: "uno\ndas", output: "uno\ndas\n" };

test("antes de la columna se contrastan las palabras y se propone qué revisar", () => {
  const html = render([{ ...visible, expected: "llegar\nsalir", actual: "llegar\nvolver" }]);
  assert.match(html, /Tu salida: .*volver.*Se esperaba: .*salir.*¿Qué instrucción produce esta línea.*línea 2, columna 1/);
  assert.match(render([{ ...visible, expected: [1], actual: [1, 2] }], "FUNCTION"), /¿Qué elementos.*lista/);
  assert.match(render([{ ...visible, expected: 1, actual: "1" }], "FUNCTION"), /¿Qué tipo de dato/);
});

test("PROGRAM muestra la primera diferencia solo de casos visibles y conserva la salida completa", () => {
  const html = render([visible, { ...visible, index: 2, visible: false, input: "entrada-secreta", expected: "esperado-secreto", actual: "obtenido-secreto", output: "salida-secreta", error: "error-secreto" }]);
  assert.match(html, /Primera diferencia/);
  assert.match(html, /línea 2, columna 2/);
  assert.match(html, /uno\ndas\n/);
  assert.match(html, /pruebas ocultas superadas/);
  assert.doesNotMatch(html, /secreta|secreto/);
  assert.equal((html.match(/Primera diferencia/g) ?? []).length, 1);
});

test("el envío se identifica durante y después de evaluar, sin volcar código en el panel", () => {
  const request = { variantId: "ejercicio", code: "print('solo en la copia')", mode: "submit" as const, idempotencyKey: "clave" };
  const result: ExecutionResult = { id: "intento", mode: "submit", status: "FAILED", passedCount: 0, totalCount: 1, results: [visible] };
  for (const busy of [true, false]) {
    for (const codeChanged of [true, false]) {
      const html = renderToStaticMarkup(createElement(Results, {
        result: busy ? null : result, runtimeMode: "PROGRAM", request, codeChanged, busy, error: "",
      }));
      assert.match(html, /Ver código enviado/);
      assert.match(html, codeChanged ? /El editor tiene cambios/ : /Coincide con el editor/);
      assert.doesNotMatch(html, /solo en la copia|Sin copia del código enviado/);
    }
  }
});

test("la primera diferencia precede incluso a las salidas largas de comprobaciones anteriores", () => {
  const prefix = "listo\n".repeat(2000);
  const html = render([
    { ...visible, passed: true, status: "passed", expected: prefix, actual: prefix, output: prefix },
    { ...visible, index: 2, expected: prefix + "salir", actual: prefix + "volver", output: prefix + "volver" },
    { ...visible, index: 3 },
  ]);
  assert.match(html, /Primera diferencia · Comprobación 2/);
  assert.match(html, /línea 2001, columna 1/);
  assert.ok(html.indexOf("línea 2001") < html.indexOf(prefix));
  assert.ok(html.includes(prefix + "volver"));
  assert.match(html, /línea 2, columna 2/);
});

test("un fallo solo oculto orienta sin exponer la causa ni los datos del caso", () => {
  const success = { ...visible, passed: true, status: "passed" as const, expected: visible.actual };
  for (const status of ["runtime", "timeout", "wrong"] as const) {
    const html = render([success, { ...visible, visible: false, index: 2, status, error: "NameError: secreto",
      input: "entrada-secreta", actual: "secreto", output: "secreto", expectedFiles: [{ path: "secreto", content: "secreto" }] }]);
    assert.match(html, /Relee la consigna/);
    assert.doesNotMatch(html, /secret|Primera diferencia|Error de Python|Límite de tiempo|falta aplicar el concepto/);
  }
});

test("si el texto coincide, el resumen distingue los archivos que faltan o difieren literalmente", () => {
  const file = { path: "aviso.txt", content: "listo\n" };
  const project = { ...visible, expected: visible.actual, expectedFiles: [file] };
  assert.match(render([{ ...project, actualFiles: [] }]), /Falta el archivo «aviso.txt»/);
  assert.match(render([{ ...project, actualFiles: [{ ...file, content: "listo" }] }]), /contenido de «aviso.txt» no coincide/);
  assert.match(render([{ ...project, actualFiles: [file, { ...file, path: "otro.txt" }] }]), /No se esperaba el archivo «otro.txt»/);
});

test("un error de Python se explica antes del detalle; una interrupción no califica el código", () => {
  const html = render([{ ...visible, status: "runtime", error: "NameError: name 'plazas' is not defined" }]);
  assert.match(html, /Error de Python/);
  assert.ok(html.indexOf("No se reconoce un nombre") >= 0 && html.indexOf("No se reconoce un nombre") < html.indexOf("Detalle del error"));
  const interrupted = renderToStaticMarkup(createElement(Results, {
    result: { id: "anterior", status: "ERROR", mode: "submit", passedCount: 0, totalCount: 4, results: [] }, busy: false, error: "",
  }));
  assert.match(interrupted, /Sin copia del código enviado/);
  assert.match(interrupted, /no cuenta como incorrecto/);
  assert.doesNotMatch(interrupted, /0 \/ 4|Error de Python|Primera diferencia|Coincide con el editor/);
});

test("no explica diferencias de salida en aciertos, errores de proceso o resultados ausentes", () => {
  for (const change of [{ passed: true, status: "passed" as const }, { status: "runtime" as const }, { status: "timeout" as const }, { actual: undefined }]) {
    assert.doesNotMatch(render([{ ...visible, ...change }]), /Primera diferencia/);
  }
  const withoutActual = { ...visible };
  delete withoutActual.actual;
  assert.doesNotMatch(render([withoutActual]), /Primera diferencia/);
  assert.doesNotMatch(render([{ ...visible, expected: "uno\ndas \r\n\n" }]), /Primera diferencia/);
});

test("FUNCTION conserva su comparación JSON y escapa HTML en el mensaje textual", () => {
  assert.match(render([{ ...visible, expected: [1, 2], actual: [1, 9] }], "FUNCTION"), /En \[1\]/);
  const html = render([{ ...visible, expected: "<script>alert(1)</script>", actual: ">" }]);
  assert.doesNotMatch(html, /<script>/);
  assert.match(html, /&lt;/);
});
