import { notFound } from "next/navigation";
import { logicPilot } from "../../../content/python/exercises/python-logic-pilot";
import { logicState } from "../../../content/python/exercises/python-logic-state";
import { secondExpansion, secondVariants } from "../../../content/python/training/python-training-second";
import { thirdExpansion } from "../../../content/python/training/python-training-third";
import { ids, type Id, type Lesson, type Lessons } from "./model";
import { Prototype } from "./prototype";

export const metadata = { title: "Prototipo · Cuaderno de Python" };

const tasks: Partial<Record<Id, string>> = {
  "A01.1": 'El barco anuncia que está listo y después da la orden de salir. En Python, `print("hola")` muestra hola en una línea. Las instrucciones se leen de arriba abajo.\n\nPulsa «Comprobar solución». Cambia solo el aviso equivocado y vuelve a comprobar. Debes ver listo y después salir, en líneas distintas.',
  T77: "Desde la isla a sale un aviso en el minuto 0. Devuelve el primer minuto en que llegue a c o a d. Si no llega a ninguno, devuelve −1.",
  "T77-ambas": "Desde la isla a sale un aviso en el minuto 0. Devuelve el primer minuto en que tanto c como d tengan el aviso. Si falta un puerto, devuelve −1.",
};

function sample(id: Id): Lesson {
  const source = [...logicPilot, ...logicState, ...secondExpansion, ...secondVariants, ...thirdExpansion].find(item => item.id === id)!;
  const { title, starter, minutes, theory, hints, commonError, exitQuestion } = source;
  const links = "Hay cuatro islas: a, b, c y d. En `data` hay hasta 12 enlaces distintos entre islas diferentes. `ab` permite ir de a hacia b, no al revés. Cada isla reenvía el aviso por todas sus salidas en un minuto.";
  return {
    id, title: id === "A01.2" ? "Dos avisos en la puerta" : title, starter, minutes, theory, hints, commonError, exitQuestion,
    task: id.startsWith("T77") ? `${tasks[id]}\n\n${links}` : tasks[id] ?? source.task,
    examples: source.tests.filter(test => test.visible).map(({ input, expected }) => ({
      input: input === "" ? "" : JSON.stringify(input), output: String(expected),
    })),
  };
}

export default function Page() {
  if (process.env.NODE_ENV !== "development") notFound();
  const lessons = Object.fromEntries(ids.map(id => [id, sample(id)])) as Lessons;
  return <Prototype lessons={lessons} />;
}
