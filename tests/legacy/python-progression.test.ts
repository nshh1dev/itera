import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { pythonCatalog } from "../../content/legacy/python/python-content";
import { pythonProgressionHelp } from "../../content/legacy/python/python-progression";
import { pythonReleaseFingerprint } from "../../prisma/python-releases";
import { exerciseConditions } from "../../src/lib/learning-help";
import { pythonCurriculumUnits, pythonPrerequisiteSlugs, pythonStepSlug } from "../../src/lib/python-curriculum";
import { beforePythonProgression } from "./baselines/python-progression-baseline";

test("los 57 módulos enlazan cierres anteriores y cada actividad continúa la anterior dentro del módulo", () => {
  const endings = new Set<string>();
  for (const unit of pythonCurriculumUnits) {
    const steps = unit.steps.map(step => pythonStepSlug(step.key));
    const prior = pythonPrerequisiteSlugs(steps[0]);
    assert.equal(prior.length === 0, unit.slug === "instrucciones", unit.slug);
    for (const slug of prior) assert.ok(endings.has(slug), unit.slug);
    for (let i = 1; i < steps.length; i++) {
      assert.deepEqual(pythonPrerequisiteSlugs(steps[i]), [steps[i - 1]], steps[i]);
    }
    endings.add(steps.at(-1)!);
  }
  assert.equal(endings.size, 57);
  assert.deepEqual(pythonPrerequisiteSlugs("python-contactos-crea"), ["python-consulta-anidada", "logica-recupera-elementos"]);
  assert.deepEqual(pythonPrerequisiteSlugs("logica-busqueda-binaria"), ["python-une-palabras", "logica-busqueda-lineal"]);
  assert.deepEqual(pythonPrerequisiteSlugs("logica-pila"), ["logica-conserva-regresion", "logica-combina"]);
  assert.deepEqual(pythonPrerequisiteSlugs("logica-une-intervalos"), ["logica-ventana-suma", "logica-busqueda-recursiva", "python-lambda-desempate"]);
  assert.deepEqual(pythonPrerequisiteSlugs("logica-potencia"), ["logica-busqueda-recursiva", "logica-combina"]);
  assert.deepEqual(pythonPrerequisiteSlugs("logica-fibonacci"), ["logica-busqueda-recursiva", "logica-vecinos", "python-lambda-desempate"]);
  assert.deepEqual(pythonPrerequisiteSlugs("logica-adyacencia"), ["logica-busqueda-recursiva", "python-subconjunto", "logica-combina-archivos", "logica-vecinos"]);
});

test("la progresión conserva la entrega anterior y retira respuestas literales de las pistas", () => {
  const previous = pythonCatalog.map(({ slug, content }) => ({ slug, content: beforePythonProgression(slug, content) }));
  assert.equal(pythonReleaseFingerprint(previous), "971d359632353302fb429d60b7e179a50134b160d2dcf11b28ee887105c9f561");
  for (const [slug, revision] of Object.entries(pythonProgressionHelp)) {
    const exercise = pythonCatalog.find(entry => entry.slug === slug)!.content;
    if (revision.hints) {
      assert.equal(exercise.hints.length, 3, slug);
      assert.match(exercise.hints.join(" "), /¿.+\?/, slug);
      assert.doesNotMatch(exercise.hints.join(" "), /return\s+\w|transformar\(data\)|list\(recorrido\)|data\[indice\]/, slug);
    }
  }
});

// Solo referencias fijas del repositorio. Los recursos alternativos se crean
// en un directorio temporal y nunca se publican como casos del alumno.
test("las cinco variantes de transferencia distinguen decisiones que la salida habitual no demuestra", () => {
  const prompts = [
    [124, /next\(recorrido\)/], [134, /sumara 5/], [139, /tercera línea/],
    [201, /producto acumulado, base y exponente/], [213, /Copia cada pareja/],
  ] as const;
  const fixtures = prompts.map(([step, prompt]) => {
    const { constraints, statement, variants: [variant] } = pythonCatalog[step - 1].content;
    assert.match(exerciseConditions(constraints, variant.statement || statement, "python").join(" "), prompt);
    return variant.solution;
  });
  const runner = `import sys, json, os, tempfile, copy
iterator, rule, lines, power, graph = json.load(sys.stdin)
def load(code, **namespace):
    exec(code, namespace)
    return namespace['solve']

values = [4, 7, 9]
assert load(iterator)(values) == [[4, 7, 9], []]
advanced = iterator.replace('recorrido = iter(data)', 'recorrido = iter(data)\\n    next(recorrido)')
assert load(advanced)(values) == [[7, 9], []]
assert values == [4, 7, 9]

with tempfile.TemporaryDirectory() as folder:
    original = os.getcwd()
    os.chdir(folder)
    sys.path.insert(0, folder)
    try:
        with open('reglas.py', 'w', encoding='utf-8') as f:
            f.write('def transformar(valor): return valor + 5')
        assert load(rule)(3) == 8
        with open('datos.txt', 'w', encoding='utf-8') as f:
            f.write('Sol\\nLuna\\nMar\\n')
        read = load(lines)
        assert [read(i) for i in (0, 1, -1)] == ['Sol', 'Luna', 'Mar']
    finally:
        os.chdir(original)

trace = []
checkpoint = 'trace.append((resultado, base, exponente))'
traced = power.replace('resultado = 1', 'resultado = 1\\n    ' + checkpoint)
traced = traced.replace('exponente //= 2', 'exponente //= 2\\n        ' + checkpoint)
solve = load(traced, trace=trace)
result = solve({'base': 3, 'exponente': 5})
assert result == 243
assert trace == [(1, 3, 5), (3, 9, 2), (3, 81, 1), (243, 6561, 0)]
for product, base, exponent in trace:
    assert product * base ** exponent == result
trace.clear()
assert solve({'base': 3, 'exponente': 0}) == 1 and trace == [(1, 3, 0)]

data = {'n': 4, 'aristas': [[2, 0], [0, 2], [0, 1]]}
before = copy.deepcopy(data)
assert load(graph)(data) == [[1, 2], [0], [0], []]
assert data == before`;
  const result = spawnSync(process.env.PYTHON_BIN ?? "python", ["-c", runner], {
    input: JSON.stringify(fixtures), encoding: "utf8", timeout: 10000,
  });
  assert.equal(result.status, 0, result.stderr || String(result.error));
});
