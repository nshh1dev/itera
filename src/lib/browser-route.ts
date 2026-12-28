import type { Activity } from "./browser-work";
import type { Contract } from "./evaluation";
import type { RuntimeMode } from "./types";

// Dos fichas públicas de ensayo, con identidad propia. Ninguna pertenece a
// la edición instalada ni acredita una actividad del catálogo.
export type BrowserLesson = {
  slug: string; title: string; objective: string; mode: RuntimeMode;
  starter: string; statement: string; theory: string; example: string;
  hints: string[]; mistake: string; cases: [number, number, string][];
};

export const lessons: BrowserLesson[] = [
  {
    slug: "pares-de-botas", title: "Botas para la excursión", mode: "PROGRAM",
    objective: "Calcular una cantidad de objetos a partir del número de pares.",
    starter: "pares = int(input())\nprint(pares)\n",
    statement: "Cada par tiene dos botas. En el almacén te dicen cuántos pares hay. Muestra el total de botas.\n\nAntes de resolver\nSi llega otro par, ¿cuántas botas se suman?\n\nEntrada\nUn número entero de 0 a 100. La primera línea ya lo guarda en `pares`.\n\nTu tarea\nCambia solo el cálculo dentro de `print(...)`. Usa `pares`, enteros y los signos +, - o *. Muestra solo el total.",
    theory: "Un grupo puede contener varios objetos. Si cada caja tiene tres lápices, cuatro cajas contienen doce lápices. En Python el signo * multiplica. print muestra el resultado.",
    example: "cajas = 4\nprint(cajas * 3)",
    hints: ["Cuenta por separado las botas izquierdas y las derechas.", "Por cada par hay una bota de cada lado.", "Con tres pares, ¿obtienes seis? Comprueba también que con cero obtienes cero."],
    mistake: "Mostrar el número de pares deja fuera la mitad de las botas cuando hay al menos un par.",
    cases: [[3, 6, "Tres botas izquierdas y tres derechas."], [0, 0, "Sin pares, el almacén está vacío."], [1, 2, "Un solo par ya contiene dos botas."]],
  },
  {
    slug: "plazas-del-refugio", title: "Plazas en el refugio", mode: "FUNCTION",
    objective: "Devolver un total para que otra parte del programa pueda usarlo.",
    starter: "def solve(literas):\n    return literas\n",
    statement: "Cada litera tiene dos plazas. El refugio necesita que la función `solve` devuelva el número total de plazas.\n\nAntes de resolver\n¿Qué recibiría el refugio si solo mostraras el total en pantalla?\n\nEntrada y resultado\nEl parámetro `literas` recibe un entero de 0 a 100. Conserva la primera línea y la sangría. Completa el cálculo después de `return` con `literas`, enteros y los signos +, - o *. Devuelve un entero.",
    theory: "Una función recibe un dato como parámetro. return entrega la respuesta al programa que la llamó. print solo escribe en pantalla. Por ejemplo, una mesa con cuatro asientos aporta cuatro plazas.",
    example: "def plazas(mesas):\n    return mesas * 4",
    hints: ["Piensa en la plaza de arriba y la de abajo.", "Se repite la relación entre pares y botas. Esta vez el total debe salir de la función.", "Con cuatro literas, ¿la función entrega el entero ocho o solo lo muestra?"],
    mistake: "Si solo usas print, verás la cuenta en pantalla pero la función devolverá None.",
    cases: [[4, 8, "Hay cuatro plazas arriba y cuatro abajo."], [1, 2, "Una litera tiene dos plazas."], [0, 0, "Sin literas, no hay plazas."]],
  },
];

export function lessonRef(lesson: BrowserLesson): Activity {
  return { edition: "excursion-v1", activity: lesson.slug, version: 1, mode: "route", session: null, variant: "python" };
}

export const lessonHref = (lesson: BrowserLesson) => "/ejercicios/" + lesson.slug;

export function lessonContract(lesson: BrowserLesson): Contract {
  const { mode } = lesson;
  const value = (number: number) => mode === "PROGRAM" ? String(number) : number;
  return { mode, tests: lesson.cases.map(([input, expected], order) =>
    ({ order, visible: true, input: value(input), expected: value(expected) })) };
}

// Solo las dos plantillas de práctica y una expresión aritmética acotada.
// El borrador puede contener cualquier texto. Nunca se evalúa texto fuera del ensayo.
export function supportedProgram(mode: RuntimeMode, code: string) {
  if (code.length > 256) return false;
  const lines = code.trimEnd().split(/\r?\n/);
  if (lines.length !== 2) return false;
  const [header, body] = lines;
  const program = mode === "PROGRAM";
  if (header.trimEnd() !== (program ? "pares = int(input())" : "def solve(literas):")) return false;
  const expression = program ? /^print\((.+)\)$/.exec(body)?.[1]
    : /^[ \t]+return[ \t]+(.+)$/.exec(body)?.[1] ?? /^[ \t]+print\((.+)\)$/.exec(body)?.[1];
  if (!expression) return false;
  const tokens = expression.trim().split(/([+*-])/);
  const name = program ? "pares" : "literas";
  return tokens.length <= 7 && tokens.every((token, index) =>
    index % 2 === 1 || token.trim() === name || /^(0|[1-9]\d{0,2})$/.test(token.trim()));
}
