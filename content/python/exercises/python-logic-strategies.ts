import type { Json } from "../../../src/lib/types";
import { solve, type ScalarExercise } from "./python-logic-repetition";

// L6 · Ruta opcional. El grado 4 se usa al elegir entre estrategias.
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

const readings = "`datos` contiene de una a tres lecturas enteras de −1 a 2.";
const segments = "Cada tramo es una pareja `[inicio, fin]` de índices válidos desde cero, con inicio menor o igual que fin. Se incluyen ambos extremos.";
const requests = `En \`data\`, ${readings} \`tramos\` contiene dos tramos que pueden coincidir o compartir posiciones. ${segments}`;
const ask = (datos: number[], ...tramos: number[][]) => ({ datos, tramos });
const reread = (count: string) => solve(`sumas = []
lecturas = 0
for tramo in data["tramos"]:
    total = 0
    i = tramo[0]
    while i <= tramo[1]:
        total = total + data["datos"][i]
        ${count}
        i = i + 1
    sumas.append(total)
return [sumas, lecturas]`);
const prefixes = (source: string) => `saldos = [0]
total = 0
for valor in ${source}:
    total = total + valor
    saldos.append(total)`;
const oneSum = (result: string) => solve(`${prefixes('data["datos"]')}
inicio = data["tramo"][0]
fin = data["tramo"][1]
return ${result}`);
const windowSums = (update: string) => solve(`datos = data["datos"]
ancho = data["ancho"]
total = 0
i = 0
while i < ancho:
    total = total + datos[i]
    i = i + 1
sumas = [total]
while i < len(datos):
    total = ${update}
    sumas.append(total)
    i = i + 1
return sumas`);
const longest = (condition: string, result = "mejor") => solve(`inicio = 0
total = 0
mejor = 0
fin = 0
for valor in data:
    total = total + valor
    while ${condition}:
        total = total - data[inicio]
        inicio = inicio + 1
    largo = fin - inicio + 1
    if largo > mejor:
        mejor = largo
    fin = fin + 1
return ${result}`);
const allLengths = solve(`mejor = 0
inicio = 0
while inicio < len(data):
    total = 0
    fin = inicio
    while fin < len(data):
        total = total + data[fin]
        largo = fin - inicio + 1
        if total <= 1 and largo > mejor:
            mejor = largo
        fin = fin + 1
    inicio = inicio + 1
return mejor`);

const log = "`data` es una lista de cero a cinco órdenes. Un 1 o un 2 añade al final una ficha de ese número, aunque ya haya otra igual. Un 0 pide retirar una ficha. Empieza sin fichas e ignora las retiradas sin fichas.";
const departures = (action: string, result = "salidas") => solve(`pendientes = []
salidas = []
for orden in data:
    if orden > 0:
        pendientes.append(orden)
    elif len(pendientes) > 0:
        ${action}
return ${result}`);
const stack = "salidas.append(pendientes.pop())";
const queue = "salidas.append(pendientes.pop(0))";
const front = (last: boolean, report: string) => solve(`pendientes = []
salidas = []
for orden in data:
    if orden > 0:
        pendientes.insert(0, orden)
    elif pendientes:
        salidas.append(pendientes.pop(${last ? "0" : ""}))
return ${report}`);
const compare = (condition: string) => solve(`pila = []
cola = []
i = 0
for orden in data:
    if orden > 0:
        pila.append(orden)
        cola.append(orden)
    elif len(pila) > 0:
        ultima = pila.pop()
        primera = cola.pop(0)
        if ${condition}:
            return i
    i = i + 1
return -1`);
const snapshots = (remove: string, record: string) => solve(`fila = []
historial = []
for orden in data:
    if orden > 0:
        fila.append(orden)
    elif len(fila) > 0:
        ${remove}
    historial.append(${record})
return historial`);

const steps = "`data` es el número de filas de una grada, un entero de 0 a 6. La fila 1 tiene un asiento, la 2 tiene dos y así hasta la última.";
const seats = (base: number, addition: string) => `def contar(n):
    if n == 0:
        return ${base}
    anteriores = contar(n - 1)
    return anteriores + ${addition}

${solve("return contar(data)")}`;
const calls = (before: string, base: string, after: string) => `def contar(n, registro):
    if n == 0:
        ${base}
        return 0
    ${before}
    anteriores = contar(n - 1, registro)
    total = anteriores + n
    ${after}
    return total

${solve("registro = []\ncontar(data, registro)\nreturn registro")}`;
const totals = (term: string, next: string) => `def coste(precios, n):
    if n == 0:
        return 0
    ${next}
    return anteriores + ${term}

${solve("return coste(data, len(data))")}`;
const prices = "`data` trae de cero a cinco paquetes en orden de llegada. Cada número es un precio entero de 1 a 3.";
const trips = (one: number, next: string, size = "data") => `def viajes(n):
    if n == 0:
        return 0
    if n == 1:
        return ${one}
    return 1 + viajes(${next})

${solve(`return viajes(${size})`)}`;

const node = (valor: number, ...hijos: Json[]) => ({ valor, hijos });
const fork = node(1, node(2, node(1)), node(2));
const chain = node(1, node(2, node(1, node(2))));
const pairOfLeaves = node(2, node(1), node(1));
const tree = "Cada ficha tiene un `valor` (1 o 2) y una lista `hijos` con cero, una o dos fichas del mismo tipo en orden. Hay hasta cinco fichas en total. Aunque tengan el mismo valor, cuentan por separado.";
const hierarchy = `\`data\` es la ficha inicial, llamada raíz, o \`None\` si no hay árbol. ${tree}`;
const classify = (empty: string, lone: string) => solve(`if data is None:
    return "${empty}"
if len(data["hijos"]) == 0:
    return "${lone}"
return "rama"`);
const descendants = (add: string) => `def contar(nodo):
    total = 0
    for hijo in nodo["hijos"]:
        total = total + ${add}
    return total

${solve("if data is None:\n    return 0\nreturn contar(data)")}`;
const depth = (combine: string) => `def altura(nodo):
    if nodo is None:
        return 0
    mayor = 0
    for hijo in nodo["hijos"]:
        niveles = altura(hijo)
        ${combine}
    return 1 + mayor

${solve("return altura(data)")}`;
const walkBranch = (before: string, after: string) => `def visitar(nodo, orden):
    ${before}
    for hijo in nodo["hijos"]:
        visitar(hijo, orden)
    ${after}

${solve("orden = []\nif data is not None:\n    visitar(data, orden)\nreturn orden")}`;
const levels = (start: string, update: string, record: string, finish: string, width = "len(cola)", take = "0") => solve(`if data is None:
    return ${start}
cola = [data]
resultado = ${start}
while len(cola) > 0:
    faltan = ${width}
    ${update}
    while faltan > 0:
        nodo = cola.pop(${take})
        ${record}
        for hijo in nodo["hijos"]:
            cola.append(hijo)
        faltan = faltan - 1
    ${finish}
return resultado`);
const grouped = (width: string, take = "0") => levels("[]", "nivel = []", 'nivel.append(nodo["valor"])', "resultado.append(nivel)", width, take);
const byDepth = (result: string) => `def anotar(nodo, indice, filas):
    if nodo is None:
        return
    if len(filas) == indice:
        filas.append([])
    filas[indice].append(nodo["valor"])
    for hijo in nodo["hijos"]:
        anotar(hijo, indice + 1, filas)

${solve(`filas = []\nanotar(data, 0, filas)\nreturn ${result}`)}`;

const rectangle = [[0, 1, 0], [0, 0, 1]];
const field = [[0, 0, 1], [1, 0, 0], [0, 0, 0]];
const cell = (mapa: number[][], fila: number, columna: number) => ({ mapa, fila, columna });
const board = (filas: number, columnas: number, fila: number, columna: number) => ({ filas, columnas, fila, columna });
const grid = "El mapa es una lista de filas de arriba abajo. Cada fila es una lista de celdas de izquierda a derecha. Hay de una a tres filas y de una a tres columnas, todas las filas del mismo largo. Un 0 indica paso libre y un 1 indica muro.";
const location = `\`data\` trae \`mapa\`, \`fila\` y \`columna\`. ${grid} Los índices empiezan en cero y la posición indicada está dentro.`;
const dimensions = "`data` indica el tamaño de un mapa con `filas` y `columnas`, dos enteros de 1 a 3. Los índices empiezan en cero y crecen hacia abajo y hacia la derecha.";
const adjacent = "Mira solo las celdas que comparten un lado con la posición indicada, en este orden: arriba, derecha, abajo e izquierda. Omite las que queden fuera.";
const points = "Devuelve la lista de parejas `[fila, columna]` en ese orden o `[]` si no hay ninguna.";
const candidates = `f = data["fila"]
c = data["columna"]
candidatas = [[f - 1, c], [f, c + 1], [f + 1, c], [f, c - 1]]`;
const near = (condition: string) => solve(`${candidates}
vecinas = []
for posicion in candidatas:
    fila = posicion[0]
    columna = posicion[1]
    if ${condition}:
        vecinas.append(posicion)
return vecinas`);
const inside = '0 <= fila and fila < data["filas"] and 0 <= columna and columna < data["columnas"]';
const free = (condition: string) => solve(`mapa = data["mapa"]
${candidates}
libres = []
for posicion in candidatas:
    fila = posicion[0]
    columna = posicion[1]
    if 0 <= fila and fila < len(mapa) and 0 <= columna and columna < len(mapa[0]):
        if ${condition}:
            libres.append(posicion)
return libres`);
const copyRows = `original = data["mapa"]
copia = []
for fila in original:
    copia.append(fila.copy())`;
const mark = (copy: string, condition: string) => solve(`${copy}
f = data["fila"]
c = data["columna"]
if ${condition}:
    copia[f][c] = 2
return [original, copia]`);
const survey = (condition: string) => solve(`${copyRows}
${candidates}
for posicion in candidatas:
    fila = posicion[0]
    columna = posicion[1]
    if 0 <= fila and fila < len(copia) and 0 <= columna and columna < len(copia[0]):
        if ${condition}:
            copia[fila][columna] = 2
return [original, copia]`);

const stations = "Hay cuatro estaciones: a, b, c y d.";
const links = "Las vías son una lista de cero a cuatro textos distintos entre `ab`, `ac`, `ad`, `bc`, `bd` y `cd`. Cada vía une las dos estaciones en ambos sentidos.";
const network = `${stations} \`data\` trae \`origen\`, una de ellas, y \`vias\`. ${links}`;
const directed = `${stations} \`data\` trae \`origen\`, una de ellas, y \`vias\`, una lista de cero a tres vías sin repetir. Cada vía es un texto con las letras de dos estaciones distintas. Solo se viaja de la primera a la segunda. Por ejemplo, \`ab\` permite ir desde a hasta b. Para volver hace falta otra vía o una ruta de varias vías.`;
const routeFrom = (origen: string, ...vias: string[]) => ({ origen, vias });
const diamond = routeFrom("a", "ac", "ab", "bd", "cd");
const triangle = routeFrom("a", "ab", "bc", "ac");
const line = routeFrom("c", "ab", "bc");
const orderRule = "Devuelve las estaciones en orden de visita, empezando por el origen. Al visitar una estación, apunta al final de la fila sus vecinas todavía sin apuntar, según el orden de las vías. Atiende por llegada y visita cada estación una sola vez.";
const adjacency = (source: string, directions: string) => `vecinos = {"a": [], "b": [], "c": [], "d": []}
for via in ${source}:
    salida = via[0]
    destino = via[1]
    ${directions}`;
const outward = "vecinos[salida].append(destino)";
const inward = "vecinos[destino].append(salida)";
const bothWays = `${outward}\n    ${inward}`;
const table = adjacency('data["vias"]', bothWays);
const twoSteps = (condition: string) => solve(`${table}
origen = data["origen"]
directas = vecinos[origen]
nuevas = []
for primera in directas:
    for segunda in vecinos[primera]:
        if ${condition}:
            nuevas.append(segunda)
return nuevas`);
const explore = (directions: string, initial: string, take: string) => solve(`${adjacency('data["vias"]', directions)}
origen = data["origen"]
cola = [origen]
vistas = ${initial}
orden = []
while len(cola) > 0:
    actual = cola.pop(${take})
    orden.append(actual)
    for vecina in vecinos[actual]:
        if vecina not in vistas:
            vistas[vecina] = True
            cola.append(vecina)
return orden`);
const rounds = (directed: boolean) => solve(`orden = [data["origen"]]
i = 0
while i < len(orden):
    actual = orden[i]
    for a, b in data["vias"]:
        if a == actual and b not in orden:
            orden.append(b)${directed ? "" : "\n        if b == actual and a not in orden:\n            orden.append(a)"}
    i += 1
return orden`);
const reachable = `def alcanzar(vecinos, origen):
    vistas = {origen: True}
    cola = [origen]
    while len(cola) > 0:
        actual = cola.pop(0)
        for vecina in vecinos[actual]:
            if vecina not in vistas:
                vistas[vecina] = True
                cola.append(vecina)
    return vistas`;
const isolated = (condition: string) => `${reachable}

${solve(`${table}
vistas = alcanzar(vecinos, data["origen"])
fuera = []
for estacion in "abcd":
    if ${condition}:
        fuera.append(estacion)
return fuera`)}`;
const zones = (update: string) => `${reachable}

${solve(`${adjacency("data", bothWays)}
contadas = {}
zonas = 0
for inicio in "abcd":
    if inicio not in contadas:
        zonas = zonas + 1
        grupo = alcanzar(vecinos, inicio)
        ${update}
return zonas`)}`;
const returns = (condition: string) => `${reachable}

${solve(`${adjacency('data["vias"]', outward)}
origen = data["origen"]
ida = alcanzar(vecinos, origen)
destinos = []
for destino in "abcd":
    if destino != origen and destino in ida:
        if ${condition}:
            destinos.append(destino)
return destinos`)}`;

const to = (origen: string, destino: string, ...vias: string[]) => ({ origen, destino, vias });
const crossing = to("a", "d", "ac", "ab", "bd", "cd");
const shortcut = to("a", "d", "ab", "bc", "cd", "ad");
const journey = `${network} \`destino\` es una de las cuatro letras y puede coincidir con el origen. Recorrer una vía cuenta como un paso.`;
const layers = (width: string) => solve(`${table}
origen = data["origen"]
cola = [origen]
vistas = {origen: True}
capas = []
while len(cola) > 0:
    capa = []
    faltan = ${width}
    while faltan > 0:
        actual = cola.pop(0)
        capa.append(actual)
        for vecina in vecinos[actual]:
            if vecina not in vistas:
                vistas[vecina] = True
                cola.append(vecina)
        faltan = faltan - 1
    capas.append(capa)
return capas`);
const distances = (next: string, result: string, directions = bothWays, start = 'data["origen"]') => solve(`${adjacency('data["vias"]', directions)}
origen = ${start}
pasos = {origen: 0}
cola = [origen]
while len(cola) > 0:
    actual = cola.pop(0)
    for vecina in vecinos[actual]:
        if vecina not in pasos:
            pasos[vecina] = ${next}
            cola.append(vecina)
${result}`);
const nextDistance = "pasos[actual] + 1";
const paths = (extend: string) => solve(`${table}
origen = data["origen"]
rutas = {origen: [origen]}
cola = [origen]
while len(cola) > 0:
    actual = cola.pop(0)
    for vecina in vecinos[actual]:
        if vecina not in rutas:
            ${extend}
            cola.append(vecina)
destino = data["destino"]
if destino in rutas:
    return rutas[destino]
return []`);
const pathsByLayer = (result: string) => solve(`${table}
origen = data["origen"]
rutas = {origen: [origen]}
capa = [origen]
capas = []
while capa:
    capas.append(capa)
    nuevas = []
    for a in capa:
        for b in vecinos[a]:
            if b not in rutas:
                rutas[b] = rutas[a] + [b]
                nuevas.append(b)
    capa = nuevas
${result}`);
const compareTimes = solve(`a = 0
b = 0
for minutos in data["a"]:
    a = a + minutos
for minutos in data["b"]:
    b = b + minutos
if a < b:
    return "a"
if b < a:
    return "b"
return "empate"`);

const slots = "Cada reserva es una pareja `[inicio, fin]` de horas enteras de 0 a 4. El inicio es anterior al fin.";
const bookings = "`data` contiene de cero a cuatro reservas. Puede haber reservas iguales. " + slots;
const touching = "Solo hay una sala. Una reserva puede empezar justo cuando termina otra.";
const trap = [[0, 4], [1, 2], [2, 3]];
const byEnd = (field: number, comparison: string) => `orden = []
for nueva in data:
    fila = []
    pendiente = True
    for reserva in orden:
        if pendiente and reserva[${field}] ${comparison} nueva[${field}]:
            fila.append(nueva)
            pendiente = False
        fila.append(reserva)
    if pendiente:
        fila.append(nueva)
    orden = fila`;
const sortSlots = byEnd(1, ">");
const takeSlots = (update: string) => solve(`libre = 0
aceptadas = []
for reserva in data:
    if reserva[0] >= libre:
        aceptadas.append(reserva)
        ${update}
return aceptadas`);
const countSlots = (gap: number, ordering = sortSlots) => solve(`${ordering}
libre = 0
cantidad = 0
for reserva in orden:
    if reserva[0] >= libre:
        cantidad = cantidad + 1
        libre = reserva[1]${gap ? " + 1" : ""}
return cantidad`);
const chooseAgain = (gap: number) => solve(`libre = 0
cantidad = 0
while True:
    finales = [fin for inicio, fin in data if inicio >= libre]
    if not finales:
        return cantidad
    libre = min(finales)${gap ? " + 1" : ""}
    cantidad += 1`);
const gainedSlots = (condition: string) => solve(`ganadas = []
for inicio in data["inicios"]:
    if ${condition}:
        ganadas.append(inicio)
return ganadas`);
const exchange = (antes: number, ahora: number, ...inicios: number[]) => ({ antes, ahora, inicios });

const nextChoice = (indice: number, ...elegidos: number[]) => ({ indice, elegidos });
const branchOrder = "Numera las posiciones desde cero. Para cada posición explora primero todas las opciones que la incluyen y después las que la dejan fuera. Conserva ese orden y escribe cada selección como una lista de posiciones crecientes.";
const selectionTask = "`data` es la cantidad de sobres, un entero de 0 a 3. Devuelve todas las selecciones posibles, incluida la vacía. " + branchOrder;
const combinations = (record: string, undo: string) => solve(`seleccion = []
resultados = []
def probar(i):
    if i == data:
        resultados.append(${record})
        return
    seleccion.append(i)
    probar(i + 1)
    ${undo}
    probar(i + 1)
probar(0)
return resultados`);
const copyChoices = solve(`def probar(i, elegidos):
    if i == data:
        return [elegidos]
    return probar(i + 1, elegidos + [i]) + probar(i + 1, elegidos)
return probar(0, [])`);
const triplets = [[0, 1, 2], [0, 1], [0, 2], [0], [1, 2], [1], [2], []];
const weights = "`data` trae `pesos`, una lista de cero a cuatro pesos enteros de 1 a 3 kilos, y `meta`, un entero de 0 a 5 kilos. Cada paquete se puede tomar una vez.";
const loadGoal = (meta: number, ...pesos: number[]) => ({ pesos, meta });
const saveAtEnd = (condition: string) => `if i == len(valores):
        if ${condition}:
            resultados.append(seleccion.copy())
        return`;
const saveAtCut = (condition: string) => `if ${condition}:
        resultados.append(seleccion.copy())
        return
    if i == len(valores):
        return`;
const balanced = saveAtEnd("total == meta and len(seleccion) > 0");
const exploreChoices = (values: string, target: string, base: string) => solve(`valores = ${values}
meta = ${target}
seleccion = []
resultados = []
def probar(i, total):
    ${base}
    seleccion.append(i)
    probar(i + 1, total + valores[i])
    seleccion.pop()
    probar(i + 1, total)
probar(0, 0)
return resultados`);
const packChoices = (base: string) => exploreChoices('data["pesos"]', 'data["meta"]', base);
const byCopies = (values: string, base: string) => solve(`valores = ${values}
def buscar(i, elegidos, total):
    ${base}
    con = buscar(i + 1, elegidos + [i], total + valores[i])
    sin = buscar(i + 1, elegidos, total)
    return con + sin
return buscar(0, [], 0)`);

const stairs = "`data` es la altura de una escalera, un entero de 0 a 7. Desde el suelo puedes subir uno o dos peldaños por salto. Termina justo a la altura pedida. Dos secuencias son distintas si cambia el orden o el tamaño de algún salto. Para altura cero hay una forma de llegar, quedarse en el suelo.";
const countJumps = (base: number, combine: string) => solve(`def formas(n):
    if n == 0:
        return ${base}
    if n == 1:
        return 1
    return ${combine}
return formas(data)`);
const lastJump = "formas(n - 1) + formas(n - 2)";
const reuse = (save: string) => solve(`memoria = {}
consultas = []
def formas(n):
    if n in memoria:
        consultas.append(n)
        return memoria[n]
    if n <= 1:
        total = 1
    else:
        total = ${lastJump}
    ${save}
    return total
return [formas(data), consultas]`);
const climbTable = `tabla = [1]
n = 1
while n <= data:
    cantidad = tabla[n - 1]
    if n >= 2:
        cantidad = cantidad + tabla[n - 2]
    tabla.append(cantidad)
    n = n + 1`;
const landing = (closed: string) => solve(`tabla = [1]
for roto in data:
    n = len(tabla)
    cantidad = tabla[n - 1]
    if n >= 2:
        cantidad = cantidad + tabla[n - 2]
    if roto == 1:
        cantidad = ${closed}
    tabla.append(cantidad)
return tabla`);
const monotone = "Solo se puede pasar a la celda inmediata de la derecha o de abajo, sin atravesar muros. Dos rutas son distintas si difieren en alguna celda.";
const previousCells = (checkWall: boolean) => solve(`mapa = data["mapa"]
f = data["fila"]
c = data["columna"]
if mapa[f][c] == 1:
    return []
entradas = []
if f > 0${checkWall ? " and mapa[f - 1][c] == 0" : ""}:
    entradas.append([f - 1, c])
if c > 0${checkWall ? " and mapa[f][c - 1] == 0" : ""}:
    entradas.append([f, c - 1])
return entradas`);
const clearSquare = [[0, 0], [0, 0]];
const detour = [[0, 1, 0], [0, 0, 0]];
const cutOff = [[0, 1], [1, 0]];
const openMap = [[0, 0, 0], [0, 0, 0]];
const startCell = "La salida está en la esquina superior izquierda, `[0, 0]`. Si está libre hay una ruta hasta ella sin moverse.";
const routeTable = (above: string, left: string, wall = "") => `rutas = []
f = 0
while f < filas:
    fila = []
    c = 0
    while c < columnas:
        cantidad = 0
        if f == 0 and c == 0:
            cantidad = 1
        if f > 0:
            cantidad = ${above}
        if c > 0:
            cantidad = ${left}
        ${wall}fila.append(cantidad)
        c = c + 1
    rutas.append(fila)
    f = f + 1`;
const fromAbove = "cantidad + rutas[f - 1][c]";
const fromLeft = "cantidad + fila[c - 1]";
const mapShape = `filas = len(mapa)
columnas = len(mapa[0])`;
const allRoutes = routeTable(fromAbove, fromLeft, "if mapa[f][c] == 1:\n            cantidad = 0\n        ");
const routesBack = `def contar(f, c):
    if f < 0 or c < 0 or mapa[f][c] == 1:
        return 0
    if f == 0 and c == 0:
        return 1
    return contar(f - 1, c) + contar(f, c - 1)`;
const blankTable = (left: string) => solve(`filas = data["filas"]
columnas = data["columnas"]
${routeTable(fromAbove, left)}
return rutas`);

const baseCamp = "El campamento está en [0, 0], siempre libre. Las posiciones se indican como [fila, columna] con índices desde cero.";
const onFoot = "A pie se puede pasar a cualquier celda libre que comparta un lado. Cada paso tarda un minuto.";
const stretcher = "Con camilla solo se puede pasar a la celda libre inmediata de la derecha o de abajo. Dos rutas son distintas si difieren en alguna celda.";
const rescueMap = "`data` es el mapa. " + grid + " " + baseCamp;
const alerts = "`data` trae `mapa` y `avisos`, una lista con dos posiciones dentro del mapa que pueden coincidir. " + grid + " " + baseCamp + " " + onFoot;
const callSite = location + " El campamento está en [0, 0], siempre libre. La posición indicada es el destino.";
const twoAlerts = (mapa: number[][], first: number[], second: number[]) => ({ mapa, avisos: [first, second] });
const tallDetour = [[0, 0], [1, 0], [0, 0]];
const fourSides = "[[f, c + 1], [f + 1, c], [f, c - 1], [f - 1, c]]";
const footSearch = (sides = fourSides, take = "0") => `${mapShape}
minutos = []
for fila in mapa:
    tiempos = []
    for casilla in fila:
        tiempos.append(-1)
    minutos.append(tiempos)
minutos[0][0] = 0
cola = [[0, 0]]
while len(cola) > 0:
    actual = cola.pop(${take})
    f = actual[0]
    c = actual[1]
    for vecina in ${sides}:
        i = vecina[0]
        j = vecina[1]
        if 0 <= i and i < filas and 0 <= j and j < columnas:
            if mapa[i][j] == 0 and minutos[i][j] == -1:
                minutos[i][j] = minutos[f][c] + 1
                cola.append(vecina)`;
const spread = `${mapShape}
distancia = {(0, 0): 0}
for paso in range(1, filas * columnas):
    nuevas = set()
    for f, c in distancia:
        for i, j in ${fourSides}:
            if 0 <= i < filas and 0 <= j < columnas and not mapa[i][j]:
                if (i, j) not in distancia:
                    nuevas.add((i, j))
    for punto in nuevas:
        distancia[punto] = paso`;
const reportCells = (condition: string) => `resultado = []
f = 0
while f < filas:
    c = 0
    while c < columnas:
        if ${condition}:
            resultado.append([f, c])
        c = c + 1
    f = f + 1
return resultado`;
const byRows = "Devuelve las posiciones en una lista, por filas de arriba abajo y dentro de cada fila de izquierda a derecha.";
const atTarget = 'f = data["fila"]\nc = data["columna"]';
const walkingTime = (search: string) => solve(`mapa = data["mapa"]
${search}
${atTarget}
return minutos[f][c]`);
const selectAlert = (better: string) => solve(`mapa = data["mapa"]
${footSearch()}
mejor = -1
tiempo = -1
i = 0
for aviso in data["avisos"]:
    demora = minutos[aviso[0]][aviso[1]]
    if demora >= 0 and (mejor == -1 or demora ${better} tiempo):
        mejor = i
        tiempo = demora
    i = i + 1
return mejor`);
const carried = (result: string) => solve(`mapa = data["mapa"]
${mapShape}
${allRoutes}
${atTarget}
return ${result}`);
const compareAccess = (condition: string) => solve(`mapa = data
${footSearch()}
${allRoutes}
${reportCells(condition)}`);
const rescueReport = (isolated: string) => solve(`mapa = data["mapa"]
${footSearch()}
${allRoutes}
${atTarget}
tiempo = minutos[f][c]
cantidad = rutas[f][c]
if ${isolated}:
    return ["aislado", -1, 0]
if cantidad == 0:
    return ["a pie", tiempo, 0]
return ["camilla", tiempo, cantidad]`);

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
  {
    id: "D04.1", title: "Dos sumas sobre las mismas lecturas", minutes: 6, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["B05.4", "D01.3", "D01.7", "D03.1"], skill: "contar-revisiones", family: "trabajo", variant: "tramos-solapados", grade: 2, trainable: true,
    objective: "Contar el trabajo de sumar cada tramo por separado.",
    task: `${requests} Suma cada tramo de nuevo. Devuelve \`[[primera suma, segunda suma], lecturas]\`, contando una lectura por cada dato que se suma, aunque ya se haya usado. La plantilla cuenta los tramos. Corrige la cuenta.`,
    theory: "Al copiar las páginas 1 y 2 y después las páginas 2 y 3 haces cuatro copias de tres páginas distintas. Para medir el trabajo importa cuántas veces pasas por cada página.",
    starter: reread("if i == tramo[0]:\n            lecturas = lecturas + 1"),
    tests: [example(ask([2, -1, 1], [0, 1], [1, 2]), [[1, 0], 4]), example(ask([2, -1, 1], [0, 0], [1, 2]), [[2, 0], 3]), example(ask([2], [0, 0], [0, 0]), [[2, 2], 2]), hidden(ask([0, 1], [1, 1], [0, 0]), [[1, 0], 2]), hidden(ask([-1, 2, 2], [0, 2], [0, 2]), [[3, 3], 6])],
    hints: ["Marca los índices del primer tramo y después los del segundo.", "¿Cuántas veces aparece el índice uno en esos dos recorridos?", "Si solo hay una lectura y se pide dos veces, ¿cuántas sumas reciben su valor?"],
    solution: reread("lecturas = lecturas + 1"),
    alternative: solve('datos = data["datos"]\npartes = [datos[a:b+1] for a, b in data["tramos"]]\nreturn [[sum(p) for p in partes], sum(len(p) for p in partes)]'),
    mistake: reread('lecturas = len(data["datos"])'),
    commonError: "Contar las posiciones disponibles una sola vez oculta la segunda lectura del −1.",
    explanation: "El primer tramo suma 2 y −1. El segundo vuelve a leer −1 y añade 1. Los totales son 1 y 0. Los dos recorridos de dos posiciones cuestan cuatro lecturas.",
    exitQuestion: "¿Qué trabajo podrías ahorrar si te pidieran el mismo tramo diez veces?",
  },
  {
    id: "D04.2", title: "Una marca antes de empezar", minutes: 6, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["B05.4", "B11.4", "D04.1"], skill: "guardar-sumas-parciales", family: "tramos", variant: "desde-cero", grade: 2, trainable: true,
    objective: "Asociar cada cantidad de datos leídos a la suma que se lleva.",
    task: "`data` trae de cero a cuatro enteros de −1 a 2. Devuelve una lista que empiece con el total antes de leer y continúe con el total después de cada lectura. Se empieza sin puntos. Incluso sin lecturas debe quedar la marca inicial. La plantilla guarda cada dato aislado.",
    theory: "Si caminas 3 pasos y retrocedes 1, las posiciones son [0, 3, 2]. La marca dos resume los dos primeros movimientos. Una parte que empieza al principio se llama prefijo. Sus sumas guardadas permiten volver a cualquier marca.",
    starter: solve("saldos = [0]\ntotal = 0\nfor valor in data:\n    saldos.append(valor)\nreturn saldos"),
    tests: [example([2, -1, 1], [0, 2, 1, 2]), example([2, 0], [0, 2, 2]), example([], [0]), hidden([-1], [0, -1]), hidden([1, 2, -1, -1], [0, 1, 3, 2, 1])],
    hints: ["¿Qué hay en la marca cero?", "Cada lectura cambia el total de la marca anterior.", "Comprueba que un cero deja dos marcas seguidas iguales."],
    solution: solve(`${prefixes("data")}\nreturn saldos`),
    alternative: solve("return [sum(data[:i]) for i in range(len(data)+1)]"),
    mistake: solve("return [sum(data[:i+1]) for i in range(len(data))]"),
    commonError: "Empezar por la primera lectura desplaza todas las marcas y deja la lista vacía si nadie puntúa.",
    explanation: "Antes de leer hay cero puntos. Se suman 2, −1 y 1, así que se pasa por 2, 1 y 2. La marca tres ya incluye el dato del índice dos.",
    exitQuestion: "Si hay cuatro lecturas, ¿cuántas marcas hacen falta para incluir el inicio?",
  },
  {
    id: "D04.3", title: "Solo lo que cambió entre dos marcas", minutes: 7, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["D03.1", "D04.2"], skill: "restar-prefijos", family: "tramos", variant: "un-tramo", grade: 2, trainable: true,
    objective: "Elegir la marca anterior al tramo y la posterior a su último dato.",
    task: `En \`data\`, ${readings} \`tramo\` indica qué lecturas sumar. ${segments} Devuelve la suma de ese tramo. La plantilla ya guarda los totales desde el principio en \`saldos\`, con un cero inicial. Corrige qué marcas compara.`,
    theory: "Un contador de agua marca 8 antes del lunes y 14 después del martes. En esos dos días se usaron 6. La lectura final incluye los dos días y todo lo anterior. Al restar la inicial desaparece la parte común.",
    starter: oneSum("saldos[fin] - saldos[inicio]"),
    tests: [example({ datos: [2, -1, 1], tramo: [1, 1] }, -1), example({ datos: [2, -1, 1], tramo: [1, 2] }, 0), example({ datos: [2, -1, 1], tramo: [0, 2] }, 2), hidden({ datos: [-1], tramo: [0, 0] }, -1), hidden({ datos: [0, 2], tramo: [1, 1] }, 2)],
    hints: ["Dibuja una marca en cada separación y en los dos extremos.", "¿Cuántos datos se han leído al terminar el del índice uno?", "Aísla el −1. Las dos marcas que lo rodean deben ser distintas."],
    solution: oneSum("saldos[fin + 1] - saldos[inicio]"),
    alternative: solve('a, b = data["tramo"]\nreturn sum(data["datos"][a:b+1])'),
    mistake: oneSum("saldos[fin + 1]"),
    commonError: "Usar solo la marca final conserva el dos que precede al −1.",
    explanation: "Las marcas son [0, 2, 1, 2]. Antes del índice uno hay 2. Al terminar ese índice queda 1. El cambio es 1 menos 2, es decir, −1. Al incluir también el siguiente dato se vuelve a 2 y el cambio es cero.",
    exitQuestion: "¿Por qué sirve la misma resta si el tramo empieza en cero?",
  },
  {
    id: "D04.4", title: "Responder dos consultas en orden", minutes: 9, activityType: "PRACTICE", runtimeMode: "FUNCTION",
    requires: ["D04.1", "D04.2", "D04.3"], skill: "restar-prefijos", family: "tramos", variant: "consultas", grade: 3, trainable: true,
    objective: "Reutilizar una tabla de sumas en consultas que se solapan o se repiten.",
    task: `${requests} Devuelve solo las dos sumas en el orden pedido, incluso si son iguales. Prueba a preparar una sola vez las marcas para ambas consultas. Compara a mano cuántos datos originales lees con cada método.`,
    theory: "Para saber cuánto duraron dos partes de una grabación puedes anotar la hora de cada corte una vez y consultar después varios pares de horas. Preparar todos los cortes también cuesta trabajo si apenas vas a preguntar.",
    starter: solve("return []"),
    tests: [example(ask([2, -1, 1], [0, 1], [1, 2]), [1, 0]), example(ask([2, -1, 1], [1, 2], [0, 1]), [0, 1]), example(ask([2], [0, 0], [0, 0]), [2, 2]), hidden(ask([1, -1, 0], [1, 1], [0, 2]), [-1, 0]), hidden(ask([0, 2], [1, 1], [1, 1]), [2, 2]), hidden(ask([-1, 1, 2], [0, 0], [2, 2]), [-1, 2])],
    hints: ["Separa lo que depende de los datos de lo que depende de cada pregunta.", "¿Qué marcas podrías consultar otra vez sin cambiarlas?", "Invierte las preguntas del primer ejemplo y comprueba el orden de los resultados."],
    solution: solve(`${prefixes('data["datos"]')}\nrespuestas = []\nfor tramo in data["tramos"]:\n    respuestas.append(saldos[tramo[1] + 1] - saldos[tramo[0]])\nreturn respuestas`),
    alternative: solve('return [sum(data["datos"][a:b+1]) for a, b in data["tramos"]]'),
    mistake: solve('return [sum(data["datos"][a:b+1]) for a, b in sorted(data["tramos"])]'),
    commonError: "Ordenar los tramos por su inicio cambia qué respuesta recibe la primera consulta.",
    explanation: "Con tres lecturas se preparan [0, 2, 1, 2]. Para el primer tramo se resta 0 de 1 y para el segundo 2 de 2. Se ahorra una lectura del −1 a cambio de guardar las marcas y hacer dos restas. Con dos tramos cortos puede convenir sumar directamente.",
    exitQuestion: "¿Prepararías todas las marcas para dos consultas de una posición en una lista larga?",
  },
  {
    id: "D04.5", title: "El mismo ancho, una posición más allá", minutes: 8, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["B10.2", "D04.4"], skill: "deslizar-tramo", family: "ventanas", variant: "ancho-fijo", grade: 2, trainable: true,
    objective: "Actualizar la suma de un tramo fijo identificando el dato que sale y el que entra.",
    task: "`data` trae `datos`, de uno a cuatro enteros de −1 a 2, y `ancho`, un entero entre uno y la cantidad de datos. Devuelve las sumas de todos los tramos consecutivos de ese ancho, desde el que empieza en cero hasta el último completo. La primera suma ya está hecha. Repara el avance.",
    theory: "Una ventana es la parte que miras en un momento. Si cubre lunes y martes y pasa a cubrir martes y miércoles, el martes sigue dentro. Basta retirar el lunes e incorporar el miércoles. El signo de cada cambio se conserva.",
    starter: windowSums("total + datos[i]"),
    tests: [example({ datos: [2, -1, 1], ancho: 2 }, [1, 0]), example({ datos: [2, -1, 1], ancho: 1 }, [2, -1, 1]), example({ datos: [2, -1, 1], ancho: 3 }, [2]), hidden({ datos: [-1, 2, 0, 1], ancho: 2 }, [1, 2, 1]), hidden({ datos: [0], ancho: 1 }, [0]), hidden({ datos: [1, 1, 1, 1], ancho: 3 }, [3, 3])],
    hints: ["Tacha el dato que ya no aparece en el segundo tramo.", "¿A cuántas posiciones del que entra está el que sale?", "Con ancho uno, cada suma debe coincidir con la lectura de esa posición."],
    solution: windowSums("total - datos[i - ancho] + datos[i]"),
    alternative: solve('a = data["ancho"]\nd = data["datos"]\nreturn [sum(d[i:i+a]) for i in range(len(d)-a+1)]'),
    mistake: windowSums("total - datos[i - 1] + datos[i]"),
    commonError: "Retirar siempre el vecino del que entra borra el −1 que aún pertenece a la segunda pareja.",
    explanation: "La primera pareja suma 1. Al avanzar sale el 2, queda −1 y entra el 1. El nuevo total es cero. Si sale un valor negativo, restarlo aumenta el total. El ancho determina qué sale.",
    exitQuestion: "¿Por qué puedes retirar el primer dato sin mirar si la suma ha subido o bajado?",
  },
  {
    id: "D04.6", title: "El tramo más largo con un punto de gasto", minutes: 9, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["B03.2", "B10.7", "D04.5"], skill: "delimitar-ventana", family: "ventanas", variant: "gastos", grade: 3, trainable: true,
    objective: "Descartar inicios al superar un límite cuando ninguna ampliación puede reducir la suma.",
    task: "`data` contiene de cero a cinco gastos enteros de 0 a 2. Devuelve la mayor cantidad de gastos consecutivos que sumen como máximo 1. Si no cabe ninguno devuelve cero. El ancho puede cambiar. La plantilla añade cada gasto y retira gastos del principio, pero a veces retira de más. Corrige cuándo hacerlo.",
    theory: "Si dos cajas pesan juntas 5 kilos y el límite es 4, añadir otra de peso cero o positivo nunca arregla el exceso. Para terminar más adelante dentro del límite hay que abandonar ese inicio. Con 4 kilos exactos aún se puede añadir una caja de peso cero.",
    starter: longest("total >= 1"),
    tests: [example([0, 1, 0], 3), example([2, 1], 1), example([0, 0, 2], 2), example([2], 0), example([], 0), hidden([1, 0, 1, 0, 0], 4), hidden([2, 2, 0], 1), hidden([0, 2, 0, 1], 2)],
    hints: ["¿Está permitido gastar el punto entero?", "Piensa qué ocurre al retirar un cero si todavía sobra gasto.", "En [0, 0, 2] hay que recordar la mejor longitud aunque se vacíe el tramo final."],
    solution: longest("total > 1"),
    alternative: allLengths,
    mistake: longest("total > 1", "fin - inicio"),
    commonError: "Devolver el ancho final pierde el tramo de dos ceros cuando el último gasto obliga a vaciar la ventana.",
    explanation: "En [0, 1, 0] nunca se supera el punto y caben los tres gastos. En [2, 1] el 2 ya sobra por sí solo. Ningún gasto futuro puede rebajarlo. Se retira y el 1 forma un tramo válido de longitud uno.",
    exitQuestion: "¿Seguiría siendo definitivo ese descarte si el siguiente movimiento devolviera un punto?",
  },
  {
    id: "D04.7", title: "Viajes con devoluciones", minutes: 11, activityType: "INTEGRATION", runtimeMode: "FUNCTION",
    requires: ["D01.3", "D04.4", "D04.6"], skill: "delimitar-ventana", family: "ventanas", variant: "con-devoluciones", grade: 4, trainable: true,
    objective: "Reconocer cuándo una devolución puede recuperar un inicio que parecía descartable.",
    task: "`data` contiene de cero a cinco movimientos enteros de −1 a 2. Un −1 devuelve un punto. Elige un tramo consecutivo cuya suma final sea como máximo 1. Se permite superar el límite durante el tramo. Devuelve la mayor longitud posible, o cero si no hay ningún tramo válido.",
    theory: "En una ruta puedes subir tres metros y bajar dos. El desnivel final de un metro cumple un límite de un metro aunque la primera subida lo rebase. Decidir al acabar puede cambiar qué rutas sirven.",
    starter: solve("return 0"),
    tests: [example([2, 1], 1), example([2, -1], 2), example([2, -1, 1], 2), example([2], 0), example([], 0), hidden([2, 2, -1, -1, -1], 5), hidden([2, 0, 1, -1, 2], 3), hidden([-1, -1], 2), hidden([1, 0, 2, 1], 2)],
    hints: ["Compara los dos viajes que empiezan por 2.", "¿Qué sabes de un inicio si solo conoces la suma hasta la primera parada?", "Revisa todos los finales para el primer inicio de [2, −1, 1]. ¿Cuál es el último que sirve?"],
    solution: allLengths,
    alternative: solve(`${prefixes("data")}\nreturn max([0] + [b-a for b in range(1, len(saldos)) for a in range(b) if saldos[b]-saldos[a] <= 1])`),
    mistake: longest("total > 1"),
    commonError: "Descartar el 2 en cuanto se supera el límite pierde el viaje completo [2, −1].",
    explanation: "Al empezar por el 2 de [2, −1, 1] las sumas son 2, 1 y 2. El segundo final sirve aunque el primero falló. Probamos cada inicio y ampliamos su suma sin abandonar al primer exceso. También podemos restar marcas para cada pareja de límites. Con ancho fijo sigue siendo seguro quitar el dato que sale: lo determina la posición, sea cual sea la suma.",
    exitQuestion: "¿Por qué una devolución invalida el descarte por exceso y sigue permitiendo deslizar un tramo de ancho fijo?",
  },
  {
    id: "D05.1", title: "Deshacer el último trazo", minutes: 5, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["B07.2", "B11.2"], skill: "retirar-ultimo", family: "pendientes", variant: "deshacer-una-vez", grade: 1, trainable: false,
    objective: "Localizar el extremo que se retira al deshacer una acción.",
    task: "`data` trae de cero a cuatro trazos en orden de dibujo, cada uno con color 1 o 2. Deshaz el último trazo y devuelve la lista de los que quedan, en orden. Sin trazos devuelve `[]`. La plantilla ya comprueba si hay trazos. `pop(0)` retira el primero y `pop()` retira el último. Elige cuál usar.",
    theory: "Deja dos platos uno encima del otro. Al levantar el de arriba retiras el último que pusiste. Esta regla se llama pila. En Python, con `platos = [3, 4]`, la instrucción `color = platos.pop()` deja [3] y entrega 4. En una lista vacía daría un error.",
    starter: solve("trazos = data.copy()\nif len(trazos) > 0:\n    trazos.pop(0)\nreturn trazos"),
    tests: [example([1, 2], [1]), example([2, 1], [2]), example([], []), hidden([2], []), hidden([1, 2, 1, 2], [1, 2, 1])],
    hints: ["¿Qué color llegó al papel en último lugar?", "Relaciona el orden del dibujo con la posición del trazo en la lista.", "Invierte los colores del ejemplo. ¿Sigue desapareciendo el trazo correcto?"],
    solution: solve("trazos = data.copy()\nif len(trazos) > 0:\n    trazos.pop()\nreturn trazos"),
    alternative: solve("return data[:-1]"),
    mistake: solve("return data[1:]"),
    commonError: "Quitar el primer trazo de [1, 2] deja el color 2, justo el que se quería deshacer.",
    explanation: "El 1 se dibujó antes que el 2. Al retirar el último trazo queda [1]. Si no se dibujó nada se conserva la lista vacía.",
    exitQuestion: "¿En qué caso con dos trazos el resultado ocultaría haber retirado el extremo equivocado?",
  },
  {
    id: "D05.2", title: "Los trazos que se borraron", minutes: 7, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["B11.4", "D05.1"], skill: "retirar-ultimo", family: "pendientes", variant: "registro-de-deshacer", grade: 2, trainable: true,
    objective: "Conservar el orden de las retiradas de una pila entre nuevas llegadas.",
    task: `${log} Cada ficha representa un trazo. Cada retirada deshace el último trazo que quede. Devuelve los números de los trazos borrados, en orden de borrado, o \`[]\` si no se borró ninguno. La plantilla descarta el dato retirado.`,
    theory: "Al retirar una maleta de encima de otras puedes apuntar su etiqueta antes de dejarla a un lado. `etiqueta = maletas.pop()` hace dos cosas: cambia la pila y te da la etiqueta retirada.",
    starter: departures("pendientes.pop()"),
    tests: [example([1, 2, 0, 0], [2, 1]), example([1, 0, 2, 0], [1, 2]), example([0, 1], []), example([], []), hidden([1, 2, 0, 2, 0], [2, 2]), hidden([0, 2, 0, 0], [2])],
    hints: ["Separa los trazos del dibujo de los borrados.", "¿Qué valor entrega cada retirada que sí se pudo hacer?", "Con dos ceros seguidos después de [1, 2], comprueba que el segundo borra el 1."],
    solution: departures(stack),
    alternative: front(true, "salidas"),
    mistake: departures(queue),
    commonError: "Borrar por orden de llegada hace desaparecer antes el trazo más antiguo.",
    explanation: "Con [1, 2, 0, 0] quedan primero dos trazos. Se retira el 2 y después queda el 1 arriba. Con [1, 0, 2, 0] el 1 ya se borró cuando llega el 2.",
    exitQuestion: "Si llega un trazo entre dos borrados, ¿cuál se borrará en el segundo?",
  },
  {
    id: "D05.3", title: "El turno de ventanilla", minutes: 6, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["D05.2"], skill: "atender-por-llegada", family: "pendientes", variant: "ventanilla", grade: 2, trainable: true,
    objective: "Cambiar el extremo de atención para respetar la llegada.",
    task: `${log} Ahora las fichas son solicitudes. Cada retirada atiende la que lleva más tiempo esperando. Devuelve sus números en orden de atención, o \`[]\` si no se atendió ninguna. Corrige la regla de borrado de la plantilla.`,
    theory: "En una cola, quien llegó primero sale primero. Si esperan Ana y Leo en ese orden y llega Sol, Ana conserva su turno. En una lista con llegadas al final, `fila.pop(0)` devuelve y retira la primera. Desplaza las demás, algo a tener en cuenta en filas largas.",
    starter: departures(stack),
    tests: [example([1, 2, 0, 0], [1, 2]), example([1, 0, 2, 0], [1, 2]), example([0, 1], []), example([2, 1, 0], [2]), hidden([1, 2, 0, 1, 0], [1, 2]), hidden([0, 2, 0, 0], [2]), hidden([], [])],
    hints: ["¿Quién esperaba ya cuando llegó la segunda solicitud?", "Mira dónde se incorpora cada ficha y por qué extremo sale.", "En [2, 1, 0] distingue llegar primero de tener el número menor."],
    solution: departures(queue),
    alternative: front(false, "salidas"),
    mistake: departures("pendientes.sort()\n        salidas.append(pendientes.pop(0))"),
    commonError: "Ordenar los números adelanta la solicitud 1 aunque haya llegado después de la 2.",
    explanation: "Después de 1 y 2, el primer cero da salida al 1. El 2 pasa al frente y sale con el segundo cero. Si se atiende cada solicitud antes de que llegue otra, pila y cola coinciden.",
    exitQuestion: "¿Qué orden de tres instrucciones distingue atender por llegada de deshacer?",
  },
  {
    id: "D05.4", title: "La primera retirada que se nota", minutes: 8, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["B09.3", "D05.2", "D05.3"], skill: "comparar-turnos", family: "pendientes", variant: "primera-diferencia", grade: 3, trainable: true,
    objective: "Distinguir una diferencia entre reglas de una diferencia observable entre salidas.",
    task: `${log} Aplica las órdenes a dos listas independientes. De una sale la última llegada y de otra la primera. Devuelve el índice desde cero de la primera orden que retire números distintos. Si nunca ocurre devuelve −1. La plantilla avisa ante cualquier retirada.`,
    theory: "Si dos máquinas entregan una ficha roja cada una, el color por sí solo no revela si eligieron la misma posición. Una diferencia visible exige dos colores distintos en la misma entrega.",
    starter: compare("True"),
    tests: [example([1, 2, 0, 0], 2), example([1, 1, 0], -1), example([1, 0, 2, 0], -1), example([0, 1, 2, 0], 3), hidden([1, 2, 1, 0, 0], -1), hidden([1, 1, 0, 2, 0], 4), hidden([2, 0, 2, 1, 0], 4), hidden([], -1)],
    hints: ["Mira los dos números que salen en el mismo paso.", "¿Pueden salir fichas de posiciones distintas con el mismo número?", "Añade un cero al principio de [1, 2, 0]. ¿Qué cambia en el índice?"],
    solution: compare("ultima != primera"),
    alternative: solve('pila = []\ncola = []\nfor i, n in enumerate(data):\n    if n:\n        pila.append(n)\n        cola.insert(0, n)\n    elif pila and pila.pop() != cola.pop():\n        return i\nreturn -1'),
    mistake: compare("len(pila) > 0"),
    commonError: "Suponer que basta tener dos fichas señala una diferencia incluso si ambas llevan un 1.",
    explanation: "Al llegar 1 y 2 aún no se ha retirado nada. Con el cero del índice dos la pila entrega 2 y la cola entrega 1. Si llegan dos unos, los dos resultados coinciden y hay que seguir mirando.",
    exitQuestion: "¿Pueden quedar listas distintas aunque la primera retirada entregue el mismo número?",
  },
  {
    id: "D05.5", title: "La fila después de cada orden", minutes: 8, activityType: "PRACTICE", runtimeMode: "FUNCTION",
    requires: ["B11.4", "C08.2", "D05.3"], skill: "seguir-pendientes", family: "pendientes", variant: "historial-de-cola", grade: 3, trainable: true,
    objective: "Guardar el estado de una cola después de cada orden sin cambiar los estados anteriores.",
    task: `${log} Retira siempre la ficha más antigua. Devuelve una lista con la fila que queda después de cada orden, de la más antigua a la más reciente. Incluye los pasos sin efecto. Sin órdenes devuelve \`[]\`. La plantilla termina mostrando la misma fila en todas las posiciones.`,
    theory: "Un registro de las cartas de una mano necesita una copia en cada turno. Guardar varias veces la misma lista permite que el siguiente robo cambie también lo que ves al mirar el turno anterior.",
    starter: snapshots("fila.pop(0)", "fila"),
    tests: [example([1, 2, 0], [[1], [1, 2], [2]]), example([0, 1], [[], [1]]), example([], []), hidden([2, 2, 0, 0, 0], [[2], [2, 2], [2], [], []]), hidden([2, 0, 1, 2], [[2], [], [1], [1, 2]])],
    hints: ["¿Qué fila deberías ver en el primer paso después de ejecutar el último?", "Recupera cómo conservabas una versión de una lista antes de cambiarla.", "En [0, 1] comprueba que hay dos imágenes y que la primera sigue vacía."],
    solution: snapshots("fila.pop(0)", "fila.copy()"),
    alternative: solve("fila = []\nhistorial = []\nfor orden in data:\n    fila = fila + [orden] if orden else fila[1:]\n    historial.append(fila)\nreturn historial"),
    mistake: snapshots("fila.pop()", "fila.copy()"),
    commonError: "Si sale la última llegada, tras [1, 2, 0] la tercera imagen muestra [1] en vez de [2].",
    explanation: "Primero se guarda [1]. Al añadir el 2 se guarda otra lista, [1, 2]. El 1 sale por delante y queda [2]. Cada copia conserva lo que había en ese instante.",
    exitQuestion: "Si solo te pidieran la fila final, ¿cuántas imágenes anteriores tendrías que conservar?",
  },
  {
    id: "D05.6", title: "Lo borrado y lo que sigue en el dibujo", minutes: 9, activityType: "PRACTICE", runtimeMode: "FUNCTION",
    requires: ["D01.3", "D05.2", "D05.5"], skill: "seguir-pendientes", family: "pendientes", variant: "salidas-y-resto", grade: 3, trainable: true,
    objective: "Separar el orden en que salen las fichas del orden de las que quedan.",
    task: `${log} Vuelve al dibujo: cada retirada borra el último trazo que queda. Devuelve \`[borrados, pendientes]\`. La primera lista sigue el orden de borrado y la segunda conserva los trazos que quedan del más antiguo al más nuevo. Usa una lista vacía para cada parte sin trazos.`,
    theory: "En un almacén puedes informar de los paquetes enviados por orden de salida y de los que aún están dentro por orden de entrada. Saber cuál saldría después no obliga a cambiar cómo presentas los que quedan.",
    starter: solve("return [[], []]"),
    tests: [example([1, 2, 0, 2], [[2], [1, 2]]), example([1, 2, 0, 0], [[2, 1], []]), example([0, 1], [[], [1]]), example([], [[], []]), hidden([2, 1, 1, 0, 2], [[1], [2, 1, 2]]), hidden([2, 0, 0, 1, 0], [[2, 1], []])],
    hints: ["¿Qué lista cambia con la llegada de un trazo?", "Sigue el trazo que pasa del dibujo al registro de borrados.", "En [1, 2, 0, 2] distingue el 2 borrado del 2 recién dibujado."],
    solution: departures(stack, "[salidas, pendientes]"),
    alternative: front(true, "[salidas, pendientes[::-1]]"),
    mistake: departures(stack, "[salidas, pendientes[::-1]]"),
    commonError: "Presentar primero el próximo trazo que se borraría invierte la parte del dibujo que sigue intacta.",
    explanation: "Se dibujan 1 y 2, se borra el 2 y se añade otro 2. El registro de borrados contiene [2]. En el dibujo el 1 sigue delante del nuevo 2.",
    exitQuestion: "¿Cómo comprobarías con las dos listas que no se perdió ningún trazo?",
  },
  {
    id: "D05.7", title: "Entregas y cancelaciones", minutes: 10, activityType: "INTEGRATION", runtimeMode: "FUNCTION",
    requires: ["D05.3", "D05.4", "D05.6"], skill: "comparar-turnos", family: "pendientes", variant: "dos-extremos", grade: 4, trainable: true,
    objective: "Elegir en cada orden cuál de los dos extremos de una misma fila se debe retirar.",
    task: "`data` trae de cero a cinco órdenes. Se empieza sin pedidos. Un 1 o un 2 recibe un pedido de ese número, incluso repetido. Un 0 entrega el pedido pendiente más antiguo. Un −1 cancela el más reciente aún pendiente. Ignora entregas y cancelaciones sin pedidos. Devuelve `[salidas, pendientes]`: números entregados o cancelados en el orden en que salieron y pedidos que quedan por orden de llegada. Cada lista puede quedar vacía.",
    theory: "Una caja de herramientas tiene una puerta en cada extremo. Si sacas algo por un lado, deja de estar disponible también desde el otro. Las dos puertas dan acceso al mismo contenido.",
    starter: solve("return [[], []]"),
    tests: [example([1, 2, 0, -1], [[1, 2], []]), example([1, 2, -1, 0], [[2, 1], []]), example([0, -1, 2, 1], [[], [2, 1]]), example([], [[], []]), hidden([1, 2, 0, 1, -1], [[1, 1], [2]]), hidden([2, -1, 0, 1, 0], [[2, 1], []]), hidden([2, 2, 1, -1, 0], [[1, 2], [2]])],
    hints: ["Compara la primera salida de los dos primeros ejemplos.", "Después de una entrega, ¿qué pedidos siguen disponibles para cancelar?", "Con un solo pedido y dos órdenes de salida comprueba que solo aparece una vez."],
    solution: departures("if orden == 0:\n            salidas.append(pendientes.pop(0))\n        else:\n            salidas.append(pendientes.pop())", "[salidas, pendientes]"),
    alternative: solve("from collections import deque\nfila = deque()\nsalidas = []\nfor orden in data:\n    if orden > 0:\n        fila.append(orden)\n    elif fila:\n        salidas.append(fila.pop() if orden == -1 else fila.popleft())\nreturn [salidas, list(fila)]"),
    mistake: departures(queue, "[salidas, pendientes]"),
    commonError: "Atender siempre por llegada cancela el 1 cuando el 2 es el último pedido recibido.",
    explanation: "Con 1 y 2 pendientes, una entrega saca el 1 y una cancelación posterior saca el 2. Invertir las órdenes saca primero el 2 y después el 1. Cada salida cambia la misma fila y solo se registra si hay algo que retirar.",
    exitQuestion: "Si cada regla usara una copia independiente de los pedidos, ¿qué pasaría con [1, 0, −1]?",
  },
  {
    id: "D06.1", title: "Una grada sin filas", minutes: 6, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["B03.1", "C01.3", "C02.5"], skill: "resolver-caso-base", family: "recursion", variant: "sin-filas", grade: 2, trainable: false,
    objective: "Resolver directamente el caso que ya no necesita otra llamada.",
    task: `${steps} Devuelve el total de asientos. Para contar n filas la función ya pide el total de las primeras \`n - 1\` filas y añade los asientos de la última. Corrige lo que devuelve cuando no queda ninguna fila. Prueba primero con cero y después con una.`,
    theory: "Para saber cuánto pesa una pila de libros puedes apartar el de arriba y pedir el peso de los demás. Si no hay libros, sabes la respuesta sin preguntar otra vez. Ese caso directo se llama caso base. Cuando una función se llama a sí misma para resolver una versión menor hay recursividad.",
    starter: seats(1, "n"),
    tests: [example(0, 0), example(1, 1), example(3, 6), hidden(2, 3), hidden(5, 15), hidden(6, 21)],
    hints: ["Dibuja la grada antes de colocar la primera fila.", "¿Qué cantidad recibe la llamada de una fila al pedir el total anterior?", "Si la de tres filas tiene un asiento de más, comprueba dónde apareció por primera vez."],
    solution: seats(0, "n"),
    alternative: solve("return sum(range(1, data + 1))"),
    mistake: seats(0, "1"),
    commonError: "Añadir uno por llamada cuenta filas y deja sin contar los asientos extra de la segunda y la tercera.",
    explanation: "Con cero filas se devuelve cero sin pedir otro total. Con una fila se recibe ese cero y se suma uno. Con dos se recibe uno y se suma dos. Con tres se recibe tres y se suma tres. El caso base permite terminar todas las cuentas.",
    exitQuestion: "¿Qué petición haría la función al llegar a cero si faltara la parada?",
  },
  {
    id: "D06.2", title: "Las filas que esperan su turno", minutes: 7, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["C01.3", "C08.1", "D05.2", "D06.1"], skill: "seguir-llamadas", family: "recursion", variant: "al-pedir", grade: 2, trainable: true,
    objective: "Registrar qué suma queda pendiente antes de hacer cada llamada menor.",
    task: `${steps} En cada llamada con filas queda pendiente sumar la última fila mientras se cuenta el resto. Devuelve los números de esas filas en el orden en que empiezan a esperar. Cero no espera. Todas las llamadas comparten la lista \`registro\`. La plantilla anota las filas demasiado tarde.`,
    theory: "Si Ana pide ayuda a Leo y Leo pide ayuda a Sol, primero espera Ana y luego Leo. Sol puede contestar directamente. Cada llamada conserva sus propios datos mientras espera. La última que quedó en espera se reanuda primero, como al sacar de una pila.",
    starter: calls("# Se va a pedir el total anterior.", "# Aquí no hay espera.", "registro.append(n)"),
    tests: [example(3, [3, 2, 1]), example(1, [1]), example(0, []), hidden(4, [4, 3, 2, 1]), hidden(6, [6, 5, 4, 3, 2, 1])],
    hints: ["¿Qué fila necesita ayuda primero?", "Localiza la instrucción que hace esperar a la llamada actual.", "Con una sola fila comprueba que nadie apunta el cero."],
    solution: calls("registro.append(n)", "# Aquí no hay espera.", "# Ya se conoce el total."),
    alternative: solve("return list(range(data, 0, -1))"),
    mistake: solve("return list(range(data, -1, -1))"),
    commonError: "Anotar también el cero añade una espera en la llamada que ya tiene la respuesta.",
    explanation: "La llamada de tres guarda su 3 y espera a la de dos. Esta guarda su 2 y espera a la de uno. La de uno guarda su 1 y pide cero. En cero no queda nada que sumar. El registro de esperas es [3, 2, 1].",
    exitQuestion: "Al recibir la respuesta de cero, ¿qué llamada se reanuda primero y cuáles siguen esperando?",
  },
  {
    id: "D06.3", title: "Las respuestas al volver", minutes: 8, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["B11.4", "D06.2"], skill: "seguir-llamadas", family: "recursion", variant: "al-devolver", grade: 3, trainable: true,
    objective: "Relacionar el orden inverso de las respuestas con el valor que devuelve cada llamada.",
    task: `${steps} Devuelve la lista de totales en el orden en que las llamadas terminan, desde el caso sin filas hasta la grada entera. Incluye el cero inicial. La plantilla calcula las respuestas pero solo registra la primera. Completa el registro compartido.`,
    theory: "Una caja vacía pesa 1 kilo. Al envolverla con otra que pesa 2, el peso pasa a 3. Si la de fuera pesa 4 más, se llega a 7. Los totales al cerrar de dentro hacia fuera son [1, 3, 7]. Cada envoltorio recibe el total interior.",
    starter: calls("# Espera el recuento anterior.", "registro.append(0)", "# Falta anotar la respuesta."),
    tests: [example(3, [0, 1, 3, 6]), example(1, [0, 1]), example(0, [0]), hidden(2, [0, 1, 3]), hidden(5, [0, 1, 3, 6, 10, 15])],
    hints: ["¿Qué respuesta ya está anotada cuando vuelve la llamada de una fila?", "Distingue el número de la fila del total que ya la incluye.", "Al volver de dos filas, ¿llega un 2 o un 3 a quien espera?"],
    solution: calls("# Espera el recuento anterior.", "registro.append(0)", "registro.append(total)"),
    alternative: solve("registro = [0]\nfor fila in range(1, data + 1):\n    registro.append(registro[-1] + fila)\nreturn registro"),
    mistake: calls("# Espera el recuento anterior.", "registro.append(0)", "registro.append(n)"),
    commonError: "Registrar el número de fila da 2 en la tercera posición aunque ya se hayan contado tres asientos.",
    explanation: "La primera respuesta es 0. La llamada de uno suma 1. La de dos recibe 1 y añade 2. La de tres recibe 3 y añade 3. Se reanudan en orden inverso a la espera y devuelven [0, 1, 3, 6] entre todas.",
    exitQuestion: "¿Qué faltaría en el registro si apuntaras siempre el total recibido antes de sumarle la fila actual?",
  },
  {
    id: "D06.4", title: "La factura de los primeros paquetes", minutes: 10, activityType: "PRACTICE", runtimeMode: "FUNCTION",
    requires: ["B05.5", "C01.5", "D04.2", "D06.1", "D06.3"], skill: "reducir-problema", family: "recursion", variant: "un-paquete-menos", grade: 3, trainable: true,
    objective: "Construir una función recursiva que reduzca la cantidad pendiente y combine la respuesta con un precio.",
    task: `${prices} Devuelve el precio total, cero sin paquetes. Prueba a construir \`coste(precios, n)\`, que calcula lo que cuestan los primeros n paquetes llamándose para una cantidad menor. La llamada desde \`solve\` ya está preparada.`,
    theory: "Para conocer la duración de tres canciones basta conocer la de las dos primeras y la de la tercera. El número de canciones indica el tamaño del problema. La duración que se añade depende de la canción.",
    starter: `def coste(precios, n):\n    return 0\n\n${solve("return coste(data, len(data))")}`,
    tests: [example([2, 1, 3], 6), example([2, 1, 1], 4), example([3], 3), example([], 0), hidden([1, 3, 3, 2, 1], 10), hidden([2, 2], 4)],
    hints: ["¿Qué parte de la factura coincide en los dos primeros ejemplos?", "Recuerda qué se puede contestar sin mirar ningún precio.", "Con un paquete, comprueba qué índice tiene su precio y qué cantidad queda por resolver."],
    solution: totals("precios[n - 1]", "anteriores = coste(precios, n - 1)"),
    alternative: solve("total = 0\nfor precio in data:\n    total += precio\nreturn total"),
    mistake: totals("n", "anteriores = coste(precios, n - 1)"),
    commonError: "Sumar el número de paquetes como si fuera el tamaño de una fila da lo mismo para dos facturas de igual longitud.",
    explanation: "Para [2, 1, 1] el tamaño baja de tres a cero. Sin paquetes se deben cero puntos. Al volver se añaden los precios de los índices cero, uno y dos. Los totales sucesivos son 2, 3 y 4. En cada llamada queda un precio por añadir al resultado menor.",
    exitQuestion: "En [2, 1, 3], ¿qué precio quedaría fuera si pidieras el coste de los dos primeros paquetes?",
  },
  {
    id: "D06.5", title: "La primera llamada que deja de avanzar", minutes: 8, activityType: "PRACTICE", runtimeMode: "FUNCTION",
    requires: ["B10.2", "C02.3", "D06.4"], skill: "comprobar-reduccion", family: "recursion", variant: "primer-paso-invalido", grade: 3, trainable: true,
    objective: "Detectar una llamada que no reduce estrictamente una cantidad entera hasta cero.",
    task: "`data` registra los tamaños de una cadena de llamadas, de uno a cinco enteros de 0 a 4. Cada tamaño después del primero debe ser menor que el anterior. Se permite bajar varias unidades. Desde cero no debe haber otra llamada. Devuelve el primer índice desde cero que incumple la regla, o −1 si no lo hay. El registro puede terminar antes de llegar a cero.",
    theory: "Una cuenta atrás de minutos enteros puede pasar de 5 a 3 y a 0. Si el reloj sigue marcando 3 en el paso siguiente, ese paso ya no acerca al final. Examinar un registro permite descubrirlo sin poner en marcha una función que podría no parar.",
    starter: solve("return -1"),
    tests: [example([3, 2, 2, 0], 2), example([3, 1, 0], -1), example([2, 3], 1), example([0], -1), example([4, 2], -1), hidden([0, 0], 1), hidden([4, 3, 2, 1, 2], 4), hidden([1, 1, 2], 1)],
    hints: ["¿Cuál es el primer índice que tiene un tamaño anterior?", "Compara cada petición con la que la hizo, incluso si coinciden.", "Contrasta pedir dos después de dos con pedir uno después de tres."],
    solution: solve("i = 1\nwhile i < len(data):\n    if data[i] >= data[i - 1]:\n        return i\n    i = i + 1\nreturn -1"),
    alternative: solve("for i, (a, b) in enumerate(zip(data, data[1:]), 1):\n    if not b < a:\n        return i\nreturn -1"),
    mistake: solve("for i in range(1, len(data)):\n    if data[i] > data[i-1]:\n        return i\nreturn -1"),
    commonError: "Buscar solo aumentos acepta que la llamada de tamaño dos vuelva a pedir dos.",
    explanation: "De 3 a 2 se avanza. Del primer 2 al segundo no se reduce nada y se señala el índice dos aunque después figure un cero. Con enteros sin bajar de cero, una cadena que siempre disminuye solo puede dar un número limitado de pasos.",
    exitQuestion: "Si una función vuelve a llamarse con los mismos datos y la misma regla, ¿qué le permitiría llegar al caso base?",
  },
  {
    id: "D06.6", title: "El viaje del paquete suelto", minutes: 8, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["B03.5", "D06.1", "D06.5"], skill: "resolver-caso-base", family: "recursion", variant: "quitar-parejas", grade: 3, trainable: true,
    objective: "Ajustar las paradas al pasar de quitar una unidad a quitar dos.",
    task: "`data` es la cantidad de paquetes, un entero de 0 a 8. Cada viaje retira dos si puede y uno si solo queda uno. Devuelve el número de viajes necesarios. La plantilla para sin hacer ningún viaje cuando queda un paquete. Corrígela y conserva los resultados para cantidades pares.",
    theory: "Si guardas calcetines de dos en dos, desde cuatro llegas a dos y luego a cero. Desde cinco llegas a tres y después a uno. Antes de volver a quitar dos hay que resolver qué hacer con esa unidad.",
    starter: trips(0, "n - 2"),
    tests: [example(0, 0), example(1, 1), example(4, 2), example(5, 3), hidden(2, 1), hidden(7, 4), hidden(8, 4)],
    hints: ["¿Cuántos viajes necesita un paquete solo?", "Sigue por separado las llamadas desde cuatro y desde cinco.", "Revisa que una pareja siga costando un solo viaje después del cambio."],
    solution: trips(1, "n - 2"),
    alternative: solve("return (data + 1) // 2"),
    mistake: trips(1, "n - 1"),
    commonError: "Restar un solo paquete en cada llamada convierte la pareja en dos viajes.",
    explanation: "Desde cinco se pide resolver tres y después uno. El paquete suelto necesita un viaje. Quedaban dos viajes pendientes, uno por cada pareja. Al volver se pasa de uno a dos y a tres. Desde cuatro se llega al caso de cero viajes.",
    exitQuestion: "Si solo paras en cero y siempre restas dos, ¿qué tamaños pedirías después de uno?",
  },
  {
    id: "D06.7", title: "La tarifa de cada viaje", minutes: 11, activityType: "INTEGRATION", runtimeMode: "FUNCTION",
    requires: ["D05.1", "D06.4", "D06.5", "D06.6"], skill: "reducir-problema", family: "recursion", variant: "tarifa-por-pareja", grade: 4, trainable: true,
    objective: "Elegir qué parte queda por resolver y qué precio conservar al retirar hasta dos paquetes.",
    task: `${prices} Cada viaje se lleva los dos últimos paquetes que queden, o el único que quede. Solo se cobra el precio del último de la lista justo antes de cada viaje. Devuelve el coste de todos los viajes, cero si no hay paquetes.`,
    theory: "Si lees un cuaderno desde el final de dos páginas en dos, con cinco páginas visitas primero la 5 y la 4, después la 3 y la 2 y al final la 1. Empezar por el otro extremo cambia qué página queda sola.",
    starter: solve("return 0"),
    tests: [example([2, 1, 3], 5), example([2, 1, 1], 3), example([2, 1], 1), example([3], 3), example([], 0), hidden([1, 3, 2, 1], 4), hidden([3, 2, 1, 1, 2], 6), hidden([1, 1, 1, 1, 1], 3)],
    hints: ["Señala qué precio se cobra en el primer viaje y qué paquetes se van con él.", "¿Qué parte de la lista sigue teniendo el mismo problema después del viaje?", "Con tres paquetes comprueba cuál viaja solo y cuánto aporta."],
    solution: totals("precios[n - 1]", "if n == 1:\n        return precios[0]\n    anteriores = coste(precios, n - 2)"),
    alternative: solve("total = 0\ni = len(data) - 1\nwhile i >= 0:\n    total += data[i]\n    i -= 2\nreturn total"),
    mistake: trips(1, "n - 2", "len(data)"),
    commonError: "Contar viajes da dos para ambas listas de tres paquetes aunque el último precio cambie.",
    explanation: "De [2, 1, 3] salen juntos 1 y 3. Queda sumar el 3 al coste de [2], que se resuelve directamente. Al volver se obtienen 2 más 3, cinco. También se pueden recorrer los precios desde el final saltando de dos en dos y acumularlos sin dejar llamadas pendientes.",
    exitQuestion: "Con cuatro paquetes, ¿qué precios quedan pendientes de sumar cuando se llega al caso sin paquetes?",
  },
  {
    id: "D07.1", title: "Justo debajo de la primera ficha", minutes: 6, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["B07.2", "C04.5", "C08.5"], skill: "leer-hijos", family: "jerarquias", variant: "solo-directos", grade: 2, trainable: false,
    objective: "Distinguir los hijos directos de la ficha inicial y de las fichas más profundas.",
    task: `\`data\` es una ficha. ${tree} Devuelve en orden los valores de sus hijos directos. Deja fuera el valor inicial y los hijos de los hijos. Sin hijos devuelve \`[]\`. La plantilla repite el valor inicial.`,
    theory: "Una carpeta contiene dos carpetas, Fotos y Música. Dentro de Fotos está Viajes. Al abrir la primera solo ves Fotos y Música. Esta organización se llama árbol. Cada carpeta es un nodo y las que contiene directamente son sus hijos.",
    starter: solve('valores = []\nfor hijo in data["hijos"]:\n    valores.append(data["valor"])\nreturn valores'),
    tests: [example(fork, [2, 2]), example(chain, [2]), example(node(1), []), example(node(2, node(2), node(1)), [2, 1]), hidden(node(1, node(1), node(2)), [1, 2]), hidden(node(2, node(1, node(2), node(2))), [1])],
    hints: ["Localiza los dos hijos de la primera ficha del ejemplo.", "¿Qué nombre cambia cada vez que el recorrido pasa a otro hijo?", "Comprueba que se conservan los dos doses aunque solo uno tenga hijos."],
    solution: solve('valores = []\nfor hijo in data["hijos"]:\n    valores.append(hijo["valor"])\nreturn valores'),
    alternative: solve('return [ficha["valor"] for ficha in data["hijos"]]'),
    mistake: solve('return list(dict.fromkeys(h["valor"] for h in data["hijos"]))'),
    commonError: "Eliminar valores repetidos convierte dos hijos distintos con valor 2 en uno solo.",
    explanation: "La ficha de valor 1 tiene dos hijos de valor 2. El 1 que aparece dentro del primero está un paso más abajo. Solo se leen las dos fichas de la lista inicial.",
    exitQuestion: "Si añadieras otro hijo al primer 2, ¿cambiaría la respuesta?",
  },
  {
    id: "D07.2", title: "¿Falta la ficha o termina aquí?", minutes: 5, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["C04.4", "D07.1"], skill: "distinguir-ausencia", family: "jerarquias", variant: "vacio-hoja-rama", grade: 2, trainable: true,
    objective: "Separar la ausencia de raíz de una raíz presente sin hijos.",
    task: `${hierarchy} Devuelve \`"vacio"\` si no hay raíz, \`"hoja"\` si la raíz existe pero no tiene hijos y \`"rama"\` si los tiene. La plantilla ya reconoce la ausencia con \`is None\`, pero confunde dos respuestas.`,
    theory: "Una página en blanco sigue siendo una página. Si el cuaderno no trae ninguna, ni siquiera puedes abrir la primera. En Python `None` representa aquí esa ausencia. Solo una ficha presente puede tener una lista vacía de hijos.",
    starter: classify("hoja", "hoja"),
    tests: [example(null, "vacio"), example(node(1), "hoja"), example(node(1, node(2)), "rama"), example(fork, "rama"), hidden(node(2), "hoja"), hidden(node(1, node(1)), "rama")],
    hints: ["Distingue no tener ficha de tener una sin hijos.", "¿En qué caso sería imposible consultar el campo hijos?", "Una sola ficha de valor 1 debe dar una respuesta distinta de None."],
    solution: classify("vacio", "hoja"),
    alternative: solve('if data is not None:\n    return "rama" if data["hijos"] else "hoja"\nreturn "vacio"'),
    mistake: solve('if data is None:\n    return "vacio"\nreturn "rama" if len(data["hijos"]) == 2 else "hoja"'),
    commonError: "Exigir dos hijos clasifica como hoja una ficha que tiene uno.",
    explanation: "Sin raíz se devuelve vacio antes de leer campos. Si hay raíz, su lista permite distinguir una hoja de una rama. Basta un hijo para continuar.",
    exitQuestion: "¿Cuántas fichas hay en un árbol que solo tiene una hoja como raíz?",
  },
  {
    id: "D07.3", title: "Todos los que dependen de la raíz", minutes: 8, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["D06.4", "D07.1", "D07.2"], skill: "contar-descendientes", family: "jerarquias", variant: "sin-raiz", grade: 3, trainable: true,
    objective: "Combinar el recuento de cada rama incluyendo al hijo que la inicia.",
    task: `${hierarchy} Devuelve cuántas fichas hay por debajo de la raíz a cualquier profundidad. Son sus descendientes. Excluye la raíz. Sin raíz o sin hijos devuelve 0. La plantilla solo cuenta hijos directos. Completa la cuenta para cada hijo.`,
    theory: "Un equipo tiene dos responsables. La primera coordina a otras tres personas y la segunda trabaja sola. Bajo la dirección hay cinco personas: las dos responsables y las tres de la primera. Cada responsable puede hacer la misma pregunta sobre su propio grupo.",
    starter: descendants("1"),
    tests: [example(fork, 3), example(chain, 3), example(pairOfLeaves, 2), example(node(1), 0), example(null, 0), hidden(node(1, node(2, node(1)), node(1, node(2))), 4), hidden(node(2, node(2)), 1)],
    hints: ["Compara dos árboles de cuatro fichas con distinto número de hijos directos.", "Si ya sabes cuántos descendientes tiene un hijo, ¿a quién deja fuera esa cuenta?", "Al llegar a una hoja, comprueba cuánto devuelve y cuánto aporta a su padre."],
    solution: descendants("1 + contar(hijo)"),
    alternative: solve('pendientes = list(data["hijos"]) if data else []\ntotal = 0\nwhile pendientes:\n    total += 1\n    pendientes.extend(pendientes.pop()["hijos"])\nreturn total'),
    mistake: descendants("contar(hijo)"),
    commonError: "Sumar únicamente las respuestas de los hijos deja en cero el árbol con dos hojas.",
    explanation: "El primer 2 aporta su propia ficha y el 1 que cuelga de ella. El segundo 2 aporta solo su ficha. En total hay tres descendientes. En cada llamada queda una rama más pequeña y en una hoja el recorrido no da ninguna vuelta.",
    exitQuestion: "¿Cambiaría el total si el hijo más profundo pasara a depender del otro 2?",
  },
  {
    id: "D07.4", title: "Hasta la hoja más lejana", minutes: 8, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["B10.7", "D07.3"], skill: "comparar-alturas", family: "jerarquias", variant: "niveles-ocupados", grade: 3, trainable: true,
    objective: "Elegir la mayor altura entre ramas en lugar de sumar sus tamaños.",
    task: `${hierarchy} La altura es la cantidad de fichas en la ruta más larga que baja desde la raíz hasta una hoja. Sin árbol es 0 y con una sola ficha es 1. Devuelve la altura. Corrige cómo combina la plantilla las alturas de los hijos.`,
    theory: "Un edificio tiene dos alas de dos y tres plantas sobre una planta baja común. Para llegar a lo más alto pasas por la planta baja y las tres plantas del ala alta. Las dos alas empiezan a la misma altura.",
    starter: depth("mayor = mayor + niveles"),
    tests: [example(fork, 3), example(chain, 4), example(pairOfLeaves, 2), example(node(2), 1), example(null, 0), hidden(node(1, node(1), node(2, node(2, node(1)))), 4), hidden(node(1, node(1, node(1)), node(2, node(2))), 3)],
    hints: ["¿Se pueden visitar ambos hijos bajando por una sola ruta?", "Cada rama propone una altura. ¿Cuál permite llegar más lejos?", "Comprueba que añadir una segunda hoja junto a la primera no añade un nivel."],
    solution: depth("if niveles > mayor:\n            mayor = niveles"),
    alternative: solve('fila = [data] if data else []\naltura = 0\nwhile fila:\n    altura += 1\n    fila = [h for n in fila for h in n["hijos"]]\nreturn altura'),
    mistake: depth("mayor = niveles"),
    commonError: "Quedarse con la última altura pierde la rama más larga cuando se visita primero.",
    explanation: "En el primer árbol las dos ramas miden dos y una fichas. Se conserva la mayor, dos, y se añade la raíz. En la cadena de cuatro todas pertenecen a una misma ruta y la altura es cuatro.",
    exitQuestion: "¿Qué dos árboles de los ejemplos tienen igual cantidad de descendientes y distinta altura?",
  },
  {
    id: "D07.5", title: "Termina una rama antes de pasar a otra", minutes: 9, activityType: "PRACTICE", runtimeMode: "FUNCTION",
    requires: ["C08.1", "D06.2", "D07.3"], skill: "ordenar-visitas", family: "jerarquias", variant: "por-ramas", grade: 3, trainable: true,
    objective: "Registrar cada ficha al entrar y completar la rama de cada hijo antes de seguir con su hermano.",
    task: `${hierarchy} Devuelve una lista de valores. Anota primero la raíz y después visita cada hijo en orden, aplicando la misma regla dentro de él antes de pasar al siguiente. Incluye las repeticiones. Sin árbol devuelve \`[]\`. Completa la función que comparte el registro.`,
    theory: "En una visita guiada se anuncia cada sala al entrar. Si la sala azul da acceso a un balcón, se anuncia el balcón antes de volver al pasillo para entrar en la sala verde. Este recorrido se llama en profundidad.",
    starter: `def visitar(nodo, orden):\n    orden.append(nodo["valor"])\n\n${solve("orden = []\nif data is not None:\n    visitar(data, orden)\nreturn orden")}`,
    tests: [example(fork, [1, 2, 1, 2]), example(pairOfLeaves, [2, 1, 1]), example(node(1), [1]), example(null, []), hidden(node(2, node(1), node(2, node(2))), [2, 1, 2, 2]), hidden(node(1, node(2, node(2), node(1)), node(1)), [1, 2, 2, 1, 1])],
    hints: ["Señala la primera ficha anotada y el primer hijo que se visita.", "Al volver de un hijo, ¿qué queda por hacer en la lista de su padre?", "Comprueba si el 1 que está bajo el primer 2 aparece antes del segundo 2."],
    solution: walkBranch('orden.append(nodo["valor"])', "# Ya se visitaron sus hijos."),
    alternative: solve('pila = [data] if data else []\norden = []\nwhile pila:\n    actual = pila.pop()\n    orden.append(actual["valor"])\n    pila.extend(reversed(actual["hijos"]))\nreturn orden'),
    mistake: walkBranch("# Se visitan los hijos.", 'orden.append(nodo["valor"])'),
    commonError: "Anotar al volver deja la raíz al final del recorrido.",
    explanation: "Se anota el 1 inicial y se entra en el primer 2. El segundo 2 queda pendiente mientras se visita el 1 interior. Al volver se completa la visita con el segundo 2. Todas las llamadas añaden valores al mismo registro.",
    exitQuestion: "Si usaras una pila y pusieras los hijos en su orden, ¿cuál saldría primero?",
  },
  {
    id: "D07.6", title: "Una lista por nivel", minutes: 9, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["D01.3", "D05.3", "D07.4", "D07.5"], skill: "ordenar-visitas", family: "jerarquias", variant: "por-niveles", grade: 3, trainable: true,
    objective: "Completar el nivel actual antes de atender las fichas que se acaban de añadir.",
    task: `${hierarchy} Devuelve una lista de listas de valores. La primera contiene la raíz. Cada lista siguiente reúne los hijos del nivel anterior, según el orden de sus padres y de cada lista de hijos. Sin árbol devuelve \`[]\`. La plantilla ya atiende por llegada pero cierra cada nivel tras una sola ficha. Corrige cuántos turnos reserva al empezar cada nivel.`,
    theory: "En una ronda esperan Ana y Luis. Ana propone a Sol para la siguiente. Aunque Sol ya figure en la fila, todavía le toca a Luis. Contar cuántos esperaban al empezar permite saber dónde termina la ronda.",
    starter: grouped("1"),
    tests: [example(fork, [[1], [2, 2], [1]]), example(node(1, node(1), node(2)), [[1], [1, 2]]), example(node(1, node(1), node(2, node(2))), [[1], [1, 2], [2]]), example(chain, [[1], [2], [1], [2]]), example(null, []), hidden(node(1, node(2), node(1, node(2))), [[1], [2, 1], [2]]), hidden(node(2, node(1, node(1)), node(2, node(2))), [[2], [1, 2], [1, 2]])],
    hints: ["¿Cuántas fichas esperan justo después de atender a la raíz?", "Distingue las que ya esperaban al empezar el nivel de las que se añaden mientras lo recorres.", "Con dos hijos y un nieto, comprueba que el nieto espera hasta el tercer nivel."],
    solution: grouped("len(cola)"),
    alternative: byDepth("filas"),
    mistake: grouped("len(cola)", ""),
    commonError: "Sacar la última ficha en vez de la primera puede adelantar un nieto a un hijo que todavía espera.",
    explanation: "Se procesa una raíz y quedan dos hijos. Se fijan dos turnos. El primero añade su hijo al final, detrás del segundo 2. Tras los dos turnos se cierra [2, 2]. El 1 pendiente ocupa el nivel siguiente.",
    exitQuestion: "¿Qué pasaría si para cerrar un nivel esperaras a que la cola quedara vacía?",
  },
  {
    id: "D07.7", title: "Batería para el encendido simultáneo", minutes: 11, activityType: "INTEGRATION", runtimeMode: "FUNCTION",
    requires: ["B05.4", "B10.7", "D07.4", "D07.6"], skill: "agrupar-por-nivel", family: "jerarquias", variant: "demanda-maxima", grade: 4, trainable: true,
    objective: "Elegir qué consumos sumar y qué totales comparar cuando las ramas trabajan a la vez.",
    task: `${hierarchy} Cada ficha es una lámpara y su valor es la energía que necesita durante un turno. Primero se enciende la raíz. En el turno siguiente se encienden juntos todos los hijos de las lámparas del turno anterior, que ya se han apagado. La batería se recarga entre turnos. Devuelve la capacidad mínima para cubrir cualquier turno. Sin lámparas devuelve 0.`,
    theory: "Si dos hornos de 2 y 3 unidades funcionan juntos necesitas 5 unidades. Si otro de 4 funciona más tarde, la capacidad de 5 sigue bastando. Importa qué aparatos coinciden.",
    starter: solve("return 0"),
    tests: [example(fork, 4), example(chain, 2), example(pairOfLeaves, 2), example(null, 0), hidden(node(2, node(1)), 2), hidden(node(1, node(1, node(2)), node(1, node(2))), 4), hidden(node(2, node(1), node(2)), 3)],
    hints: ["¿Qué lámparas comparten el segundo turno?", "Una rama puede coincidir en el tiempo con otra. ¿Qué valores pertenecen a la misma carga?", "Los dos primeros árboles tienen los mismos valores. Dibuja los turnos para explicar la diferencia."],
    solution: levels("0", "nivel = 0", 'nivel = nivel + nodo["valor"]', "if nivel > resultado:\n        resultado = nivel"),
    alternative: byDepth("max([0] + [sum(fila) for fila in filas])"),
    mistake: byDepth("sum(sum(fila) for fila in filas)"),
    commonError: "Sumar todos los consumos exige una sola carga para turnos separados y da seis en los dos primeros ejemplos.",
    explanation: "En el primer árbol los turnos piden 1, luego 2 más 2 y finalmente 1. Una batería de cuatro cubre todos los turnos. En la cadena solo se enciende una lámpara cada vez y basta con dos.",
    exitQuestion: "¿Qué cambiaría si la batería no se recargara entre turnos?",
  },
  {
    id: "D08.1", title: "Una casilla en el plano", minutes: 5, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["B04.2", "C08.5", "D01.3"], skill: "localizar-celda", family: "cuadricula", variant: "leer-posicion", grade: 2, trainable: false,
    objective: "Localizar primero la fila y después la posición dentro de ella.",
    task: `${location} Devuelve el número de la celda indicada. La plantilla ya selecciona la fila correcta pero siempre mira su primera columna.`,
    theory: "Una estantería tiene dos baldas con tres libros cada una. `baldas[1]` da la segunda balda entera. Si guardas esa lista en `balda`, `balda[2]` da su tercer libro. También puedes escribir `baldas[1][2]`.",
    starter: solve('fila = data["mapa"][data["fila"]]\nreturn fila[0]'),
    tests: [example(cell(rectangle, 0, 1), 1), example(cell(rectangle, 1, 0), 0), example(cell(rectangle, 1, 2), 1), hidden(cell([[0], [1], [0]], 1, 0), 1), hidden(cell([[0]], 0, 0), 0), hidden(cell([[1, 0]], 0, 1), 0)],
    hints: ["Compara las posiciones [0, 1] y [1, 0] del mismo mapa.", "¿Qué índice queda por usar cuando ya tienes una fila?", "Localiza a mano la última celda de la segunda fila del rectángulo."],
    solution: solve('fila = data["mapa"][data["fila"]]\nreturn fila[data["columna"]]'),
    alternative: solve('return data["mapa"][data["fila"]][data["columna"]]'),
    mistake: solve('return data["mapa"][0][data["columna"]]'),
    commonError: "Leer siempre la primera fila devuelve un cero para el muro de la segunda fila y tercera columna.",
    explanation: "En [0, 1] se toma la primera fila, [0, 1, 0], y se consulta su segundo dato. En [1, 0] se elige [0, 0, 1] y se lee su primer dato. Cambiar el orden de los índices cambia la celda.",
    exitQuestion: "En el mapa de dos filas y tres columnas, ¿por qué existe [1, 2] y no [2, 1]?",
  },
  {
    id: "D08.2", title: "¿Cabe la posición en el plano?", minutes: 6, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["B04.5", "D08.1"], skill: "comprobar-limites", family: "cuadricula", variant: "dos-dimensiones", grade: 2, trainable: true,
    objective: "Comprobar cada índice contra su propia dimensión y rechazar los negativos.",
    task: `${dimensions} \`fila\` y \`columna\` son dos enteros de −1 a 3. Devuelve \`True\` si la posición está dentro del mapa y \`False\` si queda fuera por cualquier lado. Corrige la plantilla para los mapas rectangulares.`,
    theory: "En una sala de dos filas de cinco asientos, la última fila lleva el índice 1 y el último asiento de cada fila lleva el 4. Un índice −1 queda fuera del plano aunque Python permita leer desde el final con ese índice.",
    starter: solve('f = data["fila"]\nc = data["columna"]\nreturn 0 <= f and f < data["filas"] and 0 <= c and c < data["filas"]'),
    tests: [example(board(2, 3, 1, 2), true), example(board(2, 3, 2, 1), false), example(board(3, 2, 1, 2), false), example(board(2, 3, -1, 0), false), hidden(board(1, 1, 0, 0), true), hidden(board(3, 1, 2, -1), false), hidden(board(3, 3, 3, 3), false)],
    hints: ["Dibuja dos filas con tres huecos cada una.", "¿Qué cantidad limita los desplazamientos a la derecha?", "Prueba [1, 2] antes y después de intercambiar las dimensiones del mapa."],
    solution: solve(`fila = data["fila"]\ncolumna = data["columna"]\nreturn ${inside}`),
    alternative: solve('return data["fila"] in range(data["filas"]) and data["columna"] in range(data["columnas"])'),
    mistake: solve('return data["fila"] < data["filas"] and data["columna"] < data["columnas"]'),
    commonError: "Comprobar solo el límite superior deja entrar la fila −1 desde fuera del mapa.",
    explanation: "En dos filas y tres columnas caben las filas 0 y 1 y las columnas 0, 1 y 2. La posición [1, 2] cabe justo en la esquina. Si hay solo dos columnas, el mismo 2 ya queda fuera.",
    exitQuestion: "¿Por qué un mapa cuadrado no detecta que usaste la cantidad de filas para ambos límites?",
  },
  {
    id: "D08.3", title: "Las ubicaciones de los muros", minutes: 8, activityType: "PRACTICE", runtimeMode: "FUNCTION",
    requires: ["B07.4", "D01.3", "D08.1", "D08.2"], skill: "recorrer-celdas", family: "cuadricula", variant: "posiciones-ocupadas", grade: 3, trainable: true,
    objective: "Reiniciar el recorrido de columnas al cambiar de fila y guardar las coordenadas que cumplen la regla.",
    task: `\`data\` es el mapa. ${grid} Devuelve las posiciones de todos los muros como parejas \`[fila, columna]\` desde cero. Recorre cada fila de izquierda a derecha antes de pasar a la siguiente, empezando arriba. Sin muros devuelve \`[]\`.`,
    theory: "Al numerar butacas se vuelve al primer asiento cada vez que cambia la fila. Si se ocupan el segundo de la primera y el primero de la segunda, se anotan [0, 1] y [1, 0] en ese orden.",
    starter: solve("muros = []\nreturn muros"),
    tests: [example(rectangle, [[0, 1], [1, 2]]), example([[0, 1], [1, 0]], [[0, 1], [1, 0]]), example([[0]], []), hidden([[1], [0], [1]], [[0, 0], [2, 0]]), hidden([[1, 1, 1]], [[0, 0], [0, 1], [0, 2]]), hidden(field, [[0, 2], [1, 0]])],
    hints: ["¿Qué índice se mantiene al pasar a la celda de la derecha?", "Recuerda el recorrido de parejas. ¿Cuándo vuelve a cero la columna?", "En el mapa de dos por dos, comprueba qué muro se encuentra primero."],
    solution: solve("muros = []\nf = 0\nwhile f < len(data):\n    c = 0\n    while c < len(data[f]):\n        if data[f][c] == 1:\n            muros.append([f, c])\n        c = c + 1\n    f = f + 1\nreturn muros"),
    alternative: solve("return [[f, c] for f, fila in enumerate(data) for c, valor in enumerate(fila) if valor]"),
    mistake: solve("return [[f, c] for c in range(len(data[0])) for f in range(len(data)) if data[f][c]]"),
    commonError: "Completar una columna antes de pasar a la siguiente invierte los dos muros del mapa cuadrado.",
    explanation: "En el primer mapa se encuentra un muro en la columna uno de la primera fila. Al bajar se vuelve a la columna cero y se llega hasta la dos. Se conservan [0, 1] y [1, 2].",
    exitQuestion: "¿Qué muro del segundo ejemplo se perdería si al bajar continuaras desde la última columna?",
  },
  {
    id: "D08.4", title: "Un paso sin salir del mapa", minutes: 7, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["D08.2", "D08.3"], skill: "enumerar-vecinos", family: "cuadricula", variant: "cuatro-lados", grade: 2, trainable: true,
    objective: "Proponer cuatro movimientos y conservar solo posiciones válidas en el orden pedido.",
    task: `${dimensions} \`fila\` y \`columna\` indican una posición válida. ${adjacent} ${points} La plantilla calcula las cuatro candidatas pero acepta todas.`,
    theory: "En un tablero, desde [2, 2] subir cambia solo la fila y lleva a [1, 2]. Ir a [1, 1] cambia ambos índices y es una diagonal. A las casillas que podemos alcanzar con un solo paso las llamamos vecinas.",
    starter: near("True"),
    tests: [example(board(3, 3, 1, 1), [[0, 1], [1, 2], [2, 1], [1, 0]]), example(board(2, 3, 0, 0), [[0, 1], [1, 0]]), example(board(1, 1, 0, 0), []), hidden(board(3, 1, 1, 0), [[0, 0], [2, 0]]), hidden(board(1, 3, 0, 2), [[0, 1]]), hidden(board(2, 3, 1, 1), [[0, 1], [1, 2], [1, 0]])],
    hints: ["En la esquina superior izquierda, ¿qué dos propuestas salen del plano?", "Aplica los límites a la posición propuesta en cada paso.", "En una sola celda deben quedar fuera las cuatro propuestas."],
    solution: near(inside),
    alternative: solve('f, c = data["fila"], data["columna"]\nreturn [[i,j] for i,j in [(f-1,c),(f,c+1),(f+1,c),(f,c-1)] if i in range(data["filas"]) and j in range(data["columnas"])]'),
    mistake: near('fila < data["filas"] and columna < data["columnas"]'),
    commonError: "Aceptar índices negativos inventa vecinas por encima y a la izquierda de la esquina.",
    explanation: "Desde [0, 0] subir propone la fila −1 y moverse a la izquierda la columna −1. Solo quedan la derecha [0, 1] y abajo [1, 0]. Filtrar propuestas conserva su orden.",
    exitQuestion: "¿Qué dos direcciones podrían servir en un mapa de una sola columna?",
  },
  {
    id: "D08.5", title: "Salidas libres junto al puesto", minutes: 8, activityType: "PRACTICE", runtimeMode: "FUNCTION",
    requires: ["D08.1", "D08.4"], skill: "enumerar-vecinos", family: "cuadricula", variant: "solo-paso-libre", grade: 3, trainable: true,
    objective: "Comprobar los límites antes de consultar qué hay en una celda vecina.",
    task: `${location} La posición indica dónde está el puesto de observación y puede ser un muro. ${adjacent} Conserva solo las vecinas libres. ${points} La plantilla propone subir y moverse a la derecha. Completa los movimientos y comprueba cuáles sirven.`,
    theory: "Para elegir una taquilla disponible primero compruebas si su número existe. Solo entonces puedes mirar si está ocupada. Si consultas una posición fuera de una lista, puedes leer otro dato por accidente o provocar un error.",
    starter: solve('mapa = data["mapa"]\nf = data["fila"]\nc = data["columna"]\ncandidatas = [[f - 1, c], [f, c + 1]]\nreturn candidatas'),
    tests: [example(cell(field, 1, 1), [[0, 1], [1, 2], [2, 1]]), example(cell(rectangle, 0, 0), [[1, 0]]), example(cell(rectangle, 0, 1), [[0, 2], [1, 1], [0, 0]]), example(cell([[0]], 0, 0), []), hidden(cell([[1, 0, 1]], 0, 1), []), hidden(cell([[0], [0], [1]], 1, 0), [[0, 0]])],
    hints: ["Separa las propuestas que caen fuera de las que sí tienen celda.", "Entre las que quedan dentro, ¿qué dato indica que se puede pasar?", "En la esquina del rectángulo la derecha es un muro y abajo hay paso. ¿Cuál queda?"],
    solution: free("mapa[fila][columna] == 0"),
    alternative: solve(`m = data["mapa"]\n${candidates}\nreturn [[i,j] for i,j in candidatas if i in range(len(m)) and j in range(len(m[i])) and not m[i][j]]`),
    mistake: free("True"),
    commonError: "Usar solo los límites conserva el muro de la izquierda del puesto central.",
    explanation: "En el centro del primer mapa existen las cuatro celdas. Arriba, derecha y abajo contienen ceros. La izquierda contiene un uno y queda fuera del resultado. El dato del puesto no decide si las vecinas están libres.",
    exitQuestion: "¿Qué celda leería Python por error si miraras la fila −1 antes de comprobar el límite?",
  },
  {
    id: "D08.6", title: "Una visita en la copia del plano", minutes: 8, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["C08.6", "D08.1", "D08.3"], skill: "marcar-sin-alterar", family: "cuadricula", variant: "una-visita", grade: 3, trainable: true,
    objective: "Separar las filas que se van a modificar del mapa original.",
    task: `${location} En una copia del mapa cambia a 2 la celda indicada si está libre. Si es muro déjala intacta. Devuelve \`[original, copia]\`, dos mapas, sin cambiar el recibido. La plantilla ya marca la visita pero modifica los dos mapas. Repara la copia.`,
    theory: "Si dos álbumes comparten las mismas hojas, escribir en una hoja cambia lo que se ve en ambos. Copiar solo la lista exterior conserva las mismas filas dentro. Con `fila.copy()` consigues otra lista de números.",
    starter: mark('original = data["mapa"]\ncopia = original.copy()', "copia[f][c] == 0"),
    tests: [example(cell(rectangle, 1, 1), [rectangle, [[0, 1, 0], [0, 2, 1]]]), example(cell(rectangle, 0, 1), [rectangle, rectangle]), example(cell([[0]], 0, 0), [[[0]], [[2]]]), hidden(cell([[1], [0]], 1, 0), [[[1], [0]], [[1], [2]]]), hidden(cell(field, 0, 2), [field, field]), hidden(cell(rectangle, 0, 2), [rectangle, [[0, 1, 2], [0, 0, 1]]])],
    hints: ["¿En cuál de los dos mapas aparece un 2 que no esperabas?", "Distingue la lista de filas de cada fila con sus números.", "Prueba con una sola celda libre. Al final deben verse un cero y un dos en mapas distintos."],
    solution: mark(copyRows, "copia[f][c] == 0"),
    alternative: solve('m = data["mapa"]\nf, c = data["fila"], data["columna"]\nnuevo = m.copy()\nnuevo[f] = m[f].copy()\nif not m[f][c]:\n    nuevo[f][c] = 2\nreturn [m, nuevo]'),
    mistake: mark(copyRows, "True"),
    commonError: "Marcar cualquier celda transforma también los muros en visitas.",
    explanation: "Al copiar cada fila, el cambio de la segunda fila ya no llega al mapa recibido. En [1, 1] el cero de la copia pasa a 2. En [0, 1] hay un muro y los dos mapas conservan sus números.",
    exitQuestion: "Si solo se escribe en una fila, ¿qué otras filas podrían compartirse sin cambiar el original?",
  },
  {
    id: "D08.7", title: "La zona iluminada por una baliza", minutes: 11, activityType: "INTEGRATION", runtimeMode: "FUNCTION",
    requires: ["D08.3", "D08.5", "D08.6"], skill: "marcar-sin-alterar", family: "cuadricula", variant: "alrededor-del-puesto", grade: 4, trainable: true,
    objective: "Elegir qué celdas cambian alrededor de un punto y conservar el resto de los dos mapas.",
    task: `${location} La baliza está en la posición indicada, incluso si es un muro. Ilumina solo las celdas libres que comparten un lado con ella. Deja sin cambios la propia baliza, las diagonales y los muros. Devuelve \`[original, iluminado]\` con un 2 en cada celda iluminada del segundo mapa. Conserva el mapa recibido.`,
    theory: "Si una ventana da luz al pasillo contiguo, ese pasillo no se convierte a su vez en otra ventana. Una zona iluminada no amplía por sí sola el alcance del foco original.",
    starter: solve('return [data["mapa"], data["mapa"]]'),
    tests: [example(cell(field, 1, 1), [field, [[0, 2, 1], [1, 0, 2], [0, 2, 0]]]), example(cell(rectangle, 0, 0), [rectangle, [[0, 1, 0], [2, 0, 1]]]), example(cell(rectangle, 0, 1), [rectangle, [[2, 1, 2], [0, 2, 1]]]), example(cell([[0]], 0, 0), [[[0]], [[0]]]), hidden(cell([[0, 0, 0]], 0, 1), [[[0, 0, 0]], [[2, 0, 2]]]), hidden(cell([[0], [1], [0]], 2, 0), [[[0], [1], [0]], [[0], [1], [0]]])],
    hints: ["Compara las posiciones que se iluminan con las salidas libres del puesto.", "¿Qué parte del mapa puedes cambiar sin que se altere la primera respuesta?", "Revisa la esquina del rectángulo: el muro, la diagonal y el punto de partida conservan su valor."],
    solution: survey("copia[fila][columna] == 0"),
    alternative: solve('m = data["mapa"]\nf, c = data["fila"], data["columna"]\nreturn [m, [[2 if x == 0 and abs(i-f)+abs(j-c) == 1 else x for j,x in enumerate(row)] for i,row in enumerate(m)]]'),
    mistake: survey("True"),
    commonError: "Marcar las cuatro direcciones sin mirar su contenido ilumina también el muro.",
    explanation: "Desde el centro del primer mapa reciben luz tres celdas: la superior, la derecha y la inferior. En la copia se cambian esos tres ceros a doses. El muro de la izquierda, el centro y las esquinas permanecen iguales. También se puede revisar el mapa entero comprobando qué celdas comparten un lado.",
    exitQuestion: "Si la luz pudiera avanzar desde cada nueva celda iluminada, ¿qué tendrías que recordar para evitar volver a la misma?",
  },
  {
    id: "D09.1", title: "El panel de conexiones directas", minutes: 7, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["C06.2", "C06.5", "D08.4"], skill: "registrar-vecinos", family: "conexiones", variant: "ambos-sentidos", grade: 2, trainable: true,
    objective: "Añadir cada enlace a las listas de los dos extremos sin perder las estaciones aisladas.",
    task: `${stations} \`data\` contiene las vías. ${links} Devuelve un diccionario con las cuatro letras como claves. Para cada una incluye sus vecinas directas en el orden en que aparecen las vías, o \`[]\` si no tiene. La plantilla registra solo un sentido.`,
    theory: "Si Ana y Sol comparten mesa, Ana figura en la lista de Sol y Sol en la de Ana. Una red de puntos y conexiones se llama grafo. Los vecinos de un punto son aquellos con los que se conecta directamente. Una lista por clave permite consultarlos después.",
    starter: solve(`${adjacency("data", outward)}\nreturn vecinos`),
    tests: [example(["ab", "bc"], { a: ["b"], b: ["a", "c"], c: ["b"], d: [] }), example(["bc", "ab"], { a: ["b"], b: ["c", "a"], c: ["b"], d: [] }), example([], { a: [], b: [], c: [], d: [] }), hidden(["ad"], { a: ["d"], b: [], c: [], d: ["a"] }), hidden(["cd", "ac", "bc", "bd"], { a: ["c"], b: ["c", "d"], c: ["d", "a", "b"], d: ["c", "b"] })],
    hints: ["Busca las dos estaciones que deben mostrar la vía ab.", "Cada letra elige una lista. ¿Qué letra se añade en cada extremo?", "Invierte el orden de las dos vías del ejemplo y mira qué cambia en b."],
    solution: solve(`${adjacency("data", bothWays)}\nreturn vecinos`),
    alternative: solve('return {x: [v.replace(x, "") for v in data if x in v] for x in "abcd"}'),
    mistake: solve('return {x: sorted(v.replace(x, "") for v in data if x in v) for x in "abcd"}'),
    commonError: "Ordenar alfabéticamente todas las listas hace que los dos primeros paneles parezcan iguales.",
    explanation: "La vía ab añade b a la lista de a y a a la de b. Después bc añade c a la de b y b a la de c. La d conserva una lista vacía. Con las vías al revés, b recibe primero c y luego a.",
    exitQuestion: "Si ab permitiera viajar solo desde a, ¿qué lista perdería una vecina?",
  },
  {
    id: "D09.2", title: "Las estaciones nuevas del segundo paso", minutes: 8, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["C05.4", "D01.3", "D09.1"], skill: "evitar-revisitas", family: "conexiones", variant: "segunda-ronda", grade: 3, trainable: true,
    objective: "Descartar el origen, los vecinos directos y las propuestas ya aceptadas en la misma ronda.",
    task: `${network} Revisa las vecinas del origen en el orden de las vías. Para cada una revisa sus propias vecinas en ese mismo orden. Devuelve solo las estaciones nuevas de este segundo paso: excluye el origen y las directas, y conserva cada nueva una vez en orden de descubrimiento. Sin novedades devuelve \`[]\`. La plantilla ya descarta el origen.`,
    theory: "Invitas a dos amigas y ambas proponen a Leo. Si Leo aún no estaba invitado se añade con la primera propuesta. La segunda ya llega tarde. Una propuesta de alguien que ya estaba en la primera lista tampoco añade a nadie.",
    starter: twoSteps("segunda != origen"),
    tests: [example(diamond, ["d"]), example(triangle, []), example(line, ["a"]), example(routeFrom("a", "ab", "bd", "bc"), ["d", "c"]), hidden(routeFrom("d", "ab", "bc"), []), hidden(routeFrom("b", "ab", "ac", "ad", "bd"), ["c"])],
    hints: ["Desde a en el primer ejemplo, ¿quién propone d y cuántas veces?", "Separa los nombres conocidos antes de la ronda de los que ya aceptaste durante ella.", "En el triángulo de a, b y c, comprueba que el segundo paso no aporta otra estación."],
    solution: twoSteps("segunda != origen and segunda not in directas and segunda not in nuevas"),
    alternative: solve(`${table}\no = data["origen"]\nvistas = [o] + vecinos[o]\nreturn list(dict.fromkeys(y for x in vecinos[o] for y in vecinos[x] if y not in vistas))`),
    mistake: twoSteps("segunda != origen and segunda not in directas"),
    commonError: "Consultar solo lo conocido antes de la ronda permite que d entre dos veces por caminos distintos.",
    explanation: "Desde a se conocen primero c y b. Desde c se propone volver a a o llegar a d. Solo se añade d. Al revisar b, la d ya figura entre las nuevas, así que se devuelve una sola vez.",
    exitQuestion: "¿Por qué apuntarías una estación en cuanto se propone y no al acabar la ronda?",
  },
  {
    id: "D09.3", title: "La visita completa desde una estación", minutes: 9, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["C05.2", "D05.3", "D07.6", "D09.2"], skill: "evitar-revisitas", family: "conexiones", variant: "hasta-agotar-cola", grade: 3, trainable: true,
    objective: "Registrar también el origen para que un regreso no genere otra visita.",
    task: `${network} ${orderRule} Termina cuando se vacíe la fila. La plantilla registra cada nueva estación al apuntarla, pero olvida una al empezar. Repara el registro.`,
    theory: "En una ronda de llamadas, Ana avisa a Luis y Luis puede llamar a Ana. Ese regreso forma un ciclo. Si ya marcaste a Ana al empezar, Luis puede saltársela. Marcar al poner en espera también evita que dos personas avisen a la misma tercera.",
    starter: explore(bothWays, "{}", "0"),
    tests: [example(diamond, ["a", "c", "b", "d"]), example(triangle, ["a", "b", "c"]), example(line, ["c", "b", "a"]), example(routeFrom("d", "ab"), ["d"]), hidden(routeFrom("a", "cd", "bc", "ab"), ["a", "b", "c", "d"]), hidden(routeFrom("b", "bd", "bc", "ab", "ad"), ["b", "d", "c", "a"])],
    hints: ["Al atender al primer vecino, ¿qué estación puede proponerse de nuevo?", "Compara qué contiene la cola al empezar con las claves del registro.", "En el triángulo comprueba que a solo aparece en la primera posición."],
    solution: explore(bothWays, "{origen: True}", "0"),
    alternative: rounds(false),
    mistake: explore(bothWays, "{origen: True}", ""),
    commonError: "Sacar primero la última propuesta adelanta b a c en el primer ejemplo.",
    explanation: "Se apunta y marca a. Al atenderla entran c y b. Desde c se marca d, que espera detrás de b. Al atender b, tanto a como d ya están marcadas. Sale d y la cola queda vacía. Cada estación solo puede entrar una vez, aunque haya ciclos.",
    exitQuestion: "¿Qué duplicado aparecería en el primer ejemplo si solo marcaras al sacar de la cola?",
  },
  {
    id: "D09.4", title: "Las paradas fuera de alcance", minutes: 10, activityType: "PRACTICE", runtimeMode: "FUNCTION",
    requires: ["B07.4", "D09.1", "D09.3"], skill: "determinar-alcance", family: "conexiones", variant: "fuera-del-origen", grade: 3, trainable: true,
    objective: "Distinguir tener alguna conexión de estar conectado con el origen.",
    task: `${network} Devuelve en orden alfabético las estaciones a las que no se puede llegar desde el origen ni siquiera usando varias vías. El origen ya está alcanzado. Si todas son accesibles devuelve \`[]\`.`,
    theory: "Dos islas pueden tener carreteras internas y seguir separadas entre sí. Para saber qué pueblos quedan fuera de una excursión hay que conocer desde dónde se parte.",
    starter: solve("return []"),
    tests: [example(routeFrom("a", "ab", "cd"), ["c", "d"]), example(line, ["d"]), example(diamond, []), example(routeFrom("b"), ["a", "c", "d"]), hidden(routeFrom("d", "ac", "bc", "ab"), ["a", "b", "c"]), hidden(routeFrom("b", "ad", "bc"), ["a", "d"]), hidden(routeFrom("a", "cd", "bc", "ab"), [])],
    hints: ["En el primer ejemplo, ¿qué se puede visitar sin salir del par a y b?", "Una vez agotadas las visitas, compara las cuatro letras con las que sí aparecieron.", "Si no hay vías y partes de b, comprueba que b nunca se incluye en la respuesta."],
    solution: isolated("estacion not in vistas"),
    alternative: solve('grupo = {data["origen"]}\nfor _ in range(3):\n    for via in data["vias"]:\n        if grupo.intersection(via):\n            grupo.update(via)\nreturn sorted(set("abcd") - grupo)'),
    mistake: solve('return [x for x in "abcd" if x != data["origen"] and all(x not in via for via in data["vias"])]'),
    commonError: "Buscar solo estaciones sin vías deja fuera del informe el par c y d, que se comunican entre sí pero no con a.",
    explanation: "Desde a se llega a b. Ninguna de las dos tiene vía hacia c o d. Aunque c y d compartan una vía, ambas quedan fuera. En cambio, desde c en la cadena se pasa por b hasta a y solo queda fuera d.",
    exitQuestion: "Si en la primera red salieras de c, ¿qué dos estaciones quedarían fuera?",
  },
  {
    id: "D09.5", title: "Una brigada por zona", minutes: 9, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["C05.3", "D09.4"], skill: "separar-zonas", family: "conexiones", variant: "inicios-necesarios", grade: 3, trainable: true,
    objective: "Iniciar otra exploración únicamente cuando queda una estación sin cubrir.",
    task: `${stations} \`data\` contiene las vías. ${links} Cada brigada empieza en una estación y cubre todas las que puede alcanzar, incluida la inicial. Devuelve el mínimo de brigadas para cubrir las cuatro. Una estación aislada necesita la suya. La plantilla ya calcula el grupo de cada inicio pero recuerda solo una estación. Al recorrer un diccionario con \`for\` se leen sus claves.`,
    theory: "En un archipiélago, dos islas unidas por un puente se pueden visitar desde cualquiera de las dos. Cuando ya has cubierto ese grupo, volver a partir desde otra isla del grupo no te lleva a un lugar nuevo. Cada grupo separado es una zona.",
    starter: zones("contadas[inicio] = True"),
    tests: [example(["ab", "cd"], 2), example(["ab", "bc", "ac"], 2), example([], 4), example(["ab", "bc", "cd"], 1), hidden(["ad"], 3), hidden(["cd", "ac", "ab", "bd"], 1)],
    hints: ["Cuando ya salió una brigada de a hacia b, ¿hace falta otra en b?", "Mira qué claves trae el grupo devuelto por alcanzar.", "En el triángulo comprueba que basta una brigada para tres estaciones y otra para d."],
    solution: zones("for estacion in grupo:\n            contadas[estacion] = True"),
    alternative: solve('grupos = [{x} for x in "abcd"]\nfor via in data:\n    unidos = [g for g in grupos if g.intersection(via)]\n    grupos = [g for g in grupos if g not in unidos] + [set.union(*unidos)]\nreturn len(grupos)'),
    mistake: solve("return 4 - len(data)"),
    commonError: "Descontar una brigada por cada vía vuelve a descontar al cerrar el triángulo aunque d siga aislada.",
    explanation: "En la red con ab y cd, desde a quedan cubiertas a y b. Se salta b. Desde c se cubren c y d y se salta d. Hacen falta dos inicios porque ninguna vía cruza entre los dos grupos.",
    exitQuestion: "Si añadieras una vía entre b y c a esos dos grupos, ¿cuántas brigadas bastarían?",
  },
  {
    id: "D09.6", title: "El sentido de las vías", minutes: 8, activityType: "PRACTICE", runtimeMode: "FUNCTION",
    requires: ["D09.1", "D09.3", "D09.4"], skill: "registrar-vecinos", family: "conexiones", variant: "solo-salidas", grade: 3, trainable: true,
    objective: "Adaptar la lista de vecinos cuando una vía permite viajar en un solo sentido.",
    task: `${directed} ${orderRule} Aquí solo son vecinas las estaciones a las que se puede salir directamente. Repara el recorrido de doble sentido de la plantilla.`,
    theory: "En un mapa de flechas, una flecha de Sol a Mar sale de Sol y llega a Mar. Al consultar las salidas de Mar no cuenta esa llegada. Se llama grafo dirigido cuando cada conexión indica en qué sentido se puede avanzar.",
    starter: explore(bothWays, "{origen: True}", "0"),
    tests: [example(line, ["c"]), example(routeFrom("a", "ab", "bc"), ["a", "b", "c"]), example(routeFrom("a", "ac", "ab", "ca"), ["a", "c", "b"]), example(routeFrom("b", "ab", "bc", "ca"), ["b", "c", "a"]), hidden(routeFrom("d"), ["d"]), hidden(routeFrom("d", "da", "ad", "ba"), ["d", "a"]), hidden(routeFrom("b", "ca", "dc", "bd"), ["b", "d", "c", "a"])],
    hints: ["Mira qué vías empiezan en c en el primer ejemplo.", "Distingue dónde se guardan las salidas y dónde estarías añadiendo una vuelta inventada.", "Con ab y bc compara salir de a y salir de c."],
    solution: explore(outward, "{origen: True}", "0"),
    alternative: rounds(true),
    mistake: explore(inward, "{origen: True}", "0"),
    commonError: "Guardar únicamente los viajes al revés permite salir de c y bloquea la salida desde a en la cadena.",
    explanation: "En ab y bc, c solo recibe una vía. Si se empieza allí, se visita c y se termina. Desde a se llega a b y después a c. Las reglas para recordar y atender estaciones se conservan. Cambia qué salidas se anotan.",
    exitQuestion: "En la cadena ab y bc, ¿qué vía permitiría volver desde c hasta a sin pasar por b?",
  },
  {
    id: "D09.7", title: "Destinos con viaje de vuelta", minutes: 12, activityType: "INTEGRATION", runtimeMode: "FUNCTION",
    requires: ["C01.5", "D09.4", "D09.5", "D09.6"], skill: "determinar-alcance", family: "conexiones", variant: "ida-y-vuelta", grade: 4, trainable: true,
    objective: "Comprobar por separado si se puede llegar y si existe una ruta de regreso.",
    task: `${directed} Devuelve en orden alfabético las otras estaciones que se pueden visitar desde el origen y desde las que se puede volver a él. Tanto la ida como la vuelta pueden pasar por otras estaciones. Excluye el origen. Si no hay destinos posibles devuelve \`[]\`.`,
    theory: "Una carta puede llegar a un refugio por una línea de reparto. Para recibir respuesta hace falta que haya algún envío desde el refugio que termine en casa. Puede pasar por otras oficinas distintas de las de la ida.",
    starter: solve("return []"),
    tests: [example(routeFrom("a", "ab", "bc"), []), example(routeFrom("a", "ab", "bc", "ca"), ["b", "c"]), example(routeFrom("a", "ac", "ab", "ca"), ["c"]), example(routeFrom("c", "ca"), []), hidden(routeFrom("d", "dc", "cb", "bd"), ["b", "c"]), hidden(routeFrom("b", "ab", "bc", "cb"), ["c"]), hidden(routeFrom("a"), []), hidden(routeFrom("a", "ba", "cb"), [])],
    hints: ["¿Qué cambia al añadir ca a la cadena ab y bc?", "Si ya estás en un posible destino, ¿qué estación necesitas alcanzar desde allí?", "En el ciclo de tres estaciones, comprueba que se puede regresar desde b aunque no exista ba."],
    solution: returns("origen in alcanzar(vecinos, destino)"),
    alternative: solve('o = data["origen"]\nida, vuelta = {o}, {o}\nfor _ in range(3):\n    for x, y in data["vias"]:\n        if x in ida:\n            ida.add(y)\n        if y in vuelta:\n            vuelta.add(x)\nreturn sorted((ida & vuelta) - {o})'),
    mistake: returns("origen in vecinos[destino]"),
    commonError: "Exigir una vuelta directa descarta b aunque permita volver pasando por c.",
    explanation: "Con ab y bc se puede ir desde a a las otras dos, pero desde ninguna se vuelve. Al añadir ca, c vuelve a a y b puede regresar pasando por c. Se aceptan b y c. Otra opción es partir de a con todas las flechas invertidas para descubrir quién puede llegar a a y comparar con la ida.",
    exitQuestion: "Si solo te preguntan si se puede volver, ¿necesitas averiguar cuál es el viaje más corto?",
  },
  {
    id: "D10.1", title: "Las paradas de cada ronda", minutes: 7, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["D05.3", "D07.6", "D09.2", "D09.3"], skill: "medir-por-capas", family: "caminos", variant: "agrupar-visitas", grade: 2, trainable: true,
    objective: "Separar las visitas que ya esperaban al empezar una ronda de las que se descubren en ella.",
    task: `${network} Devuelve una lista de rondas. La primera contiene solo el origen. Cada ronda posterior reúne las estaciones nuevas que se descubren desde la anterior. Revisa las estaciones en orden de llegada y sus vecinas en orden de las vías. Apunta cada estación una sola vez. Omite rondas vacías. La plantilla cierra cada ronda tras una sola visita. Corrígela.`,
    theory: "Un aviso sale del colegio. Dos familias lo reciben a la vez y ambas avisan a una tercera. Hay tres grupos: colegio, las dos familias y la tercera. Cada grupo es una capa. La última familia aparece una vez aunque le lleguen dos avisos.",
    starter: layers("1"),
    tests: [example(diamond, [["a"], ["c", "b"], ["d"]]), example(triangle, [["a"], ["b", "c"]]), example(routeFrom("d", "ab"), [["d"]]), hidden(line, [["c"], ["b"], ["a"]]), hidden(routeFrom("b", "bc", "ab", "bd"), [["b"], ["c", "a", "d"]])],
    hints: ["¿Quiénes esperan justo después de visitar a en el primer ejemplo?", "Recuerda cuándo fijabas la cantidad de turnos de un nivel del árbol.", "Comprueba que d aparece una sola vez y después de c y b."],
    solution: layers("len(cola)"),
    alternative: pathsByLayer("return capas"),
    mistake: solve(`${table}\no = data["origen"]\nreturn [[o]] + [vecinos[o]] if vecinos[o] else [[o]]`),
    commonError: "Quedarse en las vecinas directas de a pierde la ronda en la que aparece d.",
    explanation: "Después de a esperan c y b, así que se reservan dos turnos. Al atender c se apunta d. Al atender b ya se conoce d. El siguiente turno empieza otra capa con d como única estación.",
    exitQuestion: "Si a tuviera también una vía directa a d, ¿en qué ronda aparecería d?",
  },
  {
    id: "D10.2", title: "El número de pasos hasta cada estación", minutes: 8, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["C06.2", "D09.3", "D10.1"], skill: "medir-por-capas", family: "caminos", variant: "distancia-desde-origen", grade: 3, trainable: true,
    objective: "Asignar a cada nueva estación un paso más que a la estación desde la que se descubre.",
    task: `${network} Cada vía recorrida cuenta como un paso. Devuelve un diccionario con el menor número de pasos desde el origen hasta cada estación alcanzable. Incluye el origen con cero y omite las estaciones inaccesibles. La plantilla confunde el orden de descubrimiento con la distancia. Repara esa cuenta.`,
    theory: "Si desde casa llegas en un paso al parque y también a la plaza, ambos están a distancia uno. Que anotes la plaza en segundo lugar no la aleja. Si desde el parque descubres la fuente en la ronda siguiente, se llega en dos pasos.",
    starter: distances("len(pasos)", "return pasos"),
    tests: [example(diamond, { a: 0, c: 1, b: 1, d: 2 }), example(triangle, { a: 0, b: 1, c: 1 }), example(routeFrom("d", "ab"), { d: 0 }), hidden(line, { c: 0, b: 1, a: 2 }), hidden(routeFrom("b", "ad", "cd", "bc"), { b: 0, c: 1, d: 2, a: 3 })],
    hints: ["¿Pueden dos estaciones de la misma capa tener distintos números de pasos?", "Mira cuánto costó llegar a la estación que estás atendiendo.", "Comprueba que llegar a d desde c o desde b cuesta lo mismo en el primer ejemplo."],
    solution: distances(nextDistance, "return pasos"),
    alternative: pathsByLayer("return {x: len(ruta) - 1 for x, ruta in rutas.items()}"),
    mistake: distances("1", "return pasos"),
    commonError: "Dar un paso a todas las estaciones nuevas sitúa d al lado de a aunque haga falta pasar por otra.",
    explanation: "El origen a empieza en cero. Desde allí se anotan c y b con un paso. Desde c se llega a d con dos. La cola termina cada capa antes de avanzar a la siguiente. Si hubiera una ruta de un paso hasta d, ya se habría descubierto al visitar a.",
    exitQuestion: "¿Por qué no hace falta aumentar la distancia de d cuando también se propone desde b?",
  },
  {
    id: "D10.3", title: "Ya estás allí o no puedes llegar", minutes: 6, activityType: "PRACTICE", runtimeMode: "FUNCTION",
    requires: ["C04.4", "D09.4", "D10.2"], skill: "distinguir-distancia-ausente", family: "caminos", variant: "un-destino", grade: 2, trainable: true,
    objective: "Distinguir un recorrido de cero pasos de un destino ausente en el registro.",
    task: `${journey} Devuelve el mínimo de pasos hasta el destino, cero si ya estás allí o −1 si no se puede llegar. La plantilla ya mide las distancias hasta las estaciones alcanzables. Corrige la respuesta para las demás.`,
    theory: "Un marcador de reparto puede indicar cero kilómetros porque el paquete ya está en su destino. Si la dirección está en otra isla sin transporte, no hay distancia de reparto disponible. Conviene representar ambas situaciones de forma distinta.",
    starter: distances(nextDistance, 'destino = data["destino"]\nif destino in pasos:\n    return pasos[destino]\nreturn 0'),
    tests: [example(to("a", "a"), 0), example(to("a", "d"), -1), example(crossing, 2), example(shortcut, 1), hidden(to("c", "a", "ab", "cd"), -1), hidden(to("b", "a", "ad", "cd", "bc"), 3), hidden(to("d", "d", "ad"), 0)],
    hints: ["En los dos primeros ejemplos no hay vías. ¿Dónde empieza y acaba cada viaje?", "¿Qué clave figura siempre en el registro aunque nadie se mueva?", "Comprueba que la primera respuesta sigue siendo cero después de corregir la segunda."],
    solution: distances(nextDistance, 'destino = data["destino"]\nif destino in pasos:\n    return pasos[destino]\nreturn -1'),
    alternative: pathsByLayer('return len(rutas.get(data["destino"], [])) - 1'),
    mistake: distances(nextDistance, 'return pasos.get(data["destino"]) or -1'),
    commonError: "Tratar el valor cero como si faltara la clave rechaza el viaje que empieza en su destino.",
    explanation: "Sin vías solo se registra a con distancia cero. Al pedir a se encuentra la clave y se devuelve su valor. Al pedir d no hay clave, así que se devuelve −1. La presencia decide si existe viaje.",
    exitQuestion: "Si d tiene vías dentro de otra zona, ¿basta eso para que figure en el registro desde a?",
  },
  {
    id: "D10.4", title: "El primer recorrido más corto", minutes: 10, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["C08.2", "D09.3", "D10.2", "D10.3"], skill: "conservar-camino", family: "caminos", variant: "primer-descubrimiento", grade: 3, trainable: true,
    objective: "Extender un camino sin modificar el de otras estaciones y conservar el primer empate.",
    task: `${journey} Devuelve la lista de estaciones de un recorrido con el mínimo de pasos, incluidos origen y destino. Si empatan, conserva el primero descubierto al atender por llegada y revisar las vías en su orden. Si ya estás allí devuelve solo el origen en una lista. Si no se llega devuelve \`[]\`. La plantilla mezcla caminos que deberían ser independientes.`,
    theory: "Dos excursiones comparten una libreta de instrucciones hasta el puente. Para escribir después playa en una y bosque en la otra, cada grupo necesita una copia de las instrucciones hasta el puente.",
    starter: paths("rutas[vecina] = rutas[actual]\n            rutas[vecina].append(vecina)"),
    tests: [example(crossing, ["a", "c", "d"]), example(to("a", "d", "ab", "ac", "bd", "cd"), ["a", "b", "d"]), example(shortcut, ["a", "d"]), example(to("a", "a"), ["a"]), example(to("a", "d"), []), hidden(to("d", "b", "ad", "ac", "bc"), ["d", "a", "c", "b"]), hidden(to("c", "c", "bc"), ["c"]), hidden(to("a", "d", "ab", "cd"), [])],
    hints: ["Los caminos de b y c empiezan en a. ¿Tiene que aparecer b en el camino de c?", "Recuerda qué ocurría al añadir una visita a una lista compartida.", "Invierte las dos primeras vías y comprueba que cambia la parada intermedia, pero no la distancia."],
    solution: paths("rutas[vecina] = rutas[actual].copy()\n            rutas[vecina].append(vecina)"),
    alternative: pathsByLayer('return rutas.get(data["destino"], [])'),
    mistake: paths("rutas[vecina] = [origen, vecina]"),
    commonError: "Guardar solo el origen y el destino inventa una vía directa cuando hace falta una parada intermedia.",
    explanation: "Se guardan por separado [a, c] y [a, b]. Como c entró primero, desde allí se guarda [a, c, d]. Cuando llega el turno de b ya hay camino a d. Cambiar el orden inicial de las vías cambia qué empate se conserva.",
    exitQuestion: "¿Cuántos pasos representa un camino con tres estaciones?",
  },
  {
    id: "D10.5", title: "El envío desde a hasta d", minutes: 10, activityType: "PRACTICE", runtimeMode: "FUNCTION",
    requires: ["D09.6", "D10.2", "D10.3"], skill: "medir-por-capas", family: "caminos", variant: "flechas", grade: 3, trainable: true,
    objective: "Construir la búsqueda del menor número de pasos respetando el sentido de las vías.",
    task: `${stations} \`data\` trae \`vias\`, una lista de cero a tres vías distintas. Cada vía es un texto con dos letras de estaciones distintas y permite viajar solo de la primera a la segunda. Cada viaje por una vía tarda un minuto. Devuelve los minutos mínimos para enviar un paquete desde a hasta d, o −1 si es imposible.`,
    theory: "Un pasillo de salida puede llevar del patio a la calle sin permitir la entrada. El tiempo de recorrerlo solo importa cuando se permite avanzar en el sentido que necesitas.",
    starter: solve("return -1"),
    tests: [example({ vias: ["ab", "bd"] }, 2), example({ vias: ["ab", "db"] }, -1), example({ vias: ["ab", "bd", "ad"] }, 1), example({ vias: [] }, -1), hidden({ vias: ["cd", "bc", "ab"] }, 3), hidden({ vias: ["ab", "ba", "cd"] }, -1), hidden({ vias: ["ac", "cd", "da"] }, 2)],
    hints: ["Compara bd con db cuando el paquete ya está en b.", "¿Qué dato puedes guardar al descubrir cada estación por primera vez?", "Si ad figura al final, comprueba que sigue ganando a la ruta que pasa por b."],
    solution: distances(nextDistance, 'if "d" in pasos:\n    return pasos["d"]\nreturn -1', outward, '"a"'),
    alternative: solve('capa = {"a"}\nfor minutos in range(1, 4):\n    capa = {b for a, b in data["vias"] if a in capa}\n    if "d" in capa:\n        return minutos\nreturn -1'),
    mistake: distances(nextDistance, 'return pasos.get("d", -1)', bothWays, '"a"'),
    commonError: "Usar db como si fuera bd da dos minutos para un envío que no puede salir de b.",
    explanation: "Con ab y bd se llega a b al minuto uno y a d al dos. Si también existe ad se llega a d en la primera ronda. Si solo hay ab y db las dos vías terminan en b, donde ya no se puede avanzar.",
    exitQuestion: "Si ad tardara cinco minutos y ab y bd uno cada una, ¿seguiría ganando el viaje directo?",
  },
  {
    id: "D10.6", title: "El trayecto que tarda menos", minutes: 7, activityType: "PRACTICE", runtimeMode: "FUNCTION",
    requires: ["B05.4", "D02.5", "D10.5"], skill: "comparar-costes", family: "caminos", variant: "minutos-o-pasos", grade: 3, trainable: true,
    objective: "Comparar dos trayectos ya dados cuando cada paso puede durar un tiempo distinto.",
    task: "`data` trae dos trayectos completos, `a` y `b`, que llegan al mismo destino. Cada lista tiene de uno a tres pasos y cada número es la duración de un paso en minutos enteros de 1 a 3. Devuelve `\"a\"` o `\"b\"` según cuál tarde menos en total. Si duran lo mismo devuelve `\"empate\"`, aunque tengan distinta cantidad de pasos.",
    theory: "Dos canciones de un minuto ocupan menos tiempo que una de tres. Contar canciones permite comparar duraciones si todas duran lo mismo. Con duraciones distintas hay que saber cuánto dura el conjunto.",
    starter: solve('return "empate"'),
    tests: [example(pair([3], [1, 1]), "b"), example(pair([2], [1, 1]), "empate"), example(pair([1], [1, 1]), "a"), hidden(pair([1, 2], [2, 1]), "empate"), hidden(pair([2, 2, 1], [3, 3]), "a"), hidden(pair([2, 1], [1, 1]), "b")],
    hints: ["En los tres ejemplos, ¿cambia la cantidad de pasos de a?", "Anota la unidad que se compara al elegir al ganador.", "Comprueba el viaje de dos minutos frente a dos pasos de un minuto."],
    solution: compareTimes,
    alternative: solve('a, b = sum(data["a"]), sum(data["b"])\nreturn "empate" if a == b else "a" if a < b else "b"'),
    mistake: solve('a, b = len(data["a"]), len(data["b"])\nreturn "empate" if a == b else "a" if a < b else "b"'),
    commonError: "Comparar longitudes da la victoria a un trayecto de tres minutos frente a otro de dos.",
    explanation: "El viaje b tarda dos minutos en los tres ejemplos. El viaje a tiene siempre un paso pero tarda tres, dos o un minuto. Pierde, empata y gana. Las capas de pasos no ordenan por minutos cuando las duraciones cambian.",
    exitQuestion: "¿Qué supuesto de la búsqueda anterior permitía usar el número de pasos como tiempo?",
  },
  {
    id: "D10.7", title: "¿Cuándo pierde la entrega directa?", minutes: 9, activityType: "INTEGRATION", runtimeMode: "FUNCTION",
    requires: ["B09.4", "C02.4", "D10.6"], skill: "construir-contraejemplo", family: "caminos", variant: "directo-mas-lento", grade: 4, trainable: true,
    objective: "Construir un contraejemplo mínimo a la regla de elegir siempre menos pasos.",
    task: "`data` es una lista con los minutos de dos etapas de una entrega, dos enteros de 1 a 3. Una entrega directa cubre el mismo viaje en una etapa que puede durar de 1 a 5 minutos enteros. Devuelve la menor duración permitida que haga que la entrega directa tarde estrictamente más que la de dos etapas. Si no existe devuelve −1.",
    theory: "Para refutar que una caja grande siempre pesa igual o menos que dos pequeñas hace falta un ejemplo donde pese más. Si las dos pequeñas suman tres kilos, una grande de tres empata y no refuta la afirmación.",
    starter: solve("return -1"),
    tests: [example([1, 1], 3), example([1, 3], 5), example([2, 3], -1), hidden([3, 3], -1), hidden([2, 1], 4), hidden([2, 2], 5)],
    hints: ["¿Cuánto tarda la entrega con dos etapas?", "Distingue empatar de demostrar que el viaje directo pierde.", "Si el viaje de dos etapas dura cuatro minutos, ¿queda alguna opción permitida?"],
    solution: solve("duracion = 1\nwhile duracion <= 5:\n    if duracion > data[0] + data[1]:\n        return duracion\n    duracion = duracion + 1\nreturn -1"),
    alternative: solve("minimo = sum(data) + 1\nreturn minimo if minimo <= 5 else -1"),
    mistake: solve("return sum(data) + 1"),
    commonError: "Sumar un minuto sin comprobar el tope propone seis minutos para un viaje directo que solo puede durar cinco.",
    explanation: "Con dos etapas de un minuto, dos minutos directos empatan. Tres es la primera duración que hace perder al viaje de un solo paso. Si las etapas ya suman cinco, ninguna duración permitida lo supera. Un contraejemplo basta para descartar la regla general.",
    exitQuestion: "Si todos los pasos duraran exactamente un minuto, ¿podrías construir el mismo contraejemplo?",
  },
  {
    id: "D11.1", title: "El instante en que se libera la sala", minutes: 5, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["B09.4", "D02.5"], skill: "comprobar-disponibilidad", family: "reservas", variant: "contacto", grade: 2, trainable: true,
    objective: "Comparar la apertura de una reserva con el momento en que se libera la sala.",
    task: `${slots} ${touching} ` + "`data` trae dos reservas ordenadas por hora de inicio, de menor a mayor, con posibles empates. Devuelve `True` si se pueden atender ambas en ese orden y `False` si se superponen. Repara la plantilla.",
    theory: "Si devuelves una bicicleta a las dos y alguien la recoge a las dos, no la usan a la vez. Recogerla a la una sí crearía un conflicto.",
    starter: solve("return data[1][0] > data[0][1]"),
    tests: [example([[0, 2], [2, 3]], true), example([[0, 2], [1, 3]], false), example([[0, 1], [2, 3]], true), hidden([[1, 4], [2, 3]], false), hidden([[1, 2], [1, 2]], false), hidden([[2, 3], [3, 4]], true)],
    hints: ["Compara las dos horas centrales del primer ejemplo.", "¿En qué instante deja de estar ocupada la sala?", "Comprueba los tres casos posibles al adelantar o retrasar la segunda entrada."],
    solution: solve("return data[1][0] >= data[0][1]"),
    alternative: solve("primera, segunda = data\nreturn not primera[1] > segunda[0]"),
    mistake: solve("return data[1][1] >= data[0][1]"),
    commonError: "Comparar los dos finales permite que el segundo grupo entre mientras el primero sigue dentro.",
    explanation: "La reserva de cero a dos libera la sala a las dos. Entrar a esa hora es válido. Entrar a la una exige compartir la sala durante una hora.",
    exitQuestion: "Si hubiera que limpiar durante una hora, ¿cuándo podría entrar el segundo grupo?",
  },
  {
    id: "D11.2", title: "Atender a quien empieza antes", minutes: 7, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["D11.1", "D02.7"], skill: "ensayar-eleccion-local", family: "reservas", variant: "por-inicio", grade: 2, trainable: true,
    objective: "Seguir una regla local y conservar el último cierre aceptado al rechazar una propuesta.",
    task: `${bookings} ${touching} En esta prueba vienen ordenadas por hora de inicio, de menor a mayor. Revisa las reservas en ese orden, también en los empates. Acepta cada una si cabe después de las ya aceptadas. La sala empieza libre a la hora cero. Devuelve la lista de aceptadas en ese orden. La plantilla olvida cuándo se libera la sala.`,
    theory: "Una elección local usa la información del momento. Si subes al primer bus que pasa, ya decidiste sin comparar cuándo llegan los demás a tu destino.",
    starter: takeSlots("libre = reserva[0]"),
    tests: [example(trap, [[0, 4]]), example([[0, 2], [1, 4], [2, 3]], [[0, 2], [2, 3]]), example([], []), hidden([[1, 4], [1, 2], [2, 4]], [[1, 4]]), hidden([[0, 1], [0, 1], [1, 2]], [[0, 1], [1, 2]]), hidden([[0, 3], [1, 2], [2, 3]], [[0, 3]])],
    hints: ["En la primera agenda, ¿qué reserva ocupa toda la jornada?", "¿Puede una solicitud rechazada cambiar la hora de salida del grupo que está dentro?", "Comprueba que rechazar la reserva de una a cuatro no impide entrar a las dos en el segundo ejemplo."],
    solution: takeSlots("libre = reserva[1]"),
    alternative: solve("aceptadas = []\nfor r in data:\n    if not aceptadas or aceptadas[-1][1] <= r[0]:\n        aceptadas.append(r)\nreturn aceptadas"),
    mistake: solve("return [r for i, r in enumerate(data) if i == 0 or r[0] >= data[i-1][1]]"),
    commonError: "Consultar la solicitud anterior aunque se haya rechazado hace perder el turno de las dos en la segunda agenda.",
    explanation: "La primera agenda deja ocupada la sala hasta las cuatro. En la segunda, la primera reserva termina a las dos. La siguiente se descarta y la hora libre sigue siendo las dos. La última sí entra.",
    exitQuestion: "En la primera agenda, ¿cuántas reservas caben si dejas pasar la primera?",
  },
  {
    id: "D11.3", title: "¿Cuándo se pierden dos turnos?", minutes: 8, activityType: "PRACTICE", runtimeMode: "FUNCTION",
    requires: ["D10.7", "D11.2"], skill: "construir-contraejemplo", family: "reservas", variant: "cierre-minimo", grade: 3, trainable: true,
    objective: "Construir el cierre más temprano que refuta elegir siempre por inicio.",
    task: "`data` trae tres horas enteras distintas en orden creciente de 1 a 4. Hay dos reservas seguidas, de la primera hora a la segunda y de la segunda a la tercera. Se propone otra de 0 a una hora entera de 1 a 4. ¿A qué hora debe terminar la nueva reserva para impedir que se atienda a cualquiera de los otros dos grupos? Devuelve la primera hora que lo consiga. " + touching,
    theory: "Para demostrar que salir antes no garantiza llegar antes, sirve un viaje que sale a las ocho y llega después de otro que sale a las nueve. Llegar juntos no demuestra que el primero pierda.",
    starter: solve("return data[0]"),
    tests: [example([1, 2, 4], 3), example([1, 3, 4], 4), hidden([1, 2, 3], 3), hidden([2, 3, 4], 4)],
    hints: ["¿A qué hora empieza la última reserva?", "Si la propuesta acaba justo a esa hora, ¿cuántas reservas caben todavía?", "Prueba el final anterior al que elegiste. Debería quedar al menos un turno."],
    solution: solve("fin = 1\nwhile fin <= data[1]:\n    fin = fin + 1\nreturn fin"),
    alternative: solve("return data[1] + 1"),
    mistake: solve("return data[2]"),
    commonError: "Esperar al último cierre propone las cuatro cuando terminar a las tres ya bloquea ambas entradas.",
    explanation: "Con horas 1, 2 y 4, cerrar a las dos aún permite el turno de dos a cuatro. Cerrar a las tres impide los dos turnos. Elegir la primera propuesta consigue una reserva donde esperar permitía dos.",
    exitQuestion: "¿Qué tendrías que comparar si la meta fuera ocupar más horas en vez de atender más grupos?",
  },
  {
    id: "D11.4", title: "La agenda por hora de salida", minutes: 8, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["D02.4", "D11.3"], skill: "ordenar-por-clave", family: "reservas", variant: "cierre-estable", grade: 2, trainable: true,
    objective: "Elegir el cierre como clave y mantener el orden de llegada en los empates.",
    task: `${bookings} Devuelve todas las reservas ordenadas por fin de menor a mayor. Conserva el orden recibido entre las que terminan a la misma hora. La plantilla ya inserta cada reserva en una fila, pero usa la hora equivocada.`,
    theory: "Al ordenar paquetes por fecha de entrega, uno recibido hoy puede ir delante de otro de ayer. Si vencen juntos se respeta la llegada.",
    starter: solve(byEnd(0, ">") + "\nreturn orden"),
    tests: [example(trap, [[1, 2], [2, 3], [0, 4]]), example([[2, 4], [0, 4], [1, 2]], [[1, 2], [2, 4], [0, 4]]), example([], []), hidden([[0, 3], [0, 3]], [[0, 3], [0, 3]]), hidden([[3, 4], [0, 1], [1, 2], [0, 2]], [[0, 1], [1, 2], [0, 2], [3, 4]])],
    hints: ["¿Qué reserva acaba primero en la primera agenda?", "Recuerda qué posición de la pareja indica cuándo sale el grupo.", "Comprueba que las dos salidas de las cuatro mantienen su orden aunque las entradas estén invertidas."],
    solution: solve(sortSlots + "\nreturn orden"),
    alternative: solve("return sorted(data, key=lambda r: r[1])"),
    mistake: solve(byEnd(1, ">=") + "\nreturn orden"),
    commonError: "Insertar antes de un cierre igual invierte las dos salidas de las cuatro.",
    explanation: "La reserva de una a dos pasa delante de la de cero a cuatro. La de dos a tres queda entre ambas. Solo adelantamos a una reserva cuando su cierre es estrictamente posterior.",
    exitQuestion: "¿Podrías aceptar dos reservas con la misma hora de salida en una sola sala?",
  },
  {
    id: "D11.5", title: "El mayor número de grupos", minutes: 9, activityType: "PRACTICE", runtimeMode: "FUNCTION",
    requires: ["D11.2", "D11.4"], skill: "elegir-por-cierre", family: "reservas", variant: "maximo", grade: 3, trainable: true,
    objective: "Aprovechar el orden de cierre para atender al máximo de grupos compatibles.",
    task: `${bookings} ${touching} Cada grupo pide una reserva completa. Devuelve el máximo número de grupos que puedes atender. La plantilla entrega la agenda por cierre en ` + "`orden`. Completa la selección.",
    theory: "Si puedes terminar la primera entrevista a las dos en vez de a las tres, cualquier cita que cabía después de las tres todavía cabe. La nueva hora libre puede dar más opciones.",
    starter: solve(sortSlots + "\nreturn len(orden)"),
    tests: [example(trap, 2), example([[0, 2], [1, 3], [2, 4]], 2), example([[0, 4], [1, 4]], 1), example([], 0), hidden([[2, 3], [3, 4], [1, 2], [0, 1]], 4), hidden([[1, 2], [1, 2], [0, 1]], 2), hidden([[0, 3], [1, 2], [2, 4]], 2), hidden([[1, 3], [0, 2], [2, 4]], 2)],
    hints: ["¿Qué dos grupos caben si descartas la reserva que dura cuatro horas?", "Recupera la hora que quedaba libre tras cada aceptación.", "Comprueba que en la segunda agenda puedes rechazar al grupo intermedio sin perder el último."],
    solution: countSlots(0),
    alternative: chooseAgain(0),
    mistake: countSlots(0, byEnd(0, ">")),
    commonError: "Empezar por la reserva de cero a cuatro deja sitio para un solo grupo en la primera agenda.",
    explanation: "Se puede cambiar la primera reserva de una agenda óptima por la que antes termina. Todas las posteriores siguen cabiendo, así que el cambio conserva la cantidad. El mismo argumento vale para las reservas que aún caben. En la primera agenda quedan los turnos de una a dos y de dos a tres.",
    exitQuestion: "Si dos grupos salen a la misma hora, ¿cambia la cantidad de turnos posteriores que pueden caber?",
  },
  {
    id: "D11.6", title: "Las opciones que abre un cambio", minutes: 7, activityType: "PRACTICE", runtimeMode: "FUNCTION",
    requires: ["D11.1", "D11.5"], skill: "justificar-intercambio", family: "reservas", variant: "opciones-nuevas", grade: 3, trainable: true,
    objective: "Identificar qué opciones individuales se ganan al adelantar un cierre.",
    task: "`data` trae la hora de salida anterior `antes`, la nueva `ahora` y una lista `inicios` con cero a tres posibles horas de entrada, quizá repetidas. Son enteros de 0 a 4 y la salida se adelanta o queda igual. Devuelve en orden recibido cada entrada que ahora se puede aceptar y antes no. Considera cada opción por separado. Se puede entrar a la hora de salida.",
    theory: "Si el tren llega a las dos en vez de a las cuatro, ahora alcanzas el bus de las tres. El de las cuatro ya lo alcanzabas. Solo el primero es una opción nueva.",
    starter: solve("return []"),
    tests: [example(exchange(4, 2, 2, 3, 4), [2, 3]), example(exchange(3, 3, 3), []), example(exchange(3, 1, 2, 0, 1), [2, 1]), hidden(exchange(2, 0, 0, 1, 0), [0, 1, 0]), hidden(exchange(4, 0), []), hidden(exchange(1, 0, 2, 4), [])],
    hints: ["¿El grupo de las cuatro necesitaba el cambio?", "Pregunta por separado si la entrada era posible antes y si lo es ahora.", "Si las dos horas de salida coinciden, comprueba que no se gana ninguna opción."],
    solution: gainedSlots('inicio >= data["ahora"] and inicio < data["antes"]'),
    alternative: solve('return [h for h in data["inicios"] if data["ahora"] <= h < data["antes"]]'),
    mistake: gainedSlots('inicio >= data["ahora"]'),
    commonError: "Devolver todas las entradas que caben ahora incluye la de las cuatro que ya era posible.",
    explanation: "Al adelantar la salida de cuatro a dos se ganan las entradas de las dos y de las tres. Cualquier entrada desde las cuatro sigue siendo posible. Por eso sustituir el primer turno por otro que termina antes conserva todas las opciones posteriores.",
    exitQuestion: "¿Ganar dos posibles entradas garantiza poder atender a esos dos grupos juntos?",
  },
  {
    id: "D11.7", title: "Una hora entre funciones", minutes: 12, activityType: "INTEGRATION", runtimeMode: "FUNCTION",
    requires: ["D11.4", "D11.5", "D11.6"], skill: "elegir-por-cierre", family: "reservas", variant: "descanso", grade: 4, trainable: true,
    objective: "Adaptar la selección de turnos cuando cada cambio necesita un tiempo fijo.",
    task: `${bookings} Son funciones de teatro en un único escenario. Se necesita al menos una hora libre entre el fin de una función y el inicio de la siguiente. No hace falta tiempo extra antes de la primera ni después de la última. Devuelve la mayor cantidad de funciones completas que caben.`,
    theory: "Si todas las bicicletas necesitan diez minutos de revisión al volver, la que regresa primero también estará lista primero. Esos minutos solo importan si alguien va a usarla después.",
    starter: solve("return 0"),
    tests: [example([[0, 1], [1, 2]], 1), example([[0, 1], [2, 3]], 2), example([[0, 4], [3, 4], [1, 2]], 2), example([], 0), hidden([[3, 4]], 1), hidden([[1, 3], [0, 1], [2, 4]], 2), hidden([[0, 2], [2, 3], [3, 4]], 2)],
    hints: ["¿Qué cambia entre las dos primeras carteleras?", "¿Qué hora tienes que recordar para saber si el escenario está listo?", "En la tercera cartelera comprueba que la última función puede terminar a las cuatro."],
    solution: countSlots(1),
    alternative: chooseAgain(1),
    mistake: countSlots(0),
    commonError: "Admitir dos funciones seguidas sin tiempo para el cambio cuenta dos en la primera cartelera.",
    explanation: "En la tercera cartelera la primera salida posible es a las dos. El escenario vuelve a estar listo a las tres y cabe la función de tres a cuatro. Sumar la misma hora de preparación a todos los cierres conserva su orden. Por eso sigue sirviendo el intercambio anterior.",
    exitQuestion: "¿Seguiría sirviendo mirar solo el cierre si cada función necesitara una preparación distinta al terminar?",
  },
  {
    id: "D12.1", title: "Dos continuaciones de la misma selección", minutes: 6, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["C08.2", "D11.3"], skill: "ramificar-seleccion", family: "selecciones", variant: "dos-opciones", grade: 1, trainable: false,
    objective: "Representar las dos ramas de una decisión sin perder lo elegido antes.",
    task: "Hay cuatro sobres numerados de 0 a 3. `data` trae `indice`, el número del sobre en turno, y `elegidos`, los números ya aceptados, distintos, en orden creciente y menores que `indice`. Devuelve dos listas dentro de una lista. Primero la selección si tomas el sobre actual y después la selección si lo dejas. La plantilla ya prepara una copia.",
    theory: "Al armar un menú ya elegiste sopa. Con postre, el menú lleva sopa y postre. Sin postre todavía lleva sopa. Las dos posibilidades nacen de la misma decisión anterior.",
    starter: solve('con = data["elegidos"].copy()\ncon.append(data["indice"])\nreturn [con, []]'),
    tests: [example(nextChoice(0), [[0], []]), example(nextChoice(2, 0), [[0, 2], [0]]), example(nextChoice(2), [[2], []]), hidden(nextChoice(3, 0, 2), [[0, 2, 3], [0, 2]]), hidden(nextChoice(1, 0), [[0, 1], [0]])],
    hints: ["Al llegar al sobre dos, ¿qué diferencia hay entre los dos últimos ejemplos?", "Señala las decisiones que se mantienen en las dos ramas.", "Comprueba que dejar el sobre dos no quita el cero."],
    solution: solve('con = data["elegidos"].copy()\ncon.append(data["indice"])\nreturn [con, data["elegidos"]]'),
    alternative: solve('previos = data["elegidos"]\nreturn [previos + [data["indice"]], previos.copy()]'),
    mistake: solve('return [[data["indice"]], data["elegidos"]]'),
    commonError: "Empezar de nuevo al tomar el sobre dos pierde el cero de la primera opción.",
    explanation: "Con el cero elegido se dibujan dos ramas. Una añade el dos a la copia y da [0, 2]. La otra conserva [0]. Haber llegado al dos no implica haber tomado el uno.",
    exitQuestion: "Si faltan dos sobres por decidir y cada uno se puede tomar o dejar, ¿cuántas selecciones salen de aquí?",
  },
  {
    id: "D12.2", title: "Volver a la selección anterior", minutes: 8, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["D05.2", "D06.3", "D07.5", "D12.1"], skill: "restaurar-seleccion", family: "selecciones", variant: "deshacer", grade: 2, trainable: true,
    objective: "Deshacer la última incorporación entre las dos llamadas que comparten una lista.",
    task: `${selectionTask} La plantilla guarda una copia al terminar cada selección. Repara el paso entre las dos llamadas para que dejar un sobre no lo conserve en la lista compartida.`,
    theory: "Al probar una chaqueta sobre una camisa te quitas la chaqueta antes de probar otra. La camisa queda puesta. Explorar una opción y deshacer su cambio antes de probar otra se llama retroceso.",
    starter: combinations("seleccion.copy()", "# Aquí termina la opción de tomar el sobre."),
    tests: [example(1, [[0], []]), example(2, [[0, 1], [0], [1], []]), example(0, [[]]), hidden(3, triplets)],
    hints: ["Con un solo sobre, ¿por qué aparece también al dejarlo?", "Recuerda qué extremo de la lista devuelve el último elemento añadido.", "Al volver de probar [0, 1] debería quedar el cero para la siguiente selección."],
    solution: combinations("seleccion.copy()", "seleccion.pop()"),
    alternative: copyChoices,
    mistake: combinations("seleccion.copy()", "seleccion.clear()"),
    commonError: "Vaciar toda la selección al volver de [0, 1] también borra el cero que se debía conservar.",
    explanation: "Al tomar el cero se entra en la primera rama. Dentro se toma el uno y se guarda [0, 1]. Al quitar solo el uno queda [0]. Al terminar las dos opciones del uno, se quita el cero y se exploran [1] y []. Sin sobres ya hay una selección terminada, la vacía.",
    exitQuestion: "¿Cómo debe quedar la lista al terminar una llamada en comparación con el momento en que empezó?",
  },
  {
    id: "D12.3", title: "Un registro que sobreviva al regreso", minutes: 7, activityType: "PRACTICE", runtimeMode: "FUNCTION",
    requires: ["D05.5", "D12.2"], skill: "conservar-seleccion", family: "selecciones", variant: "copiar-al-guardar", grade: 2, trainable: true,
    objective: "Separar los resultados terminados de la lista que se sigue modificando.",
    task: `${selectionTask} Ahora se deshace cada cambio a tiempo, pero al final todas las selecciones guardadas aparecen vacías. Repara el registro sin cambiar el orden de exploración.`,
    theory: "Un enlace a un tablero muestra siempre la última jugada. Una foto del tablero conserva la posición que había al tomarla.",
    starter: combinations("seleccion", "seleccion.pop()"),
    tests: [example(2, [[0, 1], [0], [1], []]), example(0, [[]]), hidden(1, [[0], []]), hidden(3, triplets)],
    hints: ["¿Cuánto queda en la lista de trabajo después del último regreso?", "Distingue la lista que cambia de la que quieres poder consultar mañana.", "Comprueba que quitar el uno no modifica el primer resultado guardado."],
    solution: combinations("seleccion.copy()", "seleccion.pop()"),
    alternative: copyChoices,
    mistake: combinations("seleccion.copy()", "# Falta restaurar la selección."),
    commonError: "Guardar copias sin deshacer las elecciones conserva el uno en la segunda respuesta.",
    explanation: "Al guardar [0, 1] se necesita una lista independiente. La lista de trabajo vuelve a [0] y sigue cambiando hasta quedar vacía. Cada copia se mantiene como estaba al cerrar su rama.",
    exitQuestion: "¿En qué momento se habría perdido ya la información si hicieras las copias después de terminar el recorrido?",
  },
  {
    id: "D12.4", title: "Todos los equipos de un tamaño", minutes: 10, activityType: "PRACTICE", runtimeMode: "FUNCTION",
    requires: ["D06.4", "D12.2", "D12.3"], skill: "filtrar-selecciones", family: "selecciones", variant: "cantidad-exacta", grade: 3, trainable: true,
    objective: "Construir las ramas y guardar solo las selecciones del tamaño pedido.",
    task: "`data` trae `personas`, una cantidad de 0 a 4, y `plazas`, otra de 0 a 4. Devuelve todos los equipos distintos que llenan exactamente las plazas, sin repetir personas. " + branchOrder + " Si no hay equipo posible devuelve `[]`. Para cero plazas hay un equipo vacío.",
    theory: "Al elegir dos colores de rojo, azul y verde, rojo con azul y azul con rojo forman la misma pareja. Decidir una sola vez por color evita repetirla.",
    starter: solve("return []"),
    tests: [example({ personas: 3, plazas: 2 }, [[0, 1], [0, 2], [1, 2]]), example({ personas: 1, plazas: 2 }, []), example({ personas: 2, plazas: 0 }, [[]]), hidden({ personas: 4, plazas: 1 }, [[0], [1], [2], [3]]), hidden({ personas: 0, plazas: 0 }, [[]]), hidden({ personas: 2, plazas: 2 }, [[0, 1]])],
    hints: ["¿Qué dos equipos del primer ejemplo llevan a la persona cero?", "Al terminar las decisiones, ¿qué distingue los equipos que sirven de los demás?", "Compara pedir más plazas que personas con pedir cero plazas."],
    solution: solve('equipo = []\nresultados = []\ndef probar(i):\n    if i == data["personas"]:\n        if len(equipo) == data["plazas"]:\n            resultados.append(equipo.copy())\n        return\n    equipo.append(i)\n    probar(i + 1)\n    equipo.pop()\n    probar(i + 1)\nprobar(0)\nreturn resultados'),
    alternative: solve('from itertools import combinations\nreturn [list(e) for e in combinations(range(data["personas"]), data["plazas"])]'),
    mistake: solve('return [list(range(data["plazas"]))]'),
    commonError: "Elegir siempre a las primeras personas deja fuera dos de los tres equipos y puede inventar personas.",
    explanation: "Al terminar con las tres personas elegidas sobra una. Al dejar fuera la última aparece [0, 1]. Cambiar la decisión de la segunda permite [0, 2]. Sin la primera solo queda [1, 2]. Si no se piden plazas, dejar fuera a todo el mundo da el único equipo válido.",
    exitQuestion: "Si ya elegiste tres personas para dos plazas, ¿puede arreglarlo alguna decisión sobre las que faltan?",
  },
  {
    id: "D12.5", title: "Cargas de peso exacto", minutes: 10, activityType: "PRACTICE", runtimeMode: "FUNCTION",
    requires: ["D06.4", "D12.4"], skill: "filtrar-selecciones", family: "selecciones", variant: "peso-exacto", grade: 3, trainable: true,
    objective: "Conservar la identidad de cada paquete y separar el peso de la cantidad.",
    task: `${weights} Devuelve todas las selecciones que suman exactamente la meta. ${branchOrder} Si ninguna sirve devuelve ` + "`[]`. La selección vacía pesa cero.",
    theory: "Dos entradas de cinco euros tienen el mismo precio, pero son entradas distintas. Para gastar cinco puedes escoger cualquiera de las dos.",
    starter: solve("return []"),
    tests: [example(loadGoal(2, 1, 1, 2), [[0, 1], [2]]), example(loadGoal(2, 2, 2), [[0], [1]]), example(loadGoal(1, 2), []), example(loadGoal(0), [[]]), hidden(loadGoal(3, 3, 1, 2), [[0], [1, 2]]), hidden(loadGoal(0, 1), [[]]), hidden(loadGoal(5, 2, 2, 2, 3), [[0, 3], [1, 3], [2, 3]])],
    hints: ["¿Cuántos paquetes lleva cada respuesta del primer ejemplo?", "¿Qué cambia en el peso al elegir un paquete y qué pasa al dejarlo?", "Comprueba que dos paquetes del mismo peso dan dos opciones distintas."],
    solution: packChoices(saveAtEnd("total == meta")),
    alternative: byCopies('data["pesos"]', 'if i == len(valores):\n        return [elegidos] if total == data["meta"] else []'),
    mistake: packChoices(saveAtEnd("len(seleccion) == meta")),
    commonError: "Exigir dos paquetes para dos kilos descarta el paquete que ya pesa dos por sí solo.",
    explanation: "Con los dos primeros paquetes se llega a dos kilos. Al volver se recupera el peso anterior porque cada llamada tiene su propio total. La lista compartida sí necesita deshacer el último cambio. Al dejar los dos primeros fuera se puede tomar el tercero solo.",
    exitQuestion: "Si la meta es dos y ya llevas tres kilos, ¿puede ayudarte añadir otro paquete de peso positivo?",
  },
  {
    id: "D12.6", title: "Dónde detener cada rama", minutes: 9, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["D04.7", "D12.5"], skill: "justificar-descarte", family: "selecciones", variant: "primer-exceso", grade: 3, trainable: true,
    objective: "Señalar el primer exceso de cada rama sin perder las demás opciones.",
    task: `${weights} ${branchOrder} Al superar la meta por primera vez en una rama, anota la selección actual y deja de ampliar esa rama. Devuelve solo las selecciones anotadas. Con el peso justo aún se puede probar otro paquete. Si nunca hay exceso devuelve ` + "`[]`. Corrige el límite de la plantilla.",
    theory: "Al llenar una mochila sin sacar nada, si ya pesa más de lo permitido, añadir libros solo aumentará el exceso. Dejar de explorar continuaciones imposibles se llama poda.",
    starter: packChoices(saveAtCut("total >= meta")),
    tests: [example(loadGoal(2, 2, 1), [[0, 1]]), example(loadGoal(1, 2, 1), [[0]]), example(loadGoal(3, 2, 1), []), example(loadGoal(0, 1, 2), [[0], [1]]), hidden(loadGoal(2, 1, 1, 2), [[0, 1, 2], [0, 2], [1, 2]]), hidden(loadGoal(0), []), hidden(loadGoal(1, 1, 1, 1), [[0, 1], [0, 2], [1, 2]])],
    hints: ["¿En cuál de los dos primeros ejemplos basta el paquete cero para excederse?", "¿Puede un paquete pendiente reducir el peso actual?", "Con meta cero y dos paquetes deben aparecer dos descartes separados."],
    solution: packChoices(saveAtCut("total > meta")),
    alternative: byCopies('data["pesos"]', 'if total > data["meta"]:\n        return [elegidos]\n    if i == len(valores):\n        return []'),
    mistake: packChoices(saveAtEnd("total > meta")),
    commonError: "Esperar hasta el final sigue probando paquetes tras el primer exceso y añade [0, 1] cuando ya sobraba el cero solo.",
    explanation: "Con meta dos, tomar el paquete de dos permite continuar. Añadir el de uno produce el primer exceso. Con meta uno ya se corta al tomar el de dos. Al volver, todavía se explora la opción de dejarlo fuera.",
    exitQuestion: "¿Sería seguro detenerse al superar la meta si alguna elección pudiera reducir el total?",
  },
  {
    id: "D12.7", title: "Movimientos que dejan el saldo igual", minutes: 12, activityType: "INTEGRATION", runtimeMode: "FUNCTION",
    requires: ["D04.7", "D12.5", "D12.6"], skill: "justificar-descarte", family: "selecciones", variant: "compensaciones", grade: 4, trainable: true,
    objective: "Reconocer cuándo un exceso provisional puede compensarse y seguir explorando.",
    task: "`data` contiene de cero a cuatro movimientos enteros de −2 a 2, incluidos posibles ceros. Devuelve todas las selecciones no vacías cuya suma sea cero. Cada movimiento se puede usar una vez. " + branchOrder + " Sin soluciones devuelve `[]`.",
    theory: "Si subes dos pisos todavía puedes volver al punto de partida bajando dos. Un movimiento de cero pisos también te deja donde estabas.",
    starter: solve("return []"),
    tests: [example([2, -2], [[0, 1]]), example([2, 1], []), example([0], [[0]]), example([1, -1, 0], [[0, 1, 2], [0, 1], [2]]), hidden([], []), hidden([-1, 1, 1], [[0, 1], [0, 2]]), hidden([0, 0], [[0, 1], [0], [1]]), hidden([2, -1, -1, 2], [[0, 1, 2], [1, 2, 3]])],
    hints: ["¿Qué movimiento permite regresar a cero en el primer ejemplo?", "¿Qué supuesto sobre los pesos de los paquetes se ha perdido?", "Comprueba que el cero del último ejemplo puede ir solo o acompañar a los otros dos movimientos."],
    solution: exploreChoices("data", "0", balanced),
    alternative: byCopies("data", "if i == len(valores):\n        return [elegidos] if elegidos and total == 0 else []"),
    mistake: exploreChoices("data", "0", `if total > meta:\n        return\n    ${balanced}`),
    commonError: "Parar al quedar por encima de cero descarta el ingreso de dos antes de ver la salida de dos.",
    explanation: "El primer movimiento suma dos y el segundo los descuenta. La selección completa sirve. En [1, −1, 0] hay dos formas de conservar el par que se compensa y además se puede elegir el último movimiento solo. Aunque dos ramas lleguen al mismo saldo, pueden contener posiciones distintas.",
    exitQuestion: "Si solo quisieras contar continuaciones, ¿bastaría saber el saldo o también importaría qué movimientos quedan?",
  },
  {
    id: "D13.1", title: "¿Queda la misma subida?", minutes: 5, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["B05.4", "D12.7"], skill: "reconocer-estado", family: "subidas", variant: "misma-altura", grade: 2, trainable: true,
    objective: "Distinguir la parte de la historia que determina las opciones pendientes.",
    task: "Dos personas salen del suelo hacia el peldaño seis. `data` trae sus saltos en `a` y `b`, dos listas de cero a tres saltos de uno o dos peldaños. Pueden seguir saltando uno o dos sin otras restricciones. Devuelve `True` si les quedan exactamente las mismas opciones para llegar justo al seis o `False` en caso contrario. La plantilla compara los saltos ya hechos.",
    theory: "Dos excursionistas llegan al mismo cruce por senderos distintos. Si los caminos disponibles desde allí dependen solo del cruce, ambos pueden usar las mismas indicaciones para continuar. Lo que determina las opciones pendientes se llama estado.",
    starter: solve('return data["a"] == data["b"]'),
    tests: [example(pair([2], [1, 1]), true), example(pair([1], [2]), false), example(pair([], []), true), hidden(pair([1, 2], [2, 1]), true), hidden(pair([], [1]), false), hidden(pair([2, 2, 2], [2, 2]), false)],
    hints: ["¿Dónde termina cada persona en el primer ejemplo?", "¿Qué dato usarías para saber cuánto falta hasta el seis?", "Comprueba si hacer el mismo número de saltos siempre deja la misma subida."],
    solution: solve('a = 0\nfor salto in data["a"]:\n    a = a + salto\nb = 0\nfor salto in data["b"]:\n    b = b + salto\nreturn 6 - a == 6 - b'),
    alternative: solve('return sum(data["a"]) == sum(data["b"])'),
    mistake: solve('return len(data["a"]) == len(data["b"])'),
    commonError: "Comparar la cantidad de saltos separa a dos personas que ya están en el segundo peldaño.",
    explanation: "Un salto de dos llega al mismo sitio que dos de uno. A ambos les quedan cuatro peldaños y se aplican las mismas reglas. Se puede resolver esa subida una vez y aprovechar la respuesta en las dos ramas.",
    exitQuestion: "Si estuviera prohibido repetir el último salto, ¿bastaría con saber la altura?",
  },
  {
    id: "D13.2", title: "Dos maneras de dar el último salto", minutes: 7, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["D06.4", "D12.5", "D13.1"], skill: "contar-por-ultimo-paso", family: "subidas", variant: "dos-ramas", grade: 2, trainable: true,
    objective: "Sumar grupos de soluciones que se distinguen por su último paso.",
    task: `${stairs} Devuelve el número de secuencias posibles. La plantilla resuelve las alturas cero y uno, pero solo cuenta las secuencias que acaban con un salto de uno.`,
    theory: "Si se llega a una plaza por dos puertas, tres recorridos que terminan en la puerta norte y dos que terminan en la sur dan cinco recorridos. Ninguno termina a la vez en ambas.",
    starter: countJumps(1, "formas(n - 1)"),
    tests: [example(0, 1), example(2, 2), example(3, 3), example(4, 5), hidden(1, 1), hidden(5, 8), hidden(7, 21)],
    hints: ["Escribe los saltos que llevan al segundo peldaño.", "¿Desde qué alturas se puede dar el último salto para llegar al cuarto?", "Para tres peldaños comprueba que cuentas tanto [1, 2] como [2, 1]."],
    solution: countJumps(1, lastJump),
    alternative: solve(climbTable + "\nreturn tabla[data]"),
    mistake: countJumps(0, lastJump),
    commonError: "Dar cero formas al suelo elimina la subida de un solo salto de dos.",
    explanation: "Al peldaño dos se llega desde el uno o desde el suelo. Para llegar al tres hay dos opciones que terminan en un salto de uno y otra que termina en uno de dos. Cada secuencia pertenece a un único grupo.",
    exitQuestion: "Al resolver la altura cuatro, ¿en qué dos ramas vuelve a aparecer la pregunta por la altura dos?",
  },
  {
    id: "D13.3", title: "Las respuestas que ya estaban anotadas", minutes: 9, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["C06.3", "D06.3", "D13.2"], skill: "reutilizar-respuesta", family: "subidas", variant: "consultas-resueltas", grade: 3, trainable: true,
    objective: "Guardar la respuesta de cada altura al terminar de calcularla y reconocer cuándo se reutiliza.",
    task: `${stairs} Devuelve [cantidad de secuencias, lista de alturas reutilizadas]. Empieza con la libreta vacía. Si una altura ya está anotada, regístrala en la lista y usa su respuesta sin abrir más ramas. Para una altura nueva mayor que uno resuelve primero la anterior y luego la que queda dos por debajo. Anota cada respuesta terminada, incluidas las de cero y uno. La plantilla olvida guardarlas.`,
    theory: "Al calcular el precio de una caja puedes consultar primero una libreta. Si falta la cifra, terminas la cuenta y la anotas bajo el nombre de la caja. Guardar resultados para consultas posteriores se llama memoización.",
    starter: reuse("# Falta anotar el resultado."),
    tests: [example(2, [2, []]), example(3, [3, [1]]), example(4, [5, [1, 2]]), example(0, [1, []]), hidden(1, [1, []]), hidden(6, [13, [1, 2, 3, 4]])],
    hints: ["¿Qué altura se vuelve a pedir al terminar la rama de dos en la subida de tres?", "Distingue el número que identifica la pregunta del que responde cuántas formas hay.", "En la subida de cuatro, la segunda consulta de dos debería resolverse sin preguntar otra vez por uno y cero."],
    solution: reuse("memoria[n] = total"),
    alternative: solve(climbTable + "\nreturn [tabla[data], list(range(1, data - 1))]"),
    mistake: reuse("if n > 1:\n        memoria[n] = total"),
    commonError: "Guardar solo alturas mayores que uno deja vacía la lista de reutilizaciones al subir tres.",
    explanation: "Para cuatro se baja primero a tres y a dos. Al terminar dos ya constan uno, cero y dos. La llamada de tres vuelve a pedir uno y la de cuatro vuelve a pedir dos. La libreta evita abrir esas ramas y se registra [1, 2].",
    exitQuestion: "Si cambia el tamaño de los saltos permitidos, ¿seguiría sirviendo la libreta anterior?",
  },
  {
    id: "D13.4", title: "Una fila con todas las respuestas", minutes: 8, activityType: "PRACTICE", runtimeMode: "FUNCTION",
    requires: ["D04.2", "D13.2", "D13.3"], skill: "llenar-tabla", family: "subidas", variant: "orden-creciente", grade: 3, trainable: true,
    objective: "Organizar los resultados de abajo arriba para tener disponibles las respuestas anteriores.",
    task: `${stairs} Devuelve una lista que indique cuántas secuencias llegan a cada altura desde cero hasta la pedida, ambas incluidas. La posición de cada respuesta es su altura.`,
    theory: "Para preparar un informe por meses puedes empezar en enero y anotar un resultado por mes. Cuando llegues a marzo, enero y febrero ya estarán listos para consultarlos.",
    starter: solve("return []"),
    tests: [example(0, [1]), example(1, [1, 1]), example(4, [1, 1, 2, 3, 5]), hidden(2, [1, 1, 2]), hidden(5, [1, 1, 2, 3, 5, 8]), hidden(7, [1, 1, 2, 3, 5, 8, 13, 21])],
    hints: ["¿Qué altura ocupa la primera posición de la lista?", "Para añadir la respuesta del cuarto peldaño, ¿qué dos posiciones necesitas tener listas?", "Comprueba que al pedir una altura más se añade una respuesta sin cambiar las anteriores."],
    solution: solve(climbTable + "\nreturn tabla"),
    alternative: solve("def contar(n):\n    if n < 2:\n        return 1\n    return contar(n - 1) + contar(n - 2)\nreturn [contar(n) for n in range(data + 1)]"),
    mistake: solve(climbTable + "\nreturn tabla[1:]"),
    commonError: "Empezar la lista en el peldaño uno desplaza todas las respuestas y deja vacía la consulta de altura cero.",
    explanation: "En el suelo se anota uno. Al primer peldaño solo se llega desde el suelo. Después se suman las dos cantidades que ya están escritas. Para cuatro se aprovechan las tres maneras de llegar a tres y las dos de llegar a dos.",
    exitQuestion: "Si solo pidieran la última cantidad, ¿qué dos respuestas anteriores convendría mantener?",
  },
  {
    id: "D13.5", title: "Muchas subidas y pocos saltos", minutes: 8, activityType: "PRACTICE", runtimeMode: "FUNCTION",
    requires: ["D10.2", "D13.4"], skill: "distinguir-minimo-y-cuenta", family: "subidas", variant: "saltos-minimos", grade: 3, trainable: true,
    objective: "Distinguir cuántas posibilidades existen de cuántos movimientos exige la más corta.",
    task: `${stairs} Devuelve dos números en una lista, primero el total de secuencias posibles y después el menor número de saltos para llegar. La plantilla ya calcula el primero. Completa el segundo.`,
    theory: "Entre dos pueblos hay tres itinerarios que requieren cuatro, cinco y cuatro viajes. Hay tres opciones y el viaje más corto tiene cuatro etapas. Empatar en el mínimo no cambia su longitud.",
    starter: solve(climbTable + "\nreturn [tabla[data], tabla[data]]"),
    tests: [example(0, [1, 0]), example(2, [2, 1]), example(3, [3, 2]), example(4, [5, 2]), hidden(1, [1, 1]), hidden(6, [13, 3]), hidden(7, [21, 4])],
    hints: ["Al subir dos, ¿cuántos saltos usa la opción directa?", "Compara el mínimo hasta cada altura de partida antes de añadir el último salto.", "Para altura cero ya estás allí. Comprueba por separado las dos respuestas."],
    solution: solve(climbTable + "\nminimos = [0]\nn = 1\nwhile n <= data:\n    anterior = minimos[n - 1]\n    if n >= 2 and minimos[n - 2] < anterior:\n        anterior = minimos[n - 2]\n    minimos.append(anterior + 1)\n    n = n + 1\nreturn [tabla[data], minimos[data]]"),
    alternative: solve(climbTable + "\nreturn [tabla[data], (data + 1) // 2]"),
    mistake: solve(climbTable + "\nreturn [tabla[data], data // 2]"),
    commonError: "Contar solo parejas de peldaños deja sin cubrir el último cuando la altura es impar.",
    explanation: "Para cuatro hay cinco secuencias. La de dos saltos de dos alcanza la meta y un salto solo nunca basta. Al contar se suman las opciones. Para el mínimo se toma el menor coste anterior y se añade un salto.",
    exitQuestion: "¿Qué parte de la respuesta podría cambiar si prohibieras una secuencia que tarda más que el mínimo?",
  },
  {
    id: "D13.6", title: "Pasar por encima del peldaño roto", minutes: 8, activityType: "PRACTICE", runtimeMode: "FUNCTION",
    requires: ["D08.5", "D13.4"], skill: "llenar-tabla", family: "subidas", variant: "apoyo-bloqueado", grade: 3, trainable: true,
    objective: "Anular las llegadas a una posición prohibida sin borrar las llegadas anteriores.",
    task: "`data` es una lista de cero a seis peldaños, desde el primero. Un 0 permite pisar y un 1 indica rotura. El suelo siempre está libre. Se sube uno o dos peldaños por salto. Se puede saltar por encima de una rotura. Devuelve el número de secuencias distintas de saltos que acaban en cada altura, en una lista desde el suelo hasta el último peldaño. En el suelo cuenta la secuencia vacía.",
    theory: "Una parada cerrada no recibe pasajeros. Un servicio directo que sale de la parada anterior todavía puede dejarlos en la siguiente.",
    starter: solve("return [1]"),
    tests: [example([1, 0], [1, 0, 1]), example([1, 1, 0], [1, 0, 0, 0]), example([0, 0, 1, 0], [1, 1, 2, 0, 2]), example([], [1]), hidden([0, 1], [1, 1, 0]), hidden([0, 0, 0], [1, 1, 2, 3]), hidden([1, 0, 1, 0, 0, 0], [1, 0, 1, 0, 1, 1, 2])],
    hints: ["¿Desde dónde puedes saltar al segundo peldaño si el primero está roto?", "Relaciona la posición cero de la respuesta con la primera posición de la entrada.", "Compara una rotura con dos seguidas. ¿Hasta dónde llega el salto más largo?"],
    solution: landing("0"),
    alternative: solve("def formas(n):\n    if n == 0:\n        return 1\n    if n < 0 or data[n - 1]:\n        return 0\n    return formas(n - 1) + formas(n - 2)\nreturn [formas(i) for i in range(len(data) + 1)]"),
    mistake: landing("tabla[n - 1]"),
    commonError: "Copiar el valor anterior en una rotura cuenta llegadas que terminan sobre un peldaño roto.",
    explanation: "Con el primero roto, el suelo aporta una posibilidad y el primero ninguna. Al segundo se llega directamente desde el suelo. Con dos roturas seguidas, la siguiente posición libre recibe cero de ambas.",
    exitQuestion: "En un mapa donde solo se avanza una celda por paso, ¿se puede saltar por encima de un muro?",
  },
  {
    id: "D13.7", title: "¿Desde dónde pudo llegar?", minutes: 6, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["D08.4", "D08.5", "D13.6"], skill: "localizar-entradas", family: "rutas-en-mapa", variant: "ultimo-paso", grade: 2, trainable: true,
    objective: "Invertir la dirección del último paso sin exigir que se conozca todavía el recorrido completo.",
    task: `${location} ${monotone} Devuelve las posiciones libres desde las que se puede entrar en la indicada en un solo paso, aunque estén aisladas del resto del mapa. Escribe cada posición como [fila, columna], primero la de arriba y luego la de la izquierda si existen. Si el destino es un muro o no hay entradas devuelve una lista vacía. La plantilla olvida comprobar las celdas de partida.`,
    theory: "Si una cinta transportadora siempre avanza hacia el este, una caja que acaba de llegar estaba al oeste. Para reconstruir la llegada se mira en sentido contrario al movimiento.",
    starter: previousCells(false),
    tests: [example(cell(clearSquare, 1, 1), [[0, 1], [1, 0]]), example(cell(detour, 1, 1), [[1, 0]]), example(cell(detour, 0, 1), []), example(cell([[1, 0, 0]], 0, 2), [[0, 1]]), hidden(cell([[0]], 0, 0), []), hidden(cell([[0], [0]], 1, 0), [[0, 0]]), hidden(cell(cutOff, 1, 1), [])],
    hints: ["En el cuadrado, señala el paso que acaba bajando.", "Si miras la primera fila, ¿qué entrada es imposible incluso sin muros?", "Comprueba la diferencia entre una entrada libre y una entrada conectada con la esquina."],
    solution: previousCells(true),
    alternative: solve('m, f, c = data["mapa"], data["fila"], data["columna"]\nreturn [[i,j] for i,j in [(f-1,c),(f,c-1)] if i>=0 and j>=0 and not m[i][j] and not m[f][c]]'),
    mistake: solve('m, f, c = data["mapa"], data["fila"], data["columna"]\nreturn [[i,j] for i,j in [(f+1,c),(f,c+1)] if i<len(m) and j<len(m[0]) and not m[i][j] and not m[f][c]]'),
    commonError: "Mirar abajo y a la derecha busca posibles salidas y deja la esquina inferior derecha sin entradas.",
    explanation: "En [1, 1] se puede terminar bajando desde [0, 1] o avanzando desde [1, 0]. Si la primera es un muro solo queda la segunda. Para este paso local basta que ambos extremos estén libres.",
    exitQuestion: "Si existen dos entradas, ¿significa eso que llegan exactamente dos rutas desde el origen?",
  },
  {
    id: "D13.8", title: "El recuento en cada casilla", minutes: 9, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["D08.3", "D13.4", "D13.7"], skill: "contar-por-ultimo-paso", family: "rutas-en-mapa", variant: "tabla-rectangular", grade: 3, trainable: true,
    objective: "Pasar de una fila de respuestas a una tabla que combina la fila anterior y la actual.",
    task: "`data` trae `filas` y `columnas`, dos enteros de 1 a 3. El mapa está libre de muros. " + startCell + " " + monotone + " Devuelve una lista de filas con el número de rutas hasta cada celda, de arriba abajo y de izquierda a derecha. La plantilla pierde parte de las llegadas.",
    theory: "Para saber cuántos mensajes llegaron a una oficina por dos conductos independientes, reúne los dos recuentos. Si al abrir el segundo cuaderno borras el primero, faltarán mensajes.",
    starter: blankTable("fila[c - 1]"),
    tests: [example({ filas: 2, columnas: 2 }, [[1, 1], [1, 2]]), example({ filas: 2, columnas: 3 }, [[1, 1, 1], [1, 2, 3]]), example({ filas: 1, columnas: 1 }, [[1]]), hidden({ filas: 3, columnas: 1 }, [[1], [1], [1]]), hidden({ filas: 3, columnas: 3 }, [[1, 1, 1], [1, 2, 3], [1, 3, 6]])],
    hints: ["¿Cuántas rutas llegan a cada borde antes de entrar al centro?", "Distingue lo ya calculado en la fila anterior de lo que llevas de la actual.", "En dos filas y tres columnas, comprueba qué aportan las dos entradas de la última casilla."],
    solution: blankTable(fromLeft),
    alternative: solve('from math import comb\nreturn [[comb(f+c, f) for c in range(data["columnas"])] for f in range(data["filas"])]'),
    mistake: solve('return [[1 + f + c for c in range(data["columnas"])] for f in range(data["filas"])]'),
    commonError: "Contar casillas visitadas da tres en la esquina de dos por dos, aunque solo hay dos rutas.",
    explanation: "La salida aporta una ruta. En la primera fila solo se llega desde la izquierda y en la primera columna solo desde arriba. En [1, 1] se suman uno y uno. En [1, 2] llega una ruta desde arriba y dos desde la izquierda. En este orden ambas cifras ya están calculadas.",
    exitQuestion: "Si apareciera un muro en [0, 1], ¿qué pasaría con las casillas a su derecha en esa fila?",
  },
  {
    id: "D13.9", title: "El paso hasta la otra esquina", minutes: 11, activityType: "INTEGRATION", runtimeMode: "FUNCTION",
    requires: ["D13.6", "D13.7", "D13.8"], skill: "contar-por-ultimo-paso", family: "rutas-en-mapa", variant: "esquivar-muros", grade: 3, trainable: true,
    objective: "Combinar los dos aportes sin propagar rutas a través de una celda bloqueada.",
    task: "`data` es el mapa. " + grid + " " + startCell + " " + monotone + " Devuelve cuántas rutas llegan a la esquina inferior derecha. Si la salida o la meta es un muro o no hay camino devuelve cero.",
    starter: solve("return 0"),
    theory: "Si un pasillo está cerrado quizá quede otra entrada al salón. Hay que comprobar cada entrada por separado antes de reunir las llegadas.",
    tests: [example(clearSquare, 2), example(detour, 1), example(cutOff, 0), example([[0]], 1), example([[1]], 0), hidden([[1, 0]], 0), hidden([[0, 1, 0]], 0), hidden([[0], [1]], 0), hidden([[0, 0, 0], [0, 1, 0], [0, 0, 0]], 2), hidden(openMap, 3)],
    hints: ["¿Qué camino queda libre por la fila de abajo en el segundo ejemplo?", "Recuerda qué aportaba una posición rota en la escalera.", "Compara una sola celda libre con una sola celda cerrada."],
    solution: solve(`mapa = data
${mapShape}
${allRoutes}
return rutas[filas - 1][columnas - 1]`),
    alternative: solve(`mapa = data
${routesBack}
return contar(len(mapa) - 1, len(mapa[0]) - 1)`),
    mistake: solve(`mapa = data
${mapShape}
${routeTable(fromAbove, fromLeft)}
return rutas[filas - 1][columnas - 1]`),
    commonError: "Contar como si todo estuviera libre da tres rutas en el segundo mapa aunque el muro bloquea dos de ellas.",
    explanation: "El muro corta la primera fila. A su derecha queda una casilla libre sin forma de llegar desde la salida. En la segunda fila queda una única ruta que baja primero y avanza dos veces. En el cuadrado libre ambas entradas de la meta aportan una ruta cada una.",
    exitQuestion: "Si también se pudiera subir, ¿se podría llegar a la parte superior derecha del segundo mapa?",
  },
  {
    id: "D14.1", title: "Dónde puede llegar la brigada", minutes: 9, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["D08.3", "D08.5", "D09.3", "D13.9"], skill: "determinar-alcance", family: "rescate", variant: "zona-a-pie", grade: 3, trainable: true,
    objective: "Ampliar las direcciones de la búsqueda sin visitar dos veces una celda ni atravesar muros.",
    task: `${rescueMap} ${onFoot} Localiza todas las celdas alcanzables, incluido el campamento. ${byRows} La plantilla registra los minutos al descubrir cada posición, pero solo propone pasos hacia la derecha y hacia abajo. Repara las propuestas.`,
    theory: "En un barrio con una calle cortada quizá haya que alejarse de la dirección buscada y volver por la calle paralela. Marcar las esquinas al descubrirlas evita dar vueltas sin fin.",
    starter: solve(`mapa = data
${footSearch("[[f, c + 1], [f + 1, c]]")}
${reportCells("minutos[f][c] >= 0")}`),
    tests: [example(detour, [[0, 0], [0, 2], [1, 0], [1, 1], [1, 2]]), example(cutOff, [[0, 0]]), example(clearSquare, [[0, 0], [0, 1], [1, 0], [1, 1]]), hidden(tallDetour, [[0, 0], [0, 1], [1, 1], [2, 0], [2, 1]]), hidden([[0]], [[0, 0]]), hidden([[0, 1, 0]], [[0, 0]]), hidden([[0, 0, 0], [1, 1, 0], [0, 0, 0]], [[0, 0], [0, 1], [0, 2], [1, 2], [2, 0], [2, 1], [2, 2]])],
    hints: ["En el primer mapa, ¿cómo puedes entrar en [0, 2]?", "Vuelve a los cuatro lados de una celda y comprueba cuáles faltan.", "En el cuadrado con dos muros, comprueba que la diagonal sigue fuera de alcance."],
    solution: solve(`mapa = data
${footSearch()}
${reportCells("minutos[f][c] >= 0")}`),
    alternative: solve(`mapa = data
${spread}
return [list(p) for p in sorted(distancia)]`),
    mistake: solve(`mapa = data
${mapShape}
${reportCells("mapa[f][c] == 0")}`),
    commonError: "Aceptar todas las celdas libres incluye la esquina aislada del segundo mapa.",
    explanation: "En el primer mapa se baja, se avanza dos veces y se sube. La celda [0, 2] se descubre al final, pero se informa en la primera fila. En el segundo mapa ningún lado libre permite salir del campamento.",
    exitQuestion: "¿Por qué el regreso al campamento no añade otra visita a la cola?",
  },
  {
    id: "D14.2", title: "Los avisos que se pueden atender", minutes: 10, activityType: "PRACTICE", runtimeMode: "FUNCTION",
    requires: ["D09.4", "D14.1"], skill: "determinar-alcance", family: "rescate", variant: "filtrar-avisos", grade: 3, trainable: true,
    objective: "Separar la identidad de cada aviso de la posición que comparte con otros.",
    task: `${alerts} Los avisos llevan los números 0 y 1 en el orden recibido. Devuelve una lista con los números de los avisos alcanzables desde el campamento en ese orden. Un aviso sobre un muro es inaccesible. Incluye los del campamento. Si ninguno se puede atender devuelve una lista vacía.`,
    theory: "Si dos pedidos van a la misma casa y la calle está abierta, se pueden entregar los dos. Basta comprobar una vez el acceso a la casa, pero cada pedido tiene su propio número.",
    starter: solve("return []"),
    tests: [example(twoAlerts(detour, [0, 1], [0, 2]), [1]), example(twoAlerts(cutOff, [1, 1], [0, 1]), []), example(twoAlerts(clearSquare, [1, 1], [1, 1]), [0, 1]), example(twoAlerts(cutOff, [0, 0], [1, 1]), [0]), hidden(twoAlerts(tallDetour, [2, 0], [1, 0]), [0]), hidden(twoAlerts([[0]], [0, 0], [0, 0]), [0, 1]), hidden(twoAlerts([[0, 1, 0]], [0, 2], [0, 2]), [])],
    hints: ["¿Qué distingue los avisos cero y uno en el primer mapa?", "Separa el registro de celdas visitadas de la lista de avisos recibidos.", "Comprueba que dos avisos en una misma posición libre y alcanzable conservan ambos números."],
    solution: solve(`mapa = data["mapa"]
${footSearch()}
resultado = []
i = 0
for aviso in data["avisos"]:
    if minutos[aviso[0]][aviso[1]] >= 0:
        resultado.append(i)
    i = i + 1
return resultado`),
    alternative: solve(`mapa = data["mapa"]
${spread}
return [i for i, p in enumerate(data["avisos"]) if tuple(p) in distancia]`),
    mistake: solve('return [i for i, (f,c) in enumerate(data["avisos"]) if data["mapa"][f][c] == 0]'),
    commonError: "Consultar solo el contenido de cada destino acepta el primer aviso del segundo mapa aunque esté aislado.",
    explanation: "La primera alerta señala un muro. La segunda está tras ese muro y se alcanza por la fila inferior. Se devuelve [1]. En el cuadrado libre, ambos avisos señalan la misma celda y los dos se incluyen en el informe.",
    exitQuestion: "Si ambos avisos son alcanzables, ¿el orden en que llegaron indica cuál está más cerca?",
  },
  {
    id: "D14.3", title: "Minutos hasta el lugar del aviso", minutes: 9, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["D05.4", "D10.3", "D14.1"], skill: "medir-por-capas", family: "rescate", variant: "tiempo-a-pie", grade: 3, trainable: true,
    objective: "Recuperar el orden por capas cuando marcar la primera visita debe garantizar un mínimo.",
    task: `${callSite} ${onFoot} Devuelve los minutos mínimos desde el campamento, cero en el propio campamento y −1 si el destino es un muro o queda aislado. La plantilla guarda la primera distancia que encuentra, pero atiende antes la última posición añadida. Corrige el orden de atención.`,
    theory: "Si un mensaje pasa de mano en mano cada minuto, al minuto uno lo reciben todos los vecinos directos. Seguir una sola cadena hasta el final puede hacer que se anote una entrega tardía antes de ver un atajo.",
    starter: walkingTime(footSearch(fourSides, "-1")),
    tests: [example(cell(openMap, 0, 2), 2), example(cell(detour, 0, 2), 4), example(cell(cutOff, 1, 1), -1), example(cell([[0]], 0, 0), 0), hidden(cell(tallDetour, 2, 0), 4), hidden(cell(detour, 0, 1), -1), hidden(cell(clearSquare, 1, 1), 2)],
    hints: ["En el mapa libre compara la fila superior con el rodeo por abajo.", "¿Qué extremo de la fila contiene la posición que lleva más tiempo esperando?", "Coloca el muro del segundo ejemplo y comprueba que ahora sí hacen falta cuatro minutos."],
    solution: walkingTime(footSearch()),
    alternative: solve(`mapa = data["mapa"]
${spread}
return distancia.get((data["fila"], data["columna"]), -1)`),
    mistake: solve('return data["fila"] + data["columna"]'),
    commonError: "Sumar los índices predice dos minutos incluso cuando el muro obliga a bajar y volver a subir.",
    explanation: "Tras el primer minuto esperan [0, 1] y [1, 0]. Si se atiende primero a [0, 1], se anota [0, 2] con dos minutos. Si se atiende siempre a la última en llegar, la búsqueda recorre la fila inferior y fija cuatro minutos antes de mirar el atajo.",
    exitQuestion: "¿Qué propiedad de los tiempos permite conservar la primera llegada al atender por turnos?",
  },
  {
    id: "D14.4", title: "Qué aviso atender primero", minutes: 11, activityType: "PRACTICE", runtimeMode: "FUNCTION",
    requires: ["B09.6", "D14.2", "D14.3"], skill: "elegir-destino", family: "rescate", variant: "primer-minimo", grade: 3, trainable: true,
    objective: "Elegir el aviso alcanzable más cercano y conservar la prioridad de llegada al empatar.",
    task: `${alerts} Los avisos se numeran 0 y 1 en orden de llegada. Devuelve el número del aviso alcanzable que requiere menos minutos desde el campamento. En empate gana el primero. En el campamento se tarda cero. Descarta muros y destinos aislados. Si ambos quedan fuera de alcance devuelve −1.`,
    starter: solve("return -1"),
    theory: "Al comparar trenes se descartan los cancelados antes de buscar el de llegada más temprana. Si dos llegan juntos puede conservarse la primera reserva.",
    tests: [example(twoAlerts(detour, [0, 2], [1, 1]), 1), example(twoAlerts(clearSquare, [1, 0], [0, 1]), 0), example(twoAlerts(cutOff, [1, 1], [0, 0]), 1), example(twoAlerts(cutOff, [1, 1], [1, 0]), -1), hidden(twoAlerts(tallDetour, [0, 1], [2, 0]), 0), hidden(twoAlerts([[0]], [0, 0], [0, 0]), 0), hidden(twoAlerts(detour, [0, 2], [0, 1]), 0)],
    hints: ["En el primer mapa los índices de cada aviso suman dos. ¿Cuánto se tarda realmente?", "¿Qué respuestas representan tiempos que se pueden comparar?", "Invierte los dos avisos del cuadrado libre. Debe ganar el primero de la nueva lista."],
    solution: selectAlert("<"),
    alternative: solve(`mapa = data["mapa"]
${spread}
candidatos = [(distancia[tuple(p)], i) for i, p in enumerate(data["avisos"]) if tuple(p) in distancia]
return min(candidatos)[1] if candidatos else -1`),
    mistake: selectAlert("<="),
    commonError: "Cambiar de aviso al igualar el mínimo hace ganar al segundo en el cuadrado libre.",
    explanation: "En el primer mapa se tarda cuatro minutos en llegar al primer aviso y dos en llegar al segundo. En el cuadrado libre ambos tardan uno. Solo se sustituye la primera elección si aparece un tiempo válido menor.",
    exitQuestion: "Si el aviso elegido requiere subir una celda, ¿podría seguir esa misma ruta una camilla que solo avanza a la derecha o hacia abajo?",
  },
  {
    id: "D14.5", title: "Las rutas de la camilla", minutes: 10, activityType: "PRACTICE", runtimeMode: "FUNCTION",
    requires: ["D13.8", "D13.9", "D14.3"], skill: "contar-por-ultimo-paso", family: "rescate", variant: "destino-interior", grade: 3, trainable: true,
    objective: "Consultar el número de rutas de un destino concreto bajo movimientos restringidos.",
    task: `${callSite} ${stretcher} Devuelve el número de rutas desde el campamento al destino. Cuenta una ruta sin moverse en el campamento. Si el destino es un muro o no existe una ruta válida devuelve cero.`,
    starter: solve("return 0"),
    theory: "Al contar itinerarios de tren hasta una estación intermedia, lo que ocurre después de esa estación queda fuera del recuento. Dos trenes que llegan a la misma hora pueden haber seguido caminos distintos.",
    tests: [example(cell(openMap, 1, 1), 2), example(cell(openMap, 1, 2), 3), example(cell(detour, 0, 2), 0), example(cell([[0]], 0, 0), 1), hidden(cell(detour, 1, 2), 1), hidden(cell(tallDetour, 1, 0), 0), hidden(cell([[0, 0, 0], [0, 0, 0], [0, 0, 0]], 2, 2), 6)],
    hints: ["Compara los destinos de los dos primeros avisos en el mismo mapa.", "¿Qué dos entradas pueden aportar rutas a la posición que se pregunta?", "En el tercer mapa se puede llegar a pie. Comprueba si la camilla puede realizar el último paso del rodeo."],
    solution: carried("rutas[f][c]"),
    alternative: solve(`mapa = data["mapa"]
${routesBack}
return contar(data["fila"], data["columna"])`),
    mistake: carried("rutas[filas - 1][columnas - 1]"),
    commonError: "Consultar siempre la última esquina devuelve tres rutas en el primer ejemplo aunque el aviso pide una posición anterior.",
    explanation: "A [1, 1] llegan dos rutas. Para [1, 2] sirven esas dos extendidas hacia la derecha y otra que baja desde [0, 2]. En el mapa con muro se necesitaría subir para alcanzar [0, 2], así que la camilla tiene cero rutas a ese destino.",
    exitQuestion: "¿Qué se perdería al marcar un destino como terminado en cuanto llegara la primera ruta?",
  },
  {
    id: "D14.6", title: "Dónde hace falta cambiar de equipo", minutes: 8, activityType: "GUIDED", runtimeMode: "FUNCTION",
    requires: ["D13.5", "D14.1", "D14.5"], skill: "contrastar-accesos", family: "rescate", variant: "solo-a-pie", grade: 3, trainable: true,
    objective: "Distinguir las celdas alcanzables solo a pie de las que quedan fuera de ambos recorridos.",
    task: `${rescueMap} ${onFoot} ${stretcher} Señala únicamente las celdas a las que se llega a pie pero no con camilla. ${byRows} Si no hay ninguna devuelve una lista vacía. La plantilla ya calcula los minutos a pie (−1 si no se llega) y la cantidad de rutas con camilla (una en el campamento). Repara el filtro final.`,
    theory: "Para localizar casas que reciben cartas pero no paquetes se necesitan los dos registros. La ausencia de paquetes también podría corresponder a una casa que no recibe nada.",
    starter: compareAccess("rutas[f][c] == 0"),
    tests: [example(detour, [[0, 2]]), example(cutOff, []), example(tallDetour, [[2, 0]]), example(clearSquare, []), hidden([[0]], []), hidden([[0, 1, 0], [0, 0, 0], [0, 0, 0]], [[0, 2]]), hidden([[0, 0, 0], [1, 1, 0], [0, 0, 0]], [[2, 0], [2, 1]])],
    hints: ["En el primer mapa compara el muro con la celda que queda a su derecha.", "¿Cuál de las dos tablas distingue una celda aislada de otra que exige un rodeo?", "En el segundo mapa la esquina opuesta no sirve para ninguno de los dos equipos. Comprueba que queda fuera."],
    solution: compareAccess("minutos[f][c] >= 0 and rutas[f][c] == 0"),
    alternative: solve(`mapa = data
${spread}
${routesBack}
return [[f,c] for f,c in sorted(distancia) if contar(f,c) == 0]`),
    mistake: compareAccess("mapa[f][c] == 0 and rutas[f][c] == 0"),
    commonError: "Quitar solo los muros todavía incluye la esquina libre pero aislada del segundo mapa.",
    explanation: "En [0, 2] del primer mapa se registran cuatro minutos a pie y cero rutas con camilla. El muro también tiene cero rutas, pero su tiempo es −1. La esquina aislada del segundo mapa tiene los mismos dos valores que un muro.",
    exitQuestion: "¿Podría haber una ruta con camilla hasta una posición inaccesible a pie con estas reglas?",
  },
  {
    id: "D14.7", title: "El informe de la expedición", minutes: 15, activityType: "INTEGRATION", runtimeMode: "FUNCTION",
    requires: ["D13.5", "D14.3", "D14.4", "D14.5", "D14.6"], skill: "contrastar-accesos", family: "rescate", variant: "informe-final", grade: 4, trainable: false,
    objective: "Decidir por separado el acceso, la duración mínima a pie y la cantidad de rutas permitidas con camilla.",
    task: `${callSite} ${onFoot} ${stretcher} Devuelve [equipo, minutos mínimos a pie, cantidad de rutas con camilla]. Indica "camilla" si hay alguna ruta para ella y "a pie" si solo puede llegar la brigada. En el campamento cuenta una ruta sin moverse. Para un muro o un destino inaccesible devuelve ["aislado", -1, 0].`,
    theory: "Al preparar una salida, confirmar que existe transporte, consultar el menor tiempo de viaje y contar los trayectos autorizados son preguntas distintas. Dos recorridos pueden tardar lo mismo y ambos cuentan.",
    starter: solve('return ["aislado", -1, 0]'),
    tests: [example(cell(openMap, 0, 2), ["camilla", 2, 1]), example(cell(detour, 0, 2), ["a pie", 4, 0]), example(cell(cutOff, 1, 1), ["aislado", -1, 0]), example(cell([[0]], 0, 0), ["camilla", 0, 1]), example(cell(openMap, 1, 2), ["camilla", 3, 3]), example(cell(detour, 1, 2), ["camilla", 3, 1]), hidden(cell(tallDetour, 2, 0), ["a pie", 4, 0]), hidden(cell(detour, 0, 1), ["aislado", -1, 0]), hidden(cell([[0, 0, 0], [0, 0, 0], [0, 0, 0]], 2, 2), ["camilla", 4, 6]), hidden(cell([[0, 0, 0], [0, 1, 0], [0, 0, 0]], 2, 2), ["camilla", 4, 2])],
    hints: ["Compara las tres partes del informe antes y después de colocar el muro del segundo ejemplo.", "¿En qué pregunta basta conservar la primera llegada por capas y en cuál debes reunir todas las llegadas permitidas?", "Compara un destino aislado con el propio campamento. ¿En cuál existe una ruta sin moverse?"],
    solution: rescueReport("tiempo == -1"),
    alternative: solve(`mapa = data["mapa"]
${spread}
${routesBack}
${atTarget}
if (f,c) not in distancia:
    return ["aislado", -1, 0]
n = contar(f,c)
return ["camilla" if n else "a pie", distancia[f,c], n]`),
    mistake: rescueReport("cantidad == 0"),
    commonError: "Interpretar cero rutas con camilla como aislamiento pierde el rodeo de cuatro minutos del segundo mapa.",
    explanation: "En la primera fila libre bastan dos pasos y hay una ruta con camilla. Al colocar el muro, la brigada llega en cuatro minutos por abajo. La camilla no puede subir. Para el tiempo basta la primera visita por capas porque cada paso cuesta un minuto. Para contar se suman todas las llegadas desde arriba y la izquierda. Esos pasos siempre avanzan y nunca vuelven a la misma celda.",
    exitQuestion: "Si permitieras volver atrás con la camilla, ¿por qué dejaría de bastar la tabla y qué tendrías que aclarar antes de contar rutas?",
  },
];
