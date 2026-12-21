import type { Json } from "../../../src/lib/types";

const node = (value: number, left: Json = null, right: Json = null): Json => ({ value, left, right });
const repeatedTree = node(8, node(3, null, node(8)), node(1, node(4)));

// Un mismo árbol permite contrastar el orden de visita sin cambiar los datos.
export const pythonAdvancedCases: Record<string, { input: Json; expected: Json; explanation: string }> = {
  "logica-cuenta-nodos": {
    input: repeatedTree, expected: 5,
    explanation: "Hay una raíz, dos hijos y dos nietos. Los dos nodos con valor 8 ocupan posiciones diferentes.",
  },
  "logica-altura": {
    input: node(1, node(2, null, node(3, node(4))), node(5)), expected: 4,
    explanation: "El camino más largo cambia de dirección: 1, 2, 3, 4. Seguir solo los bordes del árbol no lo encuentra.",
  },
  "logica-preorden": {
    input: repeatedTree, expected: [8, 3, 8, 1, 4],
    explanation: "El segundo 8 termina la rama izquierda antes de visitar el 1. Se conserva aunque repita el valor de la raíz.",
  },
  "logica-niveles": {
    input: repeatedTree, expected: [8, 3, 1, 8, 4],
    explanation: "Tras la raíz se visitan ambos hijos, 3 y 1, y luego los nietos 8 y 4. El valor no decide el orden.",
  },
  "logica-arbol-busqueda": {
    input: node(10, node(4), node(15, node(8))), expected: false,
    explanation: "El 8 es menor que su padre 15, pero en la rama derecha de 10 todos los valores deben superar 10.",
  },
  "logica-ancestro": {
    input: { tree: node(7, node(9), node(0, node(6), node(2))), a: 6, b: 2 }, expected: 0,
    explanation: "Los dos objetivos están en la rama derecha de 7. Su ancestro más cercano vale cero y no representa ausencia.",
  },
  "logica-monticulo-inserta": {
    input: { heap: [2, 3, 4, 5, 6, 7, 8, 9], value: -1 }, expected: [-1, 2, 4, 3, 6, 7, 8, 9, 5],
    explanation: "El nuevo mínimo sube desde el índice 8 pasando por 3 y 1 hasta 0. Las demás ramas no cambian.",
  },
  "logica-monticulo-extrae": {
    input: [1, 2, 3, 4, 5, 6, 7], expected: { minimo: 1, heap: [2, 4, 3, 7, 5, 6] },
    explanation: "El 7 que sustituye al mínimo baja dos niveles: primero intercambia con el 2 y después con el 4.",
  },
  "logica-prioridad": {
    input: [{ id: 10, prioridad: 2 }, { id: 2, prioridad: 2 }, { id: 1, prioridad: 10 }], expected: [2, 10, 1],
    explanation: "La prioridad 2 precede a la 10. Entre las dos tareas empatadas también se comparan números, no textos.",
  },
  "logica-k-mayores": {
    input: { numbers: [5, 7, 5, 1], k: 2 }, expected: [7, 5],
    explanation: "Tras elegir el 7 queda un solo puesto. El empate entre los dos cincos no aumenta el tamaño pedido.",
  },
  "logica-actividades": {
    input: [[1, 8], [5, 7], [3, 5], [1, 3]], expected: 3,
    explanation: "Los tres tramos cortos se pueden enlazar por sus extremos. Aceptar el primero de la entrada los bloquearía.",
  },
  "logica-combina-archivos": {
    input: [1, 1, 1, 1], expected: 8,
    explanation: "Las dos primeras parejas cuestan 2 cada una y la unión final cuesta 4. Encadenar siempre el resultado anterior costaría 9.",
  },
  "logica-potencia": {
    input: { base: 7, exponente: 1 }, expected: 7,
    explanation: "Con exponente uno hay un factor de la base. El producto vacío solo corresponde al exponente cero.",
  },
  "logica-mezcla": {
    input: [10, 2, 2, -3], expected: [-3, 2, 2, 10],
    explanation: "Al mezclar [2, 10] y [-3, 2] se conservan ambos doses. Si eliges primero el 2 de la derecha, todavía debes copiar 2 y 10 de la izquierda.",
  },
  "logica-subconjuntos": {
    input: [2, 10], expected: [[], [2], [10], [2, 10]],
    explanation: "Al incorporar el 10 se copian los dos subconjuntos anteriores y se añade al final de cada copia. El 2 sigue antes que el 10.",
  },
  "logica-permutaciones": {
    input: [0, 3], expected: [[0, 3], [3, 0]],
    explanation: "Cero es un candidato válido en cualquiera de las dos posiciones. No indica que se hayan agotado las opciones.",
  },
  "logica-combinaciones": {
    input: { numbers: [6, 2, 4, 1, 3], target: 6 }, expected: [[1, 2, 3], [2, 4], [6]],
    explanation: "Hay soluciones de uno, dos y tres elementos. Se ordenan por el primer valor diferente, no por longitud.",
  },
  "logica-reinas": {
    input: 5, expected: 10,
    explanation: "Cada una de las cinco columnas admite dos soluciones con la primera reina en ella. La columna central también cuenta.",
  },
  "logica-caminos-obstaculos": {
    input: [[0, 1, 0, 0]], expected: 0,
    explanation: "En una sola fila no se puede rodear el obstáculo. Las casillas libres que hay detrás siguen siendo inaccesibles.",
  },
  "logica-monedas": {
    input: { coins: [], amount: 0 }, expected: 0,
    explanation: "El importe ya está cubierto sin usar ninguna pieza. La ausencia de denominaciones no cambia ese caso base.",
  },
  "logica-mochila": {
    input: { pesos: [2, 2, 3], valores: [4, 4, 7], capacidad: 4 }, expected: 8,
    explanation: "Los dos objetos de peso 2 son distintos y juntos valen 8. Elegir primero el de valor 7 deja una unidad inutilizable.",
  },
  "logica-subsecuencia-comun": {
    input: { a: "AbC", b: "abc" }, expected: 1,
    explanation: "Solo la b coincide en ambos textos. Convertir a minúsculas antes de comparar cambiaría los caracteres.",
  },
  "logica-adyacencia": {
    input: { n: 11, aristas: [[0, 10], [2, 0]] }, expected: [[2, 10], [], [0], [], [], [], [], [], [], [], [0]],
    explanation: "Los vecinos de 0 se ordenan por índice: 2 precede a 10. Cada nodo aislado conserva su lista vacía.",
  },
  "logica-alcanzables": {
    input: { n: 5, aristas: [[1, 3], [3, 4], [0, 2]], inicio: 4 }, expected: [1, 3, 4],
    explanation: "Desde 4 se llega a 3 y después a 1, aunque la conexión entre 1 y 3 aparezca primero. La componente de 0 queda fuera.",
  },
  "logica-distancias": {
    input: { n: 5, aristas: [[2, 3], [1, 2], [0, 1]], inicio: 0 }, expected: [0, 1, 2, 3, -1],
    explanation: "Las aristas están escritas en sentido contrario al avance por niveles. Una sola pasada en ese orden no llega a 3.",
  },
  "logica-ciclo-dirigido": {
    input: { n: 4, aristas: [[3, 1], [3, 2], [2, 0], [1, 0]] }, expected: false,
    explanation: "Dos ramas terminan en 0 y ninguna permite regresar. Una arista hacia un índice menor no demuestra un ciclo.",
  },
  "logica-dependencias": {
    input: { n: 4, dependencies: [[0, 3], [1, 2], [2, 1]] }, expected: [],
    explanation: "Las tareas 0 y 3 sí se pueden completar, pero 1 y 2 se bloquean mutuamente. No se admite un orden parcial.",
  },
  "logica-dijkstra": {
    input: { n: 4, aristas: [[0, 1, 9], [0, 3, 2], [3, 1, 3]], destino: 1 }, expected: 5,
    explanation: "El destino es 1, no el último nodo. Llegar por 3 cuesta 2 + 3, menos que la conexión directa de coste 9.",
  },
  "logica-islas": {
    input: [[1, 0, 1, 1], [1, 0, 0, 1]], expected: 2,
    explanation: "La segunda columna solo contiene agua. A su derecha hay otra isla que se pierde si solo se revisan dos columnas.",
  },
  "logica-laberinto": {
    input: [[0, 1, 0, 0], [0, 0, 0, 0]], expected: 4,
    explanation: "La meta es la última columna de la segunda fila. Bajar una vez y avanzar tres veces a la derecha cuesta cuatro movimientos.",
  },
  "logica-capacidad": {
    input: { pesos: [4, 2, 7], dias: 1 }, expected: 13,
    explanation: "En un solo día hay que cargar los tres paquetes. La suma completa es una capacidad posible y también la mínima.",
  },
  "logica-edicion": {
    input: { a: "ab", b: "ba" }, expected: 2,
    explanation: "No hay una operación de intercambio. Se necesitan dos sustituciones o una eliminación y una inserción.",
  },
  "logica-subsecuencia-creciente": {
    input: [1, 3, 4, 2], expected: 3,
    explanation: "La mejor subsecuencia termina en 4. Si se obliga a terminar en el último 2 solo se alcanza longitud dos.",
  },
  "logica-planifica-tareas": {
    input: { duraciones: [4, 0, 0, 2], dependencias: [[0, 3], [1, 2], [2, 1]] }, expected: -1,
    explanation: "Aunque 0 y 3 terminan en seis unidades, las tareas 1 y 2 forman un ciclo. Una duración nula no elimina un requisito.",
  },
};
