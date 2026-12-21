import type { VersionContent } from "../../../prisma/editorial-revision";

type PreviousFields = Partial<Pick<VersionContent, "title" | "prerequisites" | "hints" | "constraints" | "prerequisiteSlugs">>;

// Solo los campos revisados después de la auditoría de Avanzado.
const previous: Record<string, PreviousFields> = {
  "logica-dos-parametros": {
    title: "Calcula con dos parámetros",
    prerequisites: ["Consultar claves de un diccionario", "Sumar números", "Utilizar variables y return"],
    hints: ["Esta vez necesitas ambos valores, no solo el primero.", "La plantilla ya da nombre a cada número; combina esos nombres con el operador de suma.", "Comprueba qué valor falta en la expresión actual de return y úsalo para completar el cálculo."],
  },
  "logica-imprimir-devolver": {
    hints: ["Lo que aparece en pantalla no es el retorno.", "El cálculo ya es data + 1.", "Devuelve data + 1 en lugar de devolver cero."],
  },
  "logica-merienda": {
    hints: ["Separa el cálculo numérico de la construcción del texto.", "Guarda el coste antes de convertirlo en texto.", "Multiplica unidades por precio y convierte ese total en texto al construir el mensaje."],
  },
  "python-condicional": {
    hints: ["La mayoría de edad incluye 18.", "La condición va entre las dos respuestas.", "Devuelve 'adulto' if data >= 18 else 'menor'."],
  },
  "logica-uno-n": {
    prerequisites: ["Recorridos con for", "Añadir elementos a una lista", "Comparaciones de números"],
    hints: ["numero cambia automáticamente en cada vuelta.", "Añade el número de la vuelta actual, no siempre cero.", "Conserva la operación de añadir de la plantilla y sustituye su argumento por numero."],
  },
  "logica-cuenta-atras": {
    prerequisites: ["Añadir a una lista y actualizar el contador de un bucle."],
    hints: ["El cero debe incluirse.", "El contador disminuye después de añadir cada valor.", "Repite mientras el contador sea mayor o igual a cero."],
  },
  "logica-posicion": {
    prerequisites: ["Consultar las claves de un diccionario y reconocer el primer índice de una lista."],
    hints: ["La posición no es el valor que contiene.", "Accede primero a numbers y luego a index.", "Devuelve numbers[index]."],
  },
  "logica-indices": {
    hints: ["indice ya avanza de cero a la última posición válida.", "Añade el valor en esa posición, no la posición misma.", "Cambia data[0] por data[indice] en la llamada a append."],
  },
  "logica-llamadas-independientes": {
    hints: ["El contador pertenece a la llamada.", "Inicialízalo dentro de la auxiliar.", "Llama dos veces a contar y devuelve ambos retornos."],
  },
  "logica-conserva-regresion": {
    hints: ["Una regresión protege un error ya corregido.", "Incluye el límite y evita resultados negativos.", "Aplica max(0, total - 2) cuando total >= limite."],
  },
  "logica-gastos-registro": {
    prerequisites: ["Recorrer fichas y acumular importes por clave en un diccionario."],
    hints: ["Mantén total y un total por categoría.", "Inicializa cada categoría al verla por primera vez.", "Suma cada importe tanto al total como a su categoría."],
  },
  "python-iterador": {
    hints: ["La segunda lista usa el mismo objeto de recorrido.", "La primera materialización lo agota.", "Crea recorrido una sola vez y llama list(recorrido) dos veces."],
    constraints: ["Para comprobar el consumo, prueba a leer un elemento con next antes del primer recorrido de una lista no vacía. Predice qué queda y retira esa lectura antes de enviar."],
  },
  "logica-importa-preparado": {
    constraints: ["Hasta 100 elementos; enteros entre -1000 y 1000 salvo límites más específicos.", "No instales paquetes. Los recursos públicos no contienen respuestas de casos oficiales.", "El disco del sandbox no es la base de datos de Itera ni el disco del servidor web."],
    hints: ["El módulo ya contiene la operación.", "Importa el nombre transformar, no el archivo como un número.", "Devuelve transformar(data) desde main."],
  },
  "logica-organiza-modulos": {
    hints: ["Cada archivo tiene una responsabilidad.", "Pasa el número de reglas a formato.", "Devuelve etiqueta(cuadrado(data))."],
  },
  "logica-lee-archivo": {
    constraints: ["Hasta 100 elementos; enteros entre -1000 y 1000 salvo límites más específicos.", "No instales paquetes. Los recursos públicos no contienen respuestas de casos oficiales.", "El disco del sandbox no es la base de datos de Itera ni el disco del servidor web."],
    hints: ["Abre datos.txt dentro de solve.", "Separa las líneas y elimina el salto final.", "Consulta el índice recibido después de leer; en Python, -1 apunta a la última línea."],
  },
  "python-academia-inscribe": {
    prerequisites: ["Copiar diccionarios anidados y crear una clave solo si falta."],
    hints: ["Un curso existente nunca debe perder su nota.", "Copia cada nivel y crea solamente las claves ausentes.", "Usa setdefault para el alumno y después para el curso."],
  },
  "logica-busqueda-binaria": {
    prerequisites: ["Recorrer posiciones con while", "Calcular un punto medio entero", "Descartar una mitad de una lista ordenada", "Límites inclusivos e intervalo vacío"],
    hints: ["Usa while izquierda <= derecha para incluir el último candidato. Calcula el centro dentro del bucle.", "Devuelve centro si numeros[centro] coincide con objetivo; no devuelvas el valor guardado en esa posición.", "Si el valor central es menor, izquierda = centro + 1; en caso contrario, derecha = centro - 1. return -1 va después del bucle."],
    prerequisiteSlugs: ["logica-filtra-lista", "logica-busqueda-lineal"],
  },
  "logica-monticulo-inserta": {
    prerequisites: ["Calcular el índice del padre en una lista e intercambiar dos posiciones."],
  },
  "logica-k-mayores": {
    hints: ["Solo necesitas conservar k candidatos.", "Si hay más de k, elimina el menor de los candidatos.", "Mantén un montículo mínimo y ordena sus k elementos al final."],
  },
  "logica-potencia": {
    prerequisites: ["Bucles", "Notación binaria"],
    constraints: ["0 ≤ base ≤ 10; 0 ≤ exponente ≤ 100; enteros con resultado ≤ 9007199254740991."],
    hints: ["Un exponente par reduce el problema a la mitad.", "Eleva la base al cuadrado mientras reduces el exponente.", "Cuando el exponente es impar, acumula un factor de la base."],
    prerequisiteSlugs: ["logica-busqueda-recursiva"],
  },
  "logica-fibonacci": {
    prerequisites: ["Recursión", "Diccionarios"],
    prerequisiteSlugs: ["python-lambda-desempate"],
  },
  "logica-adyacencia": {
    prerequisites: ["Listas", "Conjuntos"],
    constraints: ["1 ≤ n ≤ 1000; hasta 4000 aristas válidas sin bucles. Se permiten aristas duplicadas, que no duplican vecinos en la salida."],
    hints: ["Crea una lista por cada nodo.", "Cada arista afecta a los dos extremos.", "Usa un conjunto para evitar vecinos repetidos."],
    prerequisiteSlugs: ["logica-busqueda-recursiva", "logica-ventana-suma"],
  },
  "python-contactos-crea": {
    prerequisiteSlugs: ["python-lista-registros", "logica-recupera-elementos"],
  },
  "logica-pila": {
    prerequisiteSlugs: ["logica-conserva-regresion", "logica-filtra-lista"],
  },
  "logica-une-intervalos": {
    prerequisiteSlugs: ["logica-ventana-suma", "logica-busqueda-recursiva"],
  },
};

export function beforePythonProgression(slug: string, content: VersionContent): VersionContent {
  return previous[slug] ? { ...content, ...previous[slug] } : content;
}
