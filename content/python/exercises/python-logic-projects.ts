import type { ProjectDefinition, ProjectFile } from "../../../src/lib/project";
import type { Json } from "../../../src/lib/types";
import { solve, type ScalarExercise } from "./python-logic-repetition";

// L5.4 · Los identificadores y los archivos son editoriales, no una instalación.
type Programs = Pick<ScalarExercise, "starter" | "solution" | "alternative" | "mistake">;
type Project = {
  project: ProjectDefinition;
  solutionFiles: ProjectFile[];
  alternativeFiles: ProjectFile[];
  mistakeFiles: ProjectFile[];
};
type Fixture = { input: Json; expected: Json; visible: boolean; expectedFiles?: ProjectFile[]; expectedPersistence?: Json };
type Lesson = Omit<ScalarExercise, "tests" | "runtimeMode"> & { tests: Fixture[] } & (Project | { project?: never });
const example = (input: Json, expected: Json): Fixture => ({ input, expected, visible: true });
const hidden = (input: Json, expected: Json): Fixture => ({ input, expected, visible: false });
const code = (starter: string, solution: string, alternative: string, mistake: string): Programs => ({ starter, solution, alternative, mistake });
const fixed = (source: string) => code(source, source, source, source);

// Una cadena es un recurso protegido. Los archivos editables tienen cuatro versiones
// completas; solo las plantillas forman parte del manifiesto público.
function project(main: Programs, others: Record<string, Programs | string>, persist = false): Programs & Project {
  const files = (kind: keyof Programs) => Object.entries({ "main.py": main, ...others }).map(([path, source]) =>
    typeof source === "string" ? { path, content: source, readOnly: true } : { path, content: source[kind] },
  );
  return {
    ...main,
    project: {
      version: 1, entrypoint: "main.py", files: files("starter"),
      ...("pruebas.py" in others ? { testEntrypoint: "pruebas.py" } : {}),
      ...(persist ? { verifyPersistence: true } : {}),
    },
    solutionFiles: files("solution"), alternativeFiles: files("alternative"), mistakeFiles: files("mistake"),
  };
}

const prices = "`data` es una lista de cero a tres precios enteros de 1 a 4 euros. Empiezas con 3 euros. Paga en orden cada precio completo si alcanza el saldo. Si no, conserva el dinero y sigue. Devuelve el saldo final, incluso sin compras.";
const pay = 'def pagar(saldo, precio):\n    if precio <= saldo:\n        return saldo - precio\n    return saldo';
const otherPay = 'def pagar(saldo, precio):\n    if precio > saldo:\n        return saldo\n    return saldo - precio';
const strictPay = 'def pagar(saldo, precio):\n    if precio < saldo:\n        return saldo - precio\n    return saldo';
const importPay = "from reglas import pagar\n\n";
const basket = (line: string) => solve(`saldo = 3\nfor precio in data:\n    ${line}\nreturn saldo`);
const checkout = basket("saldo = pagar(saldo, precio)");
const checkoutCases = () => [example([2, 1], 0), example([2, 2], 1), example([4, 2], 1), example([], 3), hidden([1, 3, 2], 0), hidden([3, 1], 0), hidden([1, 1, 3], 1)];
const own = "«Ejecutar mis pruebas» inicia `pruebas.py`. Si falla un `assert`, se detiene el archivo. Para evaluar la respuesta usa «Comprobar solución».";
const twoBudgets = 'def cerrar(inicial, precios):\n    saldo = inicial\n    for precio in precios:\n        saldo = pagar(saldo, precio)\n    return saldo\n\n';
const travel = 'def viajar(inicio, ordenes):\n    piso = inicio\n    for orden in ordenes:\n        destino = piso + orden\n        if destino >= 0 and destino <= 5:\n            piso = destino\n    return piso';
const travelTest = 'from reglas import viajar\n\nassert viajar(0, [2, -1]) == 1';
// El archivo de salida siempre es nuevo en la primera llamada de cada caso.
type State = Record<string, number | string>;
const file = (state: State) => {
  const fields = Object.keys(state).sort().map(key => `"${key}": ${JSON.stringify(state[key])}`);
  return [{ path: "estado.json", content: `{${fields.join(", ")}}` }];
};
const saved = (input: Json, expected: Json, saldo: number, visible = true): Fixture => ({ input, expected, visible, expectedFiles: file({ saldo }) });
const reopened = (input: Json[], expected: Json, state: State, expectedPersistence: Json, visible = true): Fixture => ({ input, expected, expectedFiles: file(state), expectedPersistence, visible });
const initial = '{"saldo": 2}';
const price = "`data` es un precio entero de 1 a 4 euros. Págalo solo si alcanza el saldo. Si no alcanza, conserva todo el dinero.";
const prepared = "El archivo de lectura `inicial.json` trae una ficha con 2 euros de saldo.";
const disk = 'Cada caso empieza sin `estado.json`. Créalo incluso si no cambia el saldo. Debe contener solo la ficha de saldo, en el formato de `json.dump` sin opciones ni salto de línea, por ejemplo `{"saldo": 1}`.';
const restart = "Cada caso empieza sin `estado.json`. Itera llama a `solve(data)` y después a `solve([])` en otro proceso del mismo caso. Ese proceso conserva los archivos, no las variables. No hay archivos compartidos entre casos o envíos.";
const imports = 'import json\nfrom reglas import pagar\n\n';
const readInitial = 'with open("inicial.json", "r") as archivo:\n    ficha = json.load(archivo)';
const readSaved = 'with open("estado.json", "r") as archivo:\n    guardada = json.load(archivo)';
const write = 'with open("estado.json", "w") as archivo:\n    json.dump(ficha, archivo)';
const charge = 'ficha["saldo"] = pagar(ficha["saldo"], data)';
const resources = { "reglas.py": pay, "inicial.json": initial };
const buy = (body: string) => imports + solve(`${readInitial}\n${body}`);
const openAgain = (after: string) => buy(`antes = ficha["saldo"]\n${charge}\n${write}\n${readSaved}\nreturn {"antes": antes, "despues": ${after}}`);
const storage = (defaults: string) => `import json
from os.path import exists

def cargar():
    if exists("estado.json"):
        with open("estado.json", "r") as archivo:
            return json.load(archivo)
    return ${defaults}

def guardar(estado):
    with open("estado.json", "w") as archivo:
        json.dump(estado, archivo, sort_keys=True)`;
const account = storage(initial);
const storageImport = 'from archivo import cargar, guardar\n';
const purchases = (body: string) => storageImport + importPay + solve(body);
const payAll = 'for precio in data:\n    ficha["saldo"] = pagar(ficha["saldo"], precio)';
const persistBalance = (load: string) => purchases(`ficha = ${load}\n${payAll}\nguardar(ficha)\nreturn ficha["saldo"]`);
const accountTask = "`data` contiene de cero a tres precios enteros de 1 a 4 euros. El saldo inicial es 2. Paga en orden cada precio completo si alcanza o recházalo sin descuento y sigue. `archivo.py` ofrece cargar(), que recupera la ficha guardada o la inicial si no existe, y guardar(ficha), que escribe solo esa ficha en `estado.json`. Guarda la ficha de saldo al terminar, también sin precios.";
const accountFiles = { "archivo.py": account, "reglas.py": pay };
const summary = (start: string, end: string) => purchases(`${start}\nrechazados = 0\nfor precio in data:\n    if precio > ficha["saldo"]:\n        rechazados = rechazados + 1\n    ficha["saldo"] = pagar(ficha["saldo"], precio)\n${end}\nreturn {"saldo": ficha["saldo"], "rechazados": rechazados}`);
const closing = (input: number[], saldo: number, rechazados: number, visible = true) => reopened(input, { saldo, rechazados }, { saldo }, { saldo, rechazados: 0 }, visible);

const lendA = { id: "A", orden: "prestar" };
const lendB = { id: "B", orden: "prestar" };
const backA = { id: "A", orden: "devolver" };
const backB = { id: "B", orden: "devolver" };
const unknown = { id: "X", orden: "prestar" };
const unknownBack = { id: "X", orden: "devolver" };
const cross = [lendA, lendA, lendB, backA];
const free = { A: "libre", B: "libre" };
const onlyA = { A: "prestado", B: "libre" };
const onlyB = { A: "libre", B: "prestado" };
const both = { A: "prestado", B: "prestado" };
const games = '{"A": "libre", "B": "libre"}';
const one = '{"A": "libre", "B": "prestado"}';
const order = "Cada ficha trae `id` (A, B o X) y `orden` (`prestar` o `devolver`). Solo se presta un juego libre y se devuelve uno prestado. Rechaza una orden incompatible o para X, que no existe, sin cambiar ningún juego.";
const queue = `Al abrir por primera vez, A y B están libres. En \`data\` hay de cero a cuatro fichas en orden. ${order} Sigue tras cada rechazo. Devuelve una ficha con \`juegos\` (A y B, cada uno libre o prestado) y \`rechazados\` (número de rechazos de esta llamada). Sin órdenes conserva los juegos y devuelve cero rechazos.`;
const loan = (body: string) => `def prestar(juegos, clave):\n    ${body}\n\n` + solve(`juegos = ${one}\naceptada = prestar(juegos, data)\nreturn {"juegos": juegos, "aceptada": aceptada}`);
const change = `def atender(juegos, ficha):
    clave = ficha["id"]
    if clave not in juegos:
        return False
    destino = "prestado"
    if ficha["orden"] == "devolver":
        destino = "libre"
    if juegos[clave] == destino:
        return False
    juegos[clave] = destino
    return True`;
const otherChange = `def atender(juegos, ficha):
    clave = ficha["id"]
    prestar = ficha["orden"] == "prestar"
    previo = "libre" if prestar else "prestado"
    if juegos.get(clave) != previo:
        return False
    juegos[clave] = "prestado" if prestar else "libre"
    return True`;
const always = `def atender(juegos, ficha):
    clave = ficha["id"]
    if clave not in juegos:
        return False
    juegos[clave] = "prestado" if ficha["orden"] == "prestar" else "libre"
    return True`;
const single = (rule: string) => rule + "\n\n" + solve(`juegos = ${one}\naceptada = atender(juegos, data)\nreturn {"juegos": juegos, "aceptada": aceptada}`);
const importRule = 'from reglas import atender\n\n';
const processOrders = `rechazados = 0
for ficha in data:
    aceptada = atender(juegos, ficha)
    if not aceptada:
        rechazados = rechazados + 1`;
const gameReport = 'return {"juegos": juegos, "rechazados": rechazados}';
const inMemory = solve(`juegos = ${games}\n${processOrders}\n${gameReport}`);
const persistGames = (load: string) => storageImport + importRule + solve(`juegos = ${load}\n${processOrders}\nguardar(juegos)\n${gameReport}`);
const gameTest = `from reglas import atender

juegos = ${games}
assert atender(juegos, {"id": "A", "orden": "prestar"}) == True`;
const regression = `${gameTest}
assert atender(juegos, {"id": "A", "orden": "prestar"}) == False
assert juegos["A"] == "prestado"`;
const gameTests = code(gameTest, regression, regression + '\nassert juegos["B"] == "libre"', gameTest);
const sessions = (persist: boolean): Fixture[] => {
  const session = (input: Json[], juegos: typeof free, rechazados: number, visible = true) => {
    const expected = { juegos, rechazados };
    return persist ? reopened(input, expected, juegos, { juegos, rechazados: 0 }, visible) : { input, expected, visible };
  };
  return [
    session(cross, onlyB, 1), session([lendA, lendA], onlyA, 1), session([unknown, backA], free, 2), session([], free, 0),
    session([lendB, lendA, unknownBack, lendB], both, 2, false), session([lendB, backB, backB, lendA], onlyA, 1, false),
    session([lendA, backA, lendA, lendB], both, 0, false), session([lendB, unknown, backB], free, 1, false),
  ];
};
const reserve = `def atender(plazas, ficha):
    sala = ficha["id"]
    if sala not in plazas:
        return False
    cantidad = ficha["plazas"]
    if cantidad > plazas[sala]:
        return False
    plazas[sala] = plazas[sala] - cantidad
    return True`;
const reserveMain = storageImport + importRule + solve('plazas = cargar()\nrechazados = 0\nfor ficha in data:\n    if not atender(plazas, ficha):\n        rechazados = rechazados + 1\nguardar(plazas)\nreturn {"libres": plazas, "rechazados": rechazados}');
const booking = (input: Json[], A: number, B: number, rechazados: number, visible = true) => reopened(input, { libres: { A, B }, rechazados }, { A, B }, { libres: { A, B }, rechazados: 0 }, visible);

const lessons: Lesson[] = [
  {
    id: "C10.1", title: "El dato que vuelve a la caja", minutes: 5, activityType: "GUIDED",
    requires: ["C01.3", "C02.5"], skill: "usar-retorno", family: "responsabilidades", variant: "seguir-saldo", grade: 2, trainable: true,
    objective: "Localizar el dato equivocado en la llamada antes de cambiar la regla que recibe los datos.",
    task: `${prices} La función pagar ya funciona. Sigue la segunda llamada del primer ejemplo y corrige el dato que le llega desde solve.`,
    theory: "Una báscula descuenta el peso de cada paquete que se retira. Si desde diez kilos quitas tres, la siguiente retirada parte de siete. El cálculo puede ser correcto y recibir un peso antiguo.",
    ...code(pay + "\n\n" + basket("saldo = pagar(3, precio)"), pay + "\n\n" + checkout, otherPay + "\n\n" + checkout, strictPay + "\n\n" + checkout),
    tests: checkoutCases(),
    hints: ["¿Cuánto queda antes de pagar el segundo precio de [2, 1]?", "Busca qué valor recibe el primer parámetro en cada vuelta.", "Con [2, 2], el segundo precio supera el dinero restante. Comprueba que aún queda un euro."],
    commonError: "Cambiar la comparación para exigir que sobre dinero impide pagar el último euro de [2, 1].",
    explanation: "La primera llamada recibe tres y dos. Devuelve uno. La siguiente debe recibir ese uno, no los tres iniciales. Con precio uno deja cero y con precio dos conserva uno.",
    exitQuestion: "¿Por qué probar una única compra no descubre el reinicio?",
  },
  {
    id: "C10.2", title: "La caja está en otro archivo", minutes: 6, activityType: "GUIDED",
    requires: ["C01.2", "C10.1"], skill: "seguir-importacion", family: "modulos", variant: "llamada-preparada", grade: 1, trainable: false,
    objective: "Seguir una llamada desde el archivo principal hasta una función que vive en otro archivo.",
    task: `${prices} Ahora tienes dos archivos. Itera llama a solve en \`main.py\`. La línea \`from reglas import pagar\` permite usar allí la función pagar de \`reglas.py\`. Abre ese archivo de lectura para ver en qué orden recibe los datos y corrige la llamada en \`main.py\`.`,
    theory: "Si en medidas.py se define `libres(total, usadas)`, con `from medidas import libres` puedes llamar a `libres(8, 3)` desde otro archivo. Al importar se escribe medidas sin el final .py. El resultado vuelve al lugar de la llamada.",
    ...project(code(importPay + basket("saldo = pagar(precio, saldo)"), importPay + checkout, importPay + basket("resto = pagar(saldo, precio)\n    saldo = resto"), importPay + basket("pagar(saldo, precio)")), { "reglas.py": pay }),
    tests: checkoutCases(),
    hints: ["En [4, 2], ¿con cuánto dinero se intenta la primera compra?", "Compara el primer nombre de la definición con el primer dato de la llamada.", "Vuelve a [2, 1]. El cambio de archivo no debería cambiar el saldo final de cero."],
    commonError: "Llamar a pagar sin guardar su respuesta deja tres euros incluso después de pagar dos.",
    explanation: "La definición en reglas.py espera saldo y después precio. En main.py se envían tres y cuatro, por lo que vuelven los tres euros. Con ellos se paga el dos siguiente y queda uno.",
    exitQuestion: "¿Dónde mirarías si pagar funciona a mano pero recibe el precio en lugar del saldo?",
  },
  {
    id: "C10.3", title: "Una regla que otra caja pueda usar", minutes: 7, activityType: "GUIDED",
    requires: ["C01.5", "C10.2"], skill: "separar-regla", family: "modulos", variant: "trasladar-pago", grade: 2, trainable: true,
    objective: "Separar la decisión sobre un pago del recorrido de todos los precios.",
    task: `${prices} El recorrido y la importación ya están en \`main.py\`. En \`reglas.py\`, completa pagar para que resuelva una sola compra con el saldo y el precio recibidos. No empieces otro recorrido allí.`,
    theory: "Una función que decide si un grupo cabe en la sala necesita plazas libres y tamaño del grupo. Quien organiza la cola elige el grupo siguiente y le pasa las plazas actualizadas.",
    ...project(fixed(importPay + checkout), { "reglas.py": code('def pagar(saldo, precio):\n    return saldo', pay, otherPay, 'def pagar(saldo, precio):\n    return saldo - precio') }),
    tests: checkoutCases(),
    hints: ["¿Qué respuesta da la función provisional aunque alcance el dinero?", "Para una compra, ¿cuándo debe volver el saldo sin descuento?", "Prueba [4, 2]. Rechazar cuatro debe permitir después pagar dos."],
    commonError: "Restar sin comprobar el dinero permite una deuda en la segunda compra de [2, 2].",
    explanation: "El recorrido llama dos veces a la misma regla. Para [2, 2], la primera llamada devuelve uno. A la siguiente le llega uno y no alcanza. La regla devuelve ese mismo uno sin necesitar la lista.",
    exitQuestion: "Si mañana cambiara el saldo inicial, ¿habría que cambiar pagar?",
  },
  {
    id: "C10.4", title: "Dos presupuestos, una sola regla", minutes: 8, activityType: "PRACTICE",
    requires: ["C02.2", "C10.2", "C10.3"], skill: "seguir-importacion", family: "modulos", variant: "dos-presupuestos", grade: 3, trainable: true,
    objective: "Usar la misma regla desde dos recorridos con dinero independiente.",
    task: "Dos personas disponen de 2 y 3 euros. Cada una intenta pagar la misma lista `data` de cero a tres precios enteros de 1 a 4 euros en orden. Solo paga cada precio si alcanza y sigue aun si no alcanza. Devuelve los dos saldos finales en ese orden. Sin precios devuelve `[2, 3]`. En `main.py` usa pagar de `reglas.py` sin copiar su definición. La función cerrar ya hace un recorrido, pero falta conectar los archivos y pedir los dos resultados.",
    theory: "Para usar `avanzar` de tablero.py se escribe `from tablero import avanzar` al principio del archivo que la necesita. Dos jugadores pueden aplicar la misma regla sin compartir su posición.",
    ...project(code(twoBudgets + solve("return [2, 3]"), importPay + twoBudgets + solve("return [cerrar(2, data), cerrar(3, data)]"), importPay + twoBudgets + solve("return [cerrar(n, data) for n in [2, 3]]"), importPay + twoBudgets + solve("a = cerrar(2, data)\nreturn [a, cerrar(a, data)]")), { "reglas.py": pay }),
    tests: [example([3], [2, 0]), example([2, 1], [0, 0]), example([], [2, 3]), hidden([4, 1, 2], [1, 0]), hidden([1, 3, 1], [0, 1]), hidden([2, 2], [0, 1])],
    hints: ["¿Quién puede pagar el precio tres?", "Distingue los datos que se repiten de los que cambian de una llamada a otra.", "Comprueba la lista vacía. El segundo presupuesto no debe depender del primero."],
    commonError: "Empezar el segundo recorrido con el resultado del primero deja dos euros en ambos monederos incluso sin compras.",
    explanation: "La importación permite que cerrar encuentre pagar. La primera persona no alcanza a pagar tres y conserva dos. La segunda parte de sus propios tres y queda a cero. No se reescribe la regla para cada una.",
    exitQuestion: "Si cambia el criterio para aceptar el pago exacto, ¿en qué archivo bastaría corregirlo?",
  },
  {
    id: "C10.5", title: "La prueba que protege el pago exacto", minutes: 8, activityType: "GUIDED",
    requires: ["C02.5", "C10.3", "C10.4"], skill: "comprobar-regresion", family: "modulos", variant: "prueba-en-archivo", grade: 3, trainable: true,
    objective: "Distinguir un fallo en la regla de otro en quien la llama y conservar una prueba independiente.",
    task: `${prices} La llamada de \`main.py\` es correcta. Repara en \`reglas.py\` el rechazo del pago exacto. En \`pruebas.py\` conserva la prueba que comprueba que no hay deuda. Añade un assert para pagar un euro con uno, calculando el resultado a mano. ${own}`,
    theory: "En un archivo de pruebas, `from medidas import libres` y después `assert libres(5, 5) == 0` comprueban la función sin pasar por el programa principal. Un ejemplo donde sobran plazas no detectaría un fallo solo en la igualdad.",
    ...project(fixed(importPay + checkout), {
      "reglas.py": code(strictPay, pay, otherPay, 'def pagar(saldo, precio):\n    return saldo - precio'),
      "pruebas.py": code(importPay + 'assert pagar(1, 2) == 1', importPay + 'assert pagar(1, 2) == 1\nassert pagar(1, 1) == 0', importPay + 'assert pagar(1, 1) == 0\nassert pagar(1, 2) == 1', importPay + 'assert pagar(1, 1) == 0'),
    }),
    tests: checkoutCases(),
    hints: ["¿Qué diferencia hay entre los segundos precios de [2, 1] y [2, 2]?", "Prueba la regla con un euro en la mano, sin la primera compra.", "Después del arreglo, comprueba que el pago exacto deja cero y el precio excesivo deja uno."],
    commonError: "Restar siempre arregla el pago exacto, pero deja un saldo negativo cuando el precio es mayor.",
    explanation: "Con un euro, el precio dos no se paga. Esa prueba sola pasaba antes de la reparación. El precio uno sí debe pagarse y deja cero. La comparación incluye la igualdad y ambas pruebas quedan juntas en pruebas.py.",
    exitQuestion: "¿Qué error dejaría pasar una prueba que comparase pagar con otra llamada idéntica a pagar?",
  },
  {
    id: "C10.6", title: "La bajada después de una orden imposible", minutes: 10, activityType: "INTEGRATION",
    requires: ["C02.6", "C10.3", "C10.4", "C10.5"], skill: "separar-regla", family: "modulos", variant: "viajes-con-prueba", grade: 3, trainable: true,
    objective: "Elegir una regla común para dos trayectos y comprobar un rechazo seguido de una orden válida.",
    task: `Dos ascensores empiezan en los pisos 0 y 5. Ambos reciben \`data\`, una lista de cero a tres desplazamientos enteros de −2 a 2. Súmalos en orden. Si un destino sale de 0 a 5, rechaza esa orden entera y sigue desde el piso anterior. Devuelve los pisos finales en orden de salida, o [0, 5] sin órdenes. Completa viajar(inicio, ordenes) en \`reglas.py\` y usa esa función desde \`main.py\`. Añade en \`pruebas.py\` el recorrido desde 5 con [2, -1]. ${own}`,
    theory: "Una pieza de tablero puede perder una tirada por salirse del borde y aprovechar la siguiente. Una prueba que acabe justo en el rechazo no distingue quedarse quieta de abandonar la partida.",
    ...project(code(solve("return [0, 5]"), 'from reglas import viajar\n\n' + solve('return [viajar(0, data), viajar(5, data)]'), 'from reglas import viajar\n\n' + solve('return [viajar(p, data) for p in [0, 5]]'), 'from reglas import viajar\n\n' + solve('return [viajar(0, data), viajar(5, data)]')), {
      "reglas.py": code('def viajar(inicio, ordenes):\n    return inicio', travel, 'def viajar(inicio, ordenes):\n    for paso in ordenes:\n        if 0 <= inicio + paso <= 5:\n            inicio += paso\n    return inicio', 'def viajar(inicio, ordenes):\n    for paso in ordenes:\n        if not 0 <= inicio + paso <= 5:\n            return inicio\n        inicio += paso\n    return inicio'),
      "pruebas.py": code(travelTest, travelTest + '\nassert viajar(5, [2, -1]) == 4', travelTest + '\nassert 4 == viajar(5, [2, -1])', travelTest),
    }),
    tests: [example([2, -1], [1, 4]), example([-1, 2], [2, 4]), example([], [0, 5]), hidden([1, -2, 1], [2, 4]), hidden([2, 2, 2], [4, 5]), hidden([0, -2, -2], [0, 1])],
    hints: ["Al subir dos, ¿qué ascensor permanece en su sitio?", "¿Qué necesita saber viajar para funcionar desde cualquiera de los pisos?", "Desde cinco, sigue las dos órdenes de la prueba. Comprueba que el rechazo no se convierte en una parada definitiva."],
    commonError: "Devolver el piso en el primer rechazo deja al segundo ascensor en cinco sin intentar la bajada.",
    explanation: "Desde cero, subir dos y bajar uno deja el ascensor en uno. Desde cinco no cabe la subida y la bajada lo lleva a cuatro. Los dos viajes usan la misma función, y la prueba desde cinco exige seguir tras el rechazo.",
    exitQuestion: "¿Qué recorrido corto revelaría que se recorta una subida excesiva al último piso en lugar de rechazarla?",
  },
  {
    id: "C11.1", title: "¿Con cuánto se vuelve a abrir?", minutes: 5, activityType: "GUIDED",
    requires: ["C04.4", "C08.4"], skill: "recuperar-estado", family: "persistencia", variant: "saldo-ausente", grade: 2, trainable: true,
    objective: "Usar el valor inicial solo cuando no existe uno guardado.",
    task: "Antes de usar archivos, `data` representa lo que quedó guardado. Es una ficha vacía o trae `saldo`, un entero de 0 a 3 euros. Devuelve el saldo de apertura. Solo si falta el dato se empieza con dos euros. La plantilla confunde cero con ausencia.",
    theory: "Un cuaderno sin anotaciones no indica cuántas plazas quedan. Si hay un cero escrito, sí lo sabes: no queda ninguna. El cero también es información.",
    ...code(solve('if "saldo" in data:\n    if data["saldo"] > 0:\n        return data["saldo"]\nreturn 2'), solve('if "saldo" in data:\n    return data["saldo"]\nreturn 2'), solve('return data.get("saldo", 2)'), solve('return data.get("saldo", 0)')),
    tests: [example({}, 2), example({ saldo: 0 }, 0), example({ saldo: 1 }, 1), hidden({ saldo: 3 }, 3), hidden({ saldo: 2 }, 2)],
    hints: ["¿En cuál de los dos primeros ejemplos se sabe que se gastó todo?", "¿Hace falta que el número sea positivo para saber que existe el dato?", "Comprueba que solo la ficha vacía necesita un valor de partida."],
    commonError: "Empezar siempre en cero cuando falta el campo deja sin sus dos euros a quien abre por primera vez.",
    explanation: "La ficha vacía no tiene saldo y se asignan dos euros. Si tiene saldo cero, se recupera ese cero. Abrir de nuevo no devuelve el dinero gastado.",
    exitQuestion: "Si el saldo recuperado es dos, ¿sabes si era la primera apertura?",
  },
  {
    id: "C11.2", title: "El saldo del archivo de apertura", minutes: 7, activityType: "GUIDED",
    requires: ["C04.2", "C10.2", "C11.1"], skill: "leer-recurso", family: "persistencia", variant: "lectura-preparada", grade: 2, trainable: false,
    objective: "Usar la ficha leída de un archivo en vez del saldo de un ejercicio anterior.",
    task: `${price} ${prepared} Devuelve el saldo después del intento, sin escribir archivos. En main.py ya se abre el archivo y se lee la ficha. Corrige el dinero que recibe pagar, de reglas.py.`,
    theory: 'JSON es una forma de guardar datos como texto. `import json` permite leerlos. En `with open("turno.json", "r") as archivo:` se abre para leer. La línea sangrada `turno = json.load(archivo)` convierte el texto `{"plazas": 4}` en una ficha de Python. Al salir del bloque el archivo se cierra y la ficha sigue disponible.',
    ...project(code(buy('return pagar(3, data)'), buy('return pagar(ficha["saldo"], data)'), buy('saldo = ficha["saldo"]\nreturn pagar(saldo, data)'), buy('return ficha["saldo"] - data')), resources),
    tests: [example(1, 1), example(2, 0), example(3, 2), hidden(4, 2)],
    hints: ["¿Qué cantidad se ve en inicial.json?", "¿Dónde está disponible ese número después de cerrar el archivo?", "Prueba el precio tres. Si la caja lo acepta, revisa de dónde tomó el saldo."],
    commonError: "Restar el precio leído sin pasar por la regla deja una deuda cuando cuesta tres.",
    explanation: "Se lee la ficha con dos euros. El precio de dos se puede pagar y deja cero. El de tres no se paga y deja dos. La lectura no cambia el archivo de apertura.",
    exitQuestion: "Si mañana se prepara otra ficha inicial, ¿qué dato no conviene dejar fijo en el código?",
  },
  {
    id: "C11.3", title: "Lo que debe quedar escrito", minutes: 7, activityType: "GUIDED",
    requires: ["C08.3", "C11.2"], skill: "guardar-estado", family: "persistencia", variant: "guardar-ficha", grade: 2, trainable: true,
    objective: "Distinguir el número devuelto de la ficha completa que deberá leer la próxima apertura.",
    task: `${price} ${prepared} Devuelve el saldo final como número y guarda el resultado como ficha. ${disk} La plantilla devuelve bien el número pero escribe otro dato.`,
    theory: 'En `with open("turno.json", "w") as archivo:` la w permite escribir y reemplaza el contenido anterior. Dentro, `json.dump(turno, archivo)` guarda la ficha turno. Guardar solo 4 en vez de `{"plazas": 4}` perdería el nombre del campo.',
    ...project(code(buy(`${charge}\nwith open("estado.json", "w") as archivo:\n    json.dump(data, archivo)\nreturn ficha["saldo"]`), buy(`${charge}\n${write}\nreturn ficha["saldo"]`), buy(`saldo = pagar(ficha["saldo"], data)\nwith open("estado.json", "w") as archivo:\n    json.dump({"saldo": saldo}, archivo)\nreturn saldo`), buy(`${write}\n${charge}\nreturn ficha["saldo"]`)), resources),
    tests: [saved(1, 1, 1), saved(2, 0, 0), saved(3, 2, 2), saved(4, 2, 2, false)],
    hints: ["¿Qué se llama data en esta función: el precio o el dinero restante?", "El número de la respuesta ya es correcto. ¿Qué objeto conserva también el nombre del campo?", "Con el pago exacto busca un cero tanto en la respuesta como dentro de la ficha guardada."],
    commonError: "Guardar antes de cobrar deja dos en el archivo aunque la respuesta del pago exacto sea cero.",
    explanation: "Se lee el saldo dos y se sustituye por el saldo tras pagar. Si el precio es uno, se devuelve el número uno pero se escribe una ficha con el campo saldo a uno. El archivo de apertura no se modifica.",
    exitQuestion: "¿Por qué un precio demasiado caro no delata que se guardó antes del intento?",
  },
  {
    id: "C11.4", title: "El recibo tras volver a abrir", minutes: 8, activityType: "PRACTICE",
    requires: ["C04.3", "C08.4", "C11.2", "C11.3"], skill: "recuperar-estado", family: "persistencia", variant: "releer-en-la-llamada", grade: 3, trainable: true,
    objective: "Contrastar el saldo inicial con el que se puede leer después de guardar.",
    task: `${price} ${prepared} ${disk} Devuelve una ficha con \`antes\` (saldo de apertura) y \`despues\` (saldo leído al volver a abrir estado.json tras guardar). El programa empieza con la lectura y el cálculo. Completa la escritura y la nueva lectura en main.py.`,
    theory: "Al actualizar una agenda puedes cerrar el cuaderno y abrirlo otra vez para verificar la nueva hora. Mirar la nota donde hiciste el cálculo no comprueba lo que escribiste en la agenda.",
    ...project(code(buy(`antes = ficha["saldo"]\n${charge}\nreturn {"antes": antes, "despues": antes}`), openAgain('guardada["saldo"]'), buy(`nueva = {"saldo": pagar(ficha["saldo"], data)}\nwith open("estado.json", "w") as salida:\n    json.dump(nueva, salida)\n${readSaved}\nreturn {"antes": ficha["saldo"], "despues": guardada["saldo"]}`), openAgain('antes')), resources),
    tests: [saved(1, { antes: 2, despues: 1 }, 1), saved(3, { antes: 2, despues: 2 }, 2), saved(2, { antes: 2, despues: 0 }, 0), saved(4, { antes: 2, despues: 2 }, 2, false)],
    hints: ["¿Cuál de los dos números se conoce antes de pagar?", "¿Qué archivo contiene la versión más reciente y cuándo termina su escritura?", "Si pagas uno, el recibo debe mostrar dos y uno. Al rechazar tres, debe mostrar dos y dos."],
    commonError: "Usar otra vez el valor de apertura en el recibo muestra dos incluso cuando el archivo ya contiene uno.",
    explanation: "Se conserva el dos antes de pagar. Tras pagar uno se escribe la ficha con uno. Se sale del bloque de escritura, se abre estado.json para leer y se obtiene el uno del segundo campo. Con un rechazo los dos saldos coinciden.",
    exitQuestion: "¿Cómo distinguirías una lectura real de devolver la variable que acabas de guardar?",
  },
  {
    id: "C11.5", title: "La caja arranca de nuevo", minutes: 8, activityType: "GUIDED",
    requires: ["C10.4", "C11.1", "C11.4"], skill: "recuperar-estado", family: "persistencia", variant: "segundo-proceso", grade: 2, trainable: true,
    objective: "Reconocer que una apertura sin operaciones debe recuperar el último estado y no reiniciarlo.",
    task: `${accountTask} Devuelve el saldo final como número. ${restart} La plantilla parte siempre de dos. Corrige la apertura en main.py sin cambiar la regla de pago.`,
    theory: "Un proceso es un programa en marcha con sus propias variables. Al cerrar la taquilla con una plaza libre y arrancar otro proceso, el nuevo programa solo sabe que queda una si lee lo guardado. En archivo.py, `exists` comprueba si ya hay archivo antes de abrirlo.",
    ...project(code(persistBalance(initial), persistBalance("cargar()"), purchases('saldo = cargar()["saldo"]\nfor precio in data:\n    saldo = pagar(saldo, precio)\nguardar({"saldo": saldo})\nreturn saldo'), purchases(`ficha = cargar()\n${payAll}\nreturn ficha["saldo"]`)), accountFiles, true),
    tests: [reopened([1], 1, { saldo: 1 }, 1), reopened([2], 0, { saldo: 0 }, 0), reopened([], 2, { saldo: 2 }, 2), reopened([3, 1], 1, { saldo: 1 }, 1, false), reopened([1, 2, 1], 0, { saldo: 0 }, 0, false), reopened([4], 2, { saldo: 2 }, 2, false)],
    hints: ["Tras pagar uno, ¿qué devuelve la plantilla en la primera llamada y con qué valor empieza la segunda?", "¿Quién distingue un archivo ausente de otro que contiene saldo cero?", "Compara pagar dos y no comprar nada. Ambas segundas llamadas reciben la misma lista vacía, pero no el mismo archivo."],
    commonError: "Devolver el saldo sin guardarlo acierta la primera respuesta, pero el nuevo proceso no encuentra el dinero restante.",
    explanation: "En la primera apertura no hay archivo y cargar da dos. Tras pagar uno, guardar deja uno en disco. Al arrancar de nuevo se lee ese uno. No se compra nada y se devuelve uno. Otro caso nuevo vuelve a empezar con dos.",
    exitQuestion: "¿Qué caso permite detectar un reinicio a dos aunque la primera respuesta sea correcta?",
  },
  {
    id: "C11.6", title: "El saldo continúa, los avisos no", minutes: 10, activityType: "INTEGRATION",
    requires: ["B11.3", "C07.5", "C10.4", "C11.5"], skill: "separar-informe-y-estado", family: "persistencia", variant: "rechazos-del-turno", grade: 3, trainable: true,
    objective: "Elegir qué parte de un informe pertenece solo a esta llamada.",
    task: `${accountTask} Devuelve una ficha con \`saldo\` al cierre y \`rechazados\`, el número de precios rechazados en esta llamada. ${restart} Al reabrir sin compras hay cero rechazos. Tienes pagar en reglas.py.`,
    theory: "La cantidad de libros en una estantería pasa de un turno a otro. La cantidad de consultas atendidas hoy pertenece al informe de hoy. Guardar el informe entero como inventario mezcla dos preguntas distintas.",
    ...project(code(purchases('return {"saldo": 2, "rechazados": 0}'), summary('ficha = cargar()', 'guardar(ficha)'), purchases('saldo = cargar()["saldo"]\nfallos = 0\nfor precio in data:\n    nuevo = pagar(saldo, precio)\n    if nuevo == saldo:\n        fallos += 1\n    saldo = nuevo\nguardar({"saldo": saldo})\nreturn {"saldo": saldo, "rechazados": fallos}'), summary('ficha = cargar()', 'ficha["rechazados"] = ficha.get("rechazados", 0) + rechazados\nguardar(ficha)\nrechazados = ficha["rechazados"]')), accountFiles, true),
    tests: [closing([1, 2], 1, 1), closing([1], 1, 0), closing([], 2, 0), closing([3, 2, 1], 0, 2, false), closing([4, 4], 2, 2, false), closing([1, 1, 1], 0, 1, false)],
    hints: ["¿Qué dato coincide al terminar [1, 2] y [1]?", "Separa lo que necesita la próxima apertura de lo que solo describe este turno.", "Al reabrir después de [1, 2] debe quedar un euro y ningún rechazo nuevo."],
    commonError: "Guardar también los avisos hace que el turno sin compras parezca haber rechazado un precio.",
    explanation: "De dos euros se gasta uno. El precio dos se rechaza y queda uno. El informe incluye un rechazo, pero el archivo solo conserva el saldo uno. Al volver a abrir, el contador vuelve a cero y el dinero no cambia.",
    exitQuestion: "¿Qué dos listas dan el mismo archivo y distintos informes en los ejemplos?",
  },
  {
    id: "C12.1", title: "Ludoteca · Un préstamo", minutes: 6, activityType: "GUIDED",
    requires: ["C08.1", "C09.3", "C10.1"], skill: "validar-transicion", family: "ludoteca", variant: "prestar-uno", grade: 2, trainable: true,
    objective: "Distinguir el cambio en una ficha compartida de la respuesta sobre si se aceptó el préstamo.",
    task: "A está libre y B prestado. `data` es el nombre del juego solicitado: A, B o X. Solo presta si el juego existe y está libre. X no existe. Devuelve `juegos` (A y B, libre o prestado) y `aceptada` (True o False) en una ficha. La función prestar recibe el mismo diccionario que usa solve y puede cambiarlo. Corrige cuándo acepta.",
    theory: "Si una función recibe la lista de turnos y añade un nombre, quien la llamó ve el nombre nuevo. También puede devolver True para avisar del éxito. El aviso no sustituye a la lista.",
    ...code(
      loan('if clave in juegos:\n        juegos[clave] = "prestado"\n        return True\n    return False'),
      loan('if clave not in juegos:\n        return False\n    if juegos[clave] != "libre":\n        return False\n    juegos[clave] = "prestado"\n    return True'),
      loan('if juegos.get(clave) == "libre":\n        juegos[clave] = "prestado"\n        return True\n    return False'),
      loan('return juegos.get(clave) == "libre"'),
    ),
    tests: [example("A", { juegos: both, aceptada: true }), example("B", { juegos: onlyB, aceptada: false }), hidden("X", { juegos: onlyB, aceptada: false })],
    hints: ["¿Cuál de los juegos ya está fuera?", "Tras comprobar que el nombre existe, ¿qué valor permite el préstamo?", "Compara los dos avisos. Que B siga prestado no significa que se haya prestado otra vez."],
    commonError: "Devolver True sin actualizar la ficha deja A libre aunque se haya aceptado su préstamo.",
    explanation: "A existe y está libre. La función cambia su entrada a prestado y devuelve True. B ya estaba prestado, así que devuelve False sin escribir nada. Solve entrega el inventario y el aviso por separado.",
    exitQuestion: "¿Qué dato se perdería si guardaras la respuesta de prestar en la variable juegos?",
  },
  {
    id: "C12.2", title: "Ludoteca · La devolución también tiene condiciones", minutes: 7, activityType: "GUIDED",
    requires: ["C09.2", "C09.3", "C12.1"], skill: "validar-transicion", family: "ludoteca", variant: "orden-en-memoria", grade: 2, trainable: true,
    objective: "Comprobar la situación anterior antes de aceptar cualquiera de las dos órdenes.",
    task: `A empieza libre y B prestado. En \`data\` llega una ficha. ${order} Devuelve una ficha con \`juegos\` (A y B, libre o prestado) y \`aceptada\` (True o False). Repara atender: ante un nombre conocido acepta incluso si nada cambia.`,
    theory: "Al cerrar una puerta cerrada, el indicador final es el mismo que si hubieras cerrado una abierta. Solo puedes saber si se produjo el cambio comparando con la posición anterior.",
    ...code(single(always), single(change), single(otherChange), single('def atender(juegos, ficha):\n    if ficha["id"] == "A" and ficha["orden"] == "prestar":\n        juegos["A"] = "prestado"\n        return True\n    return False')),
    tests: [example(backB, { juegos: free, aceptada: true }), example(backA, { juegos: onlyB, aceptada: false }), example(unknown, { juegos: onlyB, aceptada: false }), hidden(lendA, { juegos: both, aceptada: true }), hidden(lendB, { juegos: onlyB, aceptada: false }), hidden(unknownBack, { juegos: onlyB, aceptada: false })],
    hints: ["¿Por qué devolver B sí cambia el inventario?", "¿Cuándo coincide el estado solicitado con el que ya había?", "Al devolver A desde el inicio comprueba el aviso además del inventario."],
    commonError: "Conservar una regla que solo admite préstamos impide recuperar B aunque estuviera prestado.",
    explanation: "Devolver pide dejar libre el juego. B estaba prestado y pasa a libre. A ya estaba libre y no se acepta otra devolución. Para X se rechaza antes de intentar leer su estado.",
    exitQuestion: "¿Por qué no puedes decidir si hubo cambio comparando los estados después de escribir el nuevo?",
  },
  {
    id: "C12.3", title: "Ludoteca · El cierre del turno", minutes: 9, activityType: "PRACTICE",
    requires: ["B11.3", "C09.5", "C11.6", "C12.2"], skill: "coordinar-estados", family: "ludoteca", variant: "turno-en-memoria", grade: 3, trainable: true,
    objective: "Procesar préstamos intercalados sin deshacer un cambio aceptado al contar un rechazo.",
    task: `${queue} Trabaja en memoria. La función atender ya actualiza el inventario y devuelve True al aceptar o False al rechazar. Completa solve.`,
    theory: "En un partido, anular un gol no borra los anteriores. El marcador mantiene los goles válidos y el árbitro anota aparte las anulaciones.",
    ...code(change + "\n\n" + solve('return {}'), change + "\n\n" + inMemory, change + "\n\n" + solve(`juegos = ${games}\nrechazados = sum(not atender(juegos, f) for f in data)\n${gameReport}`), change + "\n\n" + solve(`juegos = ${games}\n${processOrders}\n        break\n${gameReport}`)),
    tests: sessions(false),
    hints: ["En el primer ejemplo, ¿qué ocurre en el segundo intento de prestar A?", "¿Qué dato aporta la respuesta de atender que no se ve al final en los juegos?", "Sigue hasta la devolución de A. B debe seguir prestado aunque antes se rechazara una orden."],
    commonError: "Parar al rechazar el segundo préstamo de A impide prestar B y devolver A.",
    explanation: "Se presta A y se rechaza la repetición sin liberarlo. Luego se presta B y se devuelve A. Al cierre solo B está prestado y hubo un rechazo. Sin órdenes se devuelven los dos libres.",
    exitQuestion: "¿Qué cambia si quitas el segundo intento de prestar A del primer ejemplo?",
  },
  {
    id: "C12.4", title: "Ludoteca · Proteger el primer préstamo", minutes: 10, activityType: "PRACTICE",
    requires: ["C02.5", "C10.5", "C10.6", "C12.2", "C12.3"], skill: "comprobar-regresion", family: "ludoteca", variant: "prestamo-repetido", grade: 3, trainable: true,
    objective: "Aislar una regresión en una regla compartida y comprobar aviso y estado sobre la misma ficha.",
    task: `${queue} El recorrido está en main.py. Completa atender(juegos, ficha) en reglas.py: actualiza juegos solo si acepta y devuelve True o False. En pruebas.py añade a la primera petición otra idéntica, comprueba el rechazo y verifica que A sigue prestado. ${own}`,
    theory: "Para comprobar que una tarjeta de un solo uso no vuelve a servir, hay que intentar pasar dos veces con la misma tarjeta. Con dos recién emitidas solo probarías el primer uso.",
    ...project(fixed(importRule + inMemory), { "reglas.py": code('def atender(juegos, ficha):\n    return False', change, otherChange, always), "pruebas.py": gameTests }),
    tests: sessions(false),
    hints: ["¿Qué aviso debería devolver cada una de las dos llamadas de prueba?", "¿Qué se pierde si vuelves a crear el diccionario entre llamadas?", "Confirma por separado que la segunda orden falla y que el primer préstamo sigue vigente."],
    commonError: "Aceptar todo nombre conocido conserva el estado de A tras dos préstamos pero deja el contador de rechazos en cero.",
    explanation: "El archivo de pruebas llama directamente a atender. La primera petición cambia A a prestado. La siguiente devuelve False sin cambiar A. El recorrido usa esa misma decisión para contar un rechazo y seguir atendiendo.",
    exitQuestion: "¿Qué fallo podría pasar si la prueba solo comprobara el aviso y no examinara A?",
  },
  {
    id: "C12.5", title: "Ludoteca · Reabrir al día siguiente", minutes: 14, activityType: "INTEGRATION",
    requires: ["C10.6", "C11.4", "C11.5", "C11.6", "C12.4"], skill: "separar-informe-y-estado", family: "ludoteca", variant: "reapertura", grade: 3, trainable: false,
    objective: "Recuperar los préstamos aceptados en otro proceso sin arrastrar los rechazos del turno anterior.",
    task: `${queue} ${restart} En main.py usa cargar() y guardar(juegos) de archivo.py. Guarda solo el diccionario de juegos, incluso sin órdenes. Al reabrir, parte de lo guardado, no de dos juegos libres. La regla de reglas.py ya funciona. En pruebas.py comprueba que repetir el préstamo de A se rechaza y no lo borra. ${own}`,
    theory: "El parte de cierre de un hotel indica qué habitaciones siguen ocupadas y cuántas solicitudes se rechazaron hoy. Para abrir mañana se recupera la ocupación. El contador de solicitudes de mañana empieza en cero.",
    ...project(code(importRule + inMemory, persistGames("cargar()"), storageImport + importRule + solve('juegos = cargar()\nrechazados = sum(not atender(juegos, f) for f in data)\nguardar(juegos)\n' + gameReport), persistGames(games)), { "reglas.py": change, "archivo.py": storage(games), "pruebas.py": gameTests }, true),
    tests: sessions(true),
    hints: ["Al cerrar el primer turno, ¿qué juego sigue fuera?", "¿Qué parte del informe necesita cargar el siguiente proceso?", "Reabre tras los dos préstamos seguidos de A. Debe seguir prestado, pero no hay rechazos nuevos."],
    commonError: "Guardar al cerrar pero crear siempre dos juegos libres al abrir hace que la primera respuesta sea correcta y se pierda el préstamo al reiniciar.",
    explanation: "La primera carga da dos juegos libres. Tras prestar A, rechazar su repetición, prestar B y devolver A, se guarda A libre y B prestado. El informe cuenta un rechazo. En el segundo proceso cargar recupera los juegos y la lista vacía deja el contador nuevo en cero.",
    exitQuestion: "¿Qué turno podría ocultar un fallo de reapertura si ambos juegos terminaran libres?",
  },
  {
    id: "C12.6", title: "Las reservas de dos salas", minutes: 12, activityType: "INTEGRATION",
    requires: ["A11.3", "C09.6", "C10.6", "C11.6", "C12.5"], skill: "separar-informe-y-estado", family: "reservas", variant: "grupos-completos", grade: 3, trainable: false,
    objective: "Transferir la reapertura a reservas donde repetir una petición puede ser válido.",
    task: `La sala A empieza con 2 plazas libres y B con 3. En \`data\` llegan de cero a cuatro fichas con \`id\` (A, B o X) y \`plazas\` (entero de 1 a 3). Atiende en orden. Descuenta el grupo entero si cabe en su sala. Si no cabe o pide X, rechaza sin cambiar nada y sigue. Devuelve \`libres\` (diccionario de A y B) y \`rechazados\` (número de grupos rechazados en este turno) en una ficha. ${restart} Completa atender(plazas, ficha) en reglas.py para que actualice las plazas y devuelva True al aceptar o False al rechazar. En main.py usa cargar() y guardar(plazas) de archivo.py. Guarda solo las plazas libres, incluso sin peticiones. Sin ellas devuelve las plazas recuperadas y cero rechazos.`,
    theory: "Una máquina puede servir dos billetes iguales si aún tiene papel. Si le piden más de los que quedan y no se admiten entregas parciales, conserva todo el papel para la siguiente petición.",
    ...project(code(solve("return {}"), reserveMain, storageImport + importRule + solve('plazas = cargar()\nfallos = sum(not atender(plazas, f) for f in data)\nguardar(plazas)\nreturn {"rechazados": fallos, "libres": plazas}'), reserveMain), {
      "archivo.py": storage('{"A": 2, "B": 3}'),
      "reglas.py": code('def atender(plazas, ficha):\n    return False', reserve, 'def atender(plazas, ficha):\n    k = ficha["id"]\n    resto = plazas.get(k, 0) - ficha["plazas"]\n    if resto < 0:\n        return False\n    plazas[k] = resto\n    return True', 'def atender(plazas, ficha):\n    k = ficha["id"]\n    if k not in plazas:\n        return False\n    resto = plazas[k] - ficha["plazas"]\n    plazas[k] = max(0, resto)\n    return resto >= 0'),
    }, true),
    tests: [
      booking([{ id: "A", plazas: 3 }, { id: "B", plazas: 1 }, { id: "A", plazas: 2 }], 0, 2, 1),
      booking([{ id: "A", plazas: 1 }, { id: "A", plazas: 1 }], 0, 3, 0),
      booking([{ id: "X", plazas: 1 }], 2, 3, 1), booking([], 2, 3, 0),
      booking([{ id: "B", plazas: 2 }, { id: "A", plazas: 1 }, { id: "B", plazas: 2 }, { id: "X", plazas: 3 }], 1, 1, 2, false),
      booking([{ id: "B", plazas: 3 }, { id: "B", plazas: 1 }, { id: "A", plazas: 2 }], 0, 0, 1, false),
      booking([{ id: "A", plazas: 1 }, { id: "A", plazas: 2 }, { id: "B", plazas: 2 }, { id: "A", plazas: 1 }], 0, 1, 1, false),
    ],
    hints: ["¿Por qué el segundo grupo de A sí entra en el primer ejemplo?", "¿Qué cambia al aceptar una reserva y qué debe quedar exactamente igual al rechazarla?", "Tras el primer turno, comprueba que al reabrir B aún tiene dos plazas y el contador está a cero."],
    commonError: "Descontar las plazas que quedaban al rechazar un grupo grande deja a A sin sitio para el siguiente grupo de dos.",
    explanation: "A rechaza tres y conserva dos plazas. B reserva una y le quedan dos. El grupo de dos entra justo en A. Se guardan cero y dos. El primer informe incluye un rechazo; el siguiente mantiene las plazas sin volver a contar ese rechazo. En el segundo ejemplo, dos grupos de una persona sí caben en A: cada reserva consume una plaza.",
    exitQuestion: "Si solo hay un ejemplar de cada herramienta, ¿qué guardarías para cancelar una reserva, rechazar la segunda cancelación y conservar las demás reservas?",
  },
];

export const logicProjects = lessons.map(lesson => ({ ...lesson, runtimeMode: "FUNCTION" as const }));
