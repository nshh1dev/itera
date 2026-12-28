import { logicSlug } from "../curriculum/python-logic-curriculum";
import { logicSources } from "./python-logic-edition";

// Borrador de autoría para revisión humana. No forma parte de editions: ni la
// instalación ni el taller deben sustituir el enunciado de una versión publicada.
const statements = new Map([
  ["A01.1", `El barco debe avisar que está listo y luego dar la orden de salir. En Python, \`print("hola")\` muestra hola en una línea. Lee las instrucciones de arriba abajo.

¿Qué mensaje verás primero? Pulsa «Comprobar solución» y cambia solo el mensaje equivocado. Deben verse listo y después salir, cada uno en su línea.`],
  ["A03.2", `Hay 3 salidas disponibles. Dos paneles leen la misma cantidad, pero aún indican cero. Escribe de nuevo la primera línea para guardar la cantidad en \`salidas\`. En \`nombre = 2\`, el nombre de la izquierda guarda el valor de la derecha.

Conserva los dos avisos. Cada uno debe mostrar la cantidad en su propia línea. Si cambiaras solo la primera línea para guardar 4, ¿qué verías en cada panel? Entrega el programa con 3 salidas.`],
  ["C12.5", `Entrada
Cada caso empieza sin \`estado.json\`, con A y B libres. \`data\` trae de 0 a 4 órdenes con \`id\` (A, B o X) y \`orden\` (prestar o devolver). Solo se presta un juego libre y se devuelve uno prestado. Rechaza X y las órdenes incompatibles sin cambiar los juegos. Sigue en orden.

Tu tarea
En \`main.py\` usa \`cargar()\` y \`guardar(juegos)\` de \`archivo.py\`. Guarda solo los juegos, incluso sin órdenes. La regla de \`reglas.py\` ya funciona. En \`pruebas.py\` comprueba que repetir el préstamo de A se rechaza y no lo borra. «Ejecutar mis pruebas» se detiene si falla un \`assert\`.

Resultado esperado
Devuelve \`juegos\` (A y B: libre o prestado) y \`rechazados\` de este turno en una ficha. «Comprobar solución» llama a \`solve(data)\` y luego a \`solve([])\` en otro proceso. Recupera los juegos del archivo con cero rechazos. No se comparten variables entre procesos ni archivos entre casos o envíos.`],
  ["D14.7", `Entrada
\`data\` trae \`mapa\`, \`fila\` y \`columna\`. El mapa tiene de 1 a 3 filas de igual longitud y de 1 a 3 columnas. Lee las filas de arriba abajo y cada fila de izquierda a derecha: 0 es paso libre y 1 es muro. El destino está dentro del mapa. Los índices empiezan en 0.

Tu tarea
Sal de [0, 0], siempre libre. A pie, cada paso a una celda libre contigua por un lado tarda un minuto. Con camilla solo puedes avanzar una celda libre a la derecha o abajo. Dos rutas difieren si cambia alguna celda. En el campamento cuenta una ruta sin moverse.

Resultado esperado
Devuelve [equipo, minutos mínimos a pie, número de rutas con camilla]. Usa "camilla" si hay alguna ruta para ella o "a pie" si solo llega la brigada. Para un muro o destino inaccesible devuelve ["aislado", -1, 0].`],
].map(([id, text]) => [logicSlug(id), text]));

export function learningReviewSources() {
  const sources = structuredClone(logicSources);
  const door = logicSlug("A01.2");
  const title = "La puerta cerrada";
  for (const { slug, content } of sources) {
    if (slug === door) content.title = title;
    content.prerequisiteSlugs.forEach((id, index) => { if (id === door) content.prerequisites[index] = title; });
    content.statement = statements.get(slug) ?? content.statement;
    const examples = content.variants[0].tests.filter(example => example.visible);
    if (slug === logicSlug("C12.5")) examples[0].explanation = "Cierre: A libre, B prestado y 1 rechazo. Al reabrir: A libre, B prestado y 0 rechazos.";
    if (slug === logicSlug("D14.7")) examples[1].explanation = "Baja, avanza dos casillas a la derecha y sube: 4 minutos. La camilla no puede subir; tiene 0 rutas.";
  }
  return sources;
}
