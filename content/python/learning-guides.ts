import { logicSlug, logicV1 } from "./curriculum/python-logic-curriculum";

// Material público de apoyo, separado de las fichas evaluadas y de su código.
// Cada paso relaciona un dato observable con la decisión que permite tomar.
export type StudyGuide = {
  steps?: [string, string][];
  trace?: { title: string; points: [string, string][] };
  comparison?: { first: string; second: string; tradeoff: string };
};

const readings: StudyGuide["trace"] = {
  title: "Puerta · 0 cerrada, 1 abierta",
  points: [["Inicio", "0"], ["1.ª", "0"], ["2.ª", "1"], ["3.ª", "1"], ["4.ª", "0"], ["5.ª", "1"]],
};
const door: StudyGuide["steps"] = [
  ["0 → 0", "Empezamos con la puerta cerrada. La primera lectura no cambia nada."],
  ["0 → 1", "Se abre. Van 1 cambio y 1 apertura."],
  ["1 → 1", "Sigue abierta. Es otra lectura, no otra apertura."],
  ["1 → 0", "Se cierra. Van 2 cambios y solo 1 apertura. Ahora puede volver a abrirse."],
  ["0 → 1", "Se abre otra vez. En total: 3 cambios y 2 aperturas."],
];

const routes = {
  first: "De origen a destino. Guarda en cada celda libre la suma de las llegadas por arriba y por la izquierda. Un muro aporta cero.",
  second: "Desde el destino. Pregunta de forma recursiva cuántas rutas llevan a cada vecino anterior. Al llegar al origen cuenta una ruta.",
  tradeoff: "La recursión directa es breve en mapas pequeños, pero repite los cruces compartidos. La tabla reserva espacio por celda y calcula cada total una vez. Sirve para consultar varios destinos.",
};
const reach = {
  first: "Guarda los lugares pendientes en orden de llegada. Al visitar uno, añade solo vecinos nuevos al final.",
  second: "Pinta el mapa por minutos. Marca a la vez todas las casillas nuevas junto a la zona ya pintada. No avances desde ellas hasta la ronda siguiente.",
  tradeoff: "Las rondas ayudan a ver los empates. Volver a inspeccionar toda la zona en cada ronda repite trabajo. Una cola con extracción eficiente permite revisar los vecinos de cada lugar una sola vez.",
};
const walls: StudyGuide["steps"] = [
  ["Sin muro", "Desde [0, 0], dos pasos a la derecha llevan a [0, 2]. La camilla tiene una ruta y el equipo tarda 2 minutos."],
  ["Con muro en [0, 1]", "Baja, avanza dos casillas a la derecha y sube: 4 minutos. La camilla no puede subir; tiene 0 rutas."],
];
const routeNotes: Record<string, StudyGuide> = {
  "A01.1": { steps: [
    ["Primer aviso", "El barco ya dice «listo». Deja ese mensaje como está."],
    ["Segundo aviso", "Todavía no ha salido, así que «volver» no encaja. Debe decir «salir». Pulsa «Comprobar solución» para comparar las dos líneas."],
  ] },
  "A01.2": { steps: [
    ["La puerta cerrada", "¿Se podría cumplir el aviso «pasar» ahora? No, la puerta lo impide."],
    ["Después de abrir", "Ya se puede pasar. Sirven los dos avisos originales, una vez cada uno. Solo cambia su orden."],
  ] },
  "A01.3": { steps: [["Puente levantado", "La primera señal pide esperar junto al puente."], ["Puente abajo", "Ahora toca cruzar. Separa las dos señales para que cada momento tenga su línea."]] },
  "A02.1": { steps: [["2 + 3", "El cartel plantea la pregunta. Hay que conservar los números, los espacios y el signo."], ["5", "Sería la respuesta. Si la das, ya no queda una cuenta que resolver."]] },
  "A02.2": { steps: [["2 personas", "Cuenta las que ya llegaron."], ["3 más", "Nadie sale: la suma da 5. Si llegara una más, el resultado escrito a mano se quedaría corto."]] },
  "A02.3": { steps: [["personas", "Primero identifica lo que cuentas."], ["4 + 6", "Ambas puertas aportan personas. El total, 10, va solo en la segunda línea."]] },
  "A03.1": { steps: [["Entrada 7", "El aviso muestra 7, no el nombre del dato."], ["Entrada 0", "El nombre sigue igual, pero lo que guarda ahora es 0. También se muestra."]] },
  "A03.2": { steps: [
    ["3 salidas", "Los dos paneles leen la misma cantidad. Mostrarla en uno no consume salidas: ambos indican 3."],
    ["Imagina 4 salidas", "Cambia solo el valor inicial en papel. ¿Ves 4 y 4? Si un panel sigue en 3, su aviso quedó fijo. Haz la entrega con 3."],
  ] },
  "A03.3": { steps: [["2 cajas y 9 botellas", "El número de cajas es 2. Aquí coincide con el menor."], ["5 cajas y 1 botella", "Elige 5 por lo que representa. Elegir siempre el menor daría 1."]] },
  "A03.4": { steps: [["8 y 5", "Cada grada tiene su propio recuento. Una persona no ocupa las dos."], ["13 personas", "Reúne ambos aportes. Si se vaciara una grada, quedaría el público de la otra."]] },
  "A04.1": { steps: [["Vía 3", "Ese es el primer aviso."], ["Vía 5", "El segundo número sustituye al anterior. No hay que recorrer cinco vías más."]] },
  "A11.1": { steps: [["9 ocupadas", "Entre libres y ocupadas hay 12. Faltan 3 para completar la sala."], ["12 ocupadas", "Ahora no queda ninguna. El aviso muestra 0."]] },
  "A11.5": { steps: [["15 − 11 = 4", "Hay cuatro huecos antes de recibir el bulto."], ["4 − 3 = 1", "El bulto cabe entero. Queda un hueco. Si no cupiera, se conservarían los cuatro."]], comparison: {
    first: "Sigue el espacio libre y descuenta el bulto solo si cabe entero.", second: "Calcula la ocupación propuesta. Si no supera la capacidad, acéptala. Al final resta la ocupación a la capacidad.", tradeoff: "La primera cuenta responde directamente cuánto queda. La segunda permite leer cuánto se transporta.",
  } },
  "B01.1": { steps: [["12 − 9 = 3", "Quedan tres plazas libres, igual que en el problema del aviso."], ["Entrega", "Ahora otra parte del programa necesita el número 3 para usarlo. Mostrarlo en pantalla no se lo entrega."]] },
  "B01.2": { steps: [["3 + 2 = 5", "El total que ves en pantalla ya es correcto."], ["¿Qué recibe el pedido?", "Si solo lo muestras, quien lo pidió recibe None. Debe recibir el número 5."]] },
  "B09.7": { steps: [["2, 1, 3", "El precio más bajo está en la posición 1. El 3 no lo mejora."], ["Otro 1", "Empata con el mejor precio. Como se pide la última oferta, gana la posición 3."]], comparison: {
    first: "Conserva el mejor precio y su posición. Sustituye ambos también cuando haya empate.", second: "Busca primero el mínimo. Recorre otra vez los precios y conserva la última posición que coincide con él.", tradeoff: "Separar precio y desempate facilita revisar cada regla. Llevar un candidato evita una segunda pasada.",
  } },
  "B10.1": { steps: [["0 → 1", "La luz se enciende. Las dos lecturas difieren."], ["1 → 0", "También difieren cuando se apaga. En ambos casos hubo un cambio."]] },
  "B10.2": { trace: readings, steps: [...door, ["Cuenta los cambios", "Incluye el cierre: la respuesta es 3. Compara antes de olvidar la lectura anterior."]], comparison: {
    first: "Recuerda una lectura. Compara la siguiente con ella y solo después reemplázala.", second: "Alinea 0, 0, 1, 1, 0 con 0, 1, 1, 0, 1. Cada columna desigual es un cambio.", tradeoff: "Las parejas dejan ver el antes y el después. Construir la lista desplazada ocupa espacio proporcional al número de lecturas; recordar una sola no.",
  } },
  "B10.3": { trace: readings, steps: [...door, ["Cuenta las aperturas", "Solo cuentan los pasos de 0 a 1. La respuesta es 2."]], comparison: {
    first: "Recuerda el estado anterior. Suma una apertura al pasar de cerrado a abierto.", second: "Busca el inicio de cada tramo de unos: 0 | 1 1 | 0 | 1. El primer 1 de cada tramo supera al valor de su izquierda, con un 0 imaginario al principio.", tradeoff: "Ver los tramos explica por qué varios unos juntos cuentan una vez. Comparar por posición con una copia desplazada requiere otra lista; con el estado anterior basta un dato.",
  } },
  "B10.4": { steps: [["2 → 0", "Llegar a cero ya inicia una helada."], ["0 → −1", "Sigue helando. Hay dos mediciones de helada, pero un solo episodio."]], comparison: {
    first: "Guarda la temperatura anterior para saber si acabas de cruzar el límite.", second: "Recuerda solo si ya estaba helando. Un episodio empieza cuando la respuesta pasa de no a sí.", tradeoff: "El indicador basta para contar episodios. Guarda los grados si también interesa medir el descenso.",
  } },
  "C06.6": { steps: [["Azul · Verde · Azul", "Cada ficha aporta una visita, incluso si trae cero cajas."], ["Azul 2 · Verde 1", "La tercera ficha se suma al primer grupo. No empieces su cuenta de nuevo."]], comparison: {
    first: "Actualiza el contador del nombre que acaba de llegar.", second: "Anota todos los nombres y vuelve a contar las apariciones de cada uno.", tradeoff: "La lista permite revisar el orden. Si solo importa el recuento, actualizar por clave evita guardar la lista y recorrerla repetidamente.",
  } },
  "C07.1": { steps: [["Azul · 4", "La primera ficha aporta sus cuatro cajas, no una visita."], ["Verde · 0", "También llegó una ficha de Verde. Conserva el nombre con total cero."]] },
  "C07.2": { steps: [["Azul 4 · Verde 0", "Mantén separados los dos subtotales."], ["Azul recibe 3", "Recupera sus 4 y añade 3. Azul termina con 7 y Verde con 0, aunque las fichas lleguen en otro orden."]], comparison: {
    first: "Acumula cajas en el subtotal de cada grupo según llegan las fichas.", second: "Para cada nombre, recorre las fichas y suma solo las que pertenecen a ese grupo.", tradeoff: "Aislar un grupo ayuda a comprobar su cuenta. Repetir el recorrido por cada ficha puede multiplicar el trabajo; actualizar los subtotales requiere una sola pasada.",
  } },
  "C12.4": { steps: [["Primer préstamo de A", "A pasa a prestado."], ["Segundo préstamo de A", "Debe rechazarse. Comprueba dos cosas: hay un rechazo y A sigue prestado."]] },
  "C12.5": { steps: [["Turno 1 · main.py", "Presta A, rechaza la repetición, presta B y devuelve A. Queda A libre, B prestado y 1 rechazo. Guarda solo los juegos."], ["Turno 2 · sin órdenes", "Carga el archivo: A libre, B prestado y 0 rechazos. Los juegos permanecen; el contador era del turno anterior."], ["pruebas.py", "Comprueba que el segundo préstamo de A no borra el primero."]] },
  "C12.6": { steps: [["A pide 3", "Solo quedan dos plazas: rechaza la reserva sin descontar ninguna."], ["B pide 1 y A pide 2", "B conserva dos plazas y A se queda sin plazas. Solo se rechazó la primera petición."]] },
  "D13.9": { steps: [["Cuadrícula libre de 2 × 2", "Hay una ruta que empieza hacia abajo y otra hacia la derecha. Ambas llegan a la esquina opuesta."], ["Un muro", "En el segundo mapa no se puede empezar a la derecha. Solo queda bajar y seguir por la fila inferior."]], comparison: routes },
  "D14.1": { steps: [["Desde [0, 0]", "El muro impide ir a la derecha. Baja y recorre la fila inferior."], ["Desde [1, 2]", "Puedes subir a [0, 2]. Inclúyela en la primera fila del informe aunque la encuentres al final."]], comparison: reach },
  "D14.2": { steps: [["Aviso 0", "Cae sobre el muro [0, 1]. No se puede atender."], ["Aviso 1", "A [0, 2] se llega por la fila inferior. Devuelve su número de aviso: [1]."]], comparison: reach },
  "D14.3": { steps: [["Fila libre", "Hacia la derecha se llega en 2 minutos. Un camino más largo no invalida ese atajo."], ["Muro en [0, 1]", "Baja, avanza dos casillas y sube. Ahora se necesitan 4 minutos para llegar al mismo destino."]], comparison: reach },
  "D14.4": { steps: [["Con rodeo", "El aviso 0 requiere cuatro minutos. Al aviso 1 se llega en dos: atiende el 1."], ["En empate", "En el segundo ejemplo los dos quedan a un minuto. Gana el 0 por aparecer antes."]], comparison: {
    first: "Conserva el primer candidato alcanzable y cámbialo solo al encontrar un tiempo menor.", second: "Reúne las parejas de tiempo y número de aviso alcanzables. Elige la menor, comparando primero el tiempo y después el número.", tradeoff: "Un candidato necesita menos espacio. Las parejas permiten examinar a todos los finalistas. En ambos casos excluye los inaccesibles antes de comparar.",
  } },
  "D14.5": { steps: [["Destino [1, 1]", "Se llega por arriba o por la izquierda. Cada opción aporta una ruta: 1 + 1 = 2."], ["Destino [1, 2]", "Desde [1, 1] se prolongan las dos rutas. Desde [0, 2] baja una más: 2 + 1 = 3. El mapa no cambió, solo el destino."]], comparison: routes },
  "D14.6": { steps: [["[0, 2] tras el muro", "Se llega a pie subiendo desde abajo. No llega la camilla: sí hace falta cambiar de equipo."], ["[1, 1] aislada", "En el segundo mapa tampoco hay acceso a pie. No basta con buscar ceros en el registro de la camilla."]], comparison: reach },
  "D14.7": { steps: [...walls, ["Informe con muro", "Hay acceso a pie, no aislamiento. La respuesta es [«a pie», 4, 0]. ¿Qué tres campos cambian al quitar el muro?"]], comparison: routes },
};

const arrivals: StudyGuide["trace"] = {
  title: "Primera llegada a cada isla",
  points: [["0 min", "a"], ["1 min", "c"], ["2 min", "b"], ["3 min", "d"]],
};
const ports: StudyGuide["steps"] = [
  ["Minuto 0 · a", "El aviso sale de a. Ningún puerto lo ha recibido."],
  ["Minuto 1 · a → c", "Ya hay un puerto avisado: c."],
  ["Minuto 2 · c → b", "El aviso llega a b, que no es el segundo puerto."],
  ["Minuto 3 · b → d", "Ahora lo tienen ambos: c y d."],
];
const signals = {
  first: "Atiende las islas pendientes por orden de llegada y anota el primer minuto de cada una.",
  second: "Trabaja por minutos. Desde las islas avisadas al inicio del minuto, marca los destinos que reciben el mensaje al final.",
  tradeoff: "Con cuatro islas es fácil dibujar las rondas. Revisar todos los enlaces en cada minuto repite trabajo. En una red grande, una cola y las salidas agrupadas por origen evitan ese repaso.",
};
const trainingNotes: Record<string, StudyGuide> = {
  T02: { steps: [["Un rollo", "Sin nudos conservas los 5 metros."], ["Tres rollos", "Entre ellos hay dos nudos. De los 15 metros quedan 13."]], comparison: {
    first: "Empieza con todos los metros y descuenta uno por nudo: 15 − 2.", second: "Conserva todo el primer rollo y suma lo que aporta cada uno de los siguientes: 5 + 4 + 4.", tradeoff: "La primera cuenta separa las pérdidas. La segunda muestra cuánto ganas al añadir un rollo.",
  } },
  T77: { trace: arrivals, steps: [...ports, ["Basta un puerto", "La primera llegada fue en el minuto 1. Con ab y bd solo llega a d, en el minuto 2. También sirve."]], comparison: signals },
  "T77-ambas": { trace: arrivals, steps: [...ports, ["Hacen falta ambos", "La confirmación llega en el minuto 3. Con ab y bd solo llega a d: falta c, así que devuelve −1."]], comparison: signals },
  T81: { steps: [["Los extremos", "Conserva un silencio al abrir y otro al cerrar el ensayo."], ["Entre ambos", "Separa los dos golpes en líneas consecutivas. No hay silencio entre ellos."]] },
  // En estas modalidades el resultado o un contraejemplo válido sería la respuesta.
  T121: { steps: [["Regla", "Rodea cada grupo de letras unido. Cuenta los grupos."], ["Contador", "Cuenta los guiones y añade uno. ¿Cada guion separa realmente dos grupos?"]] },
  T122: { steps: [["Historial", "Al llegar a una sala, mira todas las visitas anteriores."], ["Registro", "Compara ahora solo con la visita anterior. ¿Cuándo podrían discrepar las dos cuentas?"]] },
  T123: { steps: [["Antes de la foto", "Anota el número de libros después de cada cambio."], ["Después de la foto", "Separa la foto del recuento actual. Sigue cada aviso en orden y mira cuál de los dos lee."]] },
  T124: { steps: [["Primer premio", "Anota el marcador que queda al terminar la primera condición."], ["Segundo premio", "Usa el marcador de ese momento para revisar la segunda condición. ¿Qué valor hay al llegar al aviso?"]] },
};

// El enlace de repaso conserva el título del reto. La consulta nombra la idea.
const concepts = new Map(Object.entries({
  "A01.1": "Mostrar texto en Python", "A01.2": "Orden de las instrucciones", "A01.3": "Una señal por línea",
  "A02.1": "Texto o cálculo", "A02.2": "Sumar cantidades", "A03.1": "Guardar y consultar un valor",
  "A03.2": "Usar el mismo dato varias veces", "A03.3": "Elegir el dato que importa", "A03.4": "Sumar dos valores guardados",
  "A04.3": "Actualizar una cantidad", "A05.2": "Leer un número", "A05.4": "Leer en orden", "A06.1": "El total y sus partes",
  "A07.1": "Comparar dos valores", "A07.4": "Límite incluido", "A07.5": "Probar justo en el límite", "A08.6": "Aceptar todo o nada",
  "A10.1": "Cumplir dos condiciones a la vez", "A11.1": "Capacidad y espacio disponible", "A11.3": "Conservar el estado tras un rechazo",
  "B01.1": "Devolver un resultado", "B04.2": "Posiciones en una lista", "B04.4": "Leer por posición", "B05.1": "Recorrer una lista en orden",
  "B06.2": "Contar solo si se cumple una condición", "B06.3": "Contar o sumar", "B06.5": "Contar valores en un intervalo",
  "B09.1": "Comprobar si algo existe", "B09.4": "Primera coincidencia", "B09.5": "Guardar el mejor candidato", "B09.6": "Desempatar por posición",
  "B10.1": "Detectar un cambio", "B10.2": "Recordar el valor anterior", "B10.3": "Distinguir lecturas y episodios",
  "C02.5": "Pruebas de regresión", "C04.5": "Consultar un campo de cada ficha", "C05.6": "Reconocer la primera aparición",
  "C06.3": "Crear una clave nueva", "C06.4": "Reconocer una clave existente", "C06.5": "Conservar cuentas separadas", "C06.6": "Contar por grupo",
  "C07.1": "Sumar cantidades por grupo", "C09.6": "Estado de cada recurso", "C10.5": "Probar una función de otro archivo",
  "C10.6": "Comprobar qué ocurre tras un rechazo", "C11.4": "Leer después de guardar", "C11.5": "Empezar en otro proceso", "C11.6": "Datos permanentes y datos del turno",
  "C12.2": "Comprobar si una orden es válida", "C12.3": "Registrar rechazos", "C12.4": "Probar una orden repetida", "C12.5": "Recuperar el estado de un archivo",
  "D05.4": "Orden de atención", "D08.3": "Recorrer filas y columnas", "D08.5": "Vecinos dentro del mapa",
  "D09.3": "Evitar visitas repetidas", "D09.4": "Zonas desconectadas", "D09.6": "Enlace de una dirección",
  "D10.2": "Distancia por pasos", "D10.3": "Distancia cero o destino inaccesible", "D10.5": "Recorridos con dirección",
  "D13.5": "Contar rutas o minimizar pasos", "D13.6": "Contribución de un obstáculo", "D13.7": "Posiciones de procedencia", "D13.8": "Sumar llegadas",
  "D13.9": "Rutas a través de una cuadrícula", "D14.1": "Alcance con rodeos", "D14.2": "Avisos y destinos distintos", "D14.3": "Tiempo mínimo",
  "D14.4": "Elegir entre destinos accesibles", "D14.5": "Contar rutas hasta un destino", "D14.6": "Cruzar dos registros",
}).map(([id, title]) => [logicSlug(id), title]));

const captions = new Map(Object.entries({
  "A01.1": "El barco anuncia que está listo y da la orden de salida.",
  "A01.2": "La puerta está cerrada. Antes de pasar hay que abrirla.",
  "A01.3": "Primero el puente está levantado y luego baja.",
  "A02.1": "El cartel debe mostrar la pregunta, no el total.",
  "A02.2": "Se reúnen dos personas y otras tres.",
  "A03.2": "Los dos paneles leen la misma cantidad de salidas: tres.",
  "A03.4": "En una grada hay ocho personas y en la otra, cinco.",
  "A10.1": "Para la merienda hacen falta dos panes y una fruta. Hay dos panes, pero ninguna fruta.",
  "B06.5": "Cuenta cada temperatura de cero grados o menos. Cumplen −2 y 0.",
  "B10.2": "La puerta empieza cerrada. Cambia al abrir, cerrar y volver a abrir.",
  "D09.6": "La vía bc va de b a c. Desde c no se puede volver por ella. Solo se visita el origen.",
  "D10.2": "Desde a se llega a b y a c en un paso. Desde cualquiera de ellas falta otro paso hasta d.",
  "D10.3": "Si el destino es el origen, ya estás allí aunque no haya vías.",
  "D10.5": "Sigue a → b → d. Cada flecha suma un paso.",
}).map(([id, text]) => [logicSlug(id), text]));

export function conceptNotes(edition: string, slug: string) {
  return edition === logicV1.id ? { label: concepts.get(slug), caption: captions.get(slug) } : {};
}

const bySlug = new Map(Object.entries(routeNotes).map(([id, guide]) => [logicSlug(id), guide]));
export function routeGuide(edition: string, slug: string): StudyGuide {
  return edition === logicV1.id ? bySlug.get(slug) ?? {} : {};
}
export function trainingGuide(id: string, version: number): StudyGuide {
  return version === 1 ? trainingNotes[id] ?? {} : {};
}
