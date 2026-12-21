# Histórico · Progresión de los 57 módulos de Python

Esta revisión corresponde a la edición de 224 actividades. El
[recorrido de lógica](recorrido-python.md) tiene 49 módulos y su propio orden.

La [auditoría de lógica](auditoria-logica-python.md) estudió cada ejercicio por separado.
Esta revisión cruza los 224 pasos con los requisitos, la teoría, los ejemplos y las
ayudas disponibles al llegar a cada módulo. Se conserva el orden. Los cambios
alcanzan a 25 pasos. Se revisaron las dependencias de siete módulos y la ayuda
o presentación de 22 pasos. Cuatro de esos pasos también cambian de dependencias.

## Dónde cambia la dificultad

- En los pasos 23–26 se pasa de leer e imprimir a recibir y devolver datos. En
  el 25 la plantilla resuelve el acceso por clave. El título corregido distingue
  los dos valores del único parámetro. La construcción de fichas se practica en 68–72.
- El 40 presenta a la vez `for`, `range`, una lista y `append`. Se conserva la
  plantilla y se pide seguir dos vueltas. En el 41 se retira el bucle preparado
  y se usa el caso cero para que el alumno decida cuándo detenerse.
- En el 105 se pasa de un saldo a varios subtotales. Se recupera la actualización
  de una clave del 85 y se introduce aquí la acumulación por categoría, antes de
  generalizar el conteo en 115. En 148 la copia interior se retoma de la teoría de
  referencias, porque la práctica específica con matrices llega en 177.
- La [secuencia](../src/lib/python-curriculum.ts) enlaza cada módulo con el último
  paso de los bloques previos que utiliza. Contactos recupera registros anidados.
  Búsqueda recupera ordenación y búsqueda lineal. El bloque de pilas y recursión
  retoma la búsqueda para el 183. El cierre de Intermedio recupera el desempate
  para el ranking del 188.
- En Avanzado, exploración retoma la mezcla del 164. Programación dinámica recupera
  recursión y matrices para los pasos 207 y 209. Grafos recupera conjuntos,
  matrices y prioridades para representar vecinos, recorrer cuadrículas en el
  cierre y decidir qué coste atender primero. El 201 se puede razonar con paridad
  y división entera sin conocer la representación binaria.

## Cómo retirar las ayudas

| Nivel | Guiadas | Prácticas | Integraciones | Qué pedir antes de abrir una pista |
| --- | ---: | ---: | ---: | --- |
| Iniciación | 28 | 1 | 3 | Seguir una línea y anticipar su efecto. |
| Principiante | 15 | 51 | 8 | Elegir un caso límite y explicar qué cambia en cada vuelta o llamada. |
| Intermedio | 4 | 58 | 20 | Dibujar el estado antes y después de cambiar un dato o recurso. |
| Avanzado | 0 | 30 | 6 | Justificar qué se conserva, por qué termina el algoritmo y qué caso refutaría la decisión. |

Las modalidades describen el diseño de las actividades. El alumno sigue teniendo
acceso a las ayudas. Las [pistas revisadas](../content/legacy/python/python-progression.ts) empiezan
por una observación y llevan a comprobar una decisión. En las integraciones,
intentar primero la última columna de las tablas. Si hay un bloqueo, recuperar
la habilidad de entrada, abrir una pista y volver a probar con otro dato.
Registrar por separado si hubo predicción, qué ayuda se necesitó y si se resolvió
la variante. Falta contrastarlo con estudiantes mediante el
[protocolo de observación](beginner-validation.md).

## Cinco ejercicios que admitían atajos

Las notas de la auditoría son históricas. Las variantes siguientes permiten
contrastar el razonamiento con las [referencias del catálogo](../tests/legacy/python-progression.test.ts).
En 134 y 139 el alumno predice el cambio en papel. La prueba local sustituye
el recurso en una carpeta temporal. Los originales del taller siguen siendo
de solo lectura.

| Paso | Cambio que se propone | Qué debería observarse |
| --- | --- | --- |
| 124 | Consumir un elemento de [4, 7, 9] antes de convertir dos veces el mismo iterador. | La primera lista pasa a [7, 9], la segunda sigue vacía y la entrada conserva los tres valores. |
| 134 | Mantener `main.py` y sustituir la regla por sumar cinco. | Para 3 se obtiene 8 en vez de 12. Una fórmula copiada en el punto de entrada seguiría dando 12. |
| 139 | Añadir Mar después de Sol y Luna. | La posición 1 conserva Luna y la posición -1 pasa a Mar. Una lista fija pierde la nueva última línea. |
| 201 | Trazar 3 elevado a 5 como (producto, base, exponente). | (1, 3, 5) → (3, 9, 2) → (3, 81, 1) → (243, 6561, 0). El producto por la potencia pendiente siempre vale 243. |
| 213 | Con cuatro nodos, copiar cada pareja de [[2, 0], [0, 2], [0, 1]] y comparar después de la llamada. | La salida es [[1, 2], [0], [0], []]. La entrada conserva los dos sentidos, el orden y las tres parejas. |

El evaluador de entregas sigue comparando los resultados previstos. Estas pruebas
locales comprueban las referencias y la traza propuesta. No acreditan qué técnica
usó un alumno. Se conservan los 433 ejemplos públicos y los 666 casos ocultos.

## Iniciación

| Módulo | Pasos | Qué se recupera | Qué se introduce | Comprobación sin pista |
| --- | --- | --- | --- | --- |
| 1. Instrucciones y salida | 1–4 | Reconocer números y texto entre comillas | Leer de arriba abajo y distinguir expresión de texto | Predecir qué línea cambia al quitar las comillas. |
| 2. Valores, variables e intercambio | 5–8 | Seguir el orden de dos instrucciones | Una asignación reemplaza el valor anterior | Señalar cuándo se perdería un valor al intercambiar dos nombres. |
| 3. Cálculos y paréntesis | 9–12 | Consultar una variable | Traducir cantidades y respetar la precedencia | Explicar con números por qué importa agrupar una suma. |
| 4. Equivalencias con nombres constantes | 13 | Multiplicar dos cantidades | Separar la equivalencia fija del dato variable | Cambiar el número de cajas sin tocar la equivalencia. |
| 5. Entrada de texto y conversión | 14–17 | Mostrar un mensaje y operar con números | La entrada llega como texto | Predecir la diferencia entre sumar dos entradas y unirlas. |
| 6. Conversión de texto decimal | 18 | Convertir texto a entero | El punto decimal exige otra conversión | Elegir la conversión para 2.5 y anticipar el resultado al sumar medio. |
| 7. Números, textos y booleanos | 19–22 | Distinguir tipos y valores | Una comparación produce un booleano | Elegir dos cantidades que distingan igualdad de límite incluido. |
| 8. Parámetros y retorno | 23–26 | Seguir asignaciones y comparaciones | Itera llama a `solve(data)`. En 25 un argumento contiene dos campos | Identificar quién recibe el resultado y qué cambia si solo se modifica el segundo campo. |
| 9. Predicción y seguimiento de valores | 27–28 | Leer el retorno de una función | Reconstruir estados intermedios y representarlos como texto | Anotar la predicción antes de ejecutar y localizar la primera diferencia. |
| 10. Primeras soluciones con cálculos y mensajes | 29–32 | Combinar cálculos y retornos | Pasar de corregir una fórmula a construir un mensaje completo | Probar cantidad cero y precio cero por separado y justificar el formato. |

## Principiante

| Módulo | Pasos | Qué se recupera | Qué se introduce | Comprobación sin pista |
| --- | --- | --- | --- | --- |
| 1. Condiciones y decisiones por tramos | 33–38 | Comparar valores y devolver resultados | El orden de las ramas cambia qué condiciones se alcanzan | Proponer casos a ambos lados de cada cambio de tarifa. |
| 2. Elegir un valor con una expresión | 39 | Distinguir dos ramas excluyentes | Una expresión selecciona un valor | Traducir el caso de 18 años a dos ramas y explicar cuál se cumple. |
| 3. Bucles, secuencias y acumuladores | 40–45 | Actualizar variables y seguir una condición | El 40 presenta recorrido y lista. En 41 hay que decidir el avance | Trazar la cuenta atrás desde cero y justificar por qué termina. |
| 4. Terminar o continuar un recorrido | 46–47 | Seguir una vuelta completa | Distinguir el fin del bucle de omitir un elemento | Colocar un dato útil después de un valor descartado y predecir si se lee. |
| 5. Índices y recorridos de listas | 48–53 | Construir una lista con un bucle | Los índices empiezan en cero. Un índice puede diferir del valor | Trazar el 49 con [8, 3] y elegir el estado inicial para un máximo de negativos. |
| 6. Primera coincidencia en una lista | 54 | Recorrer por posición | La primera coincidencia y la ausencia terminan en momentos distintos | Probar un valor repetido en la posición cero y otro ausente. |
| 7. Recorrer y transformar textos | 55–60 | Recorrer secuencias | El texto es inmutable y cada tarea define cómo tratar espacios y mayúsculas | Predecir el conteo con espacios iniciales, repetidos y finales. |
| 8. Ordenar, recortar y unir | 61–63 | Construir texto y listas | Distinguir el resultado nuevo de la entrada y el límite excluido del tramo | Comparar la lista original con la ordenada y explicar el último índice copiado. |
| 9. Parejas y desempaquetado | 64–67 | Guardar dos valores y reconocer índices | Una pareja puede proceder de una llamada o de dos recorridos | Predecir cuántas parejas quedan si las listas tienen tamaños distintos. |
| 10. Diccionarios y funciones auxiliares | 68–72 | Consultar las claves preparadas en 25 | Construir fichas, tratar campos opcionales y repartir el cálculo | Mostrar un caso en que sustituir cero por el valor de respaldo sería incorrecto. |
| 11. Parámetros, variables locales y llamadas | 73–77 | Llamar a una auxiliar y usar su retorno | Cada llamada tiene su propio estado local | Trazar las dos llamadas del 75 con [3, 0] y después con [0, 3]. |
| 12. Alias, mutación y copias planas | 78–82 | Reconocer nombres locales y modificar listas | Dos nombres pueden compartir un objeto. La copia exterior conserva referencias interiores | Explicar qué nombres ven un cambio tras reasignar y tras modificar. |
| 13. Identidad y parámetros predeterminados | 83–84 | Distinguir una copia de un alias | Dos listas iguales pueden ser distintas y un valor predeterminado puede reutilizarse | Comparar dos llamadas sin pasar una lista inicial. |
| 14. Actualizar y recorrer diccionarios | 85–88 | Consultar campos y recorrer parejas | Pasar de la lectura a actualizar, borrar e iterar | Eliminar una clave ausente y justificar por qué se mantiene otra con valor cero. |
| 15. Validación y errores esperados | 89–94 | Distinguir ausencia, cero y texto | Elegir entre validar antes de operar y capturar un error esperado | Proponer una secuencia en la que un fallo de conversión deje datos válidos después. |
| 16. Aserciones, límites y regresiones | 95–98 | Comparar resultados y reconocer un error | Una aserción necesita una expectativa independiente | En 95–98 mostrar un fallo, corregir su causa y repetir la misma prueba. Si se parte de una función correcta, introducir un error temporal. |
| 17. Integrar recorridos, reglas y resúmenes | 99–104 | Combinar funciones, condiciones, bucles y aserciones | Elegir el estado que debe sobrevivir a cada vuelta | Justificar por qué rechazar un movimiento conserva el saldo para el siguiente. |
| 18. Proyecto: gastos por categoría | 105–106 | Recorrer fichas y actualizar un diccionario | Mantener varios acumuladores y separar aceptación de rechazo | Intercalar dos categorías, repetir una y verificar el total con los subtotales. |

## Intermedio

| Módulo | Pasos | Qué se recupera | Qué se introduce | Comprobación sin pista |
| --- | --- | --- | --- | --- |
| 1. Operaciones entre conjuntos | 107–112 | Recorrer listas y comparar pertenencia | Eliminar repetidos pierde el orden de llegada | Distinguir diferencia y diferencia simétrica con un dato exclusivo de cada lado. |
| 2. Repetidos y frecuencias | 113–117 | Reconocer pertenencia en un conjunto | Recordar presencia, cantidad u orden según la pregunta | Explicar por qué contar apariciones puede exigir volver al orden original. |
| 3. Agrupar con listas en diccionarios | 118–119 | Acumular por clave y copiar listas | Cada categoría necesita su propia lista | Volver a la primera categoría y comprobar que la otra no cambió. |
| 4. Comprensiones de listas y diccionarios | 120–123 | Construir colecciones con un bucle | Filtrar reduce posiciones y transformar puede conservarlas | Reconstruir el bucle equivalente y justificar cuándo cambia la longitud. |
| 5. Consumo de iteradores, map y filter | 124–127 | Recorrer colecciones y llamar funciones | El recorrido tiene una posición que avanza aunque la lista siga intacta | Adelantar una lectura en 124 y explicar qué recibe después cada consumidor. |
| 6. Agregación, claves y desempates | 128–130 | Manejar vacíos, parejas y grupos | Elegir una clave de orden y un segundo criterio | Inventar un empate que revele si se ordenaron ambos criterios en el mismo sentido. |
| 7. Formato de texto con decimales | 131 | Convertir decimales y construir textos | La precisión pedida afecta a la representación | Explicar por qué 3.5 y 3.50 pueden representar el mismo número y dar textos distintos. |
| 8. Consultar diccionarios anidados | 132 | Distinguir clave ausente y valor cero | Consultar dos niveles sin presuponer que el primero existe | Contrastar alumno ausente, curso ausente y nota cero. |
| 9. Acumular cambios por producto | 133 | Actualizar cantidades por clave | Aquí se acumulan cambios con signo. El saldo del 104 rechazaba algunos | Dar una secuencia que termine en negativo y otra que vuelva a cero. |
| 10. Módulos locales y responsabilidades | 134–138 | Conectar auxiliares y probar retornos | La llamada cruza archivos y la regla tiene un responsable | Seguir el 134 con otra regla y dibujar las dependencias del 138 sin copiar una llamada. |
| 11. Archivos de texto y JSON | 139–144 | Ubicar archivos del proyecto y seleccionar posiciones | Separar lectura, conversión y validación. El disco se reinicia entre casos | Predecir índices en 139 y distinguir archivo ausente, JSON roto y estructura inesperada. |
| 12. Proyecto: inventario con persistencia | 145–146 | Acumular por producto y reabrir datos | Ahora se rechaza el stock negativo y se comprueba persistencia | Distinguir el estado en memoria del que recupera otro proceso. |
| 13. Valor y reporte del inventario | 147 | Interpretar cantidades y ordenar con desempate | Un informe calcula valores en céntimos a partir de existencias | Crear un empate y comprobar el orden sin alterar las fichas. |
| 14. Prácticas: registros académicos | 148–150 | Consultar dos niveles, resumir y formatear | Copiar los interiores antes de modificar. La práctica con matrices llegará en 177 | Reinscribir a quien tenga un cero y verificar tanto la nota como la entrada original. |
| 15. Prácticas: agenda de contactos | 151–154 | Consultar fichas anidadas y validar datos | Mantener la misma normalización en varias operaciones | Crear un intento de duplicado, editar un campo y comprobar una búsqueda con dos criterios. |
| 16. Proyecto: agenda de tareas y regresiones | 155–157 | Separar reglas y almacenamiento | Una secuencia de comandos debe sobrevivir a la recarga | Aislar el comando que provoca una pérdida y repetir el caso en otro proceso. |
| 17. Prácticas: transformar copias de registros | 158–159 | Copiar fichas y recuperar conversiones | Aplicar políticas diferentes por campo sin afectar a los demás | Combinar un campo inválido y uno válido y comparar los originales al terminar. |
| 18. Búsqueda binaria y ordenación | 160–164 | Buscar por posición y reconocer orden | Descartar candidatos exige justificar el intervalo. Después se construye el orden | Probar con un solo candidato y explicar qué mitad queda tras un fallo. |
| 19. Dos índices, prefijos y ventanas | 165–170 | Mover límites y comparar valores | Cada prefijo o ventana representa un tramo concreto | Señalar qué elemento entra y sale y cuándo el signo de los datos importa. |
| 20. Filas, columnas y vecinos | 171–176 | Validar un índice y recorrer listas | Fila y columna tienen límites independientes | Dibujar las posiciones válidas de una esquina en una matriz rectangular. |
| 21. Copiar filas antes de modificar celdas | 177 | Entender alias y localizar una celda | Cambiar una fila compartida también modifica el original | Comparar las dos matrices tras cambiar una sola celda. |
| 22. Pilas, colas y llamadas recursivas | 178–183 | Operar con listas, seguir llamadas y reducir intervalos | Distinguir pila y cola antes de seguir el retorno de llamadas pendientes | Trazar qué llamada alcanza el caso base y cómo se propaga un resultado ausente. |
| 23. Combinar estructuras y recorridos | 184–188 | Usar ventanas, frecuencias y claves de orden | Seleccionar la estructura y defender el coste | Proponer un contraejemplo a reiniciar la suma en cero o a ignorar empates. |

## Avanzado

| Módulo | Pasos | Qué se recupera | Qué se introduce | Comprobación sin pista |
| --- | --- | --- | --- | --- |
| 1. Árboles binarios y recorridos | 189–194 | Seguir recursión, colas y campos ausentes | Dos subárboles pueden imponer límites heredados | Construir un árbol que respete a su padre pero viole el límite de un antecesor. |
| 2. Montículos y decisiones voraces | 195–200 | Usar índices, intercambiar valores y comparar claves | La raíz garantiza un extremo, aunque la lista completa no esté ordenada | Trazar el 198 con dos plazas y dos máximos iguales. Justificar cada descarte. |
| 3. Dividir problemas y explorar alternativas | 201–206 | Reducir problemas y combinar listas ordenadas | Distinguir lo que se conserva al dividir de lo que hay que deshacer al volver | Trazar el 201 y mostrar qué decisión se revierte al explorar otra rama. |
| 4. Estados y transiciones de programación dinámica | 207–212 | Seguir llamadas, manejar diccionarios y recorrer matrices | Pasar de una llamada repetida a un estado reutilizable | Dibujar F(4) en 207, marcar la segunda petición de F(2) y explicar qué cálculo ahorra. |
| 5. Recorridos, ciclos y dependencias | 213–218 | Recorrer vecinos y usar conjuntos, colas y prioridades | Distinguir dirección, repetición y peso al elegir el recorrido | Comparar las aristas del 213 antes y después. En 218 explicar cuándo un coste pasa a ser definitivo. |
| 6. Integrar grafos, búsqueda y programación dinámica | 219–224 | Modelar vecinos, intervalos y estados dependientes | Elegir entre recorrido, búsqueda y tabla según lo que se quiere optimizar | Construir dos tareas simultáneas y una dependiente. Justificar la hora final y detectar un ciclo de duración cero. |
