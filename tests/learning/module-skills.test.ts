import test from "node:test";
import assert from "node:assert/strict";
import { moduleSkills } from "../../src/lib/skill-map";
import { consolidation } from "../../src/lib/consolidation";
import { pythonCurriculumUnits } from "../../src/lib/python-curriculum";
import { modulesForPath } from "../../src/lib/learning-modules";
import type { ExerciseCard } from "../../src/lib/types";

test("cada módulo de Python tiene un reto de cierre propio", () => {
  assert.deepEqual(Object.keys(consolidation), pythonCurriculumUnits.map(unit => unit.slug));
  assert.equal(new Set(Object.values(consolidation)).size, 57);
});

test("el mapa omite módulos sin publicar, prioriza un borrador y conserva la opción de repasar", () => {
  const modules = modulesForPath("desde-cero", "python");
  const catalog = modules[0].slugs.map(slug => ({ slug, solved: false, started: false } as ExerciseCard));
  const current = () => moduleSkills(modules, catalog);
  assert.equal(current().length, 1);
  assert.equal(current()[0].state, "Pendiente");
  catalog[1].started = true;
  assert.equal(current()[0].target, catalog[1]);
  assert.equal(current()[0].state, "En curso");
  catalog.forEach(item => { item.solved = true; });
  assert.equal(current()[0].state, "Practicado");
  assert.equal(current()[0].target, catalog.at(-1));
});
