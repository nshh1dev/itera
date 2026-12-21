import type { Json } from "../../../src/lib/types";

// Un contraste adicional por actividad. Las expectativas se deducen del enunciado,
// no de ejecutar la referencia. Los proyectos también comprueban el disco.
type Contrast = {
  input: Json; expected: Json; explanation: string;
  expectedFiles?: { path: string; content: string }[];
  expectedPersistence?: Exclude<Json, null>;
};

export const pythonIntermediateCases: Record<string, Contrast> = {
  "python-conjunto-seguro": {
    input: { valores: [10, 2, 10], agregar: -1, quitar: 2 }, expected: [-1, 10],
    explanation: "El valor añadido es el menor. Al retirar el 2 queda una sola aparición del 10, después de -1.",
  },
  "python-interseccion": {
    input: { a: [10, 2, -1, 2], b: [2, 10, 2, 7] }, expected: [2, 10],
    explanation: "Ambas listas contienen 2 y 10. El 2 cuenta una vez y va antes de 10 por orden numérico.",
  },
  "python-diferencia": {
    input: { disponibles: ["pan"], requeridos: ["sal", "pan", "agua", "sal"] }, expected: ["agua", "sal"],
    explanation: "Pan está disponible. Agua precede a sal aunque se pidió después, y sal solo aparece una vez.",
  },
  "python-simetrica": {
    input: { a: [9, 9, 1], b: [1, 1, -2] }, expected: [-2, 9],
    explanation: "El 1 está en ambas entradas. El 9 pertenece solo a la primera y el -2 solo a la segunda.",
  },
  "python-subconjunto": {
    input: { disponibles: ["a", "b"], requeridos: ["a", "c"] }, expected: false,
    explanation: "Encontrar a no basta: falta c, aunque ambas listas tengan la misma longitud.",
  },
  "logica-repetido": {
    input: [5, 2, 9, 2, 8], expected: true,
    explanation: "Se repite el 2 en el interior. Ni el primer valor ni el último se repiten.",
  },
  "logica-primer-unico": {
    input: "aabcb", expected: "c",
    explanation: "La b parece única hasta el último carácter. Tras contar todo el texto solo queda c con frecuencia uno.",
  },
  "logica-anagramas": {
    input: { a: "aab", b: "abb" }, expected: false,
    explanation: "Las dos palabras tienen la misma longitud y las mismas letras distintas, pero difieren las cantidades de a y b.",
  },
  "python-comprension": {
    input: [3, -2, 1, -2], expected: [9, 4, 1, 4],
    explanation: "Los cuadrados conservan la posición de cada entrada. Las dos apariciones de -2 producen dos cuatros separados.",
  },
  "python-comprension-dict": {
    input: ["Sol", "sol", "a"], expected: { Sol: 3, sol: 3, a: 1 },
    explanation: "Sol y sol tienen la misma longitud, pero son claves distintas. No se pide normalizar las palabras.",
  },
  "python-iterador": {
    input: [4, -2, 4], expected: [[4, -2, 4], []],
    explanation: "El primer recorrido conserva el orden y la repetición. El segundo ya no encuentra elementos.",
  },
  "python-map": {
    input: ["10", "-3", "10"], expected: [20, -6, 20],
    explanation: "La conversión usa todas las cifras, mantiene el signo y transforma dos veces el mismo texto.",
  },
  "python-filter": {
    input: [{ nombre: "zoe", edad: 19 }, { nombre: "luz", edad: 12 }, { nombre: "ana", edad: 31 }],
    expected: ["zoe", "ana"], explanation: "El orden de las dos personas adultas es el de entrada, no el alfabético.",
  },
  "python-clave-longitud": {
    input: ["aa", "b", "zz", "aa"], expected: ["b", "aa", "zz", "aa"],
    explanation: "Entre las palabras de dos letras se conserva el orden inicial, incluida la segunda aparición de aa.",
  },
  "python-lambda-desempate": {
    input: ["a", "ab", "zorro", "aa"], expected: ["zorro", "aa", "ab", "a"],
    explanation: "La palabra más larga precede a las demás aunque empiece por z. Para desempatar ab y aa hace falta mirar su segunda letra.",
  },
  "python-formato-decimal": {
    input: { numero: 12.375, decimales: 4 }, expected: "12.3750",
    explanation: "La precisión máxima requiere cuatro cifras decimales. El último cero forma parte del texto.",
  },
  "python-consulta-anidada": {
    input: { registro: { ana: { arte: 6 }, bea: { mate: 8, arte: 4 } }, alumno: "bea", curso: "arte" },
    expected: 4, explanation: "Se selecciona a bea y dentro de su ficha se consulta arte. Ninguna de las dos claves es la primera.",
  },
  "logica-escribe-archivo": {
    input: " Perú  ", expected: "Hola Perú  ", expectedFiles: [{ path: "resultado.txt", content: "Hola Perú  " }],
    explanation: "El sufijo conserva su tilde y los dos espacios finales tanto en el texto devuelto como en el archivo.",
  },
  "logica-guarda-recupera": {
    input: [4, -1, 4], expected: [4, -1, 4], expectedFiles: [{ path: "guardado.json", content: "[4,-1,4]" }],
    explanation: "Guardar y recuperar conserva el orden y los dos cuatros. El JSON compacto no incluye espacios.",
  },
  "logica-actualiza-persistidos": {
    input: [4, 1, 4], expected: [2, 4, 4, 1, 4], expectedFiles: [{ path: "guardado.json", content: "[2,4,4,1,4]" }],
    explanation: "El 4 que ya estaba guardado no impide registrar dos cuatros nuevos. Cada entrada ocupa una posición.",
  },
  "logica-inventario-modular": {
    input: [{ producto: "sal", cambio: 2 }, { producto: "pan", cambio: -1 }, { producto: "sal", cambio: -2 }, { producto: "pan", cambio: 4 }],
    expected: { stock: { sal: 0, pan: 4 }, rechazados: 1 },
    explanation: "No se puede retirar pan usando las existencias de sal. Agotar la sal sí es válido y su clave permanece.",
  },
  "logica-inventario-persistente": {
    input: [{ producto: "pan", cambio: -2 }, { producto: "pan", cambio: -1 }, { producto: "sal", cambio: 0 }],
    expected: { stock: { pan: 0, sal: 0 }, rechazados: 1 },
    expectedFiles: [{ path: "guardado.json", content: '{"pan":0,"sal":0}' }],
    expectedPersistence: { stock: { pan: 0, sal: 0 }, rechazados: 0 },
    explanation: "La primera retirada agota el pan y la segunda falla. Se guardan ambos ceros, pero el nuevo proceso no hereda rechazos.",
  },
  "python-inventario-valora": {
    input: [{ nombre: "arroz", cantidad: 1, precio_centimos: 90 }, { nombre: "sal", cantidad: 4, precio_centimos: 30 }],
    expected: { total_centimos: 210, productos: [{ nombre: "sal", valor_centimos: 120 }, { nombre: "arroz", valor_centimos: 90 }] },
    explanation: "La sal cuesta menos por unidad, pero sus cuatro unidades suman 120 céntimos y superan los 90 del arroz.",
  },
  "python-academia-resume": {
    input: { ana: { mate: null, arte: 40 }, bea: { mate: 80, arte: 20 } },
    expected: { medias: { ana: 40, bea: 50 }, clasificacion: ["bea", "ana"] },
    explanation: "Solo una nota cuenta para ana. La media de bea es 50 y la sitúa antes que ana pese al orden alfabético.",
  },
  "python-contactos-busca": {
    input: { agenda: { ana: { telefono: "12", correo: "a@x" }, bea: { telefono: "34", correo: "b@y" }, luz: { telefono: "21", correo: "l@Y" } }, filtros: { telefono: "2", correo: "y" } },
    expected: ["luz"], explanation: "Ana solo cumple el teléfono y bea solo el correo. Luz cumple ambas condiciones al ignorar las mayúsculas.",
  },
  "logica-agenda-operaciones": {
    input: [{ accion: "crear", titulo: "viajar" }, { accion: "crear", titulo: "andar" }, { accion: "completar", titulo: "andar" }],
    expected: [{ titulo: "viajar", hecha: false }, { titulo: "andar", hecha: true }],
    explanation: "Completar la segunda tarea no marca la primera ni cambia el orden de creación.",
  },
  "logica-agenda-almacenamiento": {
    input: [{ accion: "crear", titulo: "andar" }, { accion: "completar", titulo: "andar" }],
    expected: [{ titulo: "leer", hecha: false }, { titulo: "andar", hecha: true }],
    expectedFiles: [{ path: "guardado.json", content: '[{"titulo":"leer","hecha":false},{"titulo":"andar","hecha":true}]' }],
    expectedPersistence: [{ titulo: "leer", hecha: false }, { titulo: "andar", hecha: true }],
    explanation: "La tarea nueva se puede completar en el mismo lote. Al reabrir, leer sigue pendiente y andar está hecha.",
  },
  "logica-agenda-regresion": {
    input: [{ accion: "crear", titulo: "salir" }, { accion: "archivar", titulo: "leer" }, { accion: "crear", titulo: "andar" }],
    expected: [{ titulo: "leer", hecha: false }, { titulo: "salir", hecha: false }, { titulo: "andar", hecha: false }],
    expectedFiles: [{ path: "guardado.json", content: '[{"titulo":"leer","hecha":false},{"titulo":"salir","hecha":false},{"titulo":"andar","hecha":false}]' }],
    expectedPersistence: [{ titulo: "leer", hecha: false }, { titulo: "salir", hecha: false }, { titulo: "andar", hecha: false }],
    explanation: "Archivar es una acción desconocida. Se ignora sin completar leer ni perder lo creado antes o después.",
  },
  "python-transforma-campo": {
    input: { registro: { nombre: " Eva ", ciudad: " LIMA " }, campo: "ciudad" },
    expected: { nombre: " Eva ", ciudad: "lima" }, explanation: "La clave recibida elige ciudad. El nombre conserva sus espacios y mayúsculas.",
  },
  "python-transforma-registros": {
    input: { registros: [{ zona: " SUR ", codigo: "1_0" }], reglas: { zona: "minusculas", codigo: "numerico" } },
    expected: [{ zona: " sur ", codigo: 10 }], explanation: "lower conserva los espacios y el int nativo de Python acepta el guion bajo entre cifras.",
  },
  "logica-insercion-posicion": {
    input: { numbers: [-4, 1, 1, 8], target: 3 }, expected: 3,
    explanation: "El objetivo no está en la lista. Su posición queda después de ambos unos y antes del 8.",
  },
  "logica-ordena-registros": {
    input: [{ nombre: "ana", puntos: 2 }, { nombre: "bea", puntos: 10 }, { nombre: "ana", puntos: 2 }],
    expected: [{ nombre: "bea", puntos: 10 }, { nombre: "ana", puntos: 2 }, { nombre: "ana", puntos: 2 }],
    explanation: "Se conservan las dos fichas idénticas. Diez puntos superan a dos aunque el texto 10 empiece por uno.",
  },
  "logica-combina": {
    input: { a: [2, 10], b: [2, 3, 11, 12] }, expected: [2, 2, 3, 10, 11, 12],
    explanation: "Los doses se conservan. Después del 10 se agota la primera lista y quedan dos valores por copiar de la segunda.",
  },
  "logica-palindromo": {
    input: " abba", expected: false, explanation: "El espacio inicial participa en la comparación y no coincide con la última a.",
  },
  "logica-pareja": {
    input: { numbers: [2], target: 4 }, expected: [],
    explanation: "Solo hay una posición. No se puede usar dos veces aunque el doble del valor coincida con el objetivo.",
  },
  "logica-intervalos-suma": {
    input: { numbers: [5, -2, 3], consultas: [[1, 2], [0, 1], [1, 2]] }, expected: [1, 3, 1],
    explanation: "La consulta repetida vuelve a producir una respuesta en su posición. No se ordenan ni se eliminan consultas.",
  },
  "logica-ventana-fija": {
    input: { numbers: [-7, -1, -6], k: 1 }, expected: -1,
    explanation: "Con tamaño uno se compara cada valor por separado. El mayor está en el interior y sigue siendo negativo.",
  },
  "logica-ventana-suma": {
    input: { numbers: [2, 8, 1], target: 7 }, expected: 1,
    explanation: "El 8 supera por sí solo el objetivo. No existe una suma exacta de siete, pero sí un tramo válido de longitud uno.",
  },
  "logica-celda": {
    input: { matriz: [[1, 2, 3], [4, 5, 6]], fila: 1, columna: 2 }, expected: 6,
    explanation: "Hay que combinar los dos índices no nulos para llegar a la esquina inferior derecha.",
  },
  "logica-columnas": {
    input: [[8, -3, 0]], expected: [8, -3, 0],
    explanation: "Una sola fila puede contener varias columnas. Cada columna aporta su único valor, también la de suma cero.",
  },
  "logica-vecinos": {
    input: [[0, 1, 0], [1, 0, 1], [0, 1, 0]], expected: [[2, 0, 2], [0, 4, 0], [2, 0, 2]],
    explanation: "El centro tiene cuatro vecinos con valor uno. Las esquinas tienen dos y las celdas con uno no se cuentan a sí mismas.",
  },
  "logica-pila": {
    input: { operaciones: [["pop"], ["push", 0], ["push", 4], ["pop"], ["push", -1], ["pop"], ["pop"]] }, expected: [4, -1, 0],
    explanation: "La extracción en vacío se ignora. El -1 entra después de salir el 4 y se retira antes del cero.",
  },
  "logica-cola": {
    input: { operaciones: [["pop"], ["push", 0], ["push", 4], ["pop"], ["push", -1], ["pop"], ["pop"]] }, expected: [0, 4, -1],
    explanation: "La extracción en vacío no impide atender después. El cero llegó primero y el -1 es el último en salir.",
  },
  "logica-delimitadores": {
    input: "{[()]", expected: false,
    explanation: "El paréntesis y el corchete se cierran en orden, pero la llave inicial sigue abierta al final.",
  },
  "logica-deshacer": {
    input: { operaciones: [["sumar", 4], ["deshacer"], ["deshacer"], ["sumar", -2]] }, expected: -2,
    explanation: "La segunda petición de deshacer no tiene efecto y tampoco termina el recorrido. La suma final parte de cero.",
  },
  "logica-suma-recursiva": {
    input: [2, 0, -5], expected: -3,
    explanation: "El cero interior no termina la recursión. El último valor también contribuye a la suma.",
  },
  "logica-busqueda-recursiva": {
    input: { numbers: [-2, 1, 4, 8, 12], target: 10 }, expected: -1,
    explanation: "Se agota un intervalo interior sin encontrar 10. La ausencia no se transforma en un índice al volver de la llamada.",
  },
  "logica-une-intervalos": {
    input: [[6, 9], [1, 3], [3, 7], [12, 12]], expected: [[1, 9], [12, 12]],
    explanation: "Tras ordenar, el tramo central une los dos primeros grupos. El punto 12 sigue separado.",
  },
  "logica-segundo-maximo": {
    input: [3, 2, 1, 10], expected: 3,
    explanation: "Al llegar un máximo nuevo al final, el mayor anterior pasa a ser el segundo distinto.",
  },
  "logica-sin-repeticiones": {
    input: "a A!a", expected: 4, explanation: "El espacio y el signo cuentan. La a minúscula y la A mayúscula son distintas.",
  },
  "logica-ranking": {
    input: [10, 2, 7, 10, 2, 7, 7], expected: [7, 2, 10],
    explanation: "El 7 aparece tres veces. El 2 y el 10 aparecen dos veces cada uno y se desempatan por valor numérico.",
  },
};
