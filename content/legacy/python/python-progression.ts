import type { VersionContent } from "../../../prisma/editorial-revision";

type ProgressionHelp = Partial<Pick<VersionContent, "title" | "prerequisites" | "hints" | "constraints">>;

// La primera pista propone una observación. Las siguientes ayudan a comprobar
// una decisión con un caso pequeño antes de consultar la solución.
export const pythonProgressionHelp: Record<string, ProgressionHelp> = {
  "logica-dos-parametros": {
    title: "Suma dos valores de un diccionario",
    hints: [
      "solve recibe un solo argumento. Busca en data los valores que corresponden a las claves a y b.",
      "Sigue las dos asignaciones de la plantilla. ¿Qué valor tiene cada nombre justo antes de return?",
      "Si cambias solo b, ¿cambia lo que devuelve tu función? Comprueba que ambos nombres intervienen en la suma.",
    ],
  },
  "logica-imprimir-devolver": {
    hints: [
      "¿Qué número recibe quien llama a solve?",
      "Sigue por separado lo que aparece en pantalla y lo que sale por return.",
      "Con data igual a 4, compara el cálculo que se imprime con el valor que se devuelve. ¿Qué expresión debería llegar a quien llama?",
    ],
  },
  "logica-merienda": {
    hints: [
      "Distingue el precio de una unidad del importe de la compra.",
      "Si compras el doble de unidades al mismo precio, ¿qué parte del mensaje cambia?",
      "Con precio cero, comprueba el texto carácter a carácter. ¿Dónde queda el espacio y en qué momento necesitas str?",
    ],
  },
  "python-condicional": {
    hints: [
      "Escribe primero las respuestas para 17 y 18 años.",
      "Identifica qué etiqueta corresponde a una condición verdadera y cuál a una falsa.",
      "Lee tu expresión de izquierda a derecha. ¿Qué valor precede a if y cuál sigue a else cuando preguntas si ya alcanzó la mayoría de edad?",
    ],
  },
  "logica-uno-n": {
    prerequisites: ["Seguir una variable y devolver un resultado. La plantilla introduce el bucle y la lista."],
    hints: [
      "Para data igual a 3, range(1, 4) produce 1, 2 y 3. En cada vuelta numero toma uno de esos valores.",
      "La lista empieza vacía. append agrega al final el valor que recibe entre paréntesis.",
      "Sigue dos vueltas. ¿Qué cambia de una a otra y qué estás añadiendo cada vez?",
    ],
  },
  "logica-cuenta-atras": {
    prerequisites: ["Añadir valores a una lista y restar una unidad a una variable."],
    hints: [
      "Empieza con 2 y anota cada valor que debe aparecer, incluido el último.",
      "Un while repite su bloque mientras se cumpla una condición. ¿Qué valor debe cambiar en cada vuelta para poder terminar?",
      "Prueba en papel con 0. ¿En qué orden debes guardar el valor y disminuir el contador para que aparezca una sola vez?",
    ],
  },
  "logica-posicion": {
    prerequisites: ["Leer una lista y un entero a partir de dos claves de un diccionario."],
    hints: [
      "Distingue la lista numbers de la posición index.",
      "Las posiciones empiezan en cero. En [7, 3], el 7 ocupa la posición 0.",
      "Los corchetes seleccionan una posición de la lista. ¿Cuál de los dos datos indica la posición y cuál contiene los valores?",
    ],
  },
  "logica-indices": {
    hints: [
      "Traza dos vueltas con [8, 3]. Anota por separado indice y el valor que se añade.",
      "La posición avanza. ¿Qué parte del acceso permanece fija?",
      "Compara lo que recibe append en la segunda vuelta con el valor que hay en la posición 1. ¿Qué debe ir entre corchetes?",
    ],
  },
  "logica-llamadas-independientes": {
    hints: [
      "Prueba primero con [3, 0]. ¿Cuántas vueltas hace la segunda llamada?",
      "Anota el contador al entrar y al salir de cada llamada, incluso cuando no hay vueltas.",
      "¿Dónde debes crear el contador para que invertir el orden de las llamadas solo invierta sus resultados?",
    ],
  },
  "logica-conserva-regresion": {
    hints: [
      "Escribe los dos resultados esperados antes de implementar el descuento.",
      "Una aserción debe detectar que se excluye la igualdad y otra que se permiten importes negativos.",
      "Cambia temporalmente la comparación para excluir la igualdad. ¿Qué prueba falla? Restablece la regla y comprueba que ambas pasan.",
    ],
  },
  "logica-gastos-registro": {
    prerequisites: ["Recorrer fichas, sumar importes y guardar un valor en un diccionario."],
    hints: [
      "Separa el total de todos los gastos del importe que corresponde a cada categoría.",
      "Anota los subtotales al recibir casa, ocio y casa. ¿Qué valor tiene una categoría antes de su primer gasto?",
      "Al volver a casa, ¿qué subtotal debes recuperar? Comprueba que la suma de los subtotales coincide con el total.",
    ],
  },
  "python-iterador": {
    hints: [
      "Dibuja una marca delante del primer elemento. ¿Qué representa esa marca al terminar una lectura?",
      "Distingue la lista de partida de la posición que recuerda el iterador. ¿Cuál de las dos cambia?",
      "Si la segunda lectura vuelve a empezar, busca dónde se creó su iterador. ¿Es el mismo que usaste al principio?",
    ],
    constraints: ["Con [4, 7, 9], predice ambas listas si adelantas una lectura con next(recorrido) justo antes de la primera conversión. Comprueba tu predicción y retira esa lectura antes de enviar. Haz la prueba solo con una lista no vacía."],
  },
  "logica-importa-preparado": {
    constraints: [
      "El archivo reglas.py es de solo lectura. Predice qué devolvería solve(3) si transformar sumara 5 en vez de multiplicar por 4. Sigue la llamada sin editar el archivo.",
      "Usa solo los módulos del proyecto. Cada caso empieza con los archivos originales.",
    ],
    hints: [
      "Localiza quién define la regla y quién recibe el dato.",
      "En una importación, distingue el nombre del módulo sin extensión del nombre de la función que necesitas.",
      "Sigue el viaje de 3 desde main.py hasta la regla y de vuelta. Si cambia la fórmula, ¿qué línea de main.py tendrías que cambiar?",
    ],
  },
  "logica-organiza-modulos": {
    hints: [
      "Dibuja una flecha por cada llamada que sale de main.py.",
      "Anota qué tipo de dato entra y sale de cada función.",
      "Si solo cambiara la etiqueta, ¿qué archivo tocarías? Revisa si el cálculo depende del texto que se va a mostrar.",
    ],
  },
  "logica-lee-archivo": {
    constraints: [
      "datos.txt es de solo lectura. Imagina una tercera línea con el texto Mar. Predice por separado las respuestas para los índices 1 y -1 sin editar el archivo.",
      "Lee el recurso del proyecto en cada caso. Conserva los espacios que formen parte de una línea.",
    ],
    hints: [
      "El dato recibido indica una posición. ¿Dónde está el texto que vas a seleccionar?",
      "Lee el texto completo. ¿Qué separa una línea de la siguiente y qué ocurre con el último salto?",
      "Compara las posiciones 1 y -1 con dos líneas y luego con tres. Recuerda que en Python, -1 apunta a la última línea.",
    ],
  },
  "python-academia-inscribe": {
    prerequisites: ["Copiar un diccionario y comprobar si una clave existe en cada nivel."],
    hints: [
      "Dibuja dos alumnos con cursos distintos. ¿Qué diccionario contiene la nota que vas a consultar?",
      "Una copia exterior sigue compartiendo los diccionarios interiores. Identifica cuáles debes copiar antes de escribir.",
      "Prueba una inscripción nueva y luego repite otra que ya tenga nota cero. ¿Se conserva la nota y queda intacto el registro original?",
    ],
  },
  "logica-busqueda-binaria": {
    prerequisites: ["Recorrer índices con while, comparar números y reconocer una lista ordenada."],
    hints: [
      "Marca el primer y el último índice que aún podrían contener el objetivo. Si coinciden, ¿cuántos candidatos quedan?",
      "Calcula el centro con la división entera // de la suma de los dos índices entre 2. Compara el valor de esa posición con el objetivo.",
      "Si el valor central es demasiado pequeño, ¿qué posiciones puedes descartar gracias al orden? Comprueba que el centro descartado nunca vuelva a ser candidato.",
    ],
  },
  "logica-monticulo-inserta": {
    prerequisites: ["Intercambiar dos posiciones de una lista y usar la división entera //."],
  },
  "logica-k-mayores": {
    hints: [
      "Traza los candidatos para [4, 1, 5, 5] con k igual a 2.",
      "Si ya tienes dos candidatos y llega otro, ¿con cuál de los guardados lo compararías primero?",
      "¿Qué debe cumplir la raíz después de cada lectura? Comprueba por separado que conservas empates y que entregas los valores en el orden pedido.",
    ],
  },
  "logica-potencia": {
    prerequisites: ["Reconocer un exponente par con % y calcular su mitad entera con //."],
    constraints: [
      "0 ≤ base ≤ 10; 0 ≤ exponente ≤ 100; enteros con resultado ≤ 9007199254740991.",
      "Traza 3 elevado a 5. Anota producto acumulado, base y exponente antes del bucle y tras cada vuelta. ¿Qué cantidad se mantiene igual? Compruébalo también para exponente cero.",
    ],
    hints: [
      "Agrupa cinco factores iguales por parejas. ¿Qué diferencia hay con cuatro factores?",
      "Cada pareja puede representarse por una nueva base. ¿Qué ocurre con el factor que no forma pareja?",
      "Comprueba si el producto acumulado por la potencia pendiente sigue valiendo lo mismo. Si falla, revisa qué base usaste antes de reducir el exponente.",
    ],
  },
  "logica-fibonacci": {
    prerequisites: ["Seguir llamadas recursivas hasta su caso base y consultar un diccionario por clave."],
  },
  "logica-adyacencia": {
    prerequisites: ["Recorrer parejas, eliminar duplicados y ordenar números sin modificar la lista original."],
    constraints: [
      "1 ≤ n ≤ 1000; hasta 4000 aristas válidas sin bucles. Se permiten aristas duplicadas, que no duplican vecinos en la salida.",
      "Prueba con n igual a 4 y aristas [[2, 0], [0, 2], [0, 1]]. Copia cada pareja antes de llamar a solve y compara después su contenido y orden con el original. ¿Qué nodo queda aislado?",
    ],
    hints: [
      "Antes de leer las aristas, ¿cuántas posiciones debe tener la respuesta aunque no haya conexiones?",
      "Dibuja una conexión entre 2 y 0. ¿Qué ve cada extremo si después llega la pareja invertida?",
      "Compara los vecinos de 0 al recibir primero 10 y luego 2. ¿Cómo puedes eliminar repeticiones y dar orden numérico a la salida sin reordenar la entrada?",
    ],
  },
};
