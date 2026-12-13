import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { pythonCatalog } from "../prisma/python-content";
import { pythonReleaseFingerprint } from "../prisma/python-releases";
import { judge, judgeProgram } from "../src/server/execution/judge";
import type { Json } from "../src/lib/types";
import { beforePythonLogicAudit, previousCaseCounts } from "./python-logic-audit-baseline";

test("se conservan la entrega anterior y los ejemplos públicos al ampliar los casos de lógica", () => {
  const previous = pythonCatalog.map(entry => ({ ...entry, content: beforePythonLogicAudit(entry.slug, entry.content) }));
  assert.equal(pythonReleaseFingerprint(previous), "52f83501a8b9a61a17383d1b91da85d5169da92e5780d0d6487de01e6c954da1");
  for (const [slug, count] of Object.entries(previousCaseCounts)) {
    const tests = pythonCatalog.find(entry => entry.slug === slug)!.content.variants[0].tests;
    assert.ok(tests.length > count, slug);
    for (const [i, item] of tests.entries()) {
      assert.equal(item.order, i, slug);
      if (i >= count) assert.ok(!item.visible && item.explanation?.trim(), slug);
    }
  }
});

test("los casos nuevos rechazan errores que antes superaban la evaluación completa", () => {
  // Solo funciones fijas de esta prueba. No se ejecuta código de estudiantes.
  const runner = `import json, sys
def cuadrada(matriz):
    n = len(matriz)
    fila = [1] + [0] * (n - 1)
    for valores in matriz:
        for j in range(n):
            if j >= len(valores) or valores[j]:
                fila[j] = 0
            elif j:
                fila[j] += fila[j-1]
    return fila[-1]

errores = {
    'logica-lee-nombre': lambda s: 'Hola, ' + s.capitalize(),
    'logica-mensaje-resultado': lambda s: 'Destino: ' + ' '.join(s.split()),
    'logica-igualdad': lambda s: str(int(s.split()[0]) >= int(s.split()[1])).lower(),
    'logica-merienda': lambda d: 'Total: ' + str(d['unidades'] * (d['precio'] or 1)),
    'logica-mayor-tres': lambda d: max(d['b'], d['c']),
    'logica-alternativas': lambda d: (d['invitacion'] != d['entrada']) and not d['bloqueado'],
    'python-centinela': lambda a: a[:len(a)-1-a[::-1].index(0)] if 0 in a else a,
    'python-union': lambda d: list(dict.fromkeys(d['a'] + d['b'])),
    'python-agrega': lambda a: {'total':sum(a), 'minimo':a[0] if a else None, 'maximo':a[-1] if a else None},
    'logica-palindromo': lambda s: not s or s[0] == s[-1],
    'logica-busqueda-recursiva': lambda d: next((i for i in (0,len(d['numbers'])-1) if d['numbers'] and d['numbers'][i]==d['target']), -1),
    'logica-caminos-obstaculos': cuadrada,
}
entradas = json.load(sys.stdin)
assert entradas.keys() == errores.keys()
print(json.dumps({k: [errores[k](x) for x in xs] for k, xs in entradas.items()}))`;
  const entries = pythonCatalog.filter(entry => entry.slug in previousCaseCounts);
  const inputs = Object.fromEntries(entries.map(({ slug, content }) => [slug, content.variants[0].tests.map(item => item.input)]));
  const run = spawnSync(process.env.PYTHON_BIN ?? "python", ["-c", runner], {
    input: JSON.stringify(inputs), encoding: "utf8", timeout: 15000,
  });
  assert.equal(run.status, 0, run.stderr || String(run.error));
  const answers: Record<string, Json[]> = JSON.parse(run.stdout);
  for (const { slug, content } of entries) {
    const program = content.runtimeMode === "PROGRAM";
    const evaluate = program ? judgeProgram : judge;
    const passed = content.variants[0].tests.map(({ input, expected, visible, order }) => {
      const value = answers[slug][order];
      const stdout = program ? String(value) : JSON.stringify(value);
      return evaluate({ stdout, stderr: "", code: 0 }, { input: input as Json, expected: expected as Json, visible, order }).passed;
    });
    assert.ok(passed.slice(0, previousCaseCounts[slug]).every(Boolean), `${slug}: antes se aceptaba`);
    assert.ok(passed.includes(false), `${slug}: el error aún se acepta`);
  }
});

test("la decisión de acceso cubre las ocho combinaciones de los tres booleanos", () => {
  const cases = pythonCatalog.find(entry => entry.slug === "logica-alternativas")!.content.variants[0].tests;
  for (const invitacion of [true, false]) for (const entrada of [true, false]) for (const bloqueado of [true, false]) {
    assert.ok(cases.some(({ input, expected }) => {
      const data = input as Record<string, boolean>;
      return data.invitacion === invitacion && data.entrada === entrada && data.bloqueado === bloqueado &&
        expected === (!bloqueado && (invitacion || entrada));
    }));
  }
});
