import { levels, levelNames } from "../src/lib/types";
import { uniqueHelp } from "../src/lib/learning-help";

// Lectura de fuentes, sin base de datos, ejecución de código ni escrituras.
import { editions } from "../content/python/exercises/python-logic-edition";
import { validateMaterials } from "../prisma/python-material";
import { inspectPythonTransition, requireReviewed } from "../prisma/python-transition";

function pythonExercises() {
  const { sources, release } = editions.at(-1)!;
  requireReviewed(inspectPythonTransition(release, sources, [], editions.slice(0, -1)));
  validateMaterials(editions);
  const exercises = sources.map(({ slug, content }) => {
    const variant = content.variants[0];
    return { ...content, slug, statement: variant.statement || content.statement, tests: variant.tests };
  });
  console.log("Python · edición de lógica");
  for (const level of levels) {
    const group = exercises.filter(exercise => exercise.level === level);
    const cases = group.flatMap(exercise => exercise.tests);
    const visible = cases.filter(item => item.visible);
    const missing: string[] = [];
    const helpCounts = new Map<string, number>();
    for (const exercise of group) {
      const errors = uniqueHelp(exercise.commonErrors, exercise.hints);
      if (!errors.length) missing.push(exercise.slug);
      else {
        const key = JSON.stringify(errors);
        helpCounts.set(key, (helpCounts.get(key) ?? 0) + 1);
      }
    }
    const repeated = [...helpCounts.values()].reduce((total, count) => total + (count > 1 ? count : 0), 0);
    console.log(`${levelNames[level]}: ${group.length} ejercicios; ${visible.length} ejemplos y ${cases.length - visible.length} casos ocultos.`);
    console.log(`  Ayudas para revisar: ${missing.length} sin errores comunes; ${repeated} con una lista de errores repetida en el nivel.`);
    if (missing.length) console.log(`  Sin errores comunes: ${missing.join(", ")}`);
  }
  return exercises;
}

const args = process.argv.slice(2);
if (args.length > 1 || (args.length && args[0] !== "--python")) throw new Error("Uso: npm run content:audit -- [--python]");
const exercises = pythonExercises();
let issues = 0;
let withoutExampleNotes = 0;
for (const exercise of exercises) {
  const pairs = exercise.tests.map(test => JSON.stringify([test.input, test.expected]));
  const fixed = exercise.runtimeMode === "PROGRAM" && exercise.tests.every(test => test.input === "");
  const errors: string[] = [];
  if (new Set(pairs).size !== pairs.length) errors.push("casos duplicados");
  if (!fixed && new Set(exercise.tests.map(test => JSON.stringify(test.expected))).size < 2) errors.push("todas las respuestas son iguales");
  if (!fixed && !exercise.tests.some(test => !test.visible)) errors.push("sin prueba oculta");
  if (exercise.tests.length > 10) errors.push("más de diez casos");
  if (exercise.tests.some(test => test.visible && !test.explanation?.trim())) {
    // En lógica el ejemplo trabajado pertenece a la teoría de la ficha, no a cada caso.
    withoutExampleNotes++;
  }
  if (!exercise.theory?.trim()) errors.push("sin teoría de la ficha");
  if (exercise.activityType === "PRACTICE" && /la plantilla (?:ya |prepara|devuelve|añade)|(?:corrige|completa|modifica) (?:la|el)/i.test(exercise.statement)) {
    console.log(`${exercise.slug}: revisar si la plantilla guía la resolución (aviso editorial).`);
  }
  if (errors.length) { issues++; console.log(`${exercise.slug}: ${errors.join("; ")}`); }
}
if (withoutExampleNotes) console.log(`${withoutExampleNotes} fichas con ejemplos sin explicación individual. Revisar el ejemplo de la teoría (aviso editorial).`);
console.log(`${exercises.length} ejercicios; ${exercises.filter(exercise => exercise.conceptRule).length} con comprobación conceptual; ${issues} errores de validación.`);
console.log("La auditoría automática no demuestra comprensión, calidad del enunciado ni complejidad del algoritmo. Requiere revisión editorial y pruebas de referencias/plantillas.");
if (issues) process.exitCode = 1;
