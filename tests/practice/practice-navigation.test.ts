import { test } from "node:test";
import assert from "node:assert/strict";
import { activePathExercise, exerciseState, nextPractice, relatedExercise, sortExercises, type PracticeEntry } from "../../src/lib/practice-navigation";
import type { ExerciseCard } from "../../src/lib/types";
import { logicSlugs } from "../../content/python/curriculum/python-logic-curriculum";
import { afterPassing, nextExerciseSlug, previousExerciseSlug } from "../../src/lib/learning-paths";
import { catalogSuffix, exerciseHref } from "../../src/lib/path-navigation";

const exercise = (id: string, order: number, extra: Partial<ExerciseCard> = {}): ExerciseCard => ({ id, slug: id, title: id, description: "", category: "Fundamentos", level: "INITIATION", order, minutes: 5, runtimeMode: "FUNCTION", solved: false, started: false, solvedOther: false, ...extra });
test("el retorno al catálogo conserva solo filtros, búsqueda y página sin inyectar ruta ni repaso", () => {
  const filters = { q: "árbol &ruta=otra", nivel: "BEGINNER", categoria: "Texto y números", estado: "pendientes", orden: "duracion", pagina: "2" };
  const suffix = catalogSuffix({ ...filters, volver: "//externo", repaso: "1", ruta: "otra", lenguaje: "typescript" });
  const target = new URL(exerciseHref("reto", "python") + suffix, "http://localhost");
  assert.deepEqual(Object.fromEntries(target.searchParams), { lenguaje: "python", ...filters });
  assert.equal(catalogSuffix({ pagina: "1", orden: "curricular", q: " ", categoria: ["a", "b"] }), "");
  assert.equal(catalogSuffix({ pagina: "-2", ruta: "otra", q: "x".repeat(150) }), `&q=${"x".repeat(100)}`);
});

test("los estados distinguen borradores e intentos de la finalización", () => {
  assert.equal(exerciseState(exercise("a", 0)), "Sin empezar");
  assert.equal(exerciseState(exercise("a", 0, { started: true })), "En progreso");
  assert.equal(exerciseState(exercise("a", 0, { started: true, solved: true })), "Resuelto");
});
test("Rutas salta resueltos, retoma el último pendiente iniciado y conserva el orden al completar", () => {
  const entries = [
    exercise("a", 0, { solved: true, started: true, lastActivityAt: "2026-10-23" }),
    exercise("b", 1),
    exercise("c", 2, { started: true, lastActivityAt: "2026-10-21" }),
    exercise("d", 3, { started: true, lastActivityAt: "2026-10-22" }),
  ];
  for (const index of [3, 2, 1]) {
    assert.equal(activePathExercise(entries), entries[index]);
    entries[index].solved = true;
  }
  assert.equal(activePathExercise(entries), undefined);
  assert.equal(activePathExercise([]), undefined);
});
test("retomar considera todos los pendientes y prioriza la actividad, no la preferencia", () => {
  const entries: PracticeEntry[] = [
    { exercise: exercise("a", 0, { started: true }), language: "python", date: "2026-10-19" },
    { exercise: exercise("b", 1, { started: true }), language: "javascript", date: "2026-10-20", pathSlug: "ruta" },
    { exercise: exercise("c", 2, { started: true, solved: true }), language: "python", date: "2026-10-21" },
  ];
  const next = nextPractice(entries, "python");
  assert.equal(next?.exercise.id, "b");
  assert.equal(next?.language, "javascript");
  assert.equal(next?.pathSlug, "ruta");
  assert.equal(next?.resume, true);
});
test("una visita sin código ni intentos no cuenta como ejercicio iniciado", () => {
  const next = nextPractice([{ exercise: exercise("a", 0), language: "python", date: "2026-10-20" }], "python");
  assert.equal(next?.resume, false);
});
test("al completar se continúa dentro de la ruta, sin saltar a otra", () => {
  const entries: PracticeEntry[] = [
    { exercise: exercise("libre", 0), language: "python", routes: [] },
    { exercise: exercise("a", 1, { solved: true }), language: "python", routes: ["ruta"], pathSlug: "ruta", date: "2026-10-20" },
    { exercise: exercise("b", 2), language: "python", routes: ["ruta"] },
  ];
  assert.equal(nextPractice(entries, "python")?.exercise.id, "b");
  assert.equal(nextPractice(entries, "python")?.pathSlug, "ruta");
});
test("una cuenta nueva comienza por el primer ejercicio en su lenguaje", () => {
  const entries: PracticeEntry[] = [{ exercise: exercise("a", 0), language: "python" }, { exercise: exercise("a", 0), language: "typescript" }];
  assert.equal(nextPractice(entries, "typescript")?.exercise.id, "a");
  assert.equal(nextPractice(entries, "typescript")?.language, "typescript");
  assert.equal(nextPractice([], "python"), undefined);
});
test("práctica libre recomienda por categoría y nivel sin repetir resueltos", () => {
  const current = exercise("a", 0);
  const items = [current, exercise("b", 1, { solved: true }), exercise("c", 2, { category: "Grafos" }), exercise("d", 3)];
  assert.equal(relatedExercise(items, current)?.id, "d");
  assert.equal(relatedExercise([current], current), undefined);
});
test("las flechas siguen la secuencia aunque el contiguo esté resuelto o cambie de categoría", () => {
  const items = [exercise("a", 0), exercise("b", 1, { solved: true, category: "Listas" }), exercise("c", 2)];
  const sequence = items.map(item => item.slug);
  assert.equal(nextExerciseSlug("a", sequence), "b");
  assert.equal(previousExerciseSlug("b", sequence), "a");
  assert.equal(nextExerciseSlug("c", sequence), undefined);
  assert.equal(previousExerciseSlug("a", sequence), undefined);
  assert.equal(nextExerciseSlug("retirado", sequence), undefined);
});
test("el aprobado salta resueltos, recupera huecos y respeta el origen sin alterar las flechas", () => {
  const items = [exercise("a", 0), exercise("b", 1, { solved: true }), exercise("c", 2), exercise("extra", 3)];
  const sequence = ["a", "b", "c"];
  assert.equal(afterPassing("a", sequence, items, "python", "ruta")?.href, "/ejercicios/c?lenguaje=python&ruta=ruta");
  assert.equal(afterPassing("c", sequence, items, "python", undefined, "&pagina=2")?.href, "/ejercicios/a?lenguaje=python&pagina=2");
  items[0].solved = true;
  assert.equal(afterPassing("c", sequence, items, "python", "ruta"), undefined);
  assert.equal(nextExerciseSlug("a", sequence), "b");
});

test("el cierre cuenta las fichas de las cuatro rutas y no confunde el último paso con completar", () => {
  const catalog = logicSlugs.map((slug, index) => exercise(slug, index, { solved: index > 0 && index < 194 }));
  catalog.push(exercise("extra", 295));
  const current = logicSlugs[194];
  const next = () => afterPassing(current, catalog.map(entry => entry.slug), catalog, "python");
  assert.equal(next()?.href, exerciseHref("extra", "python"));
  assert.equal(afterPassing(current, logicSlugs, catalog, "python")?.href, exerciseHref(logicSlugs[0], "python"));
  catalog[0].solved = true;
  assert.match(next()!.label, /Recorrido principal completado/);
  for (const entry of catalog.slice(194, 294)) entry.solved = true;
  assert.match(afterPassing(logicSlugs[294], logicSlugs, catalog, "python")!.label, /Cuatro rutas completadas/);
});

test("la continuación libre prioriza orden curricular, no similitud de categoría", () => {
  const entries: PracticeEntry[] = [
    { exercise: exercise("a", 0, { solved: true }), language: "python", date: "2026-10-20" },
    { exercise: exercise("b", 1, { category: "Listas" }), language: "python" },
    { exercise: exercise("c", 2), language: "python" },
  ];
  assert.equal(nextPractice(entries, "python")?.exercise.id, "b");
});
test("los órdenes son estables y no modifican el catálogo compartido", () => {
  const items = [exercise("a", 0, { level: "ADVANCED", minutes: 20 }), exercise("b", 1), exercise("c", 2)];
  assert.deepEqual(sortExercises(items, "curricular").map(item => item.id), ["a", "b", "c"]);
  assert.deepEqual(sortExercises(items, "dificultad").map(item => item.id), ["b", "c", "a"]);
  assert.deepEqual(sortExercises(items, "duracion").map(item => item.id), ["b", "c", "a"]);
  assert.equal(items[0].id, "a");
});
