// Ayudas que acompañan a la variante Python, sin cambiar la ruta compartida.
export const pythonAdvancedHelp: Record<string, {
  prerequisites?: string[]; commonErrors?: string[]; hints?: string[]; constraints?: string[];
}> = {
  "logica-cuenta-nodos": {
    constraints: ["Hasta 100 nodos y profundidad máxima 50. Se admiten valores repetidos y el árbol vacío."],
    prerequisites: ["Definir un caso base recursivo y distinguir un diccionario de None."],
    hints: [
      "Compara un árbol vacío con una hoja de valor cero. ¿Cuál de los dos tiene una raíz?",
      "Piensa qué cantidad debería devolver cada hijo, incluso si falta.",
      "Dibuja una raíz con dos hojas iguales. Al reunir las respuestas de los hijos, ¿qué nodo queda por contar?",
    ],
    commonErrors: ["Usar el valor del nodo para decidir si existe y perder los ceros.", "Contar valores distintos en lugar de contar posiciones del árbol."],
  },
  "logica-arbol-busqueda": {
    hints: [
      "Un nodo puede estar bien colocado respecto a su padre y mal respecto a un antepasado.",
      "Anota el intervalo permitido en cada paso. Al bajar a la izquierda, el valor actual sustituye al límite superior.",
      "Al bajar a la derecha cambia el límite inferior. ¿Cuál de los dos límites anteriores debes conservar en cada rama?",
    ],
  },
  "logica-ancestro": {
    constraints: ["De 1 a 100 nodos con valores únicos y profundidad máxima 50. Los dos objetivos existen y pueden coincidir."],
    prerequisites: ["Recorrer ambas ramas de un árbol y devolver un candidato desde una llamada recursiva."],
    commonErrors: ["Elegir la rama por el valor numérico en un árbol que no es de búsqueda.", "Seguir bajando al encontrar un objetivo que ya es antecesor del otro."],
  },
  "logica-monticulo-inserta": {
    constraints: ["Montículo mínimo válido de hasta 100 enteros antes de insertar. Solo se modifica el camino desde el nuevo elemento hacia la raíz."],
    prerequisites: ["Calcular el índice del padre en una lista e intercambiar dos posiciones."],
    commonErrors: ["Ordenar toda la lista y cambiar ramas ajenas a la inserción.", "Comparar una sola vez con el padre aunque el nuevo valor deba seguir subiendo."],
  },
  "logica-monticulo-extrae": {
    constraints: ["Montículo mínimo válido de hasta 100 enteros. En empate entre hijos se elige el izquierdo."],
    prerequisites: ["Reconocer la raíz de un montículo mínimo y localizar sus hijos por índice."],
    commonErrors: ["Escoger el hijo derecho cuando ambos tienen el mismo valor.", "Dar por terminada la reparación después del primer intercambio."],
  },
  "logica-prioridad": {
    constraints: ["Hasta 100 tareas con identificadores enteros únicos y prioridades enteras que pueden repetirse."],
    prerequisites: ["Ordenar fichas por dos claves numéricas."],
    commonErrors: ["Mantener el orden de llegada entre tareas empatadas.", "Convertir los identificadores a texto antes de compararlos."],
  },
  "logica-k-mayores": {
    constraints: ["Hasta 1000 enteros, con posibles repeticiones. Se admite cualquier k desde cero hasta la longitud de la lista."],
    prerequisites: ["Insertar en un montículo mínimo y retirar su raíz."],
    commonErrors: ["Incluir a todos los empatados en el límite y devolver más de k valores.", "Tomar el tramo final con índice -k sin tratar el caso k igual a cero."],
  },
  "logica-combina-archivos": {
    constraints: ["Hasta 100 tamaños enteros entre 0 y 1000. No se necesitan archivos reales."],
    prerequisites: ["Extraer mínimos y volver a insertar un valor en un montículo."],
    commonErrors: ["Sumar solo el tamaño final y olvidar las combinaciones previas.", "Combinar siempre el último resultado con el siguiente archivo sin comparar de nuevo los tamaños."],
  },
  "logica-potencia": {
    commonErrors: ["Elevar la base al cuadrado antes de usar el factor pendiente de un exponente impar.", "Iniciar el producto en cero y perder también el caso de exponente cero."],
  },
  "logica-mezcla": {
    commonErrors: ["Volver a dividir una lista de un elemento sin reducir el problema.", "Terminar al agotar una mitad sin copiar lo que queda en la otra."],
  },
  "logica-subconjuntos": {
    constraints: ["Hasta 10 enteros distintos en orden ascendente. Se incluye el subconjunto vacío."],
    prerequisites: ["Copiar listas y distinguir entre recorrer una colección y ampliarla."],
    commonErrors: ["Modificar los subconjuntos previos al añadirles el nuevo elemento.", "Agrupar el resultado por tamaño en lugar de conservar el orden de construcción."],
  },
  "logica-combinaciones": {
    constraints: ["Hasta 15 enteros positivos distintos, sin orden garantizado. El objetivo está entre 0 y 100."],
    prerequisites: ["Explorar decisiones recursivas, deshacer la última elección y ordenar listas de números."],
    commonErrors: ["Volver a ofrecer el mismo elemento en la llamada siguiente.", "Detener la búsqueda al encontrar la primera suma válida."],
  },
  "logica-reinas": {
    constraints: ["Tablero cuadrado de lado entero entre 1 y 8. Las posiciones simétricas cuentan por separado."],
    prerequisites: ["Guardar posiciones ocupadas en conjuntos y deshacer decisiones al volver de una llamada."],
    commonErrors: ["Comprobar solo una de las dos direcciones diagonales.", "Dejar una columna marcada al probar otra rama de la búsqueda."],
  },
  "logica-fibonacci": {
    hints: [
      "Dibuja las llamadas para F(4). ¿Cuántas veces aparece F(2)?",
      "Usa un diccionario compartido por las llamadas de esta ejecución. ¿Qué índices conoces antes de empezar?",
      "Anota cuándo calculas cada suma y cuándo lees un resultado guardado. Al volver a pedir F(2) ya no deberías sumarlo de nuevo.",
    ],
  },
  "logica-escalera": {
    hints: [
      "Escribe todas las formas de subir tres escalones. Agrúpalas por el tamaño del último paso.",
      "Si quitas el último paso de cada grupo, ¿a qué escalón había llegado cada recorrido?",
      "Antes de avanzar, comprueba cuántas formas hay de llegar a cero y a uno. ¿Por qué la primera cantidad difiere de F(0)?",
    ],
  },
  "logica-caminos-obstaculos": {
    constraints: ["De 1 a 15 filas y de 1 a 15 columnas. Solo se permiten movimientos a la derecha o hacia abajo por celdas libres."],
    prerequisites: ["Recorrer una matriz por filas y reutilizar resultados de posiciones anteriores."],
    commonErrors: ["Conservar en un obstáculo el número de caminos que llegaba desde arriba.", "Suponer que toda celda libre del borde es alcanzable aunque haya un bloqueo anterior."],
  },
  "logica-monedas": {
    hints: [
      "Con monedas de 1, 3 y 4, compara dos formas de reunir 6. ¿Conviene empezar por 4?",
      "Guarda la mejor cantidad de piezas para cada importe menor. Distingue los importes imposibles del importe cero.",
      "Supón que conoces la última moneda. ¿Qué importe queda y cuántas piezas necesitas añadir a su mejor solución?",
    ],
    commonErrors: ["Elegir siempre la moneda mayor aunque otra combinación necesite menos piezas.", "Rechazar una lista de monedas vacía antes de comprobar si el importe es cero."],
  },
  "logica-mochila": {
    hints: [
      "Para cada capacidad compara el mejor valor sin el objeto actual y el mejor valor al incluirlo.",
      "Al incluirlo, consulta qué podías conseguir con la capacidad restante antes de procesar este objeto. Si pesa cero, esa capacidad no cambia.",
      "Prueba con un solo objeto de peso 1 y capacidad 2. ¿En qué sentido debes recorrer la tabla para no elegirlo dos veces?",
    ],
  },
  "logica-subsecuencia-comun": {
    hints: [
      "Compara prefijos de ambos textos. ¿Qué longitud común puedes obtener si uno está vacío?",
      "Si sus últimos caracteres coinciden, piensa qué solución puedes alargar al incluirlos.",
      "Si difieren, prueba a omitir el último carácter de un texto o del otro. ¿Qué dos resultados debes comparar?",
    ],
  },
  "logica-ciclo-dirigido": {
    constraints: ["De 0 a 100 nodos. Se admiten lazos, pero no aristas repetidas."],
    prerequisites: ["Construir listas de vecinos y distinguir llamadas recursivas activas de llamadas terminadas."],
    commonErrors: ["Interpretar cualquier visita previa como un ciclo.", "Explorar solo la componente del primer nodo."],
  },
  "logica-dependencias": {
    hints: [
      "Cuenta cuántos requisitos le faltan a cada tarea. ¿Cuáles puedes empezar?",
      "Al terminar una tarea, revisa solo las que dependían de ella. Una recién liberada puede tener un número menor que las que ya esperaban.",
      "Prueba con tres tareas y la única dependencia de 0 a 1. ¿Cuál eliges después de 0? ¿Cómo detectarías que quedaron tareas bloqueadas?",
    ],
    commonErrors: ["Añadir al final las tareas recién disponibles sin revisar su prioridad.", "Devolver las tareas procesadas aunque un ciclo impida completar las restantes."],
  },
  "logica-dijkstra": {
    hints: [
      "Empieza con coste cero en el origen y sin ruta conocida a los demás nodos.",
      "Entre los nodos pendientes con coste conocido, elige el de menor coste. ¿Por qué los pesos positivos permiten darlo por definitivo?",
      "Para cada vecino compara su coste anotado con el de llegar pasando por el nodo elegido. ¿Cuándo merece la pena reemplazarlo?",
    ],
    commonErrors: ["Dar por definitivo el primer coste que se encuentra para el destino.", "Devolver la distancia al último índice aunque se haya pedido otro nodo."],
  },
  "logica-islas": {
    prerequisites: ["Visitar vecinos ortogonales de una matriz y recordar las posiciones ya exploradas."],
    commonErrors: ["Unir tierras que solo se tocan en diagonal.", "Usar el número de filas como límite de las columnas y dejar parte de la cuadrícula sin explorar."],
  },
  "logica-laberinto": {
    prerequisites: ["Calcular distancias por niveles y validar coordenadas antes de consultar una celda."],
    commonErrors: ["Contar la celda inicial como un movimiento.", "Explorar solo hacia abajo y a la derecha aunque el camino requiera retroceder."],
  },
  "logica-capacidad": {
    prerequisites: ["Acotar una búsqueda binaria y simular una carga en el orden recibido."],
    commonErrors: ["Reordenar los paquetes para aprovechar huecos de carga.", "Tomar el peso medio diario como capacidad suficiente sin comprobar los cortes posibles."],
  },
  "logica-edicion": {
    prerequisites: ["Comparar prefijos de dos textos y guardar el coste de decisiones anteriores."],
    commonErrors: ["Contar el intercambio de dos letras como una sola operación.", "Contar diferencias por posición sin considerar inserciones ni eliminaciones."],
  },
  "logica-subsecuencia-creciente": {
    prerequisites: ["Comparar posiciones anteriores y mantener una longitud por posición."],
    commonErrors: ["Aceptar dos valores iguales seguidos en una secuencia estrictamente creciente.", "Devolver la longitud que termina en el último elemento sin comparar las demás."],
  },
  "logica-planifica-tareas": {
    constraints: ["Hasta 100 tareas de duración entera no negativa. No hay límite de tareas simultáneas."],
    prerequisites: ["Ordenar tareas por dependencias y reconocer cuándo un ciclo impide terminar."],
    hints: [
      "Dos requisitos duran 3 y 5 y empiezan a la vez. ¿Cuándo puede empezar la tarea que espera a ambos?",
      "Al terminar un requisito, actualiza la hora más temprana de inicio de sus sucesoras. Cuenta también cuántos requisitos quedan.",
      "Distingue la hora de inicio de la de fin. Si se agotan las tareas disponibles, ¿cómo compruebas que terminaste todas?",
    ],
    commonErrors: ["Sumar las duraciones de requisitos que pueden ejecutarse en paralelo.", "Ignorar un ciclo porque solo afecta a tareas de duración cero."],
  },
};
