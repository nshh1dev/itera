export const pythonIntermediateHelp: Record<string, { prerequisites?: string[]; commonErrors?: string[]; constraints?: string[] }> = {
  "python-conjunto-seguro": {
    prerequisites: ["Distinguir valores de posiciones y ordenar una lista."], constraints: [],
  },
  "python-union": {
    prerequisites: ["Crear conjuntos a partir de listas y ordenar sus elementos."], constraints: [],
  },
  "python-interseccion": {
    prerequisites: ["Comprobar pertenencia y distinguir un conjunto de una lista con repeticiones."], constraints: [],
  },
  "python-diferencia": {
    prerequisites: ["Reconocer qué elementos comparten dos conjuntos."], constraints: [],
  },
  "python-simetrica": {
    prerequisites: ["Calcular la diferencia de dos conjuntos en cada sentido."], constraints: [],
  },
  "python-subconjunto": {
    prerequisites: ["Distinguir pertenencia de un elemento y comparación de dos conjuntos."], constraints: [],
  },
  "logica-repetido": {
    prerequisites: ["Recorrer una lista y consultar un conjunto de valores ya vistos."],
    commonErrors: ["Añadir cada valor antes de preguntar si ya estaba.", "Comparar solo posiciones consecutivas en una lista sin ordenar."],
  },
  "logica-deduplica": {
    commonErrors: ["Devolver el conjunto sin conservar el orden de llegada.", "Eliminar todas las apariciones de un valor repetido, incluida la primera."],
  },
  "logica-frecuencias": {
    commonErrors: ["Intentar aumentar el contador de una letra que aún no tiene clave.", "Reiniciar el contador cada vez que reaparece la letra."],
  },
  "logica-primer-unico": {
    prerequisites: ["Contar apariciones por letra y recorrer un texto en su orden original."],
    commonErrors: ["Elegir una letra antes de saber si vuelve a aparecer.", "Buscar la primera por orden alfabético y no por su posición en el texto."],
  },
  "logica-anagramas": {
    commonErrors: ["Comparar solo las letras distintas y la longitud.", "Quitar espacios y pasar a minúsculas en una sola de las dos entradas."],
  },
  "python-crea-grupo": {
    prerequisites: ["Copiar una lista y consultar una clave que puede faltar."], constraints: [],
  },
  "logica-agrupa-registros": {
    prerequisites: ["Leer fichas y mantener una lista por clave en un diccionario."],
    commonErrors: ["Reemplazar la lista cuando se repite la categoría.", "Compartir una sola lista entre todas las categorías."],
  },
  "python-comprension": {
    prerequisites: ["Construir una lista con for y calcular el cuadrado de un entero."], constraints: [],
  },
  "python-comprension-filtro": {
    prerequisites: ["Crear una lista por comprensión y comparar caracteres en minúsculas."], constraints: [],
  },
  "python-comprension-condicional": {
    prerequisites: ["Distinguir una expresión condicional de un filtro."], constraints: [],
  },
  "python-comprension-dict": {
    prerequisites: ["Asociar claves a valores y calcular la longitud de un texto."], constraints: [],
  },
  "python-iterador": {
    prerequisites: ["Recorrer una lista y guardar los elementos que se han leído."],
    constraints: ["Para comprobar el consumo, prueba a leer un elemento con next antes del primer recorrido de una lista no vacía. Predice qué queda y retira esa lectura antes de enviar."],
  },
  "python-generador": {
    prerequisites: ["Comprender el consumo de un iterador y sumar una secuencia."], constraints: [],
  },
  "python-map": {
    prerequisites: ["Definir una función de un argumento y convertir texto a entero."], constraints: [],
  },
  "python-filter": {
    prerequisites: ["Devolver un booleano desde una función y consultar campos de una ficha."], constraints: [],
  },
  "python-agrega": {
    prerequisites: ["Calcular extremos de una lista y distinguir None de cero."], constraints: [],
  },
  "python-clave-longitud": {
    prerequisites: ["Ordenar con sorted y calcular la longitud de una palabra."], constraints: [],
  },
  "python-lambda-desempate": {
    prerequisites: ["Ordenar por una clave y construir una pareja de criterios."], constraints: [],
  },
  "python-formato-decimal": {
    prerequisites: ["Distinguir un número decimal de su representación como texto."], constraints: [],
  },
  "python-consulta-anidada": {
    prerequisites: ["Consultar claves opcionales y distinguir una nota de cero de una nota ausente."], constraints: [],
  },
  "logica-inventario": {
    prerequisites: ["Acumular cambios de signo distinto en un diccionario por producto."],
    commonErrors: ["Rechazar un movimiento que deja saldo negativo en este modelo.", "Borrar el producto cuando la suma de sus cambios llega a cero."],
  },
  "logica-importa-preparado": {
    prerequisites: ["Llamar a una función con un argumento y devolver su resultado."],
    commonErrors: ["Incluir la extensión .py al escribir el nombre del módulo.", "Copiar la fórmula y dejar sin uso la función preparada."],
  },
  "logica-extrae-modulo": {
    prerequisites: ["Importar una función de otro archivo del proyecto."],
    commonErrors: ["Cambiar la firma de cuadrado sin adaptar la llamada.", "Definir la función solo dentro de solve y no ofrecerla desde reglas.py."],
  },
  "logica-separa-reglas-io": {
    prerequisites: ["Definir una función de dos parámetros y construir un mensaje con un número."],
    commonErrors: ["Sumar el coste fijo una vez por unidad.", "Devolver el mensaje desde la regla de cálculo y volver a añadir la etiqueta en main.py."],
  },
  "logica-repara-importacion": {
    prerequisites: ["Identificar el módulo y el nombre que ofrece una función."],
    commonErrors: ["Buscar otro archivo cuando solo falla el nombre importado.", "Aplicar el incremento al argumento antes de calcular el cuadrado."],
  },
  "logica-organiza-modulos": {
    prerequisites: ["Encadenar funciones importadas y separar un cálculo de su presentación."],
    commonErrors: ["Pasar un texto ya formateado a la función numérica.", "Etiquetar el valor de entrada en vez del resultado del cálculo."],
  },
  "logica-lee-archivo": {
    prerequisites: ["Seleccionar una posición de una lista y distinguir texto de salto de línea."],
    commonErrors: ["Devolver la línea con su salto final.", "Tratar el índice -1 como ausencia en vez de consultar la última línea."],
  },
  "logica-escribe-archivo": {
    prerequisites: ["Leer un archivo de texto y concatenar sin quitar espacios."],
    commonErrors: ["Modificar el recurso de entrada en lugar de crear el archivo de salida.", "Añadir un salto de línea al escribir el mensaje."],
  },
  "logica-valida-json": {
    prerequisites: ["Leer un recurso, comprobar el tipo de un dato y validar límites."],
    commonErrors: ["Aceptar un booleano como límite por ser también una instancia de int.", "Tratar una configuración inválida como si fuera una cantidad fuera de rango."],
  },
  "logica-guarda-recupera": {
    prerequisites: ["Abrir y cerrar archivos y distinguir un valor de su representación JSON."],
    commonErrors: ["Escribir la representación de Python en vez del JSON compacto.", "Devolver la lista de entrada sin volver a abrir el archivo."],
  },
  "logica-recupera-archivo-invalido": {
    prerequisites: ["Cargar JSON y capturar excepciones específicas."],
    commonErrors: ["Capturar solo la ausencia del archivo y dejar sin tratar el contenido roto.", "Usar el valor de respaldo también cuando la lectura es válida."],
  },
  "logica-actualiza-persistidos": {
    prerequisites: ["Leer una lista desde JSON y guardar una versión actualizada."],
    commonErrors: ["Abrir en escritura antes de recuperar los registros previos.", "Añadir la lista nueva como un único elemento anidado."],
  },
  "logica-inventario-modular": {
    prerequisites: ["Separar reglas por módulo y validar movimientos sobre un saldo."],
    commonErrors: ["Compensar la falta de un producto con existencias de otro.", "Aplicar primero la retirada y dejar el saldo negativo al rechazarla."],
  },
  "logica-inventario-persistente": {
    prerequisites: ["Aplicar movimientos por producto y recuperar un diccionario desde un archivo."],
    commonErrors: ["Cargar siempre el recurso inicial aunque ya exista una instantánea.", "Guardar los rechazos del lote junto con las existencias y volver a contarlos al reabrir."],
  },
  "python-inventario-valora": {
    prerequisites: ["Multiplicar cantidades por precios en céntimos y ordenar con dos criterios."], constraints: [],
  },
  "python-academia-inscribe": {
    prerequisites: ["Copiar diccionarios anidados y crear una clave solo si falta."], constraints: [],
  },
  "python-academia-califica": {
    prerequisites: ["Distinguir inscripción de nota y validar un intervalo cerrado."], constraints: [],
  },
  "python-academia-resume": {
    prerequisites: ["Calcular medias sin incluir ausencias y ordenar con desempate."], constraints: [],
  },
  "python-contactos-crea": {
    prerequisites: ["Normalizar un texto y comprobar si ya existe una clave."], constraints: [],
  },
  "python-contactos-edita": {
    prerequisites: ["Copiar fichas y distinguir texto vacío de un valor ausente."], constraints: [],
  },
  "python-contactos-borra": {
    prerequisites: ["Normalizar un nombre y retirar una clave opcional de una copia."], constraints: [],
  },
  "python-contactos-busca": {
    prerequisites: ["Combinar condiciones y buscar fragmentos de texto en campos opcionales."], constraints: [],
  },
  "logica-agenda-operaciones": {
    prerequisites: ["Procesar comandos en orden y actualizar campos de una lista de fichas."],
    commonErrors: ["Marcar todas las tareas al completar una sola.", "Crear una tarea al intentar completar un título inexistente."],
  },
  "logica-agenda-almacenamiento": {
    prerequisites: ["Aplicar comandos a tareas existentes y guardar una lista en JSON."],
    commonErrors: ["Procesar el lote nuevo sobre una lista vacía en vez de las tareas cargadas.", "Guardar antes de aplicar el último comando."],
  },
  "logica-agenda-regresion": {
    prerequisites: ["Recuperar tareas en otro proceso y comprobar cambios con aserciones."],
    commonErrors: ["Alternar el estado cada vez que se pide completar la misma tarea.", "Probar solo la regla en memoria y no verificar las tareas al reabrir."],
  },
  "python-transforma-campo": {
    prerequisites: ["Copiar una ficha y consultar una clave indicada por una variable."], constraints: [],
  },
  "python-transforma-registros": {
    prerequisites: ["Elegir una operación por campo y capturar ValueError en una conversión."], constraints: [],
  },
  "logica-busqueda-binaria": {
    commonErrors: ["Mantener el centro ya descartado y repetir el mismo intervalo.", "Devolver el valor encontrado en lugar de su índice."],
  },
  "logica-insercion-posicion": {
    prerequisites: ["Acotar una búsqueda en una lista ordenada."],
    commonErrors: ["Parar en cualquier coincidencia aunque haya otra igual a la izquierda.", "Devolver -1 si falta el objetivo, en vez de localizar su hueco."],
  },
  "logica-ordena-registros": {
    prerequisites: ["Leer claves de una ficha y ordenar con un criterio secundario."],
    commonErrors: ["Invertir a la vez el orden de los puntos y el de los nombres.", "Usar el nombre como clave única y perder fichas repetidas."],
  },
  "logica-palindromo": {
    prerequisites: ["Comparar caracteres por posición y avanzar desde dos extremos."],
    commonErrors: ["Aceptar el texto en cuanto coincide el primer par.", "Quitar espacios o cambiar mayúsculas antes de comparar."],
  },
  "logica-intervalos-suma": {
    prerequisites: ["Construir sumas de prefijos empezando por el prefijo vacío."],
    commonErrors: ["Restar también el primer valor del intervalo.", "Ordenar las consultas y no recuperar el orden de sus respuestas."],
  },
  "logica-celda": {
    prerequisites: ["Acceder por índice al elemento de una lista y reconocer listas anidadas."],
    commonErrors: ["Intercambiar la fila y la columna.", "Elegir una fila completa y olvidar la segunda consulta."],
  },
  "logica-columnas": {
    prerequisites: ["Localizar celdas por coordenadas y acumular sumas."],
    commonErrors: ["Crear tantos acumuladores como filas en vez de columnas.", "Consultar la primera fila antes de comprobar si la matriz está vacía."],
  },
  "logica-diagonales": {
    prerequisites: ["Recorrer las filas de una matriz cuadrada y calcular un índice desde el final."],
    commonErrors: ["Invertir la diagonal principal para obtener la secundaria.", "Excluir el centro de una de las dos diagonales cuando el tamaño es impar."],
  },
  "logica-vecinos": {
    prerequisites: ["Validar límites de filas y columnas antes de consultar una celda."],
    commonErrors: ["Contar también a los vecinos diagonales.", "Permitir un índice negativo y conectar por error los extremos de la matriz."],
  },
  "logica-copia-anidada": {
    prerequisites: ["Distinguir una copia de un alias y localizar celdas en una matriz."],
    commonErrors: ["Copiar solo la lista exterior y escribir en una fila compartida.", "Reutilizar la misma fila nueva para todas las posiciones."],
  },
  "logica-delimitadores": {
    commonErrors: ["Comparar solo cantidades sin revisar el orden de cierre.", "Aceptar el texto al terminar aunque queden aperturas pendientes."],
  },
  "logica-deshacer": {
    prerequisites: ["Guardar estados en una pila y retirar primero el último."],
    commonErrors: ["Guardar el valor después de modificarlo y restaurar el mismo estado.", "Detener los comandos cuando ya no queda nada por deshacer."],
  },
  "logica-busqueda-recursiva": {
    prerequisites: ["Reducir un intervalo de búsqueda y definir un caso base recursivo."],
    commonErrors: ["Devolver una posición relativa a la mitad derecha como índice original.", "Sumar un desplazamiento al resultado de ausencia."],
  },
  "logica-une-intervalos": {
    prerequisites: ["Ordenar parejas por su inicio y mantener un extremo acumulado."],
    commonErrors: ["Separar dos intervalos que comparten un extremo.", "Acortar un tramo al procesar otro contenido dentro de él."],
  },
  "logica-segundo-maximo": {
    prerequisites: ["Actualizar un máximo y distinguir un valor ausente de cero."],
    commonErrors: ["Aceptar otra aparición del máximo como segundo valor.", "Perder el máximo anterior al encontrar uno mayor."],
  },
  "logica-suma-maxima": {
    prerequisites: ["Comparar sumas de tramos consecutivos y trabajar con negativos."],
    commonErrors: ["Elegir una suma vacía de cero cuando todos los valores son negativos.", "Devolver el mejor tramo que termina en la última posición y olvidar los anteriores."],
  },
  "logica-sin-repeticiones": {
    prerequisites: ["Mantener una ventana y recordar la última posición de cada carácter."],
    commonErrors: ["Mover el inicio hacia atrás al encontrar una repetición fuera de la ventana.", "Contar caracteres distintos de todo el texto sin exigir continuidad."],
  },
  "logica-ranking": {
    prerequisites: ["Calcular frecuencias y ordenar por dos criterios con sentidos distintos."],
    commonErrors: ["Desempatar según el orden de aparición.", "Comparar los números como textos y colocar 10 antes que 2 en un empate."],
  },
};
