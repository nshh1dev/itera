# Histórico · Auditoría de las 224 actividades de Python

Las fichas y puntuaciones recogen el estado anterior a la
[revisión de la progresión](progresion-python.md), que incluye los cambios
en las ayudas y el contraste de los cinco ejercicios mejorables.

**Alcance:** revisión individual de las 224 actividades de los cuatro niveles.
El catálogo pasa de 977 a 1.099 casos: conserva los 433 ejemplos públicos y
añade 122 casos ocultos. Para la edición de lógica de 295 actividades, consulta
el [recorrido actual](recorrido-python.md) y la [auditoría vigente](educational-validation.md#revisión-del-catálogo).

## Cómo repetir la revisión

Desde la raíz, sin base de datos ni servicios. En una instalación nueva,
después de `npm ci`, ejecuta `npx prisma generate` para generar el cliente que
importa el catálogo. Si ya lo generaste con el build, pasa directamente a la
auditoría.

```sh
npm run content:audit -- --legacy
node --import tsx --test tests/legacy/python-*audit.test.ts tests/execution/concept-validation.test.ts
```

El primer comando valida el catálogo compuesto y señala dónde revisar ayudas y
modalidad. Cuenta las listas de errores idénticas dentro de cada nivel después de
quitar duplicados con las pistas, como en el taller. Un aviso no implica por sí
solo que deba cambiar la modalidad. El segundo contrasta referencias, plantillas
y errores escritos para las pruebas. Solo se usa código fijo del repositorio.

| Nivel | Ejercicios | Ejemplos | Ocultos | Sin errores comunes | Con lista repetida |
| --- | ---: | ---: | ---: | ---: | ---: |
| Iniciación | 32 | 49 | 57 | 0 | 0 |
| Principiante | 74 | 148 | 200 | 0 | 0 |
| Intermedio | 82 | 164 | 246 | 0 | 0 |
| Avanzado | 36 | 72 | 163 | 0 | 0 |
| Total | 224 | 433 | 666 | 0 | 0 |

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

| Nivel | Excelente | Adecuado | Mejorable | Menos de 70 |
| --- | ---: | ---: | ---: | ---: |
| Iniciación | 22 | 10 | 0 | 0 |
| Principiante | 35 | 39 | 0 | 0 |
| Intermedio | 35 | 44 | 3 | 0 |
| Avanzado | 19 | 15 | 2 | 0 |
| Total | 111 | 108 | 5 | 0 |

Los cinco pasos con mayor margen de mejora son 124, 134, 139, 201 y 213.
En los tres primeros, pedir una segunda ejecución cambiando el consumo del
iterador, la regla importada o el archivo de entrada. En los otros dos, seguir
las variables de la potencia y comparar la lista de aristas antes y después.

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

## Principiante: 74 fichas en orden de ruta

Los pasos siguen la numeración del catálogo. La marca **+** identifica los 23
ejercicios con un caso oculto nuevo en esta fase. Para cada uno, una respuesta
incorrecta fija pasa todos los casos de la entrega anterior y falla en el nuevo.
Las [pruebas del nivel](../tests/legacy/python-beginner-audit.test.ts) también ejecutan
las referencias, las plantillas y un error representativo por ejercicio.

### Decisiones y bucles

| Paso | Nota y reservas | Evidencia y límite de la evaluación | Pregunta de transferencia |
| --- | --- | --- | --- |
| 33 · Dos mensajes | 85 R E H | La condición ya está escrita. El cero distingue positivo de no negativo. | ¿En qué rama cae cero y por qué? |
| 34 · Signo | 85 R E H | Solo falta la etiqueta para el caso que dejan libre las dos comparaciones. | Si la primera condición incluye la igualdad, ¿se llega al último bloque? |
| 35 · Mayor de tres **+** | 95 E | Un orden estrictamente creciente obliga a reconsiderar al segundo candidato. | ¿Cuántas veces puede cambiar el mayor provisional? |
| 36 · Dos requisitos **+** | 85 R E H | Los restos están calculados. Otro múltiplo común descarta memorizar cero y quince. | ¿Qué dato cumple solo el segundo requisito? |
| 37 · Alternativas | 90 E H | Las ocho combinaciones separan el bloqueo general de un veto aplicado a una sola vía. | ¿Qué cambia si llegan los dos permisos a la vez? |
| 38 · Tarifa | 95 E | Se prueban ambos lados de los dos saltos. Los ejemplos visibles pertenecen al tramo gratuito. | ¿Qué edades probarías si el segundo corte cambiara a 16? |
| 39 · Etiqueta condicional | 80 P H V | Las edades vecinas distinguen el límite. El retorno no identifica la sintaxis elegida. | ¿Cómo escribirías lo mismo con dos retornos? |
| 40 · Del uno al N | 80 R H V | El bucle está completo y falla el valor añadido. Se observa la secuencia, no la reparación. | ¿Qué diferencia hay entre el límite y el valor de cada vuelta? |
| 41 · Cuenta atrás | 95 H | Para cero hay una posición. Omitirla rompe también las listas más largas. | ¿Qué pasaría si restaras antes de guardar el número? |
| 42 · Suma hasta N | 80 R H V | La plantilla separa avance y suma; una fórmula también podría dar el total. | ¿Qué guardan ambas variables al terminar la segunda vuelta? |
| 43 · Tabla | 90 E H | Un factor negativo distingue el signo del resultado. La lista fija los extremos del intervalo. | ¿Qué factor falta si empiezas en cero y das diez vueltas? |
| 44 · Múltiplos **+** | 95 E | Un cociente más cercano al entero superior descarta redondear al más próximo. | ¿Cuándo aumenta por primera vez el contador? |
| 45 · Avance incorrecto | 80 R H V | Se puede detectar que faltan pares por la suma, pero no cómo avanzó el contador. | ¿Cuál es el primer límite que revela el salto doble? |
| 46 · Centinela | 80 P H V | Dos ceros distinguen la primera parada de la última; no se certifica `break`. | ¿Qué cambia si nunca aparece el centinela? |
| 47 · Omitir negativos **+** | 80 P H V | Cero, repeticiones y valores desordenados separan filtrar de ordenar. No se certifica `continue`. | ¿Qué datos perderías si pararas en el primer negativo? |

### Listas, texto y parejas

| Paso | Nota y reservas | Evidencia y límite de la evaluación | Pregunta de transferencia |
| --- | --- | --- | --- |
| 48 · Posición | 90 R H | Una posición y su contenido distintos revelan qué dato se devuelve. | ¿Por qué la última posición es menor que la longitud? |
| 49 · Índices | 80 R H V | La entrada y el resultado coinciden. Se pide trazar índice, lectura y copia parcial. | ¿Cómo sabes que se leyó la última posición si repite el primer valor? |
| 50 · Suma de una lista **+** | 90 R H | Repetir un sumando descarta eliminar duplicados. La lista vacía conserva el total inicial. | ¿Cuánto cambia la suma si repites un negativo? |
| 51 · Máximo | 90 R H | La lista negativa evita el candidato inventado y se prueban máximos en ambos extremos. | ¿Qué dato tomarías como candidato en una lista de un elemento? |
| 52 · Contar positivos **+** | 90 E H | Varias posiciones con el mismo positivo distinguen apariciones de valores distintos. | ¿Qué cambia al duplicar todos los valores sin añadir posiciones? |
| 53 · Filtrar **+** | 95 H | Un mínimo negativo repetido distingue el umbral recibido de un límite fijo de cero. | ¿Qué debe quedar si el mínimo coincide con el mayor valor? |
| 54 · Primera coincidencia | 95 E | Coincidencias repetidas separan la primera posición de la última y el vacío exige ausencia. | ¿Cuándo puedes terminar sin mirar el resto de la lista? |
| 55 · Longitud | 95 E | Los espacios cuentan; medir después de recortar el texto falla. | ¿Cuánto mide un texto con dos espacios y ninguna letra? |
| 56 · Minúsculas **+** | 90 R E | Se conservan signos y espacios exteriores. El método no cambia el texto original. | ¿Qué se perdería al limpiar los extremos? |
| 57 · Vocales | 85 R E H | Se admiten vocales con tilde en la entrada y se excluyen del conteo. Antes el límite ASCII contradecía el caso. | ¿Por qué pasar a minúsculas no equivale a quitar las tildes? |
| 58 · Invertir **+** | 90 E H | Un espacio en un extremo debe reaparecer en el otro. | ¿Qué texto obtienes al invertir dos veces? |
| 59 · Eliminar un carácter | 95 H | Un objetivo repetido revela la eliminación de una sola aparición. | ¿Qué debería pasar si el carácter no existe? |
| 60 · Palabras **+** | 95 E | Repetir una palabra crea otro grupo aunque varios espacios lo separen del anterior. | ¿Qué transición indica el comienzo de una palabra? |
| 61 · Ordenar y conservar | 80 P H V | Se comparan dos listas, no una posible mutación temporal. Se mantienen los repetidos. | ¿Qué queda guardado si asignas el retorno de `sort()`? |
| 62 · Tramo **+** | 85 P E H | El corte interior distingue el índice final de una longitud. | ¿Qué tramo obtienes si coinciden ambos límites? |
| 63 · Normalizar espacios | 90 P H | Tabulaciones y saltos de línea impiden separar solo por espacios simples. | ¿Cuál es el resultado si no hay palabras? |
| 64 · Intercambio **+** | 80 E H V | Una pareja descendente descarta ordenar de mayor a menor. No se observa el desempaquetado. | ¿Qué debería ocurrir al intercambiar dos veces? |
| 65 · Numeración **+** | 80 P H V | Los textos de distinta longitud conservan su posición y los repetidos reciben números propios. No se exige `enumerate` al evaluar. | ¿Por qué buscar cada palabra por su valor puede repetir números? |
| 66 · Emparejar **+** | 80 P H V | Con listas desordenadas no vale ordenar antes de emparejar. El veredicto no identifica `zip`. | ¿Qué ocurre con los sobrantes de la lista más larga? |
| 67 · Dos retornos | 80 P H V | Suma y producto ocupan posiciones distintas. JSON no distingue la tupla de la lista. | ¿Qué pareja ocultaría una inversión de los resultados? |

### Funciones, referencias y diccionarios

| Paso | Nota y reservas | Evidencia y límite de la evaluación | Pregunta de transferencia |
| --- | --- | --- | --- |
| 68 · Ficha de producto | 90 R H | Se identifica el campo por su clave, incluido un precio de cero. | ¿Qué cambiaría si se invirtiera el orden de los campos? |
| 69 · Ficha de resultado | 95 H | Un precio de cero y una compra sin unidades dan el mismo total, pero fichas distintas. | ¿Cómo distinguirías un artículo gratuito de una compra vacía? |
| 70 · Clave opcional | 95 H | La ausencia y el cero aparecen juntos en los ejemplos; el respaldo solo sirve para la primera. | ¿Por qué comprobar si la cantidad es verdadera pierde información? |
| 71 · Ausencia | 90 R H | El cero se incrementa. Solo `None` activa el retorno especial. | ¿Puede un número presente producir el mismo resultado que la ausencia? |
| 72 · Auxiliares | 90 V | Se contrasta el umbral exacto de envío. Un único cálculo también puede pasar. | ¿Qué probarías por separado si cambiara el coste de envío? |
| 73 · Variable local | 80 R H V | Con diez coinciden el valor fijo y el argumento. Las demás entradas exponen el error, no la estructura. | ¿Por qué una sola llamada con diez sería una mala prueba? |
| 74 · Parámetro exterior | 85 H V | Argumento y valor exterior difieren. El resultado demuestra independencia para esos datos, no el uso de una auxiliar. | ¿Qué posición debe cambiar al variar solo el valor exterior? |
| 75 · Llamadas independientes | 80 R H V | Devolver la entrada también pasa. Se pide trazar el contador al entrar y salir de cada llamada. | ¿Qué debería valer el contador al comenzar la segunda llamada? |
| 76 · Base y tasas **+** | 85 H V | Se preservan el orden y una tasa repetida. El resultado no prueba el alcance de las variables. | ¿Qué dos posiciones deben coincidir si una tasa se repite? |
| 77 · Encadenar retornos | 85 H V | El embalaje se aplica una vez, incluso con cero unidades. La composición de llamadas se revisa aparte. | ¿Qué dato espera la segunda función? |
| 78 · Dos nombres | 80 P H V | Se espera una mutación intencional. Dos listas distintas pueden mostrar el mismo contenido. | ¿Qué ve el primer nombre al añadir mediante el segundo? |
| 79 · Reasignación | 90 V | Los contenidos divergen al cambiar el destino de un nombre. La identidad no viaja en JSON. | ¿Qué diferencia habría al vaciar la lista en vez de reasignar? |
| 80 · Copia plana | 85 H V | Solo la copia recibe el elemento. El contenido no demuestra la técnica de copia. | ¿En qué momento deben dejar de compartir la lista? |
| 81 · Transformar sin mutar | 85 H V | Se compara el original con los valores ajustados; no se observan cambios transitorios. | ¿Qué mostraría un incremento negativo aplicado dos veces? |
| 82 · Registro compartido | 85 H V | La referencia modifica el registro una vez. La salida no demuestra que los nombres compartan identidad. | ¿Qué cantidad verías si aplicases el cambio por ambos nombres? |
| 83 · Identidad | 80 P H V | Tras añadir, las respuestas de identidad son constantes. Importa justificar por qué, además de devolverlas. | Antes de añadir, ¿pueden dos listas ser iguales sin ser la misma? |
| 84 · Parámetro mutable | 80 P H V | Se ven las dos listas finales, no cuándo se creó el valor por defecto. | ¿Qué heredaría la segunda llamada si se reutilizara la lista? |
| 85 · Actualizar clave **+** | 80 E H V | Sustituir un campo debe conservar sus vecinos, incluido cero. No se comprueba cómo se copió. | ¿Qué diferencia hay entre actualizar una clave y reemplazar la ficha? |
| 86 · Borrar clave **+** | 80 E H V | Dos claves comparten valor; solo se borra la solicitada. La copia se revisa aparte. | ¿Qué ocurre si intentas borrar la misma clave otra vez? |
| 87 · Recorrer pares **+** | 90 E H | El orden de claves difiere del orden de valores y una clave es prefijo de otra. | ¿Qué conservarías si dos claves tienen el mismo valor? |
| 88 · Lista de fichas **+** | 90 E H | Dos fichas idénticas cuentan dos veces. Agrupar por nombre puede perder aportaciones. | ¿Cómo cambia la suma al duplicar una ficha de cantidad cero? |

### Validación, pruebas e integración

| Paso | Nota y reservas | Evidencia y límite de la evaluación | Pregunta de transferencia |
| --- | --- | --- | --- |
| 89 · Divisor | 90 E H | Un dividendo cero es válido y un divisor cero exige ausencia. | ¿Qué comprobarías primero si ambos valen cero? |
| 90 · Clasificar cantidad | 95 H | Se distinguen ausencia, negativo, cero y positivo en tres categorías. | ¿Qué comparación fallaría si el valor fuese `None`? |
| 91 · Índice seguro **+** | 95 E | La última posición contiene cero. Su contenido no decide si el índice existe. | ¿Por qué un índice aceptado por Python podría infringir este contrato? |
| 92 · Conversión | 80 P E V | Signo y ceros iniciales son válidos; decimales y exponentes no. El retorno no demuestra qué excepción se capturó. | ¿Por qué convertir primero a decimal admitiría textos indebidos? |
| 93 · Error de dominio | 85 R V | El mensaje distingue una edad negativa de cero, pero también puede devolverse sin lanzar la excepción. | ¿Quién decide el mensaje y quién lo entrega? |
| 94 · Recuperar elementos | 80 E H V | Los textos válidos posteriores sobreviven a errores. No se observa dónde se capturó cada excepción. | ¿Qué se pierde al interrumpir el recorrido en el primer fallo? |
| 95 · Aserción normal | 80 R H V | Se evalúa el triple. Se propone cambiar la expectativa para demostrar que la prueba puede fallar. | ¿Qué fallo detectaría tu prueba si la auxiliar devolviera el doble? |
| 96 · Límites del máximo **+** | 80 R H V | Un máximo inicial negativo descarta omitir la primera posición. Se pide probar por separado los fallos originales. | ¿Por qué una lista vacía y una negativa cuestionan supuestos diferentes? |
| 97 · Reproducir el fallo **+** | 85 H V | Se cuentan positivos repetidos. La reducción al caso mínimo se comprueba a mano. | ¿Qué entrada más breve distingue incluir el cero de excluirlo? |
| 98 · Conservar la regresión | 80 R H V | Se evalúan la igualdad y el suelo de cero. La presencia de las aserciones requiere revisión. | ¿Cuál de las dos aserciones seguiría pasando con una comparación estricta? |
| 99 · Factorial | 80 R H V | El cero exige el producto vacío. El número devuelto no demuestra iteración. | ¿Por qué sumar y multiplicar necesitan valores iniciales distintos? |
| 100 · FizzBuzz | 90 R H | El 15 distingue el caso doble. Los demás números conservan su tipo. | ¿Qué orden de condiciones haría inaccesible la respuesta doble? |
| 101 · Mediciones | 95 H | Vacío, negativos y máximo repetido exigen tres acumulaciones con significados distintos. | ¿Qué campos pueden empezar en cero y cuál necesita otra estrategia? |
| 102 · Carrito | 90 E H | Un total fraccionario descarta truncar el descuento; hay que aplicar el porcentaje al subtotal. | ¿Cómo detectarías un descuento aplicado solo al último artículo? |
| 103 · Notas | 90 E H | La media puede no ser entera. Una clase vacía no equivale a una nota de cero. | ¿Qué notas entran en el denominador de la media? |
| 104 · Saldo | 95 H | Una retirada rechazada no altera la siguiente operación. Agotar el saldo sí se permite. | ¿Por qué sumar todos los movimientos al final puede dar otro saldo? |
| 105 · Gastos: registro | 90 P H | Una categoría reaparece tras otra. La entrega pide total y desglose, sin persistencia. | ¿Qué relación debe cumplirse entre el total y las sumas por categoría? |
| 106 · Gastos: validación **+** | 85 P V | Un movimiento con dos defectos suma un rechazo. Los casos oficiales no demuestran la calidad de `pruebas.py`. | ¿Cómo demostrarías que un rechazo no impide registrar el gasto siguiente? |

## Intermedio: 82 fichas en orden de ruta

**+** indica un nuevo caso oculto. Se probaron 43 respuestas incorrectas de
funciones y ocho de proyectos que pasaban todos los casos anteriores. Las suites
de [colecciones](../tests/legacy/python-intermediate-collections-audit.test.ts),
[proyectos y registros](../tests/legacy/python-intermediate-records-audit.test.ts) y
[algoritmos](../tests/legacy/python-intermediate-algorithms-audit.test.ts) contrastan
referencias, plantillas y errores. Para proyectos se ejecutan archivos fijos
en directorios temporales, con el conductor y el juez locales. Cuando procede,
se comprueban también los archivos y la recuperación desde otro proceso.

### Conjuntos, conteos y transformaciones

| Paso | Nota y reservas | Evidencia y límite de la evaluación | Pregunta de transferencia |
| --- | --- | --- | --- |
| 107 · Añadir y descartar **+** | 85 P E H | El orden de las operaciones importa si se añade y retira lo mismo. La salida debe quedar ordenada. | ¿Qué cambia si intentas retirar primero un valor ausente? |
| 108 · Unión | 90 E H | Se eliminan repeticiones internas y entre listas. El orden de aparición no basta. | ¿Qué debería dar la unión de una lista consigo misma? |
| 109 · Intersección **+** | 90 E H | El 2 compartido se conserva una vez y precede a 10 por valor, no por texto. | ¿Qué cambia si intercambias las listas? |
| 110 · Diferencia **+** | 90 E H | Varios requisitos ausentes obligan a ordenar y a eliminar duplicados. | ¿Qué pregunta responderías al invertir los conjuntos? |
| 111 · Diferencia simétrica **+** | 90 E H | Concatenar ambas diferencias ordenadas puede romper el orden global. | ¿Cuántas veces aparece un elemento exclusivo repetido en su lista? |
| 112 · Subconjunto **+** | 90 E H | Con un requisito presente y otro ausente, una coincidencia parcial ya no basta. | ¿Por qué una lista vacía de requisitos siempre se cumple? |
| 113 · Repetido **+** | 90 E H | El duplicado interior separado descarta comparar solo con el primer elemento. | ¿Cuándo puedes responder sin terminar el recorrido? |
| 114 · Eliminar duplicados | 90 R H | La plantilla separa pertenencia y orden. Ordenar el conjunto cambiaría las primeras apariciones. | ¿Qué función cumple cada colección? |
| 115 · Frecuencias | 90 R H | El diccionario inicial está dado. Repeticiones separadas exigen conservar cada contador. | ¿Qué debe sumar el conjunto de contadores? |
| 116 · Primer único **+** | 90 E H | El primer carácter único puede aparecer después de tantas posiciones como letras distintas haya. | ¿Por qué no es suficiente dejar de leer al ver una letra nueva? |
| 117 · Anagramas **+** | 85 R E H | Igual longitud y mismas letras distintas no implican las mismas frecuencias. | ¿Qué par de contadores separa `aab` de `abb`? |
| 118 · Crear un grupo | 80 P H V | Una categoría intacta debe sobrevivir. El resultado no prueba que las listas internas sean independientes. | ¿Qué ocurriría al copiar solo el diccionario exterior? |
| 119 · Agrupar registros | 95 H | Se conserva el orden de nombres dentro de cada grupo aunque las categorías se intercalen. | ¿Dónde guardarías un segundo nombre idéntico? |
| 120 · Comprensión de cuadrados **+** | 80 P H V | El orden de entrada y las repeticiones importan. Un bucle explícito también pasa. | ¿Qué relación hay entre las longitudes de entrada y salida? |
| 121 · Filtrar vocales | 85 H V | La comparación distingue mayúsculas sin perder repeticiones. No prueba la sintaxis de la comprensión. | ¿Cuándo conviene convertir a minúsculas? |
| 122 · Sustituir negativos | 85 H V | Una salida por posición separa sustitución de filtro. No se observa la expresión elegida. | ¿Qué pasaría con los índices si eliminaras los negativos? |
| 123 · Palabra y longitud **+** | 80 P H V | Dos claves con distinta capitalización pueden tener la misma longitud. La comprensión no se certifica. | ¿Por qué repetir una clave no aumenta el tamaño del diccionario? |
| 124 · Consumo del iterador **+** | 75 P R H V | La segunda lista siempre es vacía y puede escribirse directamente. Se propone adelantar una lectura y predecir el resto. | ¿Qué cambia si creas otro iterador entre las dos lecturas? |
| 125 · Generador | 80 P H V | La suma distingue sumar cuadrados de elevar la suma. No mide la memoria utilizada. | ¿Qué se almacena si construyes primero una lista? |
| 126 · Transformar con map **+** | 80 P H V | Los textos repetidos mantienen su posición. Se comprueba la lista, no el uso de `map`. | ¿Qué produce duplicar antes de convertir el texto? |
| 127 · Filtrar por edad **+** | 85 H V | Dos adultos separados por un menor conservan el orden de llegada. La técnica de filtrado es libre al evaluar. | ¿En qué se distinguen omitir y detenerse? |
| 128 · Total y extremos | 90 R H | La ausencia de extremos solo corresponde al vacío. Hay datos negativos y extremos interiores. | ¿Por qué el total vacío admite cero y el mínimo no? |
| 129 · Orden estable **+** | 85 P E H | Las palabras de igual longitud conservan su posición relativa, incluso si reaparecen. | ¿Cómo demostrarías que el desempate no es alfabético? |
| 130 · Desempate alfabético **+** | 85 P E H | Se invierte solo la longitud. En un empate puede decidir la segunda letra. | ¿Qué cambiaría al invertir toda la lista ordenada? |
| 131 · Formato decimal **+** | 85 P R H | La precisión máxima necesita un cero final. El resultado es texto, no un número redondeado. | ¿Por qué dos textos distintos pueden representar la misma cantidad? |
| 132 · Consulta anidada **+** | 90 E H | Se seleccionan dos claves no iniciales; una nota cero sigue siendo válida. | ¿Qué diferencia hay entre consultar un curso inexistente e inscribirlo? |
| 133 · Inventario acumulado | 95 H | En este modelo se admiten saldos negativos y se conserva el cero. | ¿En qué se diferencia de rechazar una retirada sin fondos? |

### Módulos, archivos y registros

| Paso | Nota y reservas | Evidencia y límite de la evaluación | Pregunta de transferencia |
| --- | --- | --- | --- |
| 134 · Importar una regla | 75 P R H V | Se puede multiplicar directamente en el punto de entrada. Conviene seguir la llamada al módulo preparado. | Si cambiara la regla, ¿qué archivo necesitarías modificar? |
| 135 · Extraer una función | 85 H V | El cuadrado de un negativo distingue el cálculo. El retorno no prueba en qué archivo está definido. | ¿Cómo comprobarías la regla sin llamar a `solve`? |
| 136 · Reglas y presentación | 85 H V | Se exige el coste fijo una vez y el mensaje exacto. Separar ambas responsabilidades requiere revisar el código. | ¿Qué función debería seguir sirviendo si cambia el idioma del mensaje? |
| 137 · Reparar importación | 80 R H V | El nombre erróneo se describe, no se ejecuta en la plantilla. Copiar el cálculo también produciría la salida. | ¿Qué comprobarías si existe el módulo pero falla la importación? |
| 138 · Tres módulos | 85 H V | Los datos comprueban la etiqueta y el cuadrado, no las dependencias entre los archivos. | ¿Qué módulo debería conocer a los otros dos? |
| 139 · Leer líneas | 75 P R H V | Se cubren los tres índices permitidos, pero el recurso fijo permite memorizar ambas líneas. | ¿Qué pasaría con el índice negativo al añadir una línea? |
| 140 · Escribir texto **+** | 85 E V | El juez compara archivo y retorno, incluidos tilde y espacios finales. No demuestra que se reabriera el archivo. | ¿Qué diferencia habría entre leer el archivo y devolver el texto previo a escribirlo? |
| 141 · Validar JSON | 90 P E | Una configuración puede ser JSON válido y tener un límite booleano o negativo. | ¿Cómo distinguirías configuración inválida de cantidad rechazada? |
| 142 · Guardar y recuperar **+** | 85 H V | Se comprueba el archivo compacto y una lista desordenada con repeticiones. La relectura interna no se observa. | ¿Por qué ordenar los datos antes de guardarlos cambia el contrato? |
| 143 · Recuperarse de un error | 85 E V | La ausencia y el JSON roto producen el mismo respaldo. El recurso válido evita devolver siempre cero. | ¿En qué momento falla cada lectura? |
| 144 · Ampliar historial **+** | 85 H V | El archivo conserva el historial y las entradas repetidas. El retorno no demuestra de dónde se leyó la lista inicial. | ¿Por qué no usar un conjunto para guardar el historial? |
| 145 · Inventario modular **+** | 85 E V | Las existencias de un producto no cubren la retirada de otro. El resultado no demuestra la separación en módulos. | ¿Qué debe quedar registrado al agotar un producto? |
| 146 · Inventario persistente **+** | 85 P V | Otro proceso debe recuperar los ceros sin arrastrar rechazos. Se observa persistencia, no toda la organización interna. | ¿Qué datos pertenecen al lote actual y cuáles deben sobrevivir? |
| 147 · Valor del inventario **+** | 90 E H | El producto más barato por unidad puede aportar mayor valor total. El orden es numérico en céntimos. | ¿Qué cambia al duplicar una cantidad sin tocar su precio? |
| 148 · Inscribir | 85 H V | Se conservan cursos anteriores y otras personas. El contenido no comprueba la independencia de las copias. | ¿Qué nota debe sobrevivir al repetir una inscripción? |
| 149 · Calificar | 85 H V | Se prueban extremos y ausencias. La actualización debe preservar los demás cursos sin crear inscripciones. | ¿Por qué comprobar primero la existencia del alumno? |
| 150 · Medias y clasificación **+** | 90 E H | Una nota y una ausencia en la misma ficha exigen contar solo las notas presentes. La mejor media puede no ser la primera alfabéticamente. | ¿Qué cambia si reemplazas la ausencia por cero? |
| 151 · Crear contacto | 85 H V | El duplicado se reconoce después de normalizar. La comparación no certifica que se haya trabajado sobre una copia. | ¿Qué debe pasar si el nombre solo contiene espacios? |
| 152 · Editar contacto | 85 H V | Se distingue borrar texto con una cadena vacía de omitir un dato no textual. La mutación intermedia no se observa. | ¿Qué pasa si solo uno de los dos cambios es válido? |
| 153 · Eliminar contacto | 80 R H V | La coincidencia es del nombre completo. El contenido restante no prueba la independencia de la copia. | ¿Cómo conservarías un contacto cuyo nombre empieza por el nombre eliminado? |
| 154 · Buscar contactos **+** | 90 E H | Dos coincidencias parciales en fichas diferentes no equivalen a una ficha que cumpla ambos filtros. | ¿Qué sucede con un campo ausente si el filtro pide un texto vacío? |
| 155 · Operaciones de agenda **+** | 85 E V | Se conservan dos tareas en orden de creación y se completa solo la indicada. La distribución del código se revisa aparte. | ¿Qué tarea cambiaría al completar un título inexistente? |
| 156 · Almacenar agenda **+** | 85 H V | Crear y completar en el mismo lote exige respetar el orden y conservar el estado al reabrir. Se revisa aparte la separación de módulos. | ¿Qué ocurriría al aplicar todos los comandos de completar antes de crear? |
| 157 · Regresión de agenda **+** | 80 R H V | Una acción desconocida intermedia no modifica tareas ni detiene el lote. El juez no mide la calidad de las pruebas del alumno. | ¿Cómo demostrarías que completar dos veces no deshace la primera acción? |
| 158 · Transformar un campo **+** | 85 H V | La clave puede ser ciudad, no solo nombre. Se comparan los datos finales, no la identidad de la copia. | ¿Qué debe ocurrir con los espacios de los demás campos? |
| 159 · Reglas por campo **+** | 85 E V | `lower` conserva espacios e `int` admite guiones bajos entre cifras. Se observa el efecto de un error, no el tipo capturado. | ¿Por qué aquí puede aceptarse un texto que el paso 92 rechaza? |

### Búsquedas, matrices y estructuras

| Paso | Nota y reservas | Evidencia y límite de la evaluación | Pregunta de transferencia |
| --- | --- | --- | --- |
| 160 · Búsqueda binaria | 80 R H V | La plantilla prepara los límites. Hay ausencias y coincidencias extremas, pero el índice no demuestra tiempo logarítmico. | ¿Qué garantiza que el intervalo se reduzca en cada vuelta? |
| 161 · Posición de inserción **+** | 90 E H | Se exige un hueco interior aunque falte el valor. Con repetidos interesa la primera posición válida. | ¿Qué parte puedes descartar si encuentras una igualdad? |
| 162 · Orden por inserción | 85 H V | Negativos y repeticiones protegen el resultado. Otro algoritmo correcto produce la misma lista. | ¿Qué parte debe quedar ordenada tras cada vuelta? |
| 163 · Ordenar fichas **+** | 85 E V | Dos fichas idénticas no se pueden fusionar. Sin otro campo observable no se distingue su orden mutuo. | ¿Cómo comprobarías la estabilidad si cada ficha tuviera un identificador? |
| 164 · Combinar listas **+** | 85 E V | Al agotarse una lista pueden quedar varios elementos en la otra. Ordenar todo de nuevo también puede pasar. | ¿Por qué puedes copiar el resto sin más comparaciones? |
| 165 · Palíndromo **+** | 85 E V | Un espacio sin pareja cambia el resultado. Se compara el texto exacto, no la técnica de dos índices. | ¿Qué cambia si el espacio está en el centro en vez de al principio? |
| 166 · Pareja **+** | 85 E V | Una lista unitaria descarta usar dos veces la misma posición. Hay desempate entre índices válidos. | ¿Cuándo dos valores iguales sí forman una pareja? |
| 167 · Prefijos | 90 R E | El cero inicial representa un tramo vacío. Un total negativo puede volver a cero. | ¿Por qué hay un resultado más que elementos? |
| 168 · Consultas por intervalo **+** | 80 E H V | Una consulta repetida exige otra respuesta en su posición. Recalcular cada suma también da el resultado. | ¿Qué representa el prefijo justo anterior al intervalo? |
| 169 · Ventana fija **+** | 95 E | Para tamaño uno se debe comparar cada número, incluso si todos son negativos. | ¿Qué dos valores participan al desplazar una ventana una posición? |
| 170 · Ventana mínima **+** | 95 E | Se acepta superar el umbral aunque no haya una suma exacta. La positividad permite reducir la ventana. | ¿Por qué retirar un número negativo complicaría ese razonamiento? |
| 171 · Celda **+** | 85 R E H | Dos índices no nulos obligan a usar fila y columna en la misma consulta. | ¿Qué dimensiones restringen cada índice? |
| 172 · Sumar filas | 95 H | Una fila vacía intercalada conserva su posición. No hace falta que todas midan igual. | ¿Cuántos resultados debe haber si tres filas están vacías? |
| 173 · Sumar columnas **+** | 95 E | Una sola fila puede dar varios totales, incluido cero. Hay que distinguirla de una matriz vacía. | ¿Por qué aquí importa que todas las filas tengan la misma longitud? |
| 174 · Diagonales | 90 E H | El centro impar pertenece a ambas diagonales. La secundaria no es la principal invertida. | ¿En qué fila coinciden las columnas de ambas diagonales? |
| 175 · Transponer | 95 H | Las matrices rectangulares distinguen intercambiar dimensiones de conservar la forma inicial. | ¿Qué recuperas al transponer dos veces? |
| 176 · Vecinos **+** | 95 E | Una celda interior alcanza cuatro vecinos; las esquinas no se conectan con el borde opuesto. | ¿Por qué un índice negativo puede dar un resultado erróneo sin lanzar un error? |
| 177 · Copia anidada | 85 R V | Se observa una modificación aislada. La salida no demuestra que todas las filas fueran independientes. | ¿Qué fila seguiría compartida si solo copiaras la que vas a cambiar? |
| 178 · Pila **+** | 95 E | Se ignora una extracción inicial en vacío y se intercalan entradas y salidas. El cero es un dato. | ¿Cuándo saldrá el primer valor incorporado? |
| 179 · Cola **+** | 95 E | Las mismas operaciones del paso anterior producen otro orden. El turno pendiente sobrevive a nuevas llegadas. | ¿Qué cambia al añadir un elemento entre dos extracciones? |
| 180 · Delimitadores **+** | 90 E H | Una llave pendiente invalida el texto aunque todos los cierres leídos hasta entonces sean correctos. | ¿Por qué no basta con tener la misma cantidad de aperturas y cierres? |
| 181 · Deshacer **+** | 90 E H | Un historial vacío no interrumpe las operaciones siguientes. Se recupera el estado anterior, no el último incremento. | ¿Qué debe guardarse al sumar cero? |
| 182 · Suma recursiva **+** | 80 P E V | Un cero interior no es el caso base. El total no acredita recursión ni el coste de las copias. | ¿Cómo evitarías copiar el resto de la lista en cada llamada? |
| 183 · Búsqueda recursiva **+** | 85 E V | Un hueco entre valores devuelve ausencia, no la posición de inserción. La respuesta no demuestra recursión. | ¿Qué debe ocurrir con la ausencia al volver de la mitad derecha? |
| 184 · Unir intervalos **+** | 90 E H | Un intervalo puente obliga a prolongar una fusión anterior. Un punto separado se conserva. | ¿Cuándo es seguro cerrar el grupo actual? |
| 185 · Segundo máximo **+** | 90 E H | Si el mayor llega al final, el máximo anterior debe seguir disponible. Dos cifras separan orden textual y numérico. | ¿Qué cambia si vuelve a aparecer el mayor? |
| 186 · Mayor suma contigua | 95 H | Los datos negativos excluyen el tramo vacío. Se distingue el mejor final local del máximo global. | ¿Cuándo conviene empezar otro tramo en la posición actual? |
| 187 · Sin repeticiones **+** | 90 E H | Mayúsculas, signos y espacios son caracteres distintos. Una repetición anterior al inicio no lo hace retroceder. | ¿Qué posición de la última aparición sigue siendo relevante? |
| 188 · Ranking **+** | 90 E H | Una frecuencia mayor domina el orden. En empate, 2 debe ir antes que 10 por valor numérico. | ¿Qué cambia si solo crece la frecuencia de uno de los empatados? |

## Avanzado: 36 fichas en orden de ruta

**+** señala un caso oculto añadido en esta fase. En los pasos 207 y 208 se
refuerzan las pistas con trazas: obtener el término correcto no muestra si se
reutilizaron resultados ni cómo se eligieron las condiciones iniciales.
Las pruebas de [estructuras](../tests/legacy/python-advanced-structures-audit.test.ts),
[combinatoria y programación dinámica](../tests/legacy/python-advanced-dynamic-audit.test.ts)
y [grafos y optimización](../tests/legacy/python-advanced-graphs-audit.test.ts)
ejecutan las 36 referencias y plantillas. Incluyen comprobaciones locales de
límites que no forman parte de la evaluación de una entrega.

### Árboles, montículos y decisiones locales

| Paso | Nota y reservas | Evidencia y límite de la evaluación | Pregunta de transferencia |
| --- | --- | --- | --- |
| 189 · Contar nodos **+** | 90 P E | Falta el hijo derecho de un nodo que sí tiene hijo izquierdo. Tratarlo como hoja pierde un descendiente. | ¿Por qué cambiar todos los valores a cero no cambia el total? |
| 190 · Altura **+** | 90 E H | El camino más largo cambia de dirección dos veces. Medir solo los bordes subestima la altura. | ¿Cuándo puede crecer el número de nodos sin cambiar la altura? |
| 191 · Preorden **+** | 90 E H | Un nieto repite el valor de la raíz. Su posición en la rama izquierda exige visitarlo antes que al hijo derecho. | Con una pila, ¿qué hijo dejarías para sacar después? |
| 192 · Por niveles **+** | 90 E H | Con el mismo árbol del paso 191, el hijo derecho se visita antes del nieto. Ambos ochos deben aparecer. | ¿Qué ocurre si marcas como visitados los valores en vez de los nodos? |
| 193 · Árbol de búsqueda **+** | 95 E | Un 8 a la izquierda de 15 cumple la comparación local, pero viola el límite inferior de 10 heredado de la raíz. | ¿Qué límite debes conservar al bajar dos veces a la izquierda? |
| 194 · Ancestro común **+** | 90 E H | El candidato que sube por la derecha vale cero. Descartarlo por su valor lógico pierde la respuesta. | ¿Cuándo es correcto devolver un objetivo sin recorrer sus hijos? |
| 195 · Insertar en el montículo **+** | 85 P E H | El índice 8 debe pasar a 3, luego a 1 y a 0. Actualizarlo con división entera entre dos lleva a otra rama. | ¿En qué índices coinciden `i // 2` y `(i - 1) // 2`? |
| 196 · Extraer el mínimo **+** | 90 E H | El reemplazo baja dos niveles. Se exige la representación exacta, incluido el desempate entre hijos. | ¿Qué comprobación cambia si queda un solo hijo? |
| 197 · Prioridades **+** | 85 R E H | Las dos claves son numéricas. En empate, el identificador 2 precede al 10. | ¿Qué dato guardarías para desempatar por llegada? |
| 198 · Los k mayores **+** | 80 E H V | Un empate en la última plaza no amplía la salida. Ordenar toda la lista también pasa; conviene observar cuántos candidatos se conservan. | ¿Por qué interesa tener a mano el menor de los elegidos? |
| 199 · Actividades compatibles **+** | 80 E H V | La primera actividad ocupa el tiempo de otras tres. El total no distingue ordenar una copia de modificar la entrada. | ¿Qué cambia si dos actividades no pueden compartir un extremo? |
| 200 · Combinar archivos **+** | 90 E H | Cuatro tamaños iguales distinguen combinar por parejas de encadenar siempre el último resultado. | ¿Cuántas veces contribuye cada tamaño al coste de una cadena? |

### División, exploración y reutilización de resultados

| Paso | Nota y reservas | Evidencia y límite de la evaluación | Pregunta de transferencia |
| --- | --- | --- | --- |
| 201 · Potencia **+** | 75 P E H V | El exponente uno conserva la base. El operador de potencia también pasa; se propone trazar base, exponente y producto para un exponente impar. | ¿Qué cantidad se conserva al cuadrar la base y dividir un exponente par por dos? |
| 202 · Ordenación por mezcla **+** | 80 E H V | Tras resolver un empate pueden quedar varios elementos por copiar. El resultado no prueba la división en mitades ni la independencia de la lista. | ¿Qué tramo falta si agotas antes la mitad derecha? |
| 203 · Subconjuntos **+** | 90 E H | El orden de construcción para 2 y 10 cambia si se ordena la entrada como texto. Se incluye el vacío una sola vez. | ¿Por qué se duplica la cantidad en cada paso? |
| 204 · Permutaciones **+** | 90 E H | Cero es una elección válida en cualquier posición. El orden numérico ya se contrasta con números de dos cifras. | ¿Qué opciones deben quedar disponibles al volver de una rama? |
| 205 · Combinaciones **+** | 90 E H | Un mismo objetivo admite una terna, una pareja y un elemento solo. Buscar como máximo parejas deja una solución fuera. | ¿Qué permite descartar una rama que ya supera el objetivo? |
| 206 · Reinas **+** | 85 P E H | Un tablero impar con soluciones exige contar también la columna central al aprovechar simetrías. Los ocho tamaños se contrastan localmente. | ¿Por qué duplicar la mitad izquierda no cubre todas las primeras posiciones? |
| 207 · Fibonacci | 85 E V | Se incluyen ambos casos base y el índice 40. Para distinguir cálculo de consulta, se pide marcar las veces que se necesita F(2) al obtener F(4). | ¿Qué perderías al crear un diccionario en cada llamada? |
| 208 · Escalera | 95 E | Los ejemplos visibles son casos base. Agrupar los recorridos de tres escalones por su último paso explica por qué se suman dos cantidades. | ¿Qué nuevo grupo aparecería si pudieras subir tres de una vez? |
| 209 · Caminos con obstáculos **+** | 90 E H | Una fila bloqueada no recupera caminos al encontrar otra celda libre. Las matrices rectangulares ya distinguen filas y columnas. | ¿Cuándo puede volver a ser alcanzable una celda a la derecha de un obstáculo? |
| 210 · Monedas **+** | 95 E | Sin denominaciones, un importe positivo es imposible, pero el importe cero necesita cero monedas. | ¿Por qué un importe imposible no debe competir como si costara cero piezas? |
| 211 · Mochila **+** | 85 E V | Dos objetos idénticos pueden caber juntos. Eliminar duplicados pierde valor. El máximo no acredita que se conservaran las listas originales. | ¿Cómo cambia la capacidad disponible al elegir un objeto de peso cero? |
| 212 · Subsecuencia común **+** | 95 E | Solo coincide la letra central al distinguir mayúsculas. Los casos anteriores ya separan orden, continuidad y repeticiones. | Si las últimas letras difieren, ¿por qué no eliminar ambas a la vez? |

### Grafos y optimización

| Paso | Nota y reservas | Evidencia y límite de la evaluación | Pregunta de transferencia |
| --- | --- | --- | --- |
| 213 · Adyacencia **+** | 75 P E H V | El vecino 2 precede al 10 y los aislados conservan su posición. Comparar la salida no certifica que se haya respetado la entrada. | ¿Qué cambia si la misma arista se recibe al revés? |
| 214 · Alcanzables **+** | 80 E H V | Al descubrir un vecino se necesita una arista ya leída. La lista ordenada no distingue una pila de una cola. | ¿Qué cambia al invertir el orden de todas las aristas? |
| 215 · Distancias **+** | 80 E H V | Las conexiones llegan en orden inverso al avance desde el origen. Las distancias no demuestran que se haya usado una cola. | ¿Por qué descubrir un nodo por primera vez basta si todos los pasos cuestan lo mismo? |
| 216 · Ciclo dirigido **+** | 85 P E H | Las aristas pueden apuntar a índices menores y compartir destino sin cerrar un ciclo. | ¿Qué diferencia hay entre llegar a una llamada activa y llegar a una terminada? |
| 217 · Dependencias **+** | 85 P E S | Un ciclo invalida incluso el prefijo realizable. Conviene trazar las tareas disponibles antes y después de liberar una de menor índice. | ¿Qué problema resuelve una cola de prioridad que no resuelve una cola por llegada? |
| 218 · Dijkstra **+** | 80 P E V | El destino es interior y mejora al pasar por el último nodo. Otro algoritmo de caminos mínimos también puede devolver ese coste. | ¿Qué propiedad de los pesos permite dar por definitivo el menor coste pendiente? |
| 219 · Islas **+** | 85 E V | Una isla queda fuera de las dos primeras columnas de una matriz de dos filas. El total no revela si se borró la tierra al explorar. | ¿Qué posiciones quedarían sin revisar al usar una sola dimensión? |
| 220 · Laberinto **+** | 95 E | En un rectángulo la meta no tiene por qué estar en la diagonal. Otro caso exige retroceder para rodear un muro. | ¿Cuándo se puede detener el recorrido sin explorar todas las celdas libres? |
| 221 · Capacidad mínima **+** | 80 P E V | Varios paquetes en un día obligan a admitir la suma como límite alcanzable. Probar capacidades consecutivas también puede pasar. | Si una capacidad basta, ¿qué sabes de todas las mayores? |
| 222 · Distancia de edición **+** | 90 E H | Invertir dos letras distintas cuesta dos operaciones. Un intercambio directo no está permitido. | ¿Qué representa la primera fila de la tabla de costes? |
| 223 · Subsecuencia creciente **+** | 90 E H | La mejor longitud puede terminar antes del último valor. Se compara el máximo global, sin exigir reconstruir la secuencia. | ¿Qué información extra guardarías para recuperar una secuencia óptima? |
| 224 · Tareas paralelas **+** | 95 E | Una cadena termina con normalidad, pero un ciclo de duración cero impide completar el conjunto. | ¿Por qué el tiempo transcurrido no indica cuántas tareas se pudieron procesar? |

## Casos de contraste y seguimiento

Las [regresiones de lógica](../tests/legacy/python-logic-audit.test.ts) reproducen 34
errores de Avanzado, 43 de funciones de Intermedio, 23 de Principiante y doce
de la primera fase. Con los ocho proyectos de Intermedio son 120 respuestas
incorrectas que superaban todos los casos previos a su respectiva revisión.
De los doce errores de la primera fase, cuatro corresponden a Iniciación
(14, 17, 21 y 32). En los otros niveles se comprueba:

- **Principiante:** que el primer candidato pueda ser el máximo, que el acceso
  respete las ocho combinaciones de permisos y bloqueo, y que se pare en el
  primer centinela aunque haya más.
- **Intermedio:** que la unión se ordene numéricamente, que los extremos puedan
  estar en el interior, que un palíndromo se compruebe más allá del primer par
  y que una búsqueda encuentre posiciones interiores del intervalo original.
- **Avanzado:** que el conteo de caminos admita tanto más filas que columnas
  como más columnas que filas.

**Modalidad:** se conservan como práctica los tres avisos automáticos. En texto
decimal la plantilla lee el dato, pero deja conversión y cálculo al alumno.
En parámetro exterior solo prepara la firma. En pruebas de límites sí hay una
función defectuosa: el objetivo es probarla, diagnosticarla y repararla. Conviene
observar si el alumno logra separar esas tres acciones sin consultar la solución.

Queda pendiente contrastar el recorrido con estudiantes.
En Avanzado, pedir una traza que muestre qué se conserva en
el montículo del paso 198, qué llamadas se ahorran en el 207 y cuándo se da
por definitivo un coste en el 218.
En Intermedio conviene observar el paso de listas a iteradores, la separación
entre reglas y archivos y la justificación de los límites de cada búsqueda.
Con el [protocolo de principiantes](beginner-validation.md), contrastar el salto
a `solve(data)`, la retirada de pistas y las trazas de los pasos 49 y 75. En
los pasos 95–98 pedir una demostración de que la prueba falla antes del arreglo
y pasa después. Las comprobaciones manuales no condicionan la nota automática.
