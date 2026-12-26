import { lazy, Suspense, useState } from "react";
import { ChevronRight } from "lucide-react";
import { Dialog } from "./controls";
import type { Id, Lesson } from "./model";
import s from "./prototype.module.css";

const Solution = lazy(() => import("./solutions"));
const messages = [["Mostrar texto", 'En print("mar"), las comillas delimitan el mensaje. En pantalla se lee mar, sin comillas.']];
const doors = [
  ["Estado anterior", "Si un semáforo pasa de rojo a ámbar, su estado anterior es rojo. Después de comparar, el ámbar se convierte en el anterior para la siguiente lectura."],
  ["Recorrer una lista", 'En for color in ["azul", "oro"], color vale primero "azul" y luego "oro". Si no hay elementos, el bloque no se ejecuta.'],
  ["Condición y contador", "Si el saldo es 4 y llega un punto, saldo += 1 lo deja en 5. Con if puntos > 0: puedes decidir cuándo sumar."],
];
const ports = [
  ["Enlace de una dirección", "En una calle de sentido único, xy permite ir de x a y. No permite volver de y a x. Para regresar podría servir y → z → x."],
  ["Posiciones en un texto", 'En enlace = "xy", enlace[0] es "x" y enlace[1] es "y". Las posiciones empiezan en cero.'],
  ["Distancia en pasos", "Si vas de casa al parque y del parque al cine, recorres dos enlaces. Un atajo directo al cine cuenta como uno."],
  ["Destinos inaccesibles", "Si todas las salidas de un barrio vuelven al mismo barrio, repetir el trayecto no permite llegar a otra ciudad."],
];

export const needs = "¿Qué necesito saber?";
export const reason = "¿Cómo se razona?";
export const compare = "Otra forma de resolverlo";
export const solution = "Solución explicada";
export const aids = [needs, "Teoría", "Pistas", "Errores comunes", reason, compare, solution] as const;
export type Aid = typeof aids[number];
export const hasAlternative = (id: Id) => id.startsWith("B") || id.startsWith("T77");

export function Text({ value }: { value: string }) {
  return value.split("\n\n").map((p, index) => <p key={index}>{p.split("`").map((chunk, i) => i % 2 ? <code key={i}>{chunk}</code> : chunk)}</p>);
}

function Reasoning({ id }: { id: Id }) {
  if (id.startsWith("B")) return <>
    <p>Partimos de una puerta cerrada (0). Compara antes de sustituir el estado anterior.</p>
    <ol className={s.trace}>
      {["0 → 0 · Sigue cerrada", "0 → 1 · Se abre", "1 → 1 · Sigue abierta", "1 → 0 · Se cierra", "0 → 1 · Se abre"].map((line, i) =>
        <li key={line + i} data-count={i === 1 || i === 4 || (id === "B10.2" && i === 3)}>{line}<b>Total: {(id === "B10.2" ? [0, 1, 1, 2, 3] : [0, 1, 1, 1, 2])[i]}</b></li>)}
    </ol>
    <p>Hay <b>3 cambios y 2 aperturas</b>. El cierre 1 → 0 cuenta como cambio, pero no como apertura. Deja la puerta lista para volver a abrirse.</p>
  </>;
  if (id.startsWith("T77")) return <>
    <p>Con ac, cb y bd, cada salto tarda un minuto. Tras cada ronda, solo las islas que ya recibieron el aviso pueden reenviarlo.</p>
    <ol className={s.signal}>{["a", "c", "b", "d"].map((island, index) => <li key={island}><b>{island}</b>{index} min</li>)}</ol>
    <p>En el minuto <b>1</b> ya lo tiene c. Para confirmar los dos puertos hay que esperar a d, hasta el minuto <b>3</b>. Con ab y bd solo llegamos a d: las respuestas pasan a ser 2 y −1.</p>
  </>;
  return <p>{id === "A01.1" ? "El primer aviso ya dice listo. El segundo debe dar la orden de salir. Si cambias únicamente el texto entre comillas de la segunda línea, el primer aviso queda intacto."
    : id === "A01.2" ? "Las dos acciones son necesarias, pero no se puede pasar con la puerta cerrada. Mueve la línea que abre la puerta antes del permiso para pasar."
      : "Conserva los dos silencios de los extremos. En medio se necesitan dos golpes seguidos: la tercera línea debe sonar igual que la segunda."}</p>;
}

export function Guide({ aid, lesson, close }: { aid: Aid; lesson: Lesson; close: () => void }) {
  const [hint, setHint] = useState(1);
  const { id } = lesson;
  const concepts = id === "A01.1" ? [] : id.startsWith("B") ? doors : id.startsWith("T77") ? ports : messages;
  return <Dialog title={aid} close={close}>
    {aid === needs && (concepts.length ? concepts.map(([name, body]) => <details key={name}><summary>{name}</summary><p>{body}</p></details>) : <p>Sin conocimientos previos. Puedes empezar aquí.</p>)}
    {aid === "Teoría" && <Text value={lesson.theory} />}
    {aid === "Pistas" && <>
      {lesson.hints.slice(0, hint).map((text, i) => <Text key={text} value={`${i + 1}. ${text}`} />)}
      {hint < lesson.hints.length && <button className={s.link} onClick={() => setHint(hint + 1)}>Siguiente pista <ChevronRight /></button>}
    </>}
    {aid === "Errores comunes" && <Text value={lesson.commonError} />}
    {(aid === reason || aid === solution) && <Reasoning id={id} />}
    {aid === reason && <Text value={lesson.exitQuestion} />}
    {aid === compare && <p>{id === "B10.3" ? "En lugar de comparar dos estados, agrupa los unos consecutivos: 0 | 11 | 0 | 1. Hay dos bloques de unos y cada uno empieza con una apertura. Ambos enfoques recorren la lista una vez. No hace falta guardar todos los bloques."
      : id === "B10.2" ? "Puedes guardar solo la última lectura o formar parejas con dos listas: la original y otra con un cero añadido delante. Cuenta las parejas diferentes. Ambas recorren los datos una vez; la segunda necesita espacio para la copia."
        : "Puedes avanzar minuto a minuto revisando todos los enlaces en cada ronda, o guardar las salidas de cada isla y atender las nuevas llegadas en una cola. La cola y el índice ocupan memoria, pero evitan revisar los mismos enlaces en cada minuto."}</p>}
    {aid === solution && <Suspense fallback={<p>Cargando ejemplo…</p>}><Solution id={id} /></Suspense>}
    <button className={s.secondary} onClick={close}>Volver al ejercicio</button>
  </Dialog>;
}
