export const pythonBeginnerHelp: Record<string, { prerequisites?: string[]; commonErrors?: string[]; constraints?: string[] }> = {
  "logica-elige-mensaje": {
    commonErrors: ["Incluir el cero entre los positivos.", "Cambiar el mensaje de fuera del bloque y dejar intacto el del caso positivo."],
  },
  "logica-signo": {
    commonErrors: ["Usar solo dos etiquetas y clasificar el cero como negativo.", "Incluir la igualdad en una comparación y dejar el último bloque sin casos."],
  },
  "logica-mayor-tres": {
    prerequisites: ["Leer varias claves de un diccionario y comparar enteros."],
    commonErrors: ["Partir de cero aunque los tres números puedan ser negativos.", "Devolver el segundo valor en cuanto supera al primero sin examinar el tercero."],
  },
  "logica-dos-requisitos": {
    commonErrors: ["Aceptar un número que cumple solo una de las dos condiciones.", "Descartar el cero antes de calcular sus restos."],
  },
  "logica-alternativas": {
    commonErrors: ["Aplicar el bloqueo solo a quien tiene entrada.", "Rechazar a quien tiene tanto invitación como entrada aunque no esté bloqueado."],
  },
  "logica-tarifa": {
    prerequisites: ["Ordenar condiciones con if y elif y devolver números."],
    commonErrors: ["Mantener la tarifa gratuita a los seis años.", "Comprobar primero si la edad es menor de 18 y cobrar también a menores de seis."],
  },
  "python-condicional": {
    prerequisites: ["Elegir entre dos textos con if y else."], constraints: [],
  },
  "logica-uno-n": {
    commonErrors: ["Añadir el límite en todas las vueltas en lugar del número actual.", "Añadir un cero cuando el intervalo no tiene elementos."],
  },
  "logica-cuenta-atras": {
    prerequisites: ["Añadir a una lista y actualizar el contador de un bucle."],
    commonErrors: ["Restar antes de guardar el primer número.", "Parar al llegar a cero sin incluirlo en la lista."],
  },
  "logica-suma-uno-n": {
    prerequisites: ["Seguir el avance de un contador y actualizar una variable."],
    commonErrors: ["Reiniciar la suma dentro del bucle.", "Devolver el contador en lugar del total acumulado."],
  },
  "logica-tabla": {
    prerequisites: ["Multiplicar enteros y recorrer un intervalo con for."],
    commonErrors: ["Usar los factores de cero a nueve.", "Multiplicar cada resultado por el siguiente factor en vez de partir siempre del dato recibido."],
  },
  "logica-multiplos": {
    prerequisites: ["Comprobar la divisibilidad con % y contar dentro de un bucle."],
    commonErrors: ["Contar también el cero como parte del intervalo.", "Sumar los múltiplos encontrados en vez de contar cuántos hay."],
  },
  "logica-bucle-roto": {
    prerequisites: ["Seguir un while con contador y acumulador."],
    commonErrors: ["Corregir la suma pero seguir saltando los números pares.", "Mover el avance fuera del bucle y dejar la condición siempre cierta."],
  },
  "python-centinela": {
    prerequisites: ["Recorrer valores con for y añadirlos a una lista."], constraints: [],
  },
  "python-omite-negativos": {
    prerequisites: ["Comparar con cero y distinguir una vuelta del recorrido completo."], constraints: [],
  },
  "logica-posicion": {
    prerequisites: ["Consultar las claves de un diccionario y reconocer el primer índice de una lista."],
    commonErrors: ["Restar uno a una posición que ya empieza en cero.", "Devolver la posición en lugar del número guardado en ella."],
  },
  "logica-indices": {
    constraints: ["Conserva el bucle de la plantilla. La salida por sí sola no demuestra que hayas recorrido la lista. Para comprobarlo a mano, anota el índice, el valor leído y la lista parcial en cada vuelta para [8, 3, 8]."],
    commonErrors: ["Usar siempre el primer índice aunque avance el contador.", "Copiar los índices en vez de los valores que señalan."],
  },
  "logica-suma-lista": {
    commonErrors: ["Sumar solo los números positivos.", "Eliminar valores repetidos antes de calcular el total."],
  },
  "logica-maximo": {
    commonErrors: ["Introducir el cero como candidato aunque no esté en la lista.", "Sustituir el candidato cuando llega un número menor."],
  },
  "logica-cuenta-condicion": {
    prerequisites: ["Combinar un recorrido, una comparación y un contador."],
    commonErrors: ["Sumar cada valor positivo en vez de sumar una unidad.", "Contar solo una vez varias apariciones del mismo positivo."],
  },
  "logica-longitud-texto": {
    prerequisites: ["Distinguir un texto de una lista de palabras."],
    commonErrors: ["Quitar los espacios antes de medir.", "Confundir el último índice con el número de caracteres."],
  },
  "logica-minusculas": {
    commonErrors: ["Ignorar el texto nuevo que devuelve lower().", "Quitar espacios o signos cuando solo se pide cambiar las letras."],
  },
  "logica-vocales": {
    commonErrors: ["Buscar solo letras minúsculas en el texto original.", "Quitar las tildes antes de contar y convertir una vocal excluida en una válida."],
  },
  "logica-invierte": {
    commonErrors: ["Añadir la letra al final y reconstruir el mismo texto.", "Invertir las palabras completas en lugar de los caracteres."],
  },
  "logica-elimina-caracter": {
    prerequisites: ["Comparar caracteres y construir un texto durante un recorrido."],
    commonErrors: ["Borrar solo la primera coincidencia.", "Descartar también los caracteres situados entre dos coincidencias."],
  },
  "logica-palabras": {
    prerequisites: ["Distinguir espacios de letras y actualizar un contador."],
    commonErrors: ["Contar una palabra vacía por cada espacio adicional.", "Contar palabras distintas en vez de todas sus apariciones."],
  },
  "python-ordena-numeros": {
    prerequisites: ["Leer una lista con repeticiones y devolver un diccionario."], constraints: [],
  },
  "python-recorta": {
    prerequisites: ["Numerar las posiciones de una lista desde cero."], constraints: [],
  },
  "python-une-palabras": {
    prerequisites: ["Distinguir palabras, espacios y saltos de línea."], constraints: [],
  },
  "python-desempaqueta": {
    prerequisites: ["Intercambiar dos valores sin perder el primero."], constraints: [],
  },
  "python-enumera": {
    prerequisites: ["Recorrer una lista y separar los dos valores de una pareja."], constraints: [],
  },
  "python-empareja": {
    prerequisites: ["Relacionar posiciones de dos listas y construir parejas."], constraints: [],
  },
  "python-retorno-multiple": {
    prerequisites: ["Devolver un valor desde una función y desempaquetar una pareja."], constraints: [],
  },
  "logica-ficha-producto": {
    prerequisites: ["Distinguir una clave de diccionario de su valor."],
    commonErrors: ["Devolver el nombre del producto en vez del precio.", "Usar precio como nombre de variable cuando es una clave de texto."],
  },
  "logica-ficha-resultado": {
    prerequisites: ["Consultar dos campos de una ficha y calcular un producto."],
    commonErrors: ["Guardar el precio unitario como total.", "Devolver solo el importe y perder el número de unidades."],
  },
  "logica-opcional": {
    commonErrors: ["Sustituir también una cantidad de cero por el valor de respaldo.", "Consultar la clave directamente antes de comprobar si existe."],
  },
  "logica-variable-local": {
    prerequisites: ["Definir una auxiliar y reconocer su parámetro."],
    commonErrors: ["Incrementar el valor fijo local en todas las llamadas.", "Calcular el incremento sin devolverlo desde la auxiliar."],
  },
  "logica-parametro-exterior": {
    prerequisites: ["Distinguir el argumento de una llamada del parámetro de la auxiliar."],
    commonErrors: ["Duplicar el valor exterior en vez del argumento.", "Devolver el doble en ambos lugares y perder el valor exterior."],
  },
  "logica-llamadas-independientes": {
    prerequisites: ["Llamar dos veces a una auxiliar y seguir un contador local."],
    constraints: ["Con [2, 3], anota cuánto vale el contador al entrar y al salir de cada llamada. Devolver la entrada da los mismos valores, pero no permite observar el reinicio."],
    commonErrors: ["Empezar la segunda llamada con el total de la primera.", "Reiniciar el contador en cada vuelta en lugar de en cada llamada."],
  },
  "logica-sin-estado-global": {
    prerequisites: ["Pasar dos argumentos a una función dentro de un recorrido."],
    commonErrors: ["Aplicar cada tasa al resultado anterior.", "Usar para todas las llamadas la primera tasa de la lista."],
  },
  "logica-encadena-retornos": {
    prerequisites: ["Guardar el retorno de una función y pasarlo a otra."],
    commonErrors: ["Sumar el embalaje al precio de cada unidad.", "Imprimir el subtotal en lugar de entregarlo a la segunda función."],
  },
  "logica-dos-nombres-lista": {
    prerequisites: ["Asignar una lista a un nombre y modificarla con append."],
    commonErrors: ["Crear una copia cuando se quiere compartir la lista.", "Guardar el retorno de append como si fuera la lista modificada."],
  },
  "logica-reasigna-o-muta": {
    prerequisites: ["Reconocer dos nombres que apuntan a la misma lista."],
    commonErrors: ["Vaciar la lista compartida antes de añadir el dato.", "Reasignar también el nombre original y perder los valores de partida."],
  },
  "logica-copia-plana": {
    prerequisites: ["Distinguir entre reasignar un nombre y modificar una lista."],
    commonErrors: ["Dar otro nombre a la lista sin copiarla.", "Hacer la copia después de añadir el elemento al original."],
  },
  "logica-conserva-entrada": {
    prerequisites: ["Crear una lista independiente y recorrer la de partida."],
    commonErrors: ["Cambiar cada posición de la entrada antes de guardar el original.", "Acumular el incremento de las vueltas anteriores."],
  },
  "logica-registro-compartido": {
    prerequisites: ["Actualizar un campo de diccionario y reconocer un alias."],
    commonErrors: ["Modificar una copia y esperar que cambie la ficha original.", "Aplicar el cambio dos veces, una por cada nombre."],
  },
  "python-identidad": {
    prerequisites: ["Distinguir un alias de una copia y comparar listas por contenido."], constraints: [],
  },
  "python-opcional-seguro": {
    prerequisites: ["Reconocer None y seguir dos llamadas que modifican listas."], constraints: [],
  },
  "python-actualiza-diccionario": {
    prerequisites: ["Copiar una colección y consultar un diccionario por clave."], constraints: [],
  },
  "python-borra-clave": {
    prerequisites: ["Copiar un diccionario y comprobar si contiene una clave."], constraints: [],
  },
  "python-recorre-pares": {
    prerequisites: ["Ordenar claves y desempaquetar parejas de clave y valor."], constraints: [],
  },
  "python-lista-registros": {
    prerequisites: ["Recorrer una lista y consultar un campo en cada diccionario."], constraints: [],
  },
  "logica-valida-divisor": {
    prerequisites: ["Distinguir dividendo y divisor y devolver None."],
    commonErrors: ["Dividir antes de comprobar el divisor.", "Rechazar un total de cero aunque el divisor sea válido."],
  },
  "logica-valido-cero-ausente": {
    prerequisites: ["Distinguir None de cero y ordenar varias condiciones."],
    commonErrors: ["Comparar None con un número antes de comprobar la ausencia.", "Clasificar cero como inválido junto con los negativos."],
  },
  "logica-localiza-error": {
    prerequisites: ["Relacionar la longitud de una lista y sus posiciones válidas."],
    commonErrors: ["Aceptar un índice igual a la longitud.", "Permitir que un índice negativo consulte desde el final aunque el contrato lo prohíba."],
  },
  "logica-captura-conversion": {
    prerequisites: ["Recorrer caracteres, quitar espacios exteriores y convertir a entero."],
    commonErrors: ["Aceptar decimales tras convertir primero a float.", "Dar por válido un signo sin ninguna cifra detrás."],
  },
  "logica-error-dominio": {
    prerequisites: ["Lanzar y capturar ValueError en una llamada a una auxiliar."],
    commonErrors: ["Rechazar también la edad cero.", "Dejar que la excepción interrumpa solve en vez de devolver su mensaje."],
  },
  "logica-recupera-elementos": {
    prerequisites: ["Validar un texto numérico y capturar un error de conversión."],
    commonErrors: ["Capturar el error fuera del bucle y perder los textos posteriores.", "Añadir un cero a la lista por cada texto rechazado."],
  },
  "logica-asercion-normal": {
    prerequisites: ["Llamar a una función y comparar su retorno con un resultado previsto."],
    constraints: ["Cambia provisionalmente la expectativa de tu aserción y comprueba que falla. Restáurala antes de enviar."],
    commonErrors: ["Comparar la función consigo misma sin fijar el resultado esperado.", "Devolver siempre el resultado del ejemplo usado en la aserción."],
  },
  "logica-pruebas-limites": {
    prerequisites: ["Escribir una aserción y buscar el mayor de una lista no vacía."],
    constraints: ["Ejecuta las aserciones una a una sobre la plantilla inicial. Anota qué devuelve cada llamada antes de corregirla y vuelve a probar las tres después."],
    commonErrors: ["Inventar un máximo de cero para la lista vacía.", "Probar solo números positivos y ocultar el fallo del candidato inicial."],
  },
  "logica-reproduce-fallo": {
    prerequisites: ["Contar con una condición y comparar el resultado con una predicción."],
    constraints: ["Reduce la entrada hasta que quitar otro elemento oculte el fallo. Compara el resultado de esa prueba antes y después de corregir el contador."],
    commonErrors: ["Elegir un ejemplo sin ceros que ya pasa antes de corregir el contador.", "Contar valores positivos distintos en vez de posiciones positivas."],
  },
  "logica-conserva-regresion": {
    prerequisites: ["Probar una condición justo en su límite y conservar una aserción."],
    constraints: ["Comprueba si alguna aserción falla al excluir temporalmente la igualdad. Recupera la comparación correcta antes de enviar."],
    commonErrors: ["Probar solo importes por encima del límite.", "Restar el descuento completo aunque deje el importe en negativo."],
  },
  "logica-factorial": {
    prerequisites: ["Actualizar un producto en cada vuelta de un bucle."],
    commonErrors: ["Empezar el producto en cero.", "Multiplicar también por cero al recorrer los factores en orden descendente."],
  },
  "logica-fizzbuzz": {
    prerequisites: ["Combinar condiciones de divisibilidad y construir una lista."],
    commonErrors: ["Resolver el caso de tres antes de comprobar si también es múltiplo de cinco.", "Añadir dos textos separados para un solo número."],
  },
  "logica-mediciones": {
    prerequisites: ["Combinar suma, conteo y máximo y reconocer la ausencia de datos."],
  },
  "logica-carrito": {
    prerequisites: ["Sumar productos de precio y cantidad y calcular porcentajes."],
    commonErrors: ["Descontar solo sobre el último artículo.", "Truncar los decimales del descuento al dividir con //."],
  },
  "logica-notas": {
    prerequisites: ["Contar por condición y calcular una media sin dividir entre cero."],
    commonErrors: ["Dividir el total entre el número de aprobados.", "Usar cero como media de una clase sin notas."],
  },
  "logica-saldo": {
    prerequisites: ["Actualizar un saldo y llevar un contador de rechazos."],
    commonErrors: ["Descontar el movimiento rechazado antes de procesar el siguiente.", "Rechazar una retirada que deja el saldo exactamente a cero."],
  },
  "logica-gastos-registro": {
    prerequisites: ["Recorrer fichas y acumular importes por clave en un diccionario."],
    commonErrors: ["Reemplazar el acumulado de la categoría con el último gasto.", "Omitir una categoría presente porque su único gasto vale cero."],
  },
  "logica-gastos-validacion": {
    prerequisites: ["Sumar gastos por categoría, omitir una vuelta con continue y escribir aserciones."],
    commonErrors: ["Contar dos rechazos cuando un solo movimiento falla en importe y categoría.", "Interrumpir todo el recorrido tras encontrar un gasto inválido."],
  },
};
