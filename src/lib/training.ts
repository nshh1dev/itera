import { levels, type Level } from "./types";

type Candidate = {
  id: string; baseId?: string; version: number; family: string;
  grade: number; level: Level; approach?: TrainingApproach;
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

export const modes = ["Resolver", "Completar", "Depurar", "Predecir", "Buscar un contraejemplo", "Comparar soluciones", "Descomponer"] as const;
export const topics: Record<string, string> = {
  agrupacion: "Agrupación", arboles: "Árboles", busqueda: "Búsqueda", caminos: "Caminos", cantidades: "Cantidades",
  copias: "Copias", decisiones: "Decisiones", elecciones: "Elecciones", estado: "Estado", extremos: "Extremos",
  fronteras: "Fronteras", funciones: "Funciones", mapas: "Mapas", orden: "Orden", parejas: "Parejas",
  presencia: "Presencia", pruebas: "Pruebas", rachas: "Rachas", recursion: "Recursión", redes: "Redes",
  registros: "Registros", repeticion: "Repetición", representacion: "Representación", reservas: "Reservas",
  secuencias: "Secuencias", seleccion: "Selección", texto: "Texto", tramos: "Tramos", turnos: "Turnos",
};
export type Filters = { level: Level | ""; family: string; mode: TrainingApproach["mode"] | "" };
export const allChallenges: Filters = { level: "", family: "", mode: "" };
export type ChallengeRef = Pick<Practice, "challengeId" | "version">;
export type DrawSource = { userId: string; current: string | null };

const context = (item: Candidate) => item.baseId ?? item.id;
const same = (item: Candidate, ref: ChallengeRef) => item.id === ref.challengeId && item.version === ref.version;
export function trainingVariant<T extends Candidate>(options: T[], item: T) {
  return options.find(other => other.id !== item.id && context(other) === context(item));
}

export function matchesFilters(item: Candidate, filters: Filters) {
  return (!filters.level || filters.level === item.level) && (!filters.family || filters.family === item.family)
    && (!filters.mode || filters.mode === (item.approach?.mode ?? "Resolver"));
}

function prefer<T>(items: T[], matches: (item: T) => boolean) {
  const preferred = items.filter(matches);
  return preferred.length ? preferred : items;
}

// El nivel curricular ordena los conocimientos. Dentro de cada nivel se puede
// ajustar el grado de la decisión sin salirse de los filtros elegidos.
function difficulty(item: Candidate) {
  return levels.indexOf(item.level) * 10 + item.grade;
}

export function drawChallenge<T extends Candidate>(bank: T[], filters: Filters, current: T | undefined,
  history: ChallengeRef[], proposals: ChallengeRef[], adjustment: Adjustment, random = Math.random) {
  let pool = bank.filter(item => matchesFilters(item, filters));
  // La disponibilidad describe los filtros, incluso al pedir un ajuste puntual.
  const count = pool.length;
  const contexts = new Set(pool.map(context)).size;
  if (adjustment !== "auto") {
    const from = proposals.length ? bank.find(item => same(item, proposals[0])) : current;
    if (!from) return { item: null, count, contexts, review: false };
    const distance = (item: T) => (difficulty(item) - difficulty(from)) * (adjustment === "harder" ? 1 : -1);
    pool = pool.filter(item => distance(item) > 0);
    const closest = Math.min(...pool.map(distance));
    pool = pool.filter(item => distance(item) === closest);
  }
  if (!pool.length) return { item: null, count, contexts, review: false };

  // Una propuesta descartada solo afecta a esta ronda. El historial contiene
  // una entrada por identidad y versión, de la más reciente a la más antigua.
  const active = current && { challengeId: current.id, version: current.version };
  const recent = [...proposals, ...(active ? [active] : []), ...history];
  const seen = (item: T) => history.some(ref => same(item, ref)) || !!active && same(item, active);
  if (active) pool = prefer(pool, item => !same(item, active));
  // Con dos opciones, «Otro reto» también debe alternar si solo una es nueva.
  if (proposals.length) pool = prefer(pool, item => !same(item, proposals[0]));
  pool = prefer(pool, item => !proposals.some(ref => same(item, ref)));
  pool = prefer(pool, item => !seen(item));
  const near: T[] = [];
  for (const ref of recent) {
    const match = bank.find(item => same(item, ref));
    if (match && !near.includes(match)) near.push(match);
    if (near.length === 3) break;
  }
  pool = prefer(pool, item => item !== near[0]);
  pool = prefer(pool, item => !near.includes(item));
  pool = prefer(pool, item => !near.some(other => context(other) === context(item)));
  pool = prefer(pool, item => item.family !== near[0]?.family);
  pool = prefer(pool, item => !near.some(other => item.family === other.family));

  const pick = <U>(items: U[]) => items[Math.floor(random() * items.length)];
  const family = pick([...new Set(pool.map(item => item.family))]);
  const item = pick(pool.filter(item => item.family === family));
  return { item, count, contexts, review: seen(item) };
}
