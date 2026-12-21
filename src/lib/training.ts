import { activeEdition } from "./python-curriculum";
import { logicSlug } from "../../content/python/curriculum/python-logic-curriculum";
import type { Level } from "./types";

type Candidate = {
  id: string; baseId?: string; version: number; family: string; skill: string;
  grade: number; level: Level; requires: string[];
};
export type TrainingApproach = {
  mode: "Resolver" | "Completar" | "Depurar" | "Buscar un contraejemplo" | "Predecir"
    | "Comparar soluciones" | "Descomponer";
  prompt: string;
};
export type Adjustment = "auto" | "easier" | "harder";
export type Practice = {
  challengeId: string; version: number; outcome?: "passed" | "failed" | "assisted";
};

// Una corrección ordinaria sí cuenta como acierto. En una predicción fija,
// después del primer fallo ya se conoce la salida que había que anticipar.
export function practiceOutcome(session: {
  solutionUsed: boolean | null; solvedAt: Date | null; review: boolean;
  attempts: { status: string }[];
}, predicting: boolean): Practice["outcome"] {
  if (session.solutionUsed === null) return;
  const firstFailed = session.attempts[0]?.status === "FAILED";
  if (session.solutionUsed || (predicting && session.solvedAt && (session.review || firstFailed))) return "assisted";
  if (session.solvedAt) return "passed";
  if (firstFailed) return "failed";
}

// El catálogo se proyecta en servidor para una única cuenta y lenguaje.
export function eligibleChallenges<T extends Candidate>(bank: T[], catalog: { slug: string; solved: boolean }[]) {
  if (!activeEdition(catalog)) return [];
  const solved = new Set(catalog.filter(item => item.solved).map(item => item.slug));
  return bank.filter(item => item.requires.length && item.requires.every(id => solved.has(logicSlug(id))));
}

const context = (item: Candidate) => item.baseId ?? item.id;

// Solo parejas editoriales del banco apto. Una variante puede pedir otra decisión.
export function trainingVariant<T extends Candidate>(options: T[], item: T) {
  return options.find(other => other.id !== item.id && context(other) === context(item));
}

function prefer<T>(items: T[], matches: (item: T) => boolean) {
  const preferred = items.filter(matches);
  return preferred.length ? preferred : items;
}

function evidence(history: { item: Candidate; outcome?: Practice["outcome"] }[], grade: number) {
  // De más reciente a más antigua. Una corrección corta la racha de esa decisión.
  const seen = new Set<string>();
  const passed = new Set<string>();
  const failures = new Map<string, number[]>();
  const wins: Candidate[] = [];
  for (const { item, outcome } of history) {
    if (!outcome || outcome === "assisted" || seen.has(context(item))) continue;
    seen.add(context(item));
    if (outcome === "passed") {
      passed.add(item.skill);
      if (item.grade === grade) wins.push(item);
    } else if (item.grade <= 2 && !passed.has(item.skill)) {
      // Fallar una combinación no identifica cuál de sus decisiones falló.
      const grades = failures.get(item.skill) ?? [];
      grades.push(item.grade);
      failures.set(item.skill, grades);
    }
  }
  return { wins, failures };
}

// Dos antecedentes distintos recuperados en contextos diferentes.
function hasBridge(item: Candidate, wins: Candidate[]) {
  const matches = wins.map(win => item.requires.filter(id => win.requires.includes(id)));
  const linked = matches.filter(ids => ids.length > 0);
  return linked.length >= 2 && new Set(linked.flat()).size >= 2;
}

function automaticPool<T extends Candidate>(pool: T[], history: { item: T; outcome?: Practice["outcome"] }[], random: () => number) {
  const last = history[0].item;
  const same = pool.filter(item => item.grade === last.grade);
  if (history[0].outcome === "assisted") {
    const transfer = same.filter(item => item.skill === last.skill && context(item) !== context(last));
    if (transfer.length) return transfer;
  }

  const { wins, failures } = evidence(history, last.grade);
  const reinforce = pool.filter(item => {
    const grades = failures.get(item.skill);
    return grades && grades.length >= 2 && item.grade <= Math.min(...grades, last.grade);
  });
  const higher = pool.filter(item => item.grade === last.grade + 1);
  const combine = higher.filter(item => item.grade === 3 && hasBridge(item, wins));
  const challenge = wins.length >= 2 ? higher.filter(item => !combine.includes(item)) : [];
  // Si se agotó el grado (p. ej. los ocho de estrategia), recuperar una idea
  // anterior antes de entrar en un ciclo de repasos, sin interpretar los fallos.
  const unseen = (item: T) => !history.some(row => row.item.id === item.id);
  const recover = pool.filter(item => item.grade === last.grade - 1 && unseen(item));
  const review = same.length && !same.some(unseen) && recover.length ? recover : same;
  const consolidate = review.filter(item => !reinforce.includes(item));
  const groups = [
    { weight: 40, items: prefer(reinforce, item => item.grade < last.grade) },
    { weight: 30, items: prefer(consolidate, item => !history.some(row => row.item.skill === item.skill)) },
    { weight: 20, items: combine },
    { weight: 10, items: challenge },
  ].filter(group => group.items.length);
  if (!groups.length) return higher.length ? higher : pool;
  let ticket = random() * groups.reduce((sum, group) => sum + group.weight, 0);
  for (const group of groups) {
    ticket -= group.weight;
    if (ticket < 0) return group.items;
  }
  return groups[groups.length - 1].items;
}

export function chooseChallenge<T extends Candidate>(
  bank: T[], recent: Practice[], adjustment: Adjustment, random = Math.random,
) {
  const history = recent.flatMap(({ challengeId, version, outcome }) => {
    const item = bank.find(entry => entry.id === challengeId && entry.version === version);
    return item ? [{ item, outcome }] : [];
  });
  const last = history[0]?.item;
  const near = history.slice(0, 3);
  let pool: T[];
  if (!last) {
    if (adjustment !== "auto") return null;
    const first = Math.min(...bank.map(item => item.grade));
    pool = bank.filter(item => item.grade === first);
  } else if (adjustment !== "auto") {
    const grade = last.grade + (adjustment === "harder" ? 1 : -1);
    pool = bank.filter(item => item.grade === grade);
    pool = prefer(pool, item => item.skill === last.skill);
    pool = prefer(pool, item => item.level === last.level);
  } else {
    const others = bank.filter(item => item.id !== last.id && Math.abs(item.grade - last.grade) <= 1);
    if (!others.length) return last;
    pool = automaticPool(others, history, random);
  }
  if (!pool.length) return null;
  pool = prefer(pool, item => !near.some(row => row.item.id === item.id));
  pool = prefer(pool, item => !near.some(row => context(row.item) === context(item)));
  pool = prefer(pool, item => !history.some(row => row.item.id === item.id));
  pool = prefer(pool, item => !near.some(row => row.item.family === item.family));
  const pick = <U>(items: U[]) => items[Math.floor(random() * items.length)];
  const family = pick([...new Set(pool.map(item => item.family))]);
  return pick(pool.filter(item => item.family === family));
}
