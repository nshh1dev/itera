import { activeEdition } from "./python-curriculum";
import { logicSlug } from "./python-logic-curriculum";
import { levels, type Level } from "./types";

type Candidate = {
  id: string; family: string; grade: number; level: Level; requires: string[];
};
export type Adjustment = "auto" | "easier" | "harder";

// El catálogo se proyecta en servidor para una única cuenta y lenguaje.
export function eligibleChallenges<T extends Candidate>(bank: T[], catalog: { slug: string; solved: boolean }[]) {
  if (!activeEdition(catalog)) return [];
  const solved = new Set(catalog.filter(item => item.solved).map(item => item.slug));
  return bank.filter(item => item.requires.length && item.requires.every(id => solved.has(logicSlug(id))));
}

export function chooseChallenge<T extends Candidate>(
  bank: T[], recent: string[], adjustment: Adjustment, random = Math.random,
) {
  const last = bank.find(item => item.id === recent[0]);
  let pool = bank;
  if (last) {
    // El piloto no cubre todos los grados de cada nivel. Tomar los vecinos
    // disponibles evita encerrar el sorteo en un solo nivel para siempre.
    const score = (item: Candidate) => levels.indexOf(item.level) * 4 + item.grade;
    const ranks = [...new Set(bank.map(score))].sort((a, b) => a - b);
    const distance = (item: Candidate) => ranks.indexOf(score(item)) - ranks.indexOf(score(last));
    const others = bank.filter(item => item.id !== last.id);
    if (adjustment === "auto") {
      if (others.length) pool = others.filter(item => Math.abs(distance(item)) <= 1);
    } else {
      const direction = adjustment === "harder" ? 1 : -1;
      pool = others.filter(item => distance(item) === direction);
    }
  }
  if (!pool.length) return null;
  const fresh = pool.filter(item => !recent.slice(0, 3).includes(item.id));
  if (fresh.length) pool = fresh;
  const different = pool.filter(item => item.family !== last?.family);
  if (different.length) pool = different;
  const pick = <U>(items: U[]) => items[Math.floor(random() * items.length)];
  const family = pick([...new Set(pool.map(item => item.family))]);
  return pick(pool.filter(item => item.family === family));
}
