import test from "node:test";
import assert from "node:assert/strict";
import { journalKey, journalSummary } from "../../src/lib/practice-journal";

test("el diario cuenta una vez cada día local y separa sesiones al llegar a media hora", () => {
  const today = new Date(2026, 0, 5, 11);
  const entries = [0, 5, 34, 64, 1440].map((minutes, i) => ({
    at: new Date(today.getTime() - minutes * 60000).toISOString(), slug: i < 2 ? "a" : "b", passed: i === 1 || i === 3,
  }));
  const summary = journalSummary(entries, today);
  assert.equal(summary.days.length, 28);
  assert.equal(summary.active, 1);
  assert.equal(summary.attempts, 3);
  assert.equal(summary.days[20].count, 1);
  assert.equal(summary.days[21].count, 4);
  assert.deepEqual(summary.session, [{ slug: "a", passed: true }, { slug: "b", passed: false }]);
  assert.equal(journalSummary([], today).attempts, 0);
});

test("las notas se separan por cuenta, ejercicio y lenguaje y no comparten la clave de la meta", () => {
  const keys = [journalKey("a", "python", "b"), journalKey("b", "python", "b"), journalKey("a", "python", "c"),
    journalKey("a", "python"), journalKey("a", "javascript", "b")];
  assert.equal(new Set(keys).size, keys.length);
});
