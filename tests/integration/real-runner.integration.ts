// Verificación contra el Piston real. No usa el doble HTTP de las pruebas de navegador:
// ejecuta código dentro del sandbox de verdad. Se salta si el ejecutor no está levantado,
// y por eso vive fuera del patrón `tests/**/*.test.ts` que usa `npm test`.
//
// Necesita la condición `react-server` porque el adaptador marca `import "server-only"`.
// Ejecutar con: npm run test:runner   (subconjunto)   ·   ITERA_RUNNER_ALL=1 npm run test:runner (catálogo completo)
import "dotenv/config";
import { test } from "node:test";
import assert from "node:assert/strict";
import { availableRuntime, runCode, RunnerUnavailable } from "../../src/server/execution/piston";
import { judge, judgeOwnTests, judgeProgram, judgeProject } from "../../src/server/execution/judge";
import { logicSources } from "../../content/python/exercises/python-logic-edition";
import { lessonContract, lessons } from "../../src/lib/browser-route";
import { explanation } from "../../src/lib/browser-route-help";
import { projects } from "../support/runner-projects";
import type { Json } from "../../src/lib/types";
import type { ProjectDefinition } from "../../src/lib/project";

const subset = ["a01-1", "a03-4", "b01-1", "c01-1", "d01-1"].map(id => `python-logica-${id}`);

async function executorReady() {
  try {
    await availableRuntime("python");
    return true;
  } catch {
    return false;
  }
}

const ready = await executorReady();
const only = { skip: ready ? false : "Piston no responde. Comprueba la instalación con npm run doctor y prepara Python con npm run runner:setup." };
const base = { input: { a: 1, b: 2 } as Json, expected: 3 as Json, visible: true, order: 0 };
const detail = (output: { stdout: string; stderr: string }) => `stdout=${JSON.stringify(output.stdout)} stderr=${output.stderr.slice(0, 400)}`;
const jsAvailable = ready && await availableRuntime("javascript").then(() => true, () => false);
const runtimeLanguages: ("python" | "javascript")[] = jsAvailable ? ["python", "javascript"] : ["python"];
let typescriptReady = false;
try { await availableRuntime("typescript"); typescriptReady = true; } catch {}
const typescriptOnly = { skip: typescriptReady ? false : "TypeScript solo está disponible en instalaciones anteriores" };

test("el sandbox real expone Python", only, async () => {
  const python = await availableRuntime("python");
  assert.equal(python.language, "python");
  assert.match(python.version, /^\d+\.\d+/);
});

test("TypeScript conserva los veredictos y no expone diagnósticos de casos ocultos", typescriptOnly, async () => {
  const runtime = await availableRuntime("typescript");
  const contract = "const __iteraContract: (data: number) => number = solve;";
  const visible = { input: 2, expected: 3, visible: true, order: 0 };
  const incorrect = await runCode("typescript", runtime, "function solve(data: number): number { return 99; }", 2, "FUNCTION", contract);
  assert.equal(judge(incorrect, visible).status, "wrong");
  const crashed = await runCode("typescript", runtime, 'function solve(data: number): number { throw new Error("diagnóstico privado"); }', 2, "FUNCTION", contract);
  assert.equal(judge(crashed, visible).status, "runtime");
  assert.match(judge(crashed, visible).error ?? "", /diagnóstico privado/);
  assert.deepEqual(judge(crashed, { ...visible, visible: false }), { index: 1, visible: false, passed: false, status: "runtime" });
  const looped = await runCode("typescript", runtime, "function solve(data: number): number { while (true) {} }", 2, "FUNCTION", contract);
  assert.equal(judge(looped, visible).status, "timeout", detail(looped));
  const printedThenLooped = await runCode("typescript", runtime, 'console.log("3"); while (true) {}', "", "PROGRAM");
  assert.equal(judgeProgram(printedThenLooped, { ...visible, expected: "3\n" }).status, "timeout", detail(printedThenLooped));
});

test("el recorrido de prueba en navegador conserva el resultado de la plantilla y de la solución en Piston", only, async () => {
  const runtime = await availableRuntime("python");
  for (const lesson of lessons) {
    const { tests, mode } = lessonContract(lesson);
    const solution = explanation(lesson.slug);
    assert.ok(solution);
    for (const code of [lesson.starter, solution.code]) {
      const results = [];
      for (const sample of tests) {
        const output = await runCode("python", runtime, code, sample.input, mode);
        const result = (mode === "PROGRAM" ? judgeProgram : judge)(output, sample);
        results.push(result.passed);
      }
      assert.deepEqual(results, code === lesson.starter ? lesson.cases.map(([number]) => number === 0) : [true, true, true]);
    }
  }
});

test("las soluciones de referencia del catálogo pasan sus casos dentro del sandbox", only, async () => {
  const selected = process.env.ITERA_RUNNER_ALL
    ? logicSources.filter(entry => !entry.content.variants[0].project)
    : logicSources.filter(entry => subset.includes(entry.slug));
  assert.equal(selected.length, process.env.ITERA_RUNNER_ALL ? 282 : subset.length);
  const runtime = await availableRuntime("python");
  for (const { slug, content } of selected) {
    const [variant] = content.variants;
    for (const { input, expected, order } of variant.tests) {
      const output = await runCode("python", runtime, variant.solution, input as Json, content.runtimeMode);
      const evaluate = content.runtimeMode === "PROGRAM" ? judgeProgram : judge;
      const result = evaluate(output, { input: input as Json, expected: expected as Json, visible: true, order });
      assert.equal(result.passed, true, slug + " · caso " + (order + 1) + ": " + detail(output));
    }
  }
});

test("el sandbox real distingue aprobado, incorrecto, error y tiempo agotado", only, async () => {
  const runtime = await availableRuntime("python");
  const approved = judge(await runCode("python", runtime, "def solve(data):\n    return data['a'] + data['b']", base.input), base);
  assert.equal(approved.status, "passed");
  const wrong = judge(await runCode("python", runtime, "def solve(data):\n    return 0", base.input), base);
  assert.equal(wrong.passed, false);
  assert.equal(wrong.status, "wrong");
  const crashed = judge(await runCode("python", runtime, "def solve(data):\n    return data['nope']", base.input), base);
  assert.equal(crashed.status, "runtime");
  assert.match(crashed.error ?? "", /KeyError/);
  const looped = judge(await runCode("python", runtime, "def solve(data):\n    while True:\n        pass", base.input), base);
  assert.equal(looped.status, "timeout");
  assert.equal(looped.passed, false);
});

test("el mismo veredicto funciona igual en JavaScript", { skip: !jsAvailable }, async () => {
  const runtime = await availableRuntime("javascript");
  const approved = judge(await runCode("javascript", runtime, "function solve(data) { return data.a + data.b; }", base.input), base);
  assert.equal(approved.status, "passed");
  const crashed = judge(await runCode("javascript", runtime, "function solve(data) { return data.nope; }", base.input), base);
  assert.equal(crashed.status, "runtime");
  const looped = judge(await runCode("javascript", runtime, "function solve(data) { while (true) {} }", base.input), base);
  assert.equal(looped.status, "timeout");
});

test("un ejecutor ausente se distingue de una respuesta incorrecta", async () => {
  const original = process.env.PISTON_URL;
  try {
    process.env.PISTON_URL = "http://127.0.0.1:2999";
    await assert.rejects(() => availableRuntime("python"), RunnerUnavailable);
    process.env.PISTON_URL = "https://piston.example.com";
    await assert.rejects(() => availableRuntime("python"), /PISTON_URL debe apuntar al ejecutor HTTP/);
  } finally {
    if (original === undefined) delete process.env.PISTON_URL;
    else process.env.PISTON_URL = original;
  }
});

test("TypeScript compila estrictamente antes de evaluar funciones y programas", typescriptOnly, async () => {
  const runtime = await availableRuntime("typescript");
  const contract = "const __iteraContract: (data: { a: number; b: number }) => number = solve;";
  const correct = await runCode("typescript", runtime, "function solve(data: {a: number; b: number}): number { return data.a + data.b; }", base.input, "FUNCTION", contract);
  assert.equal(judge(correct, base).passed, true, detail(correct));
  const invalid = await runCode("typescript", runtime, 'function solve(data: {a: number; b: number}): number { const texto: number = "incorrecto"; return data.a + data.b; }', base.input, "FUNCTION", contract);
  assert.equal(judge(invalid, base).status, "runtime");
  assert.match(invalid.stderr, /TypeScript|TS2322/);
  const incompatible = await runCode("typescript", runtime, 'function solve(data: {a: number; b: number}): string { return String(data.a + data.b); }', base.input, "FUNCTION", contract);
  assert.notEqual(incompatible.code, 0, detail(incompatible));
  const program = await runCode("typescript", runtime, 'const nombre: string = require("fs").readFileSync(0, "utf8").trim(); console.log("Hola, " + nombre);', "Ana\n", "PROGRAM");
  assert.equal(judgeProgram(program, { input: "Ana\n", expected: "Hola, Ana\n", visible: true, order: 0 }).passed, true, detail(program));
});

test("FUNCTION real importa módulos, reabre recursos y compara artefactos fuera del sandbox", only, async () => {
  for (const language of runtimeLanguages) {
    const runtime = await availableRuntime(language);
    const project = projects[language];
    const definition = { ...project.definition, files: project.files, testEntrypoint: language === "python" ? "pruebas.py" : "pruebas.js" };
    const fixture = { input: { value: 3 }, expected: 7, expectedFiles: [{ path: "result.json", content: language === "python" ? '{"result": 7}' : '{"result":7}' }], visible: true, order: 0 };
    const result = await runCode(language, runtime, "", fixture.input, "FUNCTION", project.contract, { definition, files: project.files });
    assert.equal(judgeProject(result, fixture, "FUNCTION").passed, true, detail(result));
    const ownTests = await runCode(language, runtime, "", "", "FUNCTION", "", { definition, files: project.files, purpose: "tests" });
    assert.equal(judgeOwnTests(ownTests).passed, true, detail(ownTests));
  }
});

test("el runner real TypeScript resuelve imports del proyecto y aserciones de Node", typescriptOnly, async () => {
  const runtime = await availableRuntime("typescript");
  const project: ProjectDefinition = { version: 1, entrypoint: "main.ts", testEntrypoint: "pruebas.ts", files: [
    { path: "main.ts", content: "import { duplicar } from './helper';\nexport function solve(data: number): number { return duplicar(data); }" },
    { path: "helper.ts", content: "export function duplicar(valor: number): number { return valor * 2; }" },
    { path: "pruebas.ts", content: "import { solve } from './main';\nconst assert = require('node:assert/strict');\nassert.equal(solve(3), 6);" },
  ] };
  const contract = "const __iteraContract: (data: number) => number = solve;";
  const output = await runCode("typescript", runtime, "", 3, "FUNCTION", contract, { definition: project, files: project.files });
  assert.equal(judgeProject(output, { input: 3, expected: 6, visible: true, order: 0 }, "FUNCTION").passed, true, detail(output));
  const ownTests = await runCode("typescript", runtime, "", "", "FUNCTION", contract, { definition: project, files: project.files, purpose: "tests" });
  assert.equal(judgeOwnTests(ownTests).passed, true, detail(ownTests));
});

test("verifyPersistence ejecuta solve([]) en otro proceso y comprueba recursos editados en Python y JavaScript", only, async () => {
  for (const language of runtimeLanguages) {
    const runtime = await availableRuntime(language);
    const definition: ProjectDefinition = language === "python" ? {
      version: 1, entrypoint: "main.py", verifyPersistence: true, files: [
        { path: "main.py", content: "import json\ndef solve(data):\n    with open('store.json', encoding='utf-8') as file: state = json.load(file)\n    state['items'].extend(data)\n    with open('store.json', 'w', encoding='utf-8') as file: json.dump(state, file, ensure_ascii=False, separators=(',', ':'))\n    return {'count': len(state['items'])}" },
        { path: "store.json", content: "{\"items\":[]}" },
      ],
    } : {
      version: 1, entrypoint: "main.js", verifyPersistence: true, files: [
        { path: "main.js", content: "const fs = require('fs');\nfunction solve(data) { const state = JSON.parse(fs.readFileSync('store.json', 'utf8')); state.items.push(...data); fs.writeFileSync('store.json', JSON.stringify(state)); return {count:state.items.length}; }\nmodule.exports = solve;" },
        { path: "store.json", content: "{\"items\":[]}" },
      ],
    };
    const expectedFiles = [{ path: "store.json", content: "{\"items\":[5]}" }];
    const fixture = { input: [5], expected: { count: 1 }, expectedPersistence: { count: 1 }, expectedFiles, visible: true, order: 0 };
    const output = await runCode(language, runtime, "", fixture.input, "FUNCTION", "", { definition, files: definition.files });
    assert.equal(judgeProject(output, fixture, "FUNCTION").passed, true, `${language}: ${detail(output)}`);
  }
});

test("verifyPersistence TypeScript compila imports y evalúa el segundo proceso sobre el archivo cambiado", typescriptOnly, async () => {
  const runtime = await availableRuntime("typescript");
  const definition: ProjectDefinition = { version: 1, entrypoint: "main.ts", verifyPersistence: true, files: [
    { path: "main.ts", content: "import { cargar, guardar } from './store';\nexport function solve(data: number[]): {count:number} { const state = cargar(); state.items.push(...data); guardar(state); return {count:state.items.length}; }" },
    { path: "store.ts", content: "import fs = require('fs');\ntype State = {items:number[]};\nexport function cargar(): State { return JSON.parse(fs.readFileSync('store.json','utf8')) as State; }\nexport function guardar(state: State): void { fs.writeFileSync('store.json',JSON.stringify(state),'utf8'); }" },
    { path: "store.json", content: "{\"items\":[]}" },
  ] };
  const fixture = { input: [5], expected: { count: 1 }, expectedPersistence: { count: 1 }, expectedFiles: [{ path: "store.json", content: "{\"items\":[5]}" }], visible: true, order: 0 };
  const output = await runCode("typescript", runtime, "", fixture.input, "FUNCTION", "const __iteraContract: (data: number[]) => {count:number} = solve;", { definition, files: definition.files });
  assert.equal(judgeProject(output, fixture, "FUNCTION").passed, true, detail(output));
});

test("TypeScript procesa varias entradas con la misma firma", typescriptOnly, async () => {
  const runtime = await availableRuntime("typescript");
  const code = "function solve(data: number[]): number { return data.length; }";
  const contract = "const __iteraContract: (data: number[]) => number = solve;";
  for (const input of [[], [3], [4, 4, -2]]) {
    const output = await runCode("typescript", runtime, code, input, "FUNCTION", contract);
    assert.equal(judge(output, { input, expected: input.length, visible: true, order: 0 }).passed, true, detail(output));
  }
});
