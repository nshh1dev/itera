import type { Json } from "../src/lib/types";
import { solve, type ScalarExercise } from "./python-logic-repetition";

// L6.1 · Ruta opcional. El grado 4 se usa al elegir entre estrategias.
type StrategyExercise = Omit<ScalarExercise, "tests" | "grade"> & {
  grade: 1 | 2 | 3 | 4;
  tests: { input: Json; expected: Json; visible: boolean }[];
};
const example = (input: Json, expected: Json) => ({ input, expected, visible: true });
const hidden = (input: Json, expected: Json) => ({ input, expected, visible: false });
const marks = "`data` es una lista de cero a cuatro marcas, enteros del 1 al 4 en orden de llegada.";
const groups = "`data` trae dos listas, `a` y `b`, cada una con cero a tres enteros del 1 al 3. Los valores pueden repetirse.";
const nested = (start: string, action: string) => solve(`resultado = ${start}
for x in data["a"]:
    for y in data["b"]:
        ${action}
return resultado`);
const pair = (a: number[], b: number[]) => ({ a, b });
const scan = (action: string) => solve(`anteriores = []
cuenta = 0
for marca in data:
    for otra in anteriores:
        ${action}
    anteriores.append(marca)
return cuenta`);
const memory = (update: string) => solve(`vistas = {}
consultas = 0
for marca in data:
    ${update}
return [consultas, len(vistas)]`);
const plan = (choice: string) => solve(`marcas = data["marcas"]
anteriores = 0
revisiones = 0
for marca in marcas:
    revisiones = revisiones + anteriores
    anteriores = anteriores + 1
${choice}`);

const heights = "`data` tiene de cero a cinco alturas enteras del 1 al 3. En una fila ordenada, cada altura es mayor o igual que la anterior.";
const insertTask = "`data` trae `fila`, de cero a cinco alturas ya ordenadas de menor a mayor, y `nueva`, otra altura. Son enteros del 1 al 3. La nueva persona va después de todas las de su altura.";
const arrival = (fila: number[], nueva: number) => ({ fila, nueva });
const position = (comparison: string) => solve(`lugar = 0
for altura in data["fila"]:
    if altura ${comparison} data["nueva"]:
        lugar = lugar + 1
return lugar`);
const insert = `def colocar(fila, nueva):
    salida = []
    pendiente = True
    for altura in fila:
        if pendiente and altura > nueva:
            salida.append(nueva)
            pendiente = False
        salida.append(altura)
    if pendiente:
        salida.append(nueva)
    return salida`;
const rows = `${groups} Cada lista está ordenada de menor a mayor.`;
const merge = (compare: string, takeA: string, takeB: string, tail: string) => solve(`a = data["a"]
b = data["b"]
i = 0
j = 0
salida = []
while i < len(a) and j < len(b):
    if a[i] ${compare} b[j]:
        salida.append(${takeA})
        i = i + 1
    else:
        salida.append(${takeB})
        j = j + 1
${tail}
return salida`);
const rest = (takeA: string, takeB: string) => `while i < len(a):
    salida.append(${takeA})
    i = i + 1
while j < len(b):
    salida.append(${takeB})
    j = j + 1`;

const interval = (inicio: number, fin: number) => ({ inicio, fin });
const bounds = "`data` trae dos índices enteros `inicio` y `fin`, del 0 al 6. Aún se puede buscar desde inicio hasta fin, ambos incluidos. Si inicio supera a fin no queda ningún candidato.";
const query = (fila: number[], meta: number) => ({ fila, meta });
const search = "`data` contiene `fila`, de cero a seis enteros del 1 al 5 ordenados de menor a mayor, y `meta`, un entero del 0 al 6. Los índices empiezan en cero.";
const center = "El centro de dos posiciones se calcula con `(inicio + fin) // 2`. Con dos centrales se usa el de la izquierda.";
const step = (left: string, right: string) => solve(`fila = data["fila"]
if len(fila) == 0:
    return []
inicio = 0
fin = len(fila) - 1
medio = fin // 2
if fila[medio] == data["meta"]:
    return [medio]
if fila[medio] < data["meta"]:
    inicio = ${right}
else:
    fin = ${left}
pendientes = []
while inicio <= fin:
    pendientes.append(inicio)
    inicio = inicio + 1
return pendientes`);
const binary = (before: string, action: string, end: string, limit = "<=") => solve(`fila = data["fila"]
meta = data["meta"]
inicio = 0
fin = len(fila) - 1
${before ? before + "\n" : ""}while inicio ${limit} fin:
    medio = (inicio + fin) // 2
    ${action}
return ${end}`);
const trace = (comparison: string, limit = "<=") => binary("visitas = []", `visitas.append(medio)
    if fila[medio] == meta:
        return visitas
    if fila[medio] ${comparison} meta:
        inicio = medio + 1
    else:
        fin = medio - 1`, "visitas", limit);
const exact = binary("", `if fila[medio] == meta:
        return medio
    if fila[medio] < meta:
        inicio = medio + 1
    else:
        fin = medio - 1`, "-1");
const first = binary("mejor = -1", `if fila[medio] < meta:
        inicio = medio + 1
    else:
        if fila[medio] == meta:
            mejor = medio
        fin = medio - 1`, "mejor");
const linear = (comparison: string) => solve(`i = 0
for valor in data["fila"]:
    if valor ${comparison} data["meta"]:
        return i
    i = i + 1
return -1`);

export const logicStrategies: StrategyExercise[] = [
  {
    id: "D01.1", title: "¿Cuántas marcas miraste?", minutes: 5, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["B06.1", "B09.3"], skill: "contar-revisiones", family: "trabajo", variant: "hasta-acierto", grade: 2, trainable: true,
    objective: "Contar cada revisión, incluida la que permite terminar.",
    task: `${marks} Lee desde el principio hasta encontrar el primer 2. Devuelve cuántas marcas miraste, incluida esa. Si falta, las miras todas. Sin marcas son cero. La plantilla deja una revisión sin contar cuando acierta.`,
    theory: "Para abrir una puerta pruebas tres llaves. Si la segunda abre, has hecho dos intentos, aunque su índice sea uno. Si ninguna abre, has hecho tres.",
    starter: solve("cuenta = 0\nfor marca in data:\n    if marca == 2:\n        return cuenta\n    cuenta = cuenta + 1\nreturn cuenta"),
    tests: [example([2, 1, 2], 1), example([1, 2, 2], 2), example([1, 3], 2), example([], 0), hidden([4, 3, 1, 2], 4), hidden([2], 1)],
    hints: ["¿Cuántas marcas viste si acertaste a la primera?", "¿En qué momento sabes que la marca examinada era un dos?", "Compara [1, 2, 2] con [1, 3]. El éxito cambia, la cuenta coincide."],
    solution: solve("cuenta = 0\nfor marca in data:\n    cuenta = cuenta + 1\n    if marca == 2:\n        return cuenta\nreturn cuenta"),
    alternative: solve("for i in range(len(data)):\n    if data[i] == 2:\n        return i + 1\nreturn len(data)"),
    mistake: solve("return len(data)"),
    commonError: "Contar la lista completa incluye las marcas que quedaron detrás del primer dos.",
    explanation: "Para [1, 2, 2] se mira el uno y después el primer dos. En la segunda revisión ya se puede parar. El último dos nunca se consulta.",
    exitQuestion: "¿En qué caso mover el dos al principio ahorra más revisiones?",
  },
  {
    id: "D01.2", title: "Cada pulsera frente a cada entrada", minutes: 6, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["B06.5", "D01.1"], skill: "recorrer-parejas", family: "parejas", variant: "contar-iguales", grade: 2, trainable: false,
    objective: "Seguir un recorrido completo de la segunda lista por cada elemento de la primera.",
    task: `${groups} En a están los números de las pulseras y en b los de las entradas. Para cada pulsera mira todas las entradas desde el principio. Devuelve cuántas parejas tienen el mismo número. Cada pulsera y cada entrada cuentan por separado. Si falta un grupo, devuelve cero. La plantilla cuenta todas las parejas.`,
    theory: "Dos recorridos anidados son uno dentro del otro. Con camisetas roja y azul y pantalones corto y largo, el interior combina primero roja con corto y largo. Al pasar a azul vuelve a empezar con corto. La sangría indica qué se repite dentro.",
    starter: nested("0", "resultado = resultado + 1"),
    tests: [example(pair([1, 2], [2, 2]), 2), example(pair([2, 2], [2, 2]), 4), example(pair([], [1]), 0), hidden(pair([3], []), 0), hidden(pair([1, 3, 2], [2, 1, 3]), 3), hidden(pair([1], [3]), 0)],
    hints: ["¿Con cuántas entradas coincide la segunda pulsera?", "Una misma entrada se puede comparar con más de una pulsera.", "Dibuja dos filas y dos columnas con doses. ¿Qué casillas cumplen la regla?"],
    solution: nested("0", "if x == y:\n            resultado = resultado + 1"),
    alternative: solve('total = 0\nfor x in data["a"]:\n    total += data["b"].count(x)\nreturn total'),
    mistake: solve('total = 0\nfor x in data["a"]:\n    if x in data["b"]:\n        total += 1\nreturn total'),
    commonError: "Dar un punto por pulsera con alguna coincidencia pierde la segunda entrada del mismo número.",
    explanation: "Con [1, 2] y [2, 2], el uno no coincide. El dos coincide dos veces. Si ambas pulseras llevan dos, cada una aporta dos coincidencias.",
    exitQuestion: "¿Cuántas comparaciones se hacen si hay dos pulseras y tres entradas y ninguna coincide?",
  },
  {
    id: "D01.3", title: "El programa de encuentros", minutes: 8, activityType: "PRACTICE", runtimeMode: "FUNCTION",
    requires: ["B07.2", "D01.2"], skill: "recorrer-parejas", family: "parejas", variant: "todas-en-orden", grade: 3, trainable: true,
    objective: "Construir las parejas de dos grupos respetando orden y repeticiones.",
    task: `${groups} Cada participante de a visita a todos los de b en su orden antes del siguiente participante de a. Devuelve una lista de parejas \`[número de a, número de b]\` en orden de visita. Incluye las repetidas y las desiguales. Sin visitas devuelve \`[]\`.`,
    theory: "Una lista puede contener listas. Si una ruta visita la fila 2, columnas 1 y 3, sus dos paradas son `[[2, 1], [2, 3]]`. Con `ruta.append([fila, columna])` se añade una parada entera.",
    starter: solve("visitas = []\nreturn visitas"),
    tests: [example(pair([1, 2], [3, 1]), [[1, 3], [1, 1], [2, 3], [2, 1]]), example(pair([2, 2], [1]), [[2, 1], [2, 1]]), example(pair([1], []), []), hidden(pair([], [1, 3]), []), hidden(pair([3], [3, 1, 3]), [[3, 3], [3, 1], [3, 3]]), hidden(pair([2, 1, 1], [2]), [[2, 2], [1, 2], [1, 2]])],
    hints: ["¿Qué número se mantiene durante las dos primeras visitas?", "Relaciona cada regreso al primer número de b con un cambio en a.", "Comprueba que dos participantes con el mismo número generan dos visitas al único rival."],
    solution: nested("[]", "resultado.append([x, y])"),
    alternative: solve('return [[x, y] for x in data["a"] for y in data["b"]]'),
    mistake: solve('return [[x, y] for y in data["b"] for x in data["a"]]'),
    commonError: "Empezar por los rivales conserva las parejas pero cambia la segunda visita del primer ejemplo.",
    explanation: "El uno visita primero al tres y después al uno. El dos vuelve al tres y termina con el uno. Se guardan cuatro parejas, incluso cuando coinciden ambos números.",
    exitQuestion: "Si añades un participante a cada grupo de dos, ¿cuántas visitas nuevas habrá?",
  },
  {
    id: "D01.4", title: "La primera marca repetida, paso a paso", minutes: 8, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["C05.2", "D01.1", "D01.3"], skill: "contar-revisiones", family: "trabajo", variant: "comparar-anteriores", grade: 3, trainable: true,
    objective: "Contar las comparaciones con marcas anteriores hasta el primer acierto.",
    task: `${marks} Compara cada marca con las anteriores desde la más antigua. En cuanto dos coincidan termina toda la búsqueda. Devuelve cuántas comparaciones se hicieron, incluida la coincidencia. Si no se repite ninguna, termina todas las comparaciones. La primera marca no tiene anteriores. Corrige el contador.`,
    theory: "Al comprobar nombres por orden, Ana no se compara con nadie. Luis se compara con Ana. Si vuelve Ana, basta compararla con la primera. El tercer nombre necesitó una sola comparación.",
    starter: scan("if marca == otra:\n            return cuenta\n        cuenta = cuenta + 1"),
    tests: [example([1, 2, 1], 2), example([1, 2, 2], 3), example([1, 2, 3, 4], 6), example([], 0), hidden([3, 3, 4, 1], 1), hidden([2], 0), hidden([1, 3, 4, 3], 5)],
    hints: ["¿Cuántas marcas anteriores hay al recibir la primera?", "Compara dónde aparece la pareja igual en las dos primeras listas.", "Para cuatro distintas, anota por separado cuánto trabajo aporta cada llegada."],
    solution: scan("cuenta = cuenta + 1\n        if marca == otra:\n            return cuenta"),
    alternative: solve("total = 0\nfor i in range(len(data)):\n    for j in range(i):\n        total += 1\n        if data[j] == data[i]:\n            return total\nreturn total"),
    mistake: solve("total = 0\nanteriores = []\nfor marca in data:\n    total += len(anteriores)\n    if marca in anteriores:\n        return total\n    anteriores.append(marca)\nreturn total"),
    commonError: "Sumar todas las anteriores antes de buscar cuenta también las que quedan después del acierto.",
    explanation: "En [1, 2, 1] van cero comparaciones, luego una y por último una. Si termina en dos, primero se descarta el uno y luego se encuentra el dos. La última llegada aporta dos comparaciones.",
    exitQuestion: "Si después de cuatro marcas distintas se admitiera un quinto número nuevo, ¿cuántas comparaciones añadiría?",
  },
  {
    id: "D01.5", title: "La libreta de marcas vistas", minutes: 7, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["C05.2", "C06.3", "D01.4"], skill: "medir-memoria", family: "trabajo", variant: "consultar-y-guardar", grade: 3, trainable: true,
    objective: "Distinguir consultas realizadas de claves que quedan guardadas.",
    task: `${marks} Por cada llegada consulta una vez si la marca está en la libreta. Si ya está, termina de inmediato. Si es nueva, anótala. Devuelve \`[consultas, marcas distintas guardadas]\`. Sin llegadas devuelve \`[0, 0]\`. Corrige el momento de contar la consulta.`,
    theory: "Al pedir tres libros con códigos A, B, A consultas el registro tres veces y guardas dos códigos. En un diccionario, `len(registro)` cuenta claves. Una consulta es una pregunta al registro, sin medir cuánto tarda Python.",
    starter: memory("if marca in vistas:\n        return [consultas, len(vistas)]\n    vistas[marca] = True\n    consultas = consultas + 1"),
    tests: [example([1, 2, 1], [3, 2]), example([1, 2, 3, 4], [4, 4]), example([2, 2, 3], [2, 1]), example([], [0, 0]), hidden([4], [1, 1]), hidden([3, 1, 2, 2], [4, 3])],
    hints: ["¿La marca que vuelve necesita una consulta?", "¿Se abre una página nueva para una marca ya anotada?", "Con [2, 2, 3], comprueba si llegaste a consultar el tres."],
    solution: memory("consultas = consultas + 1\n    if marca in vistas:\n        return [consultas, len(vistas)]\n    vistas[marca] = True"),
    alternative: solve("vistas = set()\nfor i, marca in enumerate(data):\n    if marca in vistas:\n        return [i + 1, len(vistas)]\n    vistas.add(marca)\nreturn [len(data), len(vistas)]"),
    mistake: solve("return [len(data), len(set(data))]"),
    commonError: "Consultar el lote entero sigue guardando marcas después de la primera repetición.",
    explanation: "El uno y el dos abren dos entradas. La tercera consulta encuentra el uno. La cuenta de consultas llega a tres y la libreta se queda con dos claves.",
    exitQuestion: "¿Por qué cuatro marcas distintas requieren seis comparaciones en el método anterior y cuatro consultas aquí?",
  },
  {
    id: "D01.6", title: "¿Cabe la libreta y ahorra trabajo?", minutes: 10, activityType: "PRACTICE", runtimeMode: "FUNCTION",
    requires: ["A10.7", "D01.4", "D01.5"], skill: "elegir-estrategia", family: "trabajo", variant: "coste-y-capacidad", grade: 4, trainable: true,
    objective: "Elegir un plan que respete la capacidad y reduzca las operaciones según un modelo explícito.",
    task: "`data` trae `marcas`, de cero a cuatro enteros distintos del 1 al 4, y `espacio`, un número entero de páginas de 0 a 4. El plan `lista` compara cada llegada con todas las anteriores en la lista original. El plan `libreta` consulta una vez por llegada y necesita una página por marca distinta. Cada comparación o consulta vale un punto. Devuelve `libreta` solo si cabe y gasta menos puntos. En los demás casos devuelve `lista`, también en empate o sin marcas. La plantilla calcula las comparaciones.",
    theory: "Dos recorridos de reparto cuestan cinco y tres fichas. El segundo necesita una bicicleta. Si falta la bicicleta, el menor coste no basta para elegirlo. Los puntos de este ejercicio representan un acuerdo de cálculo, no segundos reales.",
    starter: plan('return "lista"'),
    tests: [example({ marcas: [1, 2, 3], espacio: 3 }, "lista"), example({ marcas: [1, 2, 3, 4], espacio: 4 }, "libreta"), example({ marcas: [1, 2, 3, 4], espacio: 3 }, "lista"), example({ marcas: [], espacio: 0 }, "lista"), hidden({ marcas: [4, 3], espacio: 4 }, "lista"), hidden({ marcas: [3, 4, 1, 2], espacio: 4 }, "libreta")],
    hints: ["¿Cuántas páginas exige cada uno de los tres primeros lotes?", "Con tres marcas distintas compara cero más uno más dos con tres consultas.", "Mantén las cuatro marcas y quita una página. ¿Todavía puedes elegir el mismo plan?"],
    solution: plan('if len(marcas) <= data["espacio"] and len(marcas) < revisiones:\n    return "libreta"\nreturn "lista"'),
    alternative: solve('n = len(data["marcas"])\nif n > data["espacio"] or sum(range(n)) <= n:\n    return "lista"\nreturn "libreta"'),
    mistake: plan('if len(marcas) < revisiones:\n    return "libreta"\nreturn "lista"'),
    commonError: "Elegir solo por puntos recomienda una libreta de tres páginas para cuatro marcas.",
    explanation: "Para tres marcas, ambos planes cuestan tres puntos. La cuarta añade tres comparaciones o una consulta. Ahora cuatro consultas ganan a seis comparaciones, siempre que haya cuatro páginas.",
    exitQuestion: "Si cada consulta costara dos puntos, ¿seguirías eligiendo la libreta para cuatro marcas?",
  },
  {
    id: "D01.7", title: "El trabajo del puesto de acceso", minutes: 10, activityType: "INTEGRATION", runtimeMode: "FUNCTION",
    requires: ["B07.2", "C01.5", "D01.3", "D01.4", "D01.5"], skill: "contar-revisiones", family: "trabajo", variant: "consultas-independientes", grade: 3, trainable: true,
    objective: "Detener una consulta al acertar y empezar la siguiente sin perder las pendientes.",
    task: `${groups} En a llegan peticiones. Para cada una mira los permisos de b desde el principio hasta encontrar el primer número igual o agotar la lista. Devuelve una lista con la cantidad de permisos mirados por petición, incluido el acierto. Atiende también las repetidas. Sin permisos cada petición cuesta cero. Sin peticiones devuelve \`[]\`.`,
    theory: "Una bibliotecaria busca cada título empezando por el primer estante. Encontrar el primer libro termina esa búsqueda. El lector que espera aún necesita la suya.",
    starter: solve("return []"),
    tests: [example(pair([1, 2, 1], [1, 3]), [1, 2, 1]), example(pair([2, 1], []), [0, 0]), example(pair([], [1]), []), hidden(pair([3, 2], [2, 2, 3]), [3, 1]), hidden(pair([1], [3, 1, 1]), [2]), hidden(pair([1, 1], [2]), [1, 1])],
    hints: ["¿Con qué permiso empieza la última petición del primer ejemplo?", "¿Qué cuenta pertenece a una sola petición y qué resultado reúne a todas?", "Comprueba la diferencia entre no recibir peticiones y no tener permisos."],
    solution: `def coste(pedido, permisos):
    cuenta = 0
    for permiso in permisos:
        cuenta = cuenta + 1
        if permiso == pedido:
            return cuenta
    return cuenta

` + solve('costes = []\nfor pedido in data["a"]:\n    costes.append(coste(pedido, data["b"]))\nreturn costes'),
    alternative: solve('primero = {}\nfor i, permiso in enumerate(data["b"]):\n    if permiso not in primero:\n        primero[permiso] = i + 1\nreturn [primero.get(p, len(data["b"])) for p in data["a"]]'),
    mistake: solve('costes = []\nfor p in data["a"]:\n    cuenta = 0\n    for permiso in data["b"]:\n        cuenta += 1\n        if permiso == p:\n            return costes + [cuenta]\n    costes.append(cuenta)\nreturn costes'),
    commonError: "Terminar todo el trabajo al primer permiso válido deja sin atender las peticiones siguientes.",
    explanation: "El primer uno coincide al mirar un permiso. El dos obliga a revisar ambos. El último uno vuelve al principio y cuesta uno. También podrías guardar el coste de la primera coincidencia de cada permiso.",
    exitQuestion: "Si llegan muchas peticiones iguales, ¿qué dato guardarías para contestarlas sin repetir la búsqueda?",
  },
  {
    id: "D02.1", title: "¿Hasta dónde está lista la fila?", minutes: 6, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["B09.4", "B10.2", "D01.1"], skill: "delimitar-parte-ordenada", family: "orden", variant: "primer-descenso", grade: 2, trainable: true,
    objective: "Localizar el final del tramo ordenado que empieza en la primera posición.",
    task: `${heights} Devuelve cuántas personas seguidas desde el inicio están ya en orden. Para justo antes del primer descenso. Sin personas devuelve cero. La plantilla se detiene demasiado pronto cuando dos alturas coinciden.`,
    theory: "Las horas 8, 8, 10, 9 están en orden hasta las diez. Las dos citas de las ocho pueden quedarse juntas. La de las nueve obliga a revisar la colocación.",
    starter: solve("i = 1\nif len(data) == 0:\n    return 0\nwhile i < len(data):\n    if data[i] <= data[i - 1]:\n        return i\n    i = i + 1\nreturn i"),
    tests: [example([1, 1, 3, 2], 3), example([2, 1, 2, 3], 1), example([], 0), example([2], 1), hidden([3, 3, 3], 3), hidden([1, 2, 3, 1, 1], 3)],
    hints: ["¿Hay que mover a alguien si mide lo mismo que su vecino?", "Compara cada altura con la que acaba de pasar.", "En [2, 1, 2, 3] hay un tramo largo al final. ¿Empieza con la primera persona?"],
    solution: solve("i = 1\nif len(data) == 0:\n    return 0\nwhile i < len(data):\n    if data[i] < data[i - 1]:\n        return i\n    i = i + 1\nreturn i"),
    alternative: solve("total = 0\nanterior = 0\nfor altura in data:\n    if altura < anterior:\n        return total\n    total += 1\n    anterior = altura\nreturn total"),
    mistake: solve("return len(data)"),
    commonError: "Contar toda la fila incluye a la persona de altura dos que aparece después del tres.",
    explanation: "El segundo uno mantiene el orden y el tres también. El dos es menor que el tres. Quedan tres personas al principio que no necesitan cambiar de orden entre ellas.",
    exitQuestion: "¿Por qué comparar solo con la primera altura deja pasar [1, 3, 2]?",
  },
  {
    id: "D02.2", title: "El turno de quien acaba de llegar", minutes: 6, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["B06.5", "B09.6", "D02.1"], skill: "insertar-en-orden", family: "orden", variant: "despues-de-iguales", grade: 1, trainable: true,
    objective: "Elegir el hueco de llegada sin adelantar a quienes empatan.",
    task: `${insertTask} Devuelve cuántas personas quedarán delante de ella. Puede ir al principio, entre dos personas o al final. Con la fila vacía devuelve cero. Corrige el trato de los empates.`,
    theory: "Una solicitud del martes va detrás de todas las del lunes y también de las que ya llegaron el martes. Si delante quedan dos solicitudes, la nueva ocupará el índice dos.",
    starter: position("<"),
    tests: [example(arrival([1, 2, 2, 3], 2), 3), example(arrival([2, 3], 1), 0), example(arrival([], 3), 0), example(arrival([1, 2], 3), 2), hidden(arrival([3, 3], 3), 2), hidden(arrival([1, 1, 3], 2), 2)],
    hints: ["¿Quién llegó antes entre quienes miden dos?", "Separa a quienes deben quedar delante de quienes son más altos.", "Si todos miden lo mismo, ¿va delante o detrás del grupo?"],
    solution: position("<="),
    alternative: solve('fila = data["fila"]\ni = 0\nwhile i < len(fila) and fila[i] <= data["nueva"]:\n    i += 1\nreturn i'),
    mistake: position("=="),
    commonError: "Contar solo a quienes empatan deja fuera a las personas de menor altura.",
    explanation: "En [1, 2, 2, 3] quedan delante la persona de altura uno y las dos de altura dos. La nueva va detrás de esas tres y antes de la de altura tres.",
    exitQuestion: "¿Qué respuesta cambiaría si los recién llegados tuvieran prioridad en un empate?",
  },
  {
    id: "D02.3", title: "Una persona más sin perder a nadie", minutes: 8, activityType: "PRACTICE", runtimeMode: "FUNCTION",
    requires: ["B07.2", "D02.2"], skill: "insertar-en-orden", family: "orden", variant: "conservar-resto", grade: 3, trainable: true,
    objective: "Insertar un valor una sola vez y conservar todas las posiciones anteriores.",
    task: `${insertTask} Devuelve la lista completa de alturas en orden con la nueva persona incluida una vez. Si la fila está vacía devuelve solo su altura en una lista. La función colocar recibe la fila y la nueva altura. Completa la construcción de la salida.`,
    theory: "Al añadir una parada a una ruta, puedes copiar las paradas a otra hoja. Conserva una señal que indique si la parada nueva aún está pendiente. Revisa esa señal al acabar.",
    starter: 'def colocar(fila, nueva):\n    salida = []\n    pendiente = True\n    for altura in fila:\n        salida.append(altura)\n    return salida\n\n' + solve('return colocar(data["fila"], data["nueva"])'),
    tests: [example(arrival([1, 3, 3], 2), [1, 2, 3, 3]), example(arrival([1, 2], 3), [1, 2, 3]), example(arrival([], 2), [2]), hidden(arrival([2, 2], 2), [2, 2, 2]), hidden(arrival([3, 3], 1), [1, 3, 3]), hidden(arrival([1, 2, 2, 3, 3], 2), [1, 2, 2, 2, 3, 3])],
    hints: ["¿Qué altura aparece justo después del hueco si la hay?", "¿Qué cambia al colocar a la nueva persona por primera vez?", "Comprueba que siempre sale una altura más, incluso si nunca aparece alguien mayor."],
    solution: insert + "\n\n" + solve('return colocar(data["fila"], data["nueva"])'),
    alternative: solve('fila = data["fila"].copy()\ni = 0\nwhile i < len(fila) and fila[i] <= data["nueva"]:\n    i += 1\nfila.insert(i, data["nueva"])\nreturn fila'),
    mistake: solve('salida = []\nfor x in data["fila"]:\n    if x > data["nueva"]:\n        salida.append(data["nueva"])\n    salida.append(x)\nreturn salida'),
    commonError: "Añadir la altura nueva delante de cada persona más alta coloca dos doses delante de los dos treses.",
    explanation: "Se copia el uno. Antes del primer tres se coloca el dos y se marca como colocado. Los dos treses pasan a la lista. Si nadie era más alto, al terminar todavía queda una persona por colocar.",
    exitQuestion: "¿Por qué ver solo las alturas finales no permite saber qué persona de altura dos llegó antes?",
  },
  {
    id: "D02.4", title: "La fila crece con cada llegada", minutes: 8, activityType: "PRACTICE", runtimeMode: "FUNCTION",
    requires: ["C01.3", "D02.1", "D02.3"], skill: "mantener-orden", family: "orden", variant: "insertar-sucesivamente", grade: 3, trainable: true,
    objective: "Mantener ordenada la parte recibida al incorporar el siguiente dato.",
    task: `${heights} Las personas llegan en el orden de data, que puede estar desordenado. Tras cada llegada conserva en orden a todas las recibidas. Devuelve la fila final de alturas, incluidas las repetidas, o \`[]\` si nadie llega. Ya tienes colocar(fila, nueva), que devuelve otra lista ordenada con esa llegada. Repara el uso de su respuesta.`,
    theory: "Al ordenar cartas en la mano, cada carta nueva se coloca entre las que ya estaban ordenadas. Solo necesitas saber que esa parte sigue en orden para incorporar la siguiente.",
    starter: insert + "\n\n" + solve("fila = []\nfor altura in data:\n    fila = colocar([], altura)\nreturn fila"),
    tests: [example([3, 1, 2, 1], [1, 1, 2, 3]), example([2, 2], [2, 2]), example([], []), hidden([3, 2, 1], [1, 2, 3]), hidden([1], [1]), hidden([2, 3, 1, 3, 2], [1, 2, 2, 3, 3])],
    hints: ["¿Qué debería recibir colocar cuando llega la segunda persona?", "¿Dónde queda la lista que devolvió la llamada anterior?", "Para [3, 1, 2, 1] revisa que después de tres llegadas haya tres alturas en orden."],
    solution: insert + "\n\n" + solve("fila = []\nfor altura in data:\n    fila = colocar(fila, altura)\nreturn fila"),
    alternative: solve("return sorted(data)"),
    mistake: solve("return sorted(set(data))"),
    commonError: "Guardar solo las alturas distintas deja una única persona en la fila [2, 2].",
    explanation: "Primero queda [3]. Al insertar uno queda [1, 3]. El dos cabe en medio y el último uno va detrás del primero. Este modo de ordenar se llama ordenación por inserción. Si solo interesa el resultado final, `sorted(data)` devuelve una copia ordenada.",
    exitQuestion: "¿Qué parte de la fila podrías dar por ordenada antes de colocar la última altura?",
  },
  {
    id: "D02.5", title: "¿Qué fila pasa primero?", minutes: 6, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["B04.5", "B09.6", "D02.1"], skill: "elegir-frente", family: "mezcla", variant: "desempatar", grade: 2, trainable: true,
    objective: "Elegir el siguiente origen sin consultar una fila vacía.",
    task: `${rows} Pasa quien tenga el número menor. Si empatan pasa primero la fila a. Devuelve el texto \`a\` o \`b\` según la fila elegida. Si ambas están vacías devuelve \`fin\`. La plantilla ya se ocupa de los vacíos. Corrige la decisión cuando ambas tienen personas.`,
    theory: "Dos agendas muestran su cita más temprana arriba. Para elegir la siguiente basta comparar las dos primeras horas. Si una agenda se desordena, podría ocultar una cita anterior.",
    starter: solve('a = data["a"]\nb = data["b"]\nif len(a) == 0 and len(b) == 0:\n    return "fin"\nif len(a) == 0:\n    return "b"\nif len(b) == 0:\n    return "a"\nif a[0] < b[0]:\n    return "a"\nreturn "b"'),
    tests: [example(pair([2, 3], [2]), "a"), example(pair([2], [1, 3]), "b"), example(pair([], []), "fin"), example(pair([], [1]), "b"), hidden(pair([3], []), "a"), hidden(pair([1, 3], [2, 2]), "a")],
    hints: ["¿Cuál de las dos filas tiene prioridad cuando ves dos doses?", "¿Podría estar el menor número detrás de otro mayor?", "Prueba filas de tamaños diferentes con el mismo primer número."],
    solution: solve('a = data["a"]\nb = data["b"]\nif len(a) == 0 and len(b) == 0:\n    return "fin"\nif len(a) == 0:\n    return "b"\nif len(b) == 0:\n    return "a"\nif a[0] <= b[0]:\n    return "a"\nreturn "b"'),
    alternative: solve('a, b = data["a"], data["b"]\nif a and (not b or a[0] <= b[0]):\n    return "a"\nif b:\n    return "b"\nreturn "fin"'),
    mistake: solve('if data["a"]:\n    return "a"\nif data["b"]:\n    return "b"\nreturn "fin"'),
    commonError: "Dar prioridad a la fila a en todas las situaciones deja pasar un dos antes que un uno.",
    explanation: "Con dos doses delante decide la prioridad de a. Si b empieza por uno, pasa ese uno. Las posiciones siguientes no pueden ofrecer un número menor que el primero de su propia fila.",
    exitQuestion: "¿Qué fila desordenada escondería un uno detrás de un tres?",
  },
  {
    id: "D02.6", title: "Todos los turnos en una fila", minutes: 9, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["B03.5", "B07.2", "D02.4", "D02.5"], skill: "mezclar-en-orden", family: "mezcla", variant: "agotar-filas", grade: 3, trainable: true,
    objective: "Conservar los turnos pendientes cuando se agota una de las dos filas.",
    task: `${rows} Devuelve una lista con todos los números de ambas filas de menor a mayor. Conserva las repeticiones. Si ambas están vacías devuelve \`[]\`. La plantilla avanza i en a y j en b según quién pasa, con prioridad para a al empatar. Completa el final para que nadie se pierda.`,
    theory: "Al intercalar dos montones de cartas, cada montón tiene su propia posición pendiente. Si uno se termina, las cartas del otro ya están ordenadas. Con `i < len(a)` sabes si queda una carta en a antes de mirar `a[i]`.",
    starter: merge("<=", "a[i]", "b[j]", "# Faltan los turnos que siguen esperando."),
    tests: [example(pair([1, 3], [2]), [1, 2, 3]), example(pair([2], [2, 2]), [2, 2, 2]), example(pair([], [1, 3]), [1, 3]), example(pair([], []), []), hidden(pair([1, 2], []), [1, 2]), hidden(pair([2, 3], [1, 1, 3]), [1, 1, 2, 3, 3])],
    hints: ["Cuando sale el dos de b en el primer ejemplo, ¿quién queda esperando?", "Cada índice señala el primero que aún falta de su fila.", "Comprueba los dos extremos: una fila que empieza vacía y otra que se agota en un empate."],
    solution: merge("<=", "a[i]", "b[j]", rest("a[i]", "b[j]")),
    alternative: solve('return sorted(data["a"] + data["b"])'),
    mistake: merge("<=", "a[i]", "b[j]", "salida.extend(a)\nsalida.extend(b)"),
    commonError: "Copiar al final las filas completas vuelve a incluir a quienes ya pasaron.",
    explanation: "Pasa el uno y avanza i. Pasa el dos y avanza j. Ahora b está vacía y en a queda el tres. Al copiar desde i, cada número aparece tantas veces como llegó.",
    exitQuestion: "Si solo vieras [2, 2, 2], ¿podrías saber de qué fila salió el primer dos?",
  },
  {
    id: "D02.7", title: "El origen de cada aviso", minutes: 10, activityType: "INTEGRATION", runtimeMode: "FUNCTION",
    requires: ["B07.2", "D02.5", "D02.6"], skill: "mezclar-en-orden", family: "mezcla", variant: "orden-de-origen", grade: 3, trainable: true,
    objective: "Hacer visible el desempate al unir dos secuencias conservando el origen.",
    task: `${rows} Los números son minutos de llegada de avisos de dos estaciones. Atiende primero los minutos menores. A igual minuto atiende todos los avisos de a antes que los de b. Devuelve una lista con la letra \`a\` o \`b\` de cada aviso en el orden de atención. Sin avisos devuelve \`[]\`.`,
    theory: "En una carrera dos corredores pueden marcar el mismo tiempo. Publicar solo los tiempos no permite saber a quién se entregó la primera medalla. El nombre en la clasificación hace visible esa decisión.",
    starter: solve("return []"),
    tests: [example(pair([1, 3], [2]), ["a", "b", "a"]), example(pair([2, 2], [2]), ["a", "a", "b"]), example(pair([], [1, 2]), ["b", "b"]), example(pair([], []), []), hidden(pair([3], [1, 3, 3]), ["b", "a", "b", "b"]), hidden(pair([1, 3], []), ["a", "a"]), hidden(pair([2, 3], [1, 2]), ["b", "a", "b", "a"])],
    hints: ["¿Qué dos letras podrían intercambiarse sin cambiar los minutos?", "Al atender un aviso, ¿en qué estación cambia el siguiente pendiente?", "Con tres avisos del mismo minuto comprueba que los dos de a aparecen antes que el de b."],
    solution: merge("<=", '"a"', '"b"', rest('"a"', '"b"')),
    alternative: solve('salida = []\nfor minuto in [1, 2, 3]:\n    for origen in ["a", "b"]:\n        for aviso in data[origen]:\n            if aviso == minuto:\n                salida.append(origen)\nreturn salida'),
    mistake: merge("<", '"a"', '"b"', rest('"a"', '"b"')),
    commonError: "Elegir b cuando los minutos coinciden empieza por b aunque todavía quedan dos avisos de a de ese mismo minuto.",
    explanation: "Con [1, 3] y [2], primero avisa a, luego b y queda un aviso de a. Si los tres llegan en el minuto dos, la prioridad se aplica otra vez después del primer aviso de a. También podrías revisar las dos listas por cada minuto, siempre en el orden a, b. Eso repetiría lecturas.",
    exitQuestion: "Si mañana tiene prioridad b, ¿qué ejemplo conservaría los minutos pero cambiaría la lista de letras?",
  },
  {
    id: "D03.1", title: "¿Cuántas posiciones siguen en juego?", minutes: 5, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["B03.5", "B04.3", "B08.2", "D02.1"], skill: "delimitar-candidatos", family: "intervalo", variant: "extremos-incluidos", grade: 1, trainable: true,
    objective: "Distinguir un intervalo vacío de uno con un único candidato.",
    task: `${bounds} Devuelve cuántos índices siguen en juego. Repara la condición para contar también el último.`,
    theory: "Entre los asientos 4 y 6 hay dos pasos, pero puedes sentarte en tres lugares: 4, 5 y 6. El conjunto de posiciones consecutivas entre dos extremos se llama intervalo.",
    starter: solve('i = data["inicio"]\ncuenta = 0\nwhile i < data["fin"]:\n    cuenta = cuenta + 1\n    i = i + 1\nreturn cuenta'),
    tests: [example(interval(2, 4), 3), example(interval(2, 2), 1), example(interval(3, 2), 0), hidden(interval(0, 6), 7), hidden(interval(6, 0), 0), hidden(interval(0, 0), 1)],
    hints: ["¿Qué índice queda si los dos extremos son dos?", "Compara la posición que estás contando con la última permitida.", "Al pasar de inicio dos a tres con fin dos, la cuenta debe bajar de uno a cero."],
    solution: solve('i = data["inicio"]\ncuenta = 0\nwhile i <= data["fin"]:\n    cuenta = cuenta + 1\n    i = i + 1\nreturn cuenta'),
    alternative: solve('return max(0, data["fin"] - data["inicio"] + 1)'),
    mistake: solve('return data["fin"] - data["inicio"]'),
    commonError: "Restar los extremos da cero cuando aún queda una posición por revisar.",
    explanation: "Desde dos se cuentan dos, tres y cuatro. Si el inicio y el fin coinciden, se cuenta esa única posición. Si ya se cruzaron, no se entra al recorrido.",
    exitQuestion: "¿Qué pasa si dejas de buscar en cuanto coinciden los extremos?",
  },
  {
    id: "D03.2", title: "La posición central del tramo", minutes: 6, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["D03.1"], skill: "elegir-centro", family: "intervalo", variant: "central-izquierdo", grade: 2, trainable: false,
    objective: "Calcular un índice central referido al comienzo real del tramo.",
    task: `${bounds} Devuelve el índice central o −1 si no quedan posiciones. Cuando hay dos centrales elige el izquierdo. Para estos números no negativos, dividir entre dos con \`//\` conserva la parte entera: \`7 // 2\` da 3. La plantilla solo usa el extremo final. Corrígela para cualquier inicio.`,
    theory: "Los asientos del 4 al 7 tienen dos centrales, 5 y 6. Sumar los extremos y dividir entre dos sitúa el centro entre ambos. `(4 + 7) // 2` elige el cinco. Los paréntesis hacen que se sume antes de dividir.",
    starter: solve('inicio = data["inicio"]\nfin = data["fin"]\nif inicio > fin:\n    return -1\nreturn fin // 2'),
    tests: [example(interval(0, 4), 2), example(interval(2, 4), 3), example(interval(2, 5), 3), example(interval(3, 2), -1), hidden(interval(6, 6), 6), hidden(interval(1, 6), 3)],
    hints: ["Si el fin sigue en cuatro y el inicio avanza dos puestos, ¿se mueve el centro?", "Dibuja las posiciones de dos a cinco. ¿Qué dos están en medio?", "Si queda un único candidato, la respuesta tiene que ser ese mismo índice."],
    solution: solve('inicio = data["inicio"]\nfin = data["fin"]\nif inicio > fin:\n    return -1\nreturn (inicio + fin) // 2'),
    alternative: solve('a, b = data["inicio"], data["fin"]\nif a > b:\n    return -1\nwhile b - a > 1:\n    a += 1\n    b -= 1\nreturn a'),
    mistake: solve('a, b = data["inicio"], data["fin"]\nif a > b:\n    return -1\nreturn (a + b + 1) // 2'),
    commonError: "Redondear hacia arriba elige cuatro entre dos y cinco, aunque se acordó mirar primero el tres.",
    explanation: "Entre dos y cuatro la suma es seis y el centro es tres. Entre dos y cinco la suma es siete y la división entera también da tres. Con los extremos cruzados se devuelve −1 antes de calcular.",
    exitQuestion: "¿Qué dos índices centrales tiene el tramo de uno a cuatro?",
  },
  {
    id: "D03.3", title: "Qué posiciones aún podrían servir", minutes: 8, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["D02.5", "D03.1", "D03.2"], skill: "descartar-mitad", family: "intervalo", variant: "un-descarte", grade: 3, trainable: true,
    objective: "Justificar qué lado se puede descartar usando una sola comparación central.",
    task: `${search} Puede haber valores repetidos. Mira una sola vez el centro de la fila. ${center} Si aciertas devuelve solo ese índice en una lista. Si no, devuelve en orden todos los índices del lado donde seguirías buscando, sin mirar otros valores. Sin posiciones devuelve \`[]\`. La plantilla vuelve a incluir el centro descartado.`,
    theory: "Los precios están ordenados. Si el del centro es cinco, todo lo anterior cuesta como máximo cinco. Para encontrar siete puedes descartar ese precio y todo lo anterior. No podrías hacerlo con precios desordenados.",
    starter: step("medio", "medio"),
    tests: [example(query([1, 2, 4, 5], 3), [2, 3]), example(query([1, 2, 4, 5], 1), [0]), example(query([1, 2, 4, 5], 2), [1]), example(query([], 1), []), hidden(query([3], 4), []), hidden(query([1, 1, 3, 4, 4], 2), [0, 1]), hidden(query([3, 3], 3), [0])],
    hints: ["Si el centro contiene dos, ¿puede haber un tres a su izquierda?", "¿Qué sabes ya de la propia posición central después de fallar?", "Con un único dato distinto de la meta no debe quedar ningún índice."],
    solution: step("medio - 1", "medio + 1"),
    alternative: solve('fila = data["fila"]\nif not fila:\n    return []\nm = (len(fila) - 1) // 2\nif fila[m] == data["meta"]:\n    return [m]\nif fila[m] > data["meta"]:\n    return list(range(m))\nreturn list(range(m + 1, len(fila)))'),
    mistake: step("medio - 1", "medio + 2"),
    commonError: "Saltar dos puestos a la derecha elimina también al vecino que aún podría servir.",
    explanation: "En [1, 2, 4, 5] se consulta el índice uno. Su valor dos descarta los índices cero y uno al buscar tres. Quedan dos y tres. Aunque al ver toda la fila sepas que falta el tres, todavía no se han consultado esos datos.",
    exitQuestion: "Si la fila fuera [3, 2, 4, 5], ¿qué respuesta borrarías por error al buscar tres?",
  },
  {
    id: "D03.4", title: "El rastro de la búsqueda", minutes: 9, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["B03.2", "B08.1", "D03.3"], skill: "descartar-mitad", family: "intervalo", variant: "rastro-de-centros", grade: 3, trainable: true,
    objective: "Repetir el descarte sobre el tramo pendiente y registrar cada posición consultada.",
    task: `${search} Se admiten repeticiones. Empieza con toda la fila. ${center} Anota el índice consultado. Si aciertas termina; si el valor es menor que la meta sigue solo a la derecha y si es mayor solo a la izquierda. Excluye el centro en ambos casos. Devuelve los índices en orden de consulta hasta acertar o agotar el tramo. Sin fila devuelve \`[]\`. La plantilla sigue por el lado equivocado.`,
    theory: "En una guía ordenada, después de descartar las páginas del 0 al 3, las páginas del 4 al 6 tienen centro 5. La numeración original se mantiene. Repetir esta reducción se llama búsqueda binaria.",
    starter: trace(">"),
    tests: [example(query([1, 2, 4, 5], 3), [1, 2]), example(query([1, 2, 4, 5], 5), [1, 2, 3]), example(query([1, 2, 4, 5], 1), [1, 0]), example(query([], 3), []), hidden(query([2, 2, 2], 2), [1]), hidden(query([1], 0), [0]), hidden(query([1, 1, 3, 4, 4, 5], 6), [2, 4, 5])],
    hints: ["¿Qué índice se consulta primero en una fila de cuatro?", "Si el dos queda corto, ¿qué extremo debe moverse para conservar los valores mayores?", "Al buscar cinco comprueba que llegas al último índice aunque en ese momento quede un solo candidato."],
    solution: trace("<"),
    alternative: solve('pendientes = list(range(len(data["fila"])))\nvisitas = []\nwhile pendientes:\n    k = (len(pendientes) - 1) // 2\n    i = pendientes[k]\n    visitas.append(i)\n    valor = data["fila"][i]\n    if valor == data["meta"]:\n        break\n    pendientes = pendientes[k + 1:] if valor < data["meta"] else pendientes[:k]\nreturn visitas'),
    mistake: trace("<", "<"),
    commonError: "Parar al juntar los extremos deja sin visitar el último candidato.",
    explanation: "Al buscar tres se mira el índice uno y se encuentra dos. Entre los índices dos y tres toca mirar el dos, cuyo valor es cuatro. Ahora inicio es dos y fin es uno. La búsqueda termina sin acierto tras dos consultas.",
    exitQuestion: "¿Qué ocurriría si al quedar una sola posición fallida la mantuvieras en el tramo?",
  },
  {
    id: "D03.5", title: "El puesto de la etiqueta", minutes: 9, activityType: "PRACTICE", runtimeMode: "FUNCTION",
    requires: ["B09.3", "D03.4"], skill: "buscar-en-orden", family: "busqueda", variant: "exacta-sin-empates", grade: 3, trainable: true,
    objective: "Resolver una búsqueda exacta en los extremos y reconocer cuándo se agotan los candidatos.",
    task: "`data` contiene `fila`, una lista de cero a cinco etiquetas enteras distintas del 1 al 5 ordenadas de menor a mayor, y `meta`, un entero del 0 al 6. Los índices empiezan en cero. Devuelve el índice de la etiqueta igual a la meta, o −1 si falta, también en una fila vacía. Prueba a reducir el tramo de búsqueda y compara a mano con leer desde el principio.",
    theory: "Para localizar un kilómetro señalado en un mapa ordenado puedes revisar cada marca en secuencia o empezar en medio. Las dos estrategias deben coincidir en la ubicación y en la ausencia. Pueden visitar marcas distintas.",
    starter: solve("return -1"),
    tests: [example(query([1, 2, 4, 5], 1), 0), example(query([1, 2, 4, 5], 5), 3), example(query([1, 2, 4, 5], 3), -1), example(query([], 1), -1), hidden(query([4], 4), 0), hidden(query([1, 3, 5], 6), -1), hidden(query([2, 3, 4, 5], 4), 2)],
    hints: ["¿Qué distingue una etiqueta en la posición cero de una ausente?", "Recupera el rastro de centros. ¿Qué consulta permite dar una respuesta definitiva?", "Contrasta buscar el último valor y buscar uno que estaría entre dos etiquetas."],
    solution: exact,
    alternative: linear("=="),
    mistake: linear(">="),
    commonError: "Aceptar la primera etiqueta superior devuelve el índice del cuatro al pedir el tres.",
    explanation: "Para cinco se miran los índices uno, dos y tres. La última comparación acierta. Para tres se descartan primero uno y dos, los valores menores, y después cuatro y cinco. Ya no queda ninguna etiqueta posible.",
    exitQuestion: "¿En qué ejemplo revisar desde el principio encuentra la respuesta con menos consultas?",
  },
  {
    id: "D03.6", title: "La primera etiqueta del mismo número", minutes: 10, activityType: "PRACTICE", runtimeMode: "FUNCTION",
    requires: ["B09.6", "D02.2", "D03.5"], skill: "buscar-en-orden", family: "busqueda", variant: "primera-igual", grade: 3, trainable: true,
    objective: "Conservar un acierto provisional y buscar una coincidencia anterior.",
    task: `${search} Ahora se permiten repeticiones. Devuelve el primer índice que contiene la meta. Si falta o la fila está vacía devuelve −1. Repara la búsqueda de la plantilla para que encontrar una etiqueta intermedia no oculte una anterior.`,
    theory: "Si encuentras una foto de mayo, ya tienes una candidata para la primera foto de ese mes. Al revisar un álbum ordenado solo una foto anterior podría mejorarla. Conserva la candidata mientras buscas.",
    starter: exact,
    tests: [example(query([1, 2, 2, 2, 4], 2), 1), example(query([2, 2, 2], 2), 0), example(query([1, 2, 4, 5], 3), -1), example(query([], 2), -1), hidden(query([1, 3, 3, 4, 5, 5], 5), 4), hidden(query([1], 1), 0), hidden(query([1, 1, 3, 3], 0), -1)],
    hints: ["¿Cuál de los tres doses se mira primero en el primer ejemplo?", "Si ya encontraste un dos, ¿qué posiciones podrían mejorar su índice?", "Al agotar la búsqueda de una posición anterior, comprueba que no hayas olvidado el mejor acierto."],
    solution: first,
    alternative: linear("=="),
    mistake: solve('ultimo = -1\nfor i in range(len(data["fila"])):\n    if data["fila"][i] == data["meta"]:\n        ultimo = i\nreturn ultimo'),
    commonError: "Sustituir el índice cada vez que se ve otro dos al recorrer desde el principio conserva el último.",
    explanation: "El índice dos contiene la meta y queda guardado. A su izquierda se mira el cero, cuyo valor es uno. Queda el índice uno, que también contiene dos. Mejora el anterior y es la primera coincidencia.",
    exitQuestion: "¿Qué parte mantendrías después de acertar si quisieras la última etiqueta igual?",
  },
  {
    id: "D03.7", title: "La primera sala donde cabe el grupo", minutes: 10, activityType: "INTEGRATION", runtimeMode: "FUNCTION",
    requires: ["A11.3", "B09.4", "D03.5", "D03.6"], skill: "buscar-en-orden", family: "busqueda", variant: "primera-suficiente", grade: 4, trainable: true,
    objective: "Elegir qué posiciones descartar cuando superar un límite también sirve.",
    task: "`data` contiene `fila`, las plazas libres de cero a seis salas, ordenadas de menor a mayor y con posibles empates. Cada sala tiene de 1 a 5 plazas. `meta` es el tamaño del grupo, de 1 a 6 personas. Devuelve el índice de la primera sala donde cabe el grupo entero, aunque sobren plazas. Los índices empiezan en cero. Si no hay salas o ninguna sirve devuelve −1.",
    theory: "Para un paquete de cuatro kilos sirven tanto una caja que admite cuatro como una que admite cinco. Si hay varias cajas posibles interesa la primera que cumple la condición. Una coincidencia exacta puede no existir.",
    starter: solve("return -1"),
    tests: [example(query([1, 2, 4, 5], 3), 2), example(query([2, 2, 3], 2), 0), example(query([1, 2], 3), -1), example(query([], 2), -1), hidden(query([3, 4, 4, 5], 1), 0), hidden(query([2, 2, 2, 3, 5], 5), 4), hidden(query([1, 2, 3, 4, 5], 6), -1)],
    hints: ["Si el grupo es de tres, ¿sirve una sala con cuatro plazas?", "Si la sala consultada sirve, ¿qué otras podrían ir antes? Si queda pequeña, ¿qué sabes de las anteriores?", "Contrasta dos salas iguales que admiten al grupo con una fila en la que falta el tamaño exacto."],
    solution: binary("mejor = -1", `if fila[medio] >= meta:
        mejor = medio
        fin = medio - 1
    else:
        inicio = medio + 1`, "mejor"),
    alternative: linear(">="),
    mistake: linear("=="),
    commonError: "Buscar solo una sala de tamaño exacto rechaza al grupo de tres aunque queden cuatro plazas.",
    explanation: "Con [1, 2, 4, 5] el grupo de tres no cabe en la segunda sala ni en la anterior. En la del índice dos sí cabe. Se conserva ese índice y ya no quedan candidatas anteriores. Recorrer desde el principio hasta la primera sala suficiente también da dos.",
    exitQuestion: "Si las plazas fueran [4, 1, 5], ¿qué descarte sería incorrecto para un grupo de tres?",
  },
];
