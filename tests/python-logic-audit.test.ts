import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { pythonCatalog } from "../prisma/python-content";
import { pythonReleaseFingerprint } from "../prisma/python-releases";
import { judge, judgeProgram } from "../src/server/execution/judge";
import type { Json } from "../src/lib/types";
import { beforePythonLogicAudit, previousCaseCounts } from "./python-logic-audit-baseline";
import { beforePythonBeginnerLogic, previousBeginnerCounts } from "./python-beginner-logic-baseline";
import { beforePythonIntermediateLogic, previousIntermediateCounts, previousFunctionCounts } from "./python-intermediate-logic-baseline";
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
  checkHelpAndCases("BEGINNER", previousBeginnerCounts);
});

test("Intermedio conserva la entrega previa y añade contrastes ocultos con ayudas específicas", () => {
  const previous = pythonCatalog.map(entry => ({ ...entry, content: beforePythonIntermediateLogic(entry.slug, entry.content) }));
  assert.equal(pythonReleaseFingerprint(previous), "de875cb84ec4db439f06d13ee0d68552a3d4d209b693291866d9c37d01ca5f19");
  checkHelpAndCases("INTERMEDIATE", previousIntermediateCounts);
});

function checkHelpAndCases(level: "BEGINNER" | "INTERMEDIATE", counts: Record<string, number>) {
  const seen = new Set<string>();
  for (const { slug, content } of pythonCatalog.filter(entry => entry.content.level === level)) {
    const errors = uniqueHelp(content.commonErrors, content.hints);
    assert.ok(errors.length, slug);
    assert.ok(!seen.has(JSON.stringify(errors)), slug);
    seen.add(JSON.stringify(errors));
    const count = counts[slug];
    if (!count) continue;
    const tests = content.variants[0].tests;
    assert.equal(tests.length, count + 1, slug);
    assert.ok(!tests[count].visible && tests[count].explanation?.trim() && tests[count].order === count, slug);
  }
}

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

test("Intermedio: los 43 contrastes de funciones rechazan errores antes aceptados", () => {
  checkMistakes(previousFunctionCounts, `
from bisect import bisect_left

def inventario(fichas):
    filas = [{'nombre': f['nombre'], 'valor_centimos': f['cantidad'] * f['precio_centimos']} for f in fichas]
    filas.sort(key=lambda f: f['nombre'])
    filas.sort(key=lambda f: str(f['valor_centimos']), reverse=True)
    return {'total_centimos': sum(f['valor_centimos'] for f in filas), 'productos': filas}

def academia(registro):
    medias = {}
    for nombre, cursos in registro.items():
        notas = [n for n in cursos.values() if n is not None]
        medias[nombre] = sum(notas) / len(cursos) if notas else None
    orden = sorted((a for a in medias if medias[a] is not None), key=lambda a: (-medias[a], a))
    return {'medias': medias, 'clasificacion': orden}

def transforma(data):
    for ficha in data['registros']:
        for k, regla in data['reglas'].items():
            if k not in ficha: continue
            texto = ficha[k].strip()
            if regla == 'numerico':
                try: ficha[k] = int(texto)
                except ValueError: ficha[k] = None
            else: ficha[k] = texto.lower() if regla == 'minusculas' else texto
    return data['registros']

def combina(d):
    a, b, salida = d['a'], d['b'], []
    while a and b:
        salida.append((a if a[0] <= b[0] else b).pop(0))
    return salida + a + b[:1]

def secuencia(d, indice):
    pendientes, salida = [], []
    for op in d['operaciones']:
        if op[0] == 'push': pendientes.append(op[1])
        elif pendientes: salida.append(pendientes.pop(indice))
        else: break
    return salida

def equilibrado(texto):
    texto = texto.replace('{', '').replace('}', '')
    while '()' in texto or '[]' in texto:
        texto = texto.replace('()', '').replace('[]', '')
    return not texto

def deshacer(d):
    sumandos = []
    for op in d['operaciones']:
        if op[0] == 'sumar': sumandos.append(op[1])
        elif sumandos: sumandos.pop()
        else: break
    return sum(sumandos)

def fusion_pares(intervalos):
    pendientes, salida = sorted(intervalos), []
    while pendientes:
        a, b = pendientes.pop(0)
        if pendientes and pendientes[0][0] <= b:
            b = max(b, pendientes.pop(0)[1])
        salida.append([a,b])
    return salida

def vecinos(m):
    return [[min(2, sum(m[i][j] for i,j in [(f+1,c),(f-1,c),(f,c+1),(f,c-1)]
                       if 0 <= i < len(m) and 0 <= j < len(fila))) for c in range(len(fila))]
            for f,fila in enumerate(m)]

def anagrama(d):
    a, b = (s.lower().replace(' ', '') for s in (d['a'],d['b']))
    return len(a) == len(b) and set(a) == set(b)

errores = {
    'python-conjunto-seguro': lambda d: [n for n in dict.fromkeys(d['valores']+[d['agregar']]) if n != d['quitar']],
    'python-interseccion': lambda d: sorted(set(d['a']) & set(d['b']), key=str),
    'python-diferencia': lambda d: [x for x in dict.fromkeys(d['requeridos']) if x not in d['disponibles']],
    'python-simetrica': lambda d: sorted(set(d['a']) - set(d['b'])) + sorted(set(d['b']) - set(d['a'])),
    'python-subconjunto': lambda d: not d['requeridos'] or any(x in d['disponibles'] for x in d['requeridos']),
    'logica-repetido': lambda a: bool(a) and a[0] in a[1:],
    'logica-primer-unico': lambda s: next((s[i] for i in range(len(set(s))) if s.count(s[i]) == 1), None),
    'logica-anagramas': anagrama,
    'python-comprension': lambda a: [x*x for x in sorted(a)],
    'python-comprension-dict': lambda a: {s.lower():len(s) for s in a},
    'python-iterador': lambda a: [sorted(a), []],
    'python-map': lambda a: [2*int(x) for x in dict.fromkeys(a)],
    'python-filter': lambda a: sorted(p['nombre'] for p in a if p['edad'] >= 18),
    'python-clave-longitud': lambda a: sorted(a, key=lambda s: (len(s), -ord(s[0]))),
    'python-lambda-desempate': lambda a: sorted(a, key=lambda s: (-len(s), s[0])),
    'python-formato-decimal': lambda d: format(d['numero'], '.' + str(min(3, d['decimales'])) + 'f'),
    'python-consulta-anidada': lambda d: next(iter(d['registro'].values()), {}).get(d['curso']),
    'python-inventario-valora': inventario,
    'python-academia-resume': academia,
    'python-contactos-busca': lambda d: sorted(n for n,f in d['agenda'].items() if not d['filtros'] or any(t.lower() in f.get(k,'').lower() for k,t in d['filtros'].items())),
    'python-transforma-campo': lambda d: {k:(v.strip().lower() if d['campo'] in d['registro'] and k == 'nombre' else v) for k,v in d['registro'].items()},
    'python-transforma-registros': transforma,
    'logica-insercion-posicion': lambda d: d['numbers'].index(d['target']) if d['target'] in d['numbers'] else (0 if not d['numbers'] or d['target'] < d['numbers'][0] else len(d['numbers'])),
    'logica-ordena-registros': lambda a: sorted({p['nombre']:p for p in a}.values(), key=lambda p: (-p['puntos'],p['nombre'])),
    'logica-combina': combina,
    'logica-palindromo': lambda s: s.strip() == s.strip()[::-1],
    'logica-pareja': lambda d: next(([i,j] for i,x in enumerate(d['numbers']) for j in range(len(d['numbers'])-1,i-1,-1) if x+d['numbers'][j] == d['target']), []),
    'logica-intervalos-suma': lambda d: [sum(d['numbers'][i:j+1]) for i,j in dict.fromkeys(map(tuple,d['consultas']))],
    'logica-ventana-fija': lambda d: d['numbers'][0] if d['k']==1 else max(sum(d['numbers'][i:i+d['k']]) for i in range(len(d['numbers'])-d['k']+1)),
    'logica-ventana-suma': lambda d: min((j-i for i in range(len(d['numbers'])) for j in range(i+1,len(d['numbers'])+1) if sum(d['numbers'][i:j]) == d['target']), default=0),
    'logica-celda': lambda d: d['matriz'][d['fila']][0] if d['fila'] else d['matriz'][0][d['columna']],
    'logica-columnas': lambda a: [sum(a[0])] if len(a)==1 else list(map(sum,zip(*a))),
    'logica-vecinos': vecinos,
    'logica-pila': lambda d: secuencia(d,-1),
    'logica-cola': lambda d: secuencia(d,0),
    'logica-delimitadores': equilibrado,
    'logica-deshacer': deshacer,
    'logica-suma-recursiva': lambda a: sum(a[:a.index(0)]) if 0 in a else sum(a),
    'logica-busqueda-recursiva': lambda d: bisect_left(d['numbers'],d['target']) if d['numbers'] and d['numbers'][0] <= d['target'] <= d['numbers'][-1] else -1,
    'logica-une-intervalos': fusion_pares,
    'logica-segundo-maximo': lambda a: sorted(set(a),key=str)[-2] if len(set(a))>1 else None,
    'logica-sin-repeticiones': lambda s: max(j-i for i in range(len(s)+1) for j in range(i,len(s)+1) if len(set(s[i:j].lower()))==j-i),
    'logica-ranking': lambda a: sorted(set(a), key=lambda n: (-a.count(n), str(n))),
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
