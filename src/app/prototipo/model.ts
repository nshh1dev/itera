import { z } from "zod";

export const steps = ["A01.1", "A01.2", "B10.2", "B10.3"] as const;
export const bank = ["T77", "T77-ambas", "T81"] as const;
export const ids = [...steps, ...bank] as const;
export type Step = typeof steps[number];
export type Challenge = typeof bank[number];
export type Id = typeof ids[number];
export const training = (id: Id): id is Challenge => id.startsWith("T");

export const modules = [
  { name: "Desde cero", topic: "Secuencias", steps: steps.slice(0, 2) },
  { name: "Construye tus bases", topic: "Cambios de estado", steps: steps.slice(2) },
];
export const skills: Record<Id, string> = {
  "A01.1": "Corregir un mensaje", "A01.2": "Ordenar instrucciones",
  "B10.2": "Detectar un cambio", "B10.3": "Reconocer un inicio",
  T77: "Distinguir la primera llegada", "T77-ambas": "Combinar tiempos de llegada", T81: "Corregir un mensaje",
};
export function tags(id: Id) {
  if (id === "T81" || id.startsWith("A")) return { level: "Iniciación", topic: "Secuencias", mode: "Corregir" };
  if (training(id)) return { level: "Avanzado", topic: "Redes", mode: "Resolver" };
  return { level: "Principiante", topic: "Cambios de estado", mode: id === "B10.2" ? "Corregir" : "Resolver" };
}

// Solo la proyección pública de la muestra; no hay contrato con el juez.
export type Lesson = {
  id: Id; title: string; task: string; starter: string; minutes: number;
  examples: { input: string; output: string }[];
  theory: string; hints: string[]; commonError: string; exitQuestion: string;
};
export type Lessons = Record<Id, Lesson>;

const result = z.object({
  kind: z.enum(["correct", "different", "syntax", "offline", "unsupported"]),
  message: z.string(), detail: z.string(), example: z.boolean(),
});
export type Result = z.infer<typeof result>;
const work = z.object({
  code: z.string().optional(), output: z.string().optional(), result: result.optional(),
  attempts: z.number(), errors: z.number(), solved: z.boolean(), help: z.boolean(),
  solvedWithHelp: z.boolean().optional(), favorite: z.boolean(), openedAt: z.number().nonnegative().max(8.64e15).nullish().catch(undefined),
});
export type Work = z.infer<typeof work>;
export const blank: Work = { attempts: 0, errors: 0, solved: false, help: false, favorite: false };
const filters = z.object({ level: z.string(), topic: z.string(), mode: z.string() });
export type Filters = z.infer<typeof filters>;
export const all: Filters = { level: "", topic: "", mode: "" };
export const session = z.object({
  work: z.partialRecord(z.enum(ids), work), recent: z.array(z.enum(bank)),
  suggestions: z.array(z.enum(bank)).optional(), filters, route: z.enum(steps).optional(),
  dark: z.boolean(), muted: z.boolean().default(false), simple: z.boolean(), size: z.number(),
}).transform(state => {
  // Antes solo se guardaba el último paso abierto si no había borrador.
  // null = visita sin fecha, incluso después de cambiar de paso.
  const { route, work } = state;
  if (route && work[route]?.openedAt === undefined) {
    work[route] = { ...blank, ...work[route], openedAt: null };
  }
  return state;
});
export type Session = z.infer<typeof session>;
export const initial: Session = { work: {}, recent: [], filters: all, dark: false, muted: false, simple: false, size: 16 };

// Una propuesta vista no es un reto abierto. Las pestañas de la primera
// revisión solo tienen `recent`: conservamos su orden y sus borradores.
export const proposals = (state: Session) => state.suggestions ?? state.recent;
export const proposed = (state: Session) => proposals(state)[0] ?? bank[0];

export function choose(state: Session, id: Challenge, open = false): Session {
  const first = (list: Challenge[]) => [id, ...list.filter(item => item !== id)];
  return { ...state, suggestions: first(proposals(state)), recent: open ? first(state.recent) : state.recent };
}

export function openLesson(state: Session, id: Id, openedAt: number): Session {
  const work = { ...state.work, [id]: { ...(state.work[id] ?? blank), openedAt } };
  return { ...(training(id) ? choose(state, id, true) : { ...state, route: id }), work };
}

// Las primeras muestras no guardaban fechas. Conservamos los retos abiertos
// y las huellas del taller, pero una estrella por sí sola no es una visita.
export function visits(state: Session): Id[] {
  const routes = steps.filter(id => {
    const work = state.work[id];
    return work?.openedAt !== undefined || work?.code !== undefined ||
      work?.output !== undefined || work?.attempts || work?.result || work?.help;
  });
  const time = (id: Id) => state.work[id]?.openedAt ?? 0;
  return [...state.recent, ...routes].sort((a, b) => time(b) - time(a));
}

export function pending(state: Session, after?: Step) {
  const start = after ? steps.indexOf(after) + 1 : 0;
  return [...steps.slice(start), ...steps.slice(0, start)].find(id => !state.work[id]?.solved);
}

export function matches(id: Challenge, filters: Filters) {
  const { level, topic, mode } = tags(id);
  return (!filters.level || filters.level === level) && (!filters.topic || filters.topic === topic) && (!filters.mode || filters.mode === mode);
}

// Sorteo guionizado: primera visita a T77, después su variante. Al agotar
// la muestra, se propone el menos reciente de los que cumplen los filtros.
export function draw(state: Session, filters = state.filters) {
  const options = bank.filter(id => matches(id, filters));
  const seen = proposals(state);
  const fresh = options.find(id => !seen.includes(id));
  const next = fresh ?? seen.findLast(id => options.includes(id));
  return { next, repeat: !!next && !fresh, count: options.length };
}

export type Scenario = "public" | "syntax" | "offline";
export function preview(lesson: Lesson, work: Work, scenario: Scenario, example: boolean): Result {
  const response = (kind: Result["kind"], message: string, detail: string) => ({ kind, message, detail, example });
  if (scenario === "offline") return response("offline", "Se interrumpió la comprobación", "No cuenta como intento. Conservas tu código. Vuelve a comprobarlo.");
  if (scenario === "syntax") return response("syntax", "Error de sintaxis simulado", "El programa no llegó a producir una respuesta. Revisa que cada paréntesis tenga su cierre.");
  const expected = lesson.examples[0].output;
  if (lesson.id.startsWith("A") || lesson.id === "T81") {
    // Maqueta de las señales, no un intérprete. No juzgar otras soluciones.
    const lines = (work.code ?? lesson.starter).split(/\r?\n/).filter(line => line.trim());
    const messages = lines.map(line => /^\s*print\s*\(\s*(["'])([^"'\\]*)\1\s*\)\s*$/.exec(line)?.[2]);
    if (messages.includes(undefined)) return response("unsupported", "La maqueta solo reconoce avisos simples", 'Usa un print("texto") por línea. No se ejecutó Python ni se registró un intento.');
    const wanted = expected.split("\n");
    for (let i = 0; i < Math.max(messages.length, wanted.length); i++) {
      if (messages[i] !== wanted[i]) return response("different", `Línea ${i + 1}: aparece «${messages[i] ?? "sin aviso"}» y se esperaba «${wanted[i] ?? "sin aviso"}»`, lesson.hints[0]);
    }
  } else {
    const value = work.output ?? (training(lesson.id) ? "-1" : "0");
    if (value !== expected) return response("different", `Primer ejemplo: has indicado ${value || "una salida vacía"} y se esperaba ${expected}`, lesson.hints[0]);
  }
  return response("correct", example ? "El ejemplo coincide" : "¡Reto superado!", example ? "Probar no suma progreso. Comprueba tu solución para avanzar." : skills[lesson.id]);
}

export function record(work: Work, result: Result): Work {
  if (result.kind === "offline" || result.kind === "unsupported" || result.example) return { ...work, result };
  const passed = result.kind === "correct";
  return {
    ...work, result, attempts: work.attempts + 1, errors: work.errors + Number(!passed),
    solved: work.solved || passed, solvedWithHelp: work.solvedWithHelp ?? (passed ? work.help : undefined),
  };
}
