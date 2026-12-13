# Auditoría de lógica en Python

**Alcance:** revisión individual de los 32 ejercicios de Iniciación y los 74 de
Principiante, y comprobaciones automáticas de las 224 actividades. En Intermedio
y Avanzado se revisaron cinco problemas concretos de evaluación. La publicación en una instalación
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
| Principiante | 74 | 148 | 200 | 0 | 0 |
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

## Principiante: 74 fichas en orden de ruta

Los pasos siguen la numeración del catálogo. La marca **+** identifica los 23
ejercicios con un caso oculto nuevo en esta fase. Para cada uno, una respuesta
incorrecta fija pasa todos los casos de la entrega anterior y falla en el nuevo.
Las [pruebas del nivel](../tests/python-beginner-audit.test.ts) también ejecutan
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

## Casos de contraste y seguimiento

Las [regresiones de lógica](../tests/python-logic-audit.test.ts) reproducen los
23 errores de Principiante marcados arriba y otros doce de la primera fase.
De esos doce, cuatro corresponden a Iniciación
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

**Siguiente revisión:** los 82 ejercicios de Intermedio, empezando por las nueve
listas de errores ausentes, las 31 repetidas y los casos de orden y desempate.
Con el [protocolo de principiantes](beginner-validation.md), contrastar el salto
a `solve(data)`, la retirada de pistas y las trazas de los pasos 49 y 75. En
los pasos 95–98 pedir una demostración de que la prueba falla antes del arreglo
y pasa después. Las comprobaciones manuales no condicionan la nota automática.
