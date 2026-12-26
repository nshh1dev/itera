import assert from "node:assert/strict";
import test from "node:test";
import { blank, draw, initial, pending, preview, record, session, type Lesson } from "../../src/app/prototipo/model";

const lesson: Lesson = {
  id: "A01.1", title: "Muestra", task: "Revisar el segundo aviso", minutes: 1,
  starter: 'print("listo")\nprint("volver")', examples: [{ input: "", output: "listo\nsalir" }],
  theory: "", hints: ["Revisa el segundo aviso."], commonError: "", exitQuestion: "",
};

test("la simulación no evalúa expresiones ni concede progreso por una incidencia o un ejemplo", () => {
  const original = preview(lesson, blank, "public", false);
  assert.match(original.message, /Línea 2:.*volver.*salir/);
  const unsupported = preview(lesson, { ...blank, code: "print(variable)" }, "public", false);
  assert.equal(unsupported.kind, "unsupported");
  const correct = { ...blank, code: "print('listo')\nprint('salir')" };
  for (const response of [unsupported, preview(lesson, correct, "public", true), preview(lesson, correct, "offline", false)]) {
    const work = record(correct, response);
    assert.equal(work.solved, false);
    assert.equal(work.attempts, 0);
  }
  const passed = record(correct, preview(lesson, correct, "public", false));
  const later = record({ ...passed, help: true }, original);
  assert.equal(later.solved, true);
  assert.equal(later.solvedWithHelp, false);
  assert.deepEqual([later.errors, later.attempts], [1, 2]);
});

test("el pendiente salta resueltos, vuelve a los anteriores y distingue el final", () => {
  const solved = { ...blank, solved: true };
  const state = { ...initial, work: { "A01.2": solved, "B10.3": solved } };
  assert.equal(pending(state, "A01.1"), "B10.2");
  assert.equal(pending(state, "B10.2"), "A01.1");
  assert.equal(pending({ ...initial, work: { ...state.work, "A01.1": solved, "B10.2": solved } }), undefined);
});

test("el guion separa la variante y respeta filtros incluso cuando no hay otra opción", () => {
  assert.equal(draw(initial).next, "T77");
  const state = session.parse({ ...initial, recent: ["T77"] });
  assert.equal(draw(state).next, "T77-ambas");
  const easy = { level: "Iniciación", topic: "", mode: "" };
  assert.equal(draw(state, easy).next, "T81");
  assert.equal(draw(state, { ...easy, topic: "Redes" }).count, 0);
  state.recent.unshift("T77-ambas", "T81");
  assert.deepEqual(draw(state), { next: "T77", repeat: true, count: 3 });
  assert.deepEqual(draw(state, easy), { next: "T81", repeat: true, count: 1 });
});
