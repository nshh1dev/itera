# Auditoría de lógica en Python

**Alcance:** revisión individual de los 32 ejercicios de Iniciación y comprobaciones
automáticas de los 224 ejercicios de las fuentes. En los otros niveles se revisaron
además ocho problemas concretos de evaluación. La publicación en una instalación
es un [paso separado](recorrido-python.md#preparación-y-activación).

## Cómo repetir la revisión

Desde la raíz, sin base de datos ni servicios:

```sh
npm run content:audit -- --python
node --import tsx --test tests/python-*audit.test.ts tests/concept-validation.test.ts
```

El primer comando valida el catálogo compuesto y señala dónde revisar ayudas y
modalidad. Cuenta las listas de errores idénticas dentro de cada nivel después de
quitar duplicados con las pistas, como en el taller. Un aviso no implica por sí
solo que deba cambiar la modalidad. El segundo contrasta referencias, plantillas
y errores escritos para las pruebas. Solo se usa código fijo del repositorio.

| Nivel | Ejercicios | Ejemplos | Ocultos | Sin errores comunes | Con lista repetida |
| --- | ---: | ---: | ---: | ---: | ---: |
| Iniciación | 32 | 49 | 57 | 0 | 0 |
| Principiante | 74 | 148 | 177 | 13 | 39 |
| Intermedio | 82 | 164 | 195 | 9 | 31 |
| Avanzado | 36 | 72 | 129 | 4 | 13 |

## Criterios de las fichas

Puntuación editorial de la versión revisada, sobre 100: objetivo y razonamiento
(15), progresión (10), enunciado (10), teoría (10), ejemplos (10), plantilla (5),
pistas (5), errores comunes (5), evaluación (20) y explicación (10). Se parte del
máximo y se anotan las reservas en cada fila. Los códigos descuentan puntos según
el aspecto que requiere más evidencia o una mejora:

- **R** (−5, razonamiento): la tarea o la plantilla da ya la decisión principal.
- **P** (−5, progresión): aparece una notación nueva que conviene practicar aparte.
- **E** (−5, ejemplos): falta contraste visible para una confusión relevante.
- **H** (−5, pistas): la última ayuda da la expresión o la instrucción decisiva.
- **V** (−10, evaluación): la salida puede ser correcta sin demostrar una acción
  solicitada, por ejemplo predecir antes de ejecutar.
- **S** (−5, solución): conviene añadir una traza o un contraejemplo.

90–100: excelente; 80–89: adecuado; 70–79: mejorable; 60–69: revisar; menos
de 60: rediseñar. Una respuesta que contradiga el resultado exigido y supere
todos los casos tiene prioridad sobre la puntuación. Las notas no miden el
aprendizaje de personas reales ni se usan para conceder progreso.

## Iniciación: 32 fichas en orden de ruta

La última columna propone una comprobación oral o una variante sin mostrar la
solución. Permite comprobar si el alumno puede aplicar la idea fuera del ejemplo.

| Paso | Nota y reservas | Evidencia y límite de la evaluación | Pregunta de transferencia |
| --- | --- | --- | --- |
| 01 · Muestra un saludo | 90 R E | El texto está dado; se compara puntuación, pero solo hay una salida. | ¿Qué comillas aparecen en pantalla y cuáles solo en el código? |
| 02 · Escribe dos líneas | 85 R V | El orden es observable; una única impresión con salto también puede producirlo. | ¿Qué cambia si inviertes las dos instrucciones? |
| 03 · Orden del mensaje | 85 V H | La plantilla desordena tres etapas. Se valida la secuencia final, no qué líneas moviste. | ¿Qué imprimiría el programa antes de arreglarlo? |
| 04 · Texto y cálculo | 90 R S | La consigna especifica las comillas y se comprueba el cálculo de la primera línea. | Si sustituyes un sumando, ¿qué línea calcula algo? |
| 05 · Guarda un nombre | 90 R S | Se comprueba la consulta de una variable. Conviene trazar un segundo nombre. | ¿Qué línea cambiarías para saludar a otra persona? |
| 06 · Guarda una cantidad | 90 R H | La asignación está preparada; imprimir el literal no acredita el uso de la variable. | ¿Qué verás si cambias solo el valor asignado? |
| 07 · Actualiza puntos | 90 R H | Se exige que la actualización dependa del valor anterior. | ¿Qué pasa tras aplicar dos incrementos seguidos? |
| 08 · Intercambia valores | 90 P H | La auxiliar conserva el valor que se sobrescribe. Es el primer seguimiento de tres nombres. | ¿En qué línea se pierde un dato si no haces la copia? |
| 09 · Suma cantidades | 90 H S | Se comprueba la influencia de dos cantidades en la suma. | ¿Qué cambia al poner comillas a los dos números? |
| 10 · Calcula el cambio | 90 H S | La resta exige distinguir lo pagado del precio. | ¿Qué resultado esperas al pagar justo? |
| 11 · Precio por unidades | 90 H S | El producto debe utilizar dos cantidades. | Si se duplican las unidades, ¿qué parte del cálculo sigue igual? |
| 12 · Paréntesis | 90 R H | La suma debe alimentar la multiplicación; se admite una variable intermedia. | ¿Qué calcula primero la expresión sin corregir? |
| 13 · Equivalencia constante | 85 R V | Se rechaza el total escrito directamente. El análisis comprueba la multiplicación, no la convención de mayúsculas. | ¿Qué dato cambia con el pedido y cuál con el tamaño de caja? |
| 14 · Lee un nombre | 90 E H | Se contrasta un nombre compuesto con mayúsculas internas; los ejemplos visibles son simples. | ¿Qué parte del saludo debe mantenerse exactamente como llegó? |
| 15 · Lee y duplica | 90 R E | La conversión viene hecha. También se prueban negativos. | ¿Qué produce multiplicar un texto por dos? |
| 16 · Suma dos entradas | 90 R E | La plantilla concatena. Se contrasta la suma con entradas de distinto signo. | ¿Por qué convertir el resultado de unir los textos sería tarde? |
| 17 · Mensaje de destino | 90 E H | Se exige conservar los espacios interiores incluso si hay varios seguidos. | ¿Por qué separar y volver a unir las palabras podría alterar la respuesta? |
| 18 · Texto decimal | 85 P R H | Primera conversión con `float`. La plantilla solo lee; la consigna ya nombra la operación. | ¿Por qué puede aparecer `.0` si el resultado representa una cantidad entera? |
| 19 · Número y texto | 90 R H | Se comprueban la suma y la concatenación, no solo las dos líneas de salida. | ¿Qué decide el significado de `+`? |
| 20 · Booleano | 85 P R H | Se distingue el valor lógico de su texto. La conversión a minúsculas está preparada. | ¿Cambiar cómo imprimes el valor lo convierte en otro tipo? |
| 21 · Igualdad | 85 R E H | Se prueban enteros distintos en ambos órdenes; `>=` ya no basta. | ¿Qué comparación conserva su resultado al intercambiar los dos números? |
| 22 · Alcanza el mínimo | 90 E H | Se prueban importes inferior, igual y superior. Los ejemplos solo muestran los dos primeros. | ¿Qué importa más para distinguir `>` de `>=`: pagar de más o pagar justo? |
| 23 · Devuelve un valor | 85 P R H | Primer cambio de programa a función. Imprimir no entrega un valor a quien llama. | ¿Quién proporciona `data` y quién recibe el resultado? |
| 24 · Transforma un parámetro | 90 R E | La plantilla ya devuelve el argumento; hay que transformar también cero y negativos. | ¿Con qué número sumar dos y duplicar darían lo mismo? |
| 25 · Dos valores en un diccionario | 80 P R V | Se suministran los accesos. Hay un parámetro con dos claves, aunque el título diga «dos parámetros». | ¿Cuántos argumentos recibe `solve`? ¿Cómo localizarías un tercer campo? |
| 26 · Imprimir y devolver | 90 R H | La plantilla muestra el cálculo correcto pero devuelve cero. | ¿Por qué ver el número en la consola no demuestra que se devolvió? |
| 27 · Predice valores | 85 R V | El retorno distingue el orden de operaciones, pero no registra una predicción previa. | Antes de ejecutar, ¿en qué paso podría aparecer un cero? |
| 28 · Tabla de valores | 85 P V | Se comparan los tres estados en un texto, no cómo se guardaron. | ¿Qué información perderías si conservaras solo el valor final? |
| 29 · Minutos a segundos | 90 R H | El cero y la unidad separan multiplicar de sumar una cantidad fija. | ¿Cómo convertirías ahora horas en minutos? |
| 30 · Perímetro | 95 H | Las medidas desiguales distinguen el contorno del área. | Si solo crece la base en una unidad, ¿cuánto aumenta el perímetro? |
| 31 · Presupuesto | 90 R H | Corregir la plantilla exige aislar el coste fijo. Se incluye una compra sin unidades. | ¿Cómo detectarías un envío cobrado dos veces? |
| 32 · Merienda | 95 E | El cierre exige cálculo y mensaje. Se comprueban por separado precio cero y cantidad cero. | ¿En qué momento convertirías a texto si hubiera que sumar un recargo? |

## Casos de contraste y seguimiento

Las [regresiones de lógica](../tests/python-logic-audit.test.ts) reproducen doce
errores que superaban los casos anteriores. Cuatro corresponden a Iniciación
(14, 17, 21 y 32). En los otros niveles se comprueba:

- **Principiante:** que el primer candidato pueda ser el máximo, que el acceso
  respete las ocho combinaciones de permisos y bloqueo, y que se pare en el
  primer centinela aunque haya más.
- **Intermedio:** que la unión se ordene numéricamente, que los extremos puedan
  estar en el interior, que un palíndromo se compruebe más allá del primer par
  y que una búsqueda encuentre posiciones interiores del intervalo original.
- **Avanzado:** que el conteo de caminos admita tanto más filas que columnas
  como más columnas que filas.

**Siguiente revisión:** los 74 ejercicios de Principiante. Priorizar las trece
ayudas ausentes, los recorridos donde devolver la entrada reproduce la salida y
los ejercicios de aserciones donde solo se observa el retorno. Contrastar las
modalidades de parámetro exterior y pruebas de límites con sus plantillas.
En Iniciación, comprobar con el [protocolo de principiantes](beginner-validation.md)
si se entiende la transición a `solve(data)` y si las pistas se retiran a tiempo.
