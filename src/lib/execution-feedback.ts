export function executionFeedback(status: string, error = "") {
  if (status === "timeout") return "El programa tardó demasiado. Revisa si un bucle termina y si puedes evitar trabajo repetido.";
  if (status === "assertion") return "Una aserción de tus pruebas propias falló. Revisa su entrada, el resultado obtenido y el esperado.";
  if (/ZeroDivisionError/.test(error)) return "El divisor vale cero. Antes de dividir o calcular un resto, comprueba qué debería pasar con ese valor.";
  if (/IndexError/.test(error)) return "La posición queda fuera de la secuencia. Una lista con tres elementos termina en el índice 2. Comprueba también si está vacía.";
  if (/KeyError/.test(error)) return "Falta una clave en el diccionario. Comprueba su escritura y si la entrada permite que falte. Una clave con valor cero sí existe.";
  if (/ValueError/.test(error)) return "El valor no sirve para esa operación. Por ejemplo, int('3.5') falla porque el texto incluye decimales. Revisa el dato antes de convertirlo.";
  if (/TypeError/.test(error)) return "Revisa los tipos y argumentos. Por ejemplo, '2' + 3 mezcla texto y número. Decide si quieres unir texto o sumar cantidades.";
  if (/RecursionError/.test(error)) return "Hay demasiadas llamadas pendientes. Sigue dos llamadas y comprueba si el problema se acerca al caso base.";
  if (/FileNotFoundError/.test(error)) return "No se encuentra el archivo. Comprueba el nombre, la carpeta y si ya lo creaste en esta ejecución.";
  if (/SyntaxError|IndentationError|TabError/.test(error)) return "Hay un problema de sintaxis. Revisa la línea indicada, los signos y la sangría.";
  if (/NameError|ReferenceError/.test(error)) return "No se reconoce un nombre. Comprueba cómo lo escribiste y si tiene un valor antes de usarlo.";
  if (/error TS\d+/.test(error)) return "TypeScript no pudo compilar el programa. Revisa los tipos y la línea indicada antes de volver a ejecutar.";
  if (status === "runtime") return "El programa se detuvo antes de terminar. Revisa el detalle del error y los datos de este ejemplo.";
  return "Compara el resultado esperado con el obtenido y sigue los valores paso a paso.";
}
