import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { pythonCatalog } from "../prisma/python-content";
import { pythonReleaseFingerprint } from "../prisma/python-releases";
import { judge, judgeProgram } from "../src/server/execution/judge";
import type { Json } from "../src/lib/types";
import { beforePythonLogicAudit, previousCaseCounts } from "./python-logic-audit-baseline";
import { beforePythonBeginnerLogic, previousBeginnerCounts } from "./python-beginner-logic-baseline";
import { uniqueHelp } from "../src/lib/learning-help";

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

test("Principiante conserva las fuentes previas y añade casos ocultos con ayudas específicas", () => {
  const previous = pythonCatalog.map(entry => ({ ...entry, content: beforePythonBeginnerLogic(entry.slug, entry.content) }));
  assert.equal(pythonReleaseFingerprint(previous), "c36418cbc5e9d202ccd37bae9382a2e33cbf0046139fd019d9b10daa43167ee2");
  const seen = new Set<string>();
  for (const { slug, content } of pythonCatalog.filter(entry => entry.content.level === "BEGINNER")) {
    const errors = uniqueHelp(content.commonErrors, content.hints);
    assert.ok(errors.length, slug);
    assert.ok(!seen.has(JSON.stringify(errors)), slug);
    seen.add(JSON.stringify(errors));
    const count = previousBeginnerCounts[slug];
    if (!count) continue;
    const tests = content.variants[0].tests;
    assert.equal(tests.length, count + 1, slug);
    assert.ok(!tests[count].visible && tests[count].explanation?.trim() && tests[count].order === count, slug);
  }
});

test("los casos nuevos rechazan errores que antes superaban la evaluación completa", () => {
  // Solo funciones fijas de esta prueba. No se ejecuta código de estudiantes.
  checkMistakes(previousCaseCounts, `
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
}`);
});

test("Principiante: cada caso añadido distingue un error antes aceptado por el comparador", () => {
  checkMistakes(previousBeginnerCounts, `
def gastos(movimientos):
    importes = {}
    rechazos = 0
    for m in movimientos:
        c, n = m['categoria'], m['importe']
        errores = int(c not in ('casa', 'ocio')) + int(n < 0)
        if errores:
            rechazos += errores
        else:
            importes[c] = importes.get(c, 0) + n
    return {'total': sum(importes.values()), 'porCategoria': importes, 'rechazados': rechazos}

errores = {
    'logica-mayor-tres': lambda d: d['b'] if d['b'] > d['a'] else max(d['a'], d['c']),
    'logica-dos-requisitos': lambda n: n in (0, 15),
    'logica-multiplos': lambda d: round(d['n'] / d['divisor']),
    'python-omite-negativos': lambda a: sorted(n for n in a if n >= 0),
    'logica-suma-lista': lambda a: sum(set(a)),
    'logica-cuenta-condicion': lambda a: len({n for n in a if n > 0}),
    'logica-filtra-lista': lambda d: [n for n in d['values'] if n >= max(0, d['minimo'])],
    'logica-minusculas': lambda s: s.strip().lower(),
    'logica-invierte': lambda s: s.strip()[::-1],
    'logica-palabras': lambda s: len(set(s.split())),
    'python-recorta': lambda d: d['valores'][d['inicio']:d['inicio'] + d['fin']],
    'python-desempaqueta': lambda a: sorted(a, reverse=True),
    'python-enumera': lambda a: list(enumerate(sorted(a, key=len), 1)),
    'python-empareja': lambda d: list(zip(sorted(d['a']), sorted(d['b']))),
    'logica-sin-estado-global': lambda d: [d['base'] + t for t in sorted(d['tasas'])],
    'python-actualiza-diccionario': lambda d: {k:v for k,v in d['valores'].items() if v} | {d['clave']:d['nuevo']},
    'python-borra-clave': lambda d: {k:v for k,v in d['valores'].items() if v != d['valores'].get(d['clave'])},
    'python-recorre-pares': lambda d: [k + ': ' + str(d[k]) for k in sorted(d, key=d.get)],
    'python-lista-registros': lambda a: sum({r['cantidad'] for r in a}),
    'logica-localiza-error': lambda d: (d['valores'][d['indice']] or 'indice fuera de rango') if 0 <= d['indice'] < len(d['valores']) else 'indice fuera de rango',
    'logica-pruebas-limites': lambda a: max(a[1:] or a, default=None),
    'logica-reproduce-fallo': lambda a: sum(1 for n in set(a) if n > 0),
    'logica-gastos-validacion': gastos,
}`);
});

function checkMistakes(counts: Record<string, number>, mistakes: string) {
  const runner = `import json, sys
${mistakes}
entradas = json.load(sys.stdin)
assert entradas.keys() == errores.keys()
print(json.dumps({k: [errores[k](x) for x in xs] for k, xs in entradas.items()}))`;
  const entries = pythonCatalog.filter(entry => entry.slug in counts);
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
    assert.ok(passed.slice(0, counts[slug]).every(Boolean), `${slug}: antes se aceptaba`);
    assert.ok(passed.slice(counts[slug]).includes(false), `${slug}: el error aún se acepta`);
  }
}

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
