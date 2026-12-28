import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import vm from "node:vm";
import ts from "typescript";
import { satisfiesConcept, type ConceptRule } from "../../src/lib/concept-validation";
import { evaluateAttempt, type Contract } from "../../src/lib/evaluation";
import { pythonConceptParser, typescriptConceptParser } from "../../src/server/execution/concept-parsers";
import { logicSources } from "../../content/python/exercises/python-logic-edition";

// Solo analiza referencias FIJAS del repositorio. No se evalúa su contenido.
const require = createRequire(import.meta.url);
const parser = ts.transpileModule(typescriptConceptParser, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS } }).outputText;
function jsProgram(source: string): unknown {
  let result = "";
  const realRequire = require;
  const context = vm.createContext({ console: { log: (line: string) => { result = line; } }, require: (name: string) => {
    if (name === "fs") return { readFileSync: () => JSON.stringify(source), realpathSync: () => require.resolve("typescript/bin/tsc") };
    if (name === "child_process") return { execFileSync: () => "tsc" };
    return realRequire(name);
  } });
  new vm.Script(parser).runInContext(context, { timeout: 2000 });
  return JSON.parse(result);
}
function pythonPrograms(sources: string[]): unknown[] {
  const driver = `import json, sys, io, contextlib\nsources=json.load(sys.stdin)\nresults=[]\nfor source in sources:\n sys.stdin=io.StringIO(json.dumps(source))\n output=io.StringIO()\n with contextlib.redirect_stdout(output): exec(${JSON.stringify(pythonConceptParser)}, {})\n results.append(json.loads(output.getvalue()))\nprint(json.dumps(results))`;
  const result = spawnSync(process.env.PYTHON_BIN || "python", ["-c", driver], { input: JSON.stringify(sources), encoding: "utf8", timeout: 15000 });
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout);
}

test("las cinco prácticas conceptuales cumplen la regla de la ficha", () => {
  const exercises = logicSources.filter(entry => entry.content.conceptRule);
  assert.equal(exercises.length, 5);
  const python = pythonPrograms(exercises.map(entry => entry.content.variants[0].solution));
  for (const [index, { slug, content }] of exercises.entries()) {
    assert.ok(satisfiesConcept(python[index], content.conceptRule as ConceptRule), slug);
  }
});

test("constante de Python: el producto debe llegar a la salida y puede pasar por otra variable", () => {
  const programs = pythonPrograms([
    "TAMANO = 3\nfilas = 6\nprint(TAMANO * filas)", "POR_CAJA = 6\ncantidad = 3\ntotal = POR_CAJA * cantidad\nprint(total)",
    "LAPICES_POR_CAJA = 6\ncajas = 3\nprint(str(LAPICES_POR_CAJA * cajas))",
    "cajas = 3\npor_caja = 6\ntexto = str(cajas * por_caja)\nprint(texto)",
    "print(18)", "print(3 * 6)", "cajas = 3\nLAPICES_POR_CAJA = 6\ntotal = cajas * LAPICES_POR_CAJA\nprint(18)",
    "print(str(18))", "a = 1\nb = 1\nprint(str(a * b) + '8')",
  ]);
  assert.deepEqual(programs.map(program => satisfiesConcept(program, "multiplication")), [true, true, true, true, false, false, false, false, false]);
});

test("una respuesta fija, una operación decorativa y una operación nunca mostrada no bastan", () => {
  const sources = ["print(7)", "precio = 13\npago = 20\ncambio = pago - precio\nprint(7)", "print('7 - 0')", "print(7) # pago - precio", "precio = 13\npago = 20\npago - precio\nprint(7)"];
  for (const program of pythonPrograms(sources)) assert.equal(satisfiesConcept(program, "subtraction"), false);
  for (const source of ["console.log(7)", "const a=13,b=20; const c=b-a; console.log(7)", "console.log(7); // pago - precio", "if (true) console.log(7)"]) assert.equal(satisfiesConcept(jsProgram(source), "subtraction"), false);
  assert.equal(satisfiesConcept(jsProgram("const a=13,b=20; console.log(7+(b-a)*0)"), "subtraction"), false);
  assert.equal(satisfiesConcept(jsProgram("const a=13,b=7; console.log(a-a+b)"), "subtraction"), false);
});

test("se aceptan nombres distintos, variables intermedias, anotaciones y actualizaciones equivalentes", () => {
  const python = pythonPrograms(["coste=13\nentregado=20\ndevolucion=entregado-coste\nprint(devolucion)", "p=8\np+=3\nprint(p)", "suma=4+3\nprint(suma*2)"]);
  for (const [index, rule] of (["subtraction", "update", "grouping"] as ConceptRule[]).entries()) assert.equal(satisfiesConcept(python[index], rule), true);
  for (const source of ["const coste=13, entregado=20; console.log(entregado - coste);", "const coste: number=13; const entregado: number=20; const resultado: number = entregado-coste; console.log(resultado);"]) assert.equal(satisfiesConcept(jsProgram(source), "subtraction"), true);
  assert.equal(satisfiesConcept(jsProgram("let puntos=8; puntos+=3; console.log(puntos)"), "update"), true);
  assert.equal(satisfiesConcept(jsProgram("const suma=4+3; console.log(suma*2)"), "grouping"), true);
});

test("una sustitución por un literal no es una actualización ni un intercambio", () => {
  const python = pythonPrograms(["puntos=8\npuntos=11\nprint(puntos)", "a=3\nb=8\na=8\nb=3\nprint(a)\nprint(b)"]);
  assert.equal(satisfiesConcept(python[0], "update"), false);
  assert.equal(satisfiesConcept(python[1], "swap"), false);
  assert.equal(satisfiesConcept(jsProgram("let a=3,b=8; a=8;b=3;console.log(a);console.log(b)"), "swap"), false);
});

test("el análisis no ejecuta llamadas, ramas, bucles ni código con efectos", () => {
  assert.equal(satisfiesConcept(jsProgram("require('fs').writeFileSync('no-crear','x'); console.log(7)"), "subtraction"), false);
  assert.equal(satisfiesConcept(jsProgram("while(true) {}"), "variable"), false);
  assert.equal(satisfiesConcept(null, "variable"), false);
  assert.equal(satisfiesConcept([], "subtraction"), false);
});

test("P2: solo las técnicas declaradas afectan a la comprobación, también con f-strings", () => {
  const cases: [ConceptRule, string, string, boolean | null][] = [
    ["expression", "5", "print(2 + 3)", true],
    ["expression", "5", "total = 3 + 2\nprint(f'{total:d}')", true],
    ["expression", "5", "total = 3 + 2\nprint(5)", false],
    ["expression", "5", "print(5 + (2 + 3) * 0)", false],
    ["expression", "5", "total = 2 + 3\nprint(5 + (total - total))", false],
    ["expression", "5", "print(f'{5}')", false],
    ["expression", "5", "print(sum([2, 3]))", null],
    ["expression", "personas\n10", "print('personas')\nprint(f'{6 + 4}')", true],
    ["variable", "3\n3", "salidas = 3\nprint(salidas)\nprint(3)", true],
    ["variable", "3\n3", "salidas = 3\nprint(3)\nprint(f'{salidas}')", true],
    ["variable", "3\n3", "salidas = 3\nprint(3)\nprint(3)", false],
    ["addition", "13", "a = 5\nb = 8\nprint(f'{b + a}')", true],
    ["addition", "13", "a = 5\nb = 8\nprint(13 + (a + b)*0)", false],
    ["update", "8", "sillas = 6\nsillas += 2\nprint(f'{sillas}')", true],
    ["update", "8", "inicio = 6\nsillas = inicio\nsillas = 2 + sillas\nprint(sillas)", true],
    ["update", "8", "sillas = 6\nsillas = sillas * 0 + 8\nprint(sillas)", false],
    ["update", "8", "sillas = 6\nsillas = 8\nprint(sillas)", false],
  ];
  const trees = pythonPrograms(cases.map(([, , source]) => source));
  for (const [index, [rule, expected, source, accepted]] of cases.entries()) {
    const contract: Contract = { mode: "PROGRAM", tests: [{ order: 0, visible: true, input: "", expected }] };
    const result = { state: "done" as const, stdout: expected, stderr: "", duration: 1 };
    assert.equal(evaluateAttempt(contract, [result], "route", trees[index]).status, "PASSED");
    contract.concept = { activity: "GUIDED", rule };
    const verdict = evaluateAttempt(contract, [result], "route", trees[index]);
    assert.equal(verdict.status, accepted === null ? "INCONCLUSIVE" : accepted ? "PASSED" : "FAILED", source);
    assert.equal(verdict.counts, accepted !== null);
    assert.equal(evaluateAttempt(contract, [result], "route").status, "INCONCLUSIVE");
  }
  assert.equal(satisfiesConcept(trees[1], "expression"), false); // El analizador de la edición instalada conserva su alcance.
});
