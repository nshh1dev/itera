# Rendimiento y decisiones de implementación

## Lecturas y aislamiento por usuario

Inicio usa `getPracticeNavigation`, que solicita el catálogo de Python mediante
`getCatalog`. La función interna `getCatalogs` lee los ejercicios y sus versiones
publicadas, selecciona la última versión que incluya el lenguaje solicitado y
combina los datos con el progreso propio. Las consultas de actividad se separan
por lenguaje y usuario y se solapan con la lectura común.

No hay caché global ni entre peticiones. Se conserva el orden curricular, el
contenido personalizado, la actividad de versiones históricas y la exclusión de
envíos de diagnóstico. Completar en un lenguaje no completa otro.

Las pruebas de catálogo comprueban una llamada a `exercise.findMany` para la
lectura compartida y el aislamiento de la actividad entre cuentas. El número
de llamadas a Prisma por sí solo no indica cuántas consultas SQL se ejecutan
ni cuánto tarda la página.

El taller solapa ejercicio, índice de navegación y ruta; el historial empieza
cuando se conoce el ejercicio. El índice carga identificador, slug y título de la
última versión publicada en el lenguaje. El taller consulta el progreso y el
borrador del ejercicio abierto. Los proyectos que permiten continuar desde un
paso anterior también recuperan su borrador. Al recordar una visita, se valida
la variante publicada y, si hay ruta, se contrasta el ejercicio con la ruta
guardada y la señal de activación del currículo. Así se conserva la proyección
de Python y los ejercicios propios sin leer la actividad de todo el catálogo.

Rutas y Progreso usan las rutas ya proyectadas por `getPracticeNavigation`
en esa petición. Inicio y Progreso consultan los datos de repaso a la vez que
la navegación y calculan la sugerencia al disponer del catálogo.

Se descartó separar la lectura de una variante de sus
metadatos: la medición local añadió latencia por una consulta adicional sin
reducir el payload que recibía el cliente. Se conserva la lectura original de
variantes, con selección de versión publicada y filtrado de casos visibles.

## Editor e interacción

- El HTML inicial contiene marco, enunciado y ejemplos. El editor recupera código
  local, transferencia de invitado y preferencias después de hidratar.
- Enunciado/ejemplos y resultados tienen límites de memoización específicos;
  no se introduce memoización generalizada.
- El arrastre agrupa actualizaciones por frame y persiste al soltar, cancelar o
  perder captura. El teclado confirma cada paso.
- El editor sencillo conserva Ctrl/⌘+Enter y Ctrl/⌘+Shift+Enter. «Ir al código»
  enfoca el editor o su panel si Monaco aún no está preparado.
- Movimiento reducido comparte suscripción; expandir la navegación no interpola
  el ancho de Monaco. Evidencia acotada en [motion.md](motion.md).

## Mediciones de la etapa de consolidación

La [fase 1 del plan](roadmap.md#12-entregas-completadas) estableció la línea base.
Los siguientes objetivos son provisionales y se aplican al modo compilado local.
Registrar el modo de desarrollo por separado para distinguir la compilación
inicial de las esperas que también afectan a la versión compilada.

| Escenario | Inicio y fin de la medición | Objetivo inicial |
| --- | --- | --- |
| Arranque de cada modo Docker | Desde la orden de arranque hasta que la aplicación está disponible. Separar el tiempo de construcción de la imagen cuando corresponda. | Establecer línea base por modo |
| Navegación interna | Desde el clic hasta que el contenido de destino permite la acción principal. Excluir el indicador de carga como señal de finalización. | Mediana inferior a 300 ms |
| Primera apertura del taller | Desde la navegación con caché del navegador vacía hasta que el editor acepta texto y muestra el código inicial. | Mediana inferior a 2,5 s |
| Reapertura del taller | Mismo recorrido con los recursos del editor ya descargados. | Mediana inferior a 1 s |
| Rutas y Progreso | Contar las lecturas de la lista de rutas dentro de cada petición. | Una lectura por petición que la necesite |
| Progreso con archivos cerrados | Inspeccionar las consultas y las respuestas antes de abrir el archivo o los borradores históricos. | Ningún código histórico descargado |
| Edición y ajuste de paneles | Escribir con resultados visibles, arrastrar los separadores y cambiar de panel. | Sin bloqueos perceptibles, pérdida de texto ni saltos de foco |

### Cómo comparar antes y después

1. Usar la misma máquina, navegador, tamaño de ventana, catálogo y datos de
   prueba. Anotar fecha, revisión de Git, versiones y modo. Ejecutar un modo
   Docker a la vez. Los dos comparten datos, como explica la
   [guía de desarrollo](docker-development.md).
2. Recorrer Portada → taller como invitado e Inicio → taller con una cuenta
   que tenga trabajo pendiente. Comparar `invitado-*-empezar` desde la acción
   principal hasta escribir: dos clics pasando por Desde cero en las fases 1–3
   y uno desde la fase 4. La reapertura como invitado sigue partiendo de la ruta.
   Medir también Rutas, Ejercicios con filtros y Progreso con historial.
3. Realizar al menos 20 repeticiones por escenario medido y modo. Separar
   la primera compilación de desarrollo, la carga con caché vacía y las
   navegaciones posteriores. Distinguir Monaco del editor sencillo.
4. Registrar mediana y percentil 95 de los tiempos, bytes transferidos por
   recurso, llamadas a Prisma y consultas SQL. Indicar cualquier métrica
   que no se haya podido obtener. Comparar el mismo escenario antes y después
   de cada cambio y explicar las regresiones.
5. Resumir los resultados en la PR de la fase y enlazarla desde el plan.
   Mantener las trazas locales fuera de Git y excluir código personal,
   credenciales y datos de sesión de los informes.

### Resultados de la fase 5

**Progreso dejó de enviar el código histórico al entrar.** Con los dos casos de
prueba presentes, el HTML inicial contenía los marcadores del borrador y del
intento archivado en 20 de 20 rondas por modo en la fase 4 y en 0 de 20 en la
fase 5. La prueba local comprueba que las tres consultas de listado no seleccionan
`code` ni `files`. Al entrar por enlace directo en la segunda página de ambas
listas (21 borradores y 21 intentos), ir a la primera y volver en compilado,
no hubo solicitudes de código. Abrir dos registros generó dos solicitudes.

Comparación de `b1cdb4b` y `c68fc9a` el 18 de diciembre, Chromium y 224 ejercicios
publicados. Mediana / p95 en ms de 20 rondas por modo tras el calentamiento,
antes → después. La última columna muestra la mediana de bytes en compilado.

| Escenario | Desarrollo | Compilado | Compilado (B) |
| --- | ---: | ---: | ---: |
| Rutas | 177 / 297 → 156 / 171 | 51 / 85 → 57 / 72 | 6 918 → 8 542 |
| Ejercicios | 167 / 213 → 147 / 166 | 49 / 51 → 49 / 54 | 5 315 → 5 285 |
| Filtro | 170 / 194 → 155 / 170 | 63 / 68 → 63 / 79 | 10 061 → 10 045 |
| Progreso | 307 / 338 → 288 / 331 | 76 / 81 → 76 / 88 | 19 345 → 19 346 |

En compilado Rutas tardó 6 ms más de mediana. Progreso no mejoró su mediana
y el p95 subió 7 ms. Los marcadores son breves: la ausencia de código en la
respuesta no implica que la transferencia total sea menor. Series sin alternar;
no se aisló el coste de las precargas ni se contaron sentencias SQL.

Pasaron 12 recorridos por modo: cuatro de aceptación, movimiento, arrastre,
retorno al catálogo, salto al módulo, conservación de código simple y multarchivo
y dos de zoom del archivo. Se comprobó el rechazo sin sesión y con otra cuenta.
Las dos primeras pruebas de zoom en desarrollo agotaron el tiempo. Tras esperar
a que los controles estuvieran habilitados se detectó que React reconstruía
Progreso porque el servidor y el navegador mostraban horas diferentes. Se
corrigió la hidratación y se verificó la hora local de `America/Santiago`.
Se comprobó el archivo al 200 % en ambos temas y, en compilado, también Rutas,
Desde cero y Ejercicios con 720, 390 y 320 px útiles. No se ejecutó Piston ni
se probaron dispositivos físicos.

### Resultados de la fase 4

El 18 de diciembre se compararon `0f2eea7` y `648c38e` con los 224 ejercicios
publicados, Chromium y 20 rondas por modo tras el calentamiento. Mediana / p95
en ms, antes → después. La última columna muestra la mediana de bytes en
compilado. «Empezar» mide desde el primer clic hasta escribir, sin incluir la
carga de la portada. Ahora basta un clic en vez de dos.

| Escenario | Desarrollo | Compilado | Compilado (B) |
| --- | ---: | ---: | ---: |
| Portada | 343 / 369 → 373 / 430 | 186 / 197 → 169 / 176 | 438 655 → 438 876 |
| Empezar → Monaco | 1 681 / 1 806 → 1 233 / 1 348 | 1 106 / 1 143 → 897 / 939 | 1 407 090 → 1 360 728 |
| Empezar → sencillo | 903 / 928 → 491 / 524 | 313 / 332 → 158 / 165 | 164 558 → 118 197 |
| Inicio → Continuar visible | 285 / 370 → 310 / 467 | 163 / 197 → 155 / 178 | 458 641 → 458 756 |
| Continuar → Monaco | 1 288 / 1 338 → 1 303 / 1 513 | 974 / 1 009 → 934 / 958 | 1 366 647 → 1 364 074 |

La mediana desde la acción inicial hasta escribir bajó en ambos modos. En
cambio, en desarrollo la portada tardó 30 ms más e Inicio 25 ms más. Las
series no se alternaron. La portada sin sesión añade dos lecturas Prisma en
paralelo; no se midió el número de sentencias SQL ni se aisló su coste.
Progreso aún incluía los dos marcadores de código histórico en todas las rondas.

Pasaron 10 recorridos por modo: aceptación, movimiento, arrastre, registro por
enlace directo y tres de Inicio. En compilado se repitieron cuatro tras perder
la conexión con la aplicación y PostgreSQL entre tandas; se mantuvo WSL activo
durante la repetición. En desarrollo se comprobó el foco de la acción principal
y la ausencia de desborde horizontal en portada e Inicio con zoom real al 200 %,
720, 390 y 320 px útiles, ambos temas y movimiento reducido. No se inició
Piston ni se probaron dispositivos físicos.

### Resultados de la fase 3

**Las tres navegaciones internas cumplen la meta de 300 ms en compilado.**
El 18 de diciembre se repitió la serie de la fase 2 (`98bc2e4`) con los
mismos 224 ejercicios y el mismo protocolo. Cada celda de tiempos muestra
mediana / p95 en ms de 20 rondas tras el calentamiento, antes → después.
La última columna compara medianas de transferencia en compilado.

| Escenario | Desarrollo | Compilado | Compilado (B) |
| --- | ---: | ---: | ---: |
| Rutas | 366 / 414 → 164 / 187 | 333 / 349 → 66 / 87 | 6 913 → 9 535 |
| Ejercicios | 367 / 398 → 160 / 178 | 334 / 350 → 51 / 60 | 5 311 → 5 313 |
| Filtro | 144 / 191 → 157 / 169 | 77 / 81 → 69 / 80 | 16 500 → 10 047 |
| Progreso | 387 / 450 → 301 / 343 | 351 / 353 → 85 / 93 | 19 345 → 19 346 |
| Portada | 312 / 349 → 343 / 369 | 160 / 169 → 186 / 197 | 580 170 → 438 655 |
| Empezar → Desde cero | 388 / 432 → 421 / 503 | 372 / 377 → 115 / 124 | 34 206 → 62 847 |
| Desde cero → Monaco | 1 127 / 1 264 → 1 202 / 1 333 | 854 / 904 → 948 / 977 | 1 359 723 → 1 331 413 |
| Empezar → Monaco (dos clics) | 1 564 / 1 713 → 1 681 / 1 806 | 1 258 / 1 301 → 1 106 / 1 143 | 1 403 184 → 1 407 090 |
| Empezar → sencillo (dos clics) | 873 / 2 005 → 903 / 928 | 557 / 568 → 313 / 332 | 171 132 → 164 558 |
| Inicio → Continuar visible | 356 / 459 → 285 / 370 | 155 / 167 → 163 / 197 | 602 981 → 458 641 |
| Continuar → Monaco | 1 204 / 1 248 → 1 288 / 1 338 | 885 / 977 → 974 / 1 009 | 1 393 255 → 1 366 647 |
| Monaco directo | 1 382 / 1 449 → 1 523 / 1 582 | 1 003 / 1 064 → 1 078 / 1 102 | 1 997 066 → 1 814 117 |
| Recarga de Monaco | 938 / 1 073 → 1 005 / 1 160 | 708 / 751 → 740 / 775 | 24 327 → 23 549 |
| Sencillo directo | 621 / 1 068 → 725 / 766 | 303 / 311 → 325 / 346 | 765 016 → 571 585 |
| Recarga del sencillo | 467 / 633 → 492 / 517 | 164 / 189 → 174 / 205 | 18 926 → 18 149 |

En compilado hubo una respuesta `_rsc` por clic en las 20 rondas con sesión
por destino. Desde su fin hasta detectar el enlace, la mediana / p95 pasó de
304 / 315 a 19 / 23 ms en Rutas, de 308 / 321 a 21 / 23 ms en Ejercicios y
de 308 / 312 a 37 / 42 ms en Progreso. Se incluye el coste de detección de
Playwright. La fase 2 usó una tanda independiente; ahora la
[serie habitual](verification.md#línea-base-con-docker) registra ambas marcas.

#### Pantalla de carga

Para aislar la espera de la fase 2 se cambió solo `loading.tsx` en el
contenedor de desarrollo de esa revisión. Un observador del DOM midió desde
el clic hasta el primer enlace de destino con dimensiones. Se descartó la
primera vuelta y se hicieron 20 por variante como invitado, en el mismo
navegador y sin recargar entre clics.

| Destino | Con pantalla de carga (ms, mediana / p95) | Sin ella |
| --- | ---: | ---: |
| Rutas | 333 / 340 | 81 / 97 |
| Ejercicios | 331 / 334 | 84 / 97 |

La pantalla de carga aparecía a los 22 ms de mediana. En Ejercicios el tiempo
desde el fin de la respuesta hasta el enlace bajó de 264 a 20 ms. El cambio
evita sustituir la página por un estado intermedio. La navegación principal
marca el enlace pendiente con `useLinkStatus` y mantiene la página anterior
disponible. Se pierde la vista previa de carga compartida en las rutas de
plataforma; los enlaces fuera de esa navegación no tienen el indicador.
El cambio también afecta a la precarga. En compilado se transfirieron
28 641 B más entre el clic de portada y Desde cero; la medición excluye
los recursos iniciados antes del clic.

#### Descarga y montaje

Los enlaces y la selección de nivel usan `path-navigation`, sin importar
los módulos del currículo. Solo se precarga la variante normal de Nunito;
los comentarios en cursiva del editor usan la fuente de código. El taller
sigue recibiendo la lección del ejercicio abierto. Se aplaza el montaje
de su teoría, el glosario, los pasos preparados, el caso personal y las
notas, así como el detalle de habilidades y la comparación de intentos de
Progreso. Una vez abiertos conservan su estado al cerrar. Aplazar el montaje
no evita que los datos de los componentes de servidor viajen al navegador:
el archivo histórico sigue pendiente para la fase 5.

En la entrada directa en compilado, Nunito normal transfirió 130 307 B y la
cursiva pasó de 141 434 B a cero. Los bloques JavaScript de Next bajaron
40 651 B con ambos editores. Ya no aparece el bloque de 31 462 B del
currículo ni se encontraron sus textos de control en los 37 bloques de la
imagen. En una comprobación de movimiento por modo, los nodos del documento
con Monaco bajaron de 565 a 489 en compilado y de 571 a 498 en desarrollo.

**Límites.** Descargar menos no aceleró la escritura directa: en compilado
la mediana subió 75 ms con Monaco y 22 ms con el sencillo. También subieron
las recargas, aunque se cumplen las dos metas del taller en compilado. El
recorrido completo desde Empezar ganó 152 y 244 ms respectivamente solo en
compilado. Las series no se alternaron, y no se aisló la causa del aumento
ni el efecto individual de cada cambio sobre la escritura. No se repitieron
el arranque ni los recuentos SQL y Prisma.

Se probaron 15 recorridos por modo, incluidos el teclado con respuesta
retenida en móvil, la elección de nivel, el foco, las notas, el glosario,
los pasos, la comparación de intentos, las rutas y el arrastre. En desarrollo
el primer intento de abrir el último ejercicio de «Conecta las ideas» agotó
la espera y seguía en la ruta. Pasó dos veces al repetir sin cambios y a la
primera en compilado. No se identificó la causa.

### Resultados de la fase 2

**Se redujeron las consultas, pero no se acortó la navegación.** El 18 de
diciembre se repitió el protocolo de la fase 1 en ambos modos de Docker con
los mismos datos de prueba. En los 20 documentos de cada escenario por modo,
Rutas y Progreso pasaron de dos lecturas de rutas a una. La acción posterior
que guarda la visita se verificó por su resultado, fuera del recuento de GET.

| Documento | Operaciones Prisma antes → después | SQL antes → después |
| --- | ---: | ---: |
| Rutas | 12 → 11 | 22 → 20 |
| Progreso | 22 → 21 | 43 → 41 |
| Taller de saludo sin sesión | 4 → 3 | 12 → 8 |
| Taller con borrador | 10 → 8 | 26 → 20 |
| Inicio | 13 → 13 | 22 → 22 |

Mediana / p95 en ms, antes → después, 20 rondas tras el calentamiento.
La última columna compara la mediana de bytes transferidos en compilado.

| Escenario | Desarrollo | Compilado | Compilado (B) |
| --- | ---: | ---: | ---: |
| Inicio → Continuar visible | 346 / 391 → 356 / 459 | 138 / 181 → 155 / 167 | 602 979 → 602 981 |
| Rutas | 364 / 370 → 366 / 414 | 332 / 349 → 333 / 349 | 6 914 → 6 913 |
| Ejercicios | 365 / 367 → 367 / 398 | 333 / 336 → 334 / 350 | 5 312 → 5 311 |
| Progreso | 384 / 404 → 387 / 450 | 348 / 353 → 351 / 353 | 19 335 → 19 345 |
| Desde cero → Monaco | 1 093 / 1 181 → 1 127 / 1 264 | 853 / 954 → 854 / 904 | 1 359 185 → 1 359 723 |
| Continuar → Monaco | 1 151 / 1 258 → 1 204 / 1 248 | 868 / 1 005 → 885 / 977 | 1 392 722 → 1 393 255 |
| Monaco directo | 1 386 / 1 443 → 1 382 / 1 449 | 960 / 1 093 → 1 003 / 1 064 | 1 997 078 → 1 997 066 |
| Recarga de Monaco | 916 / 1 002 → 938 / 1 073 | 702 / 735 → 708 / 751 | 24 341 → 24 327 |
| Sencillo directo | 622 / 662 → 621 / 1 068 | 290 / 322 → 303 / 311 | 765 026 → 765 016 |

Las medianas de entrada directa en compilado subieron 43 ms con Monaco y
13 ms con el sencillo, aunque bajaron sus p95. Ambos mantienen las metas de
apertura y recarga. Las series no se alternaron y también varió la portada,
de 151 a 160 ms. En desarrollo hubo picos simultáneos en varias páginas:
en la ronda 11, la portada previa al editor sencillo tardó 3 541 ms y Rutas
2 468 ms. Se conservaron las muestras. No se aisló la causa de esos picos.

Para localizar la espera de navegación se hicieron otras 20 rondas en
compilado. Se comparó el clic, el `responseEnd` de la petición `_rsc` del
destino y la aparición del enlace. Hubo una respuesta de ese tipo por clic.

| Destino | Clic → fin de respuesta (ms) | Fin de respuesta → enlace (ms) |
| --- | ---: | ---: |
| Rutas | 31 / 37 | 304 / 315 |
| Ejercicios | 28 / 36 | 308 / 321 |
| Progreso | 42 / 57 | 308 / 312 |

El tramo posterior a la respuesta ya supera los 300 ms. En la fase 3 conviene
medir cuándo se reemplaza el estado de carga por el contenido y cuándo se
puede interactuar. Esta observación no distingue renderizado, planificación
de la transición y coste de la automatización.

Pasaron los cuatro recorridos de aceptación, movimiento y arrastre en ambos
modos. El recorrido entre cuentas comprueba ahora la apertura de un repaso,
el siguiente ejercicio y que una visita sin ruta válida limpia la anterior.
En compilado se verificaron además el orden de las cuatro rutas, Python como
lenguaje público y dos recorridos multarchivo, uno con Piston real.

### Resultados de la fase 1 · 17 de diciembre de 2026

**El taller cumple las dos metas de escritura en el modo compilado.** Rutas,
Ejercicios y Progreso superan la meta de navegación de 300 ms incluso con
recursos en caché. La primera acción de «Empezar» todavía lleva a Desde cero;
se necesita un segundo clic para escribir.

Mediana / p95 de 20 repeticiones por modo. Los bytes son medianas de
transferencia por intervalo. Los tiempos están en milisegundos.

| Escenario | Desarrollo (ms) | Compilado (ms) | Desarrollo (B) | Compilado (B) |
| --- | ---: | ---: | ---: | ---: |
| Arranque de los tres servicios | 14 187 / 21 801 | 8 777 / 10 554 | — | — |
| Portada → enlace Empezar | 298 / 355 | 151 / 163 | 1 543 412 | 580 171 |
| Clic en Empezar → Desde cero | 333 / 415 | 365 / 379 | 362 062 | 34 217 |
| Desde cero → escribir en Monaco | 1 093 / 1 181 | 853 / 954 | 1 831 081 | 1 359 185 |
| Empezar → escribir en Monaco (dos clics) | 1 469 / 1 617 | 1 206 / 1 376 | 2 193 143 | 1 403 209 |
| Reabrir desde la ruta, Monaco | 791 / 822 | 305 / 402 | 14 828 | 13 610 |
| Inicio → enlace Continuar | 346 / 391 | 138 / 181 | 1 626 358 | 602 979 |
| Continuar → escribir en Monaco | 1 151 / 1 258 | 868 / 1 005 | 1 875 091 | 1 392 722 |
| Reabrir desde Inicio, Monaco | 823 / 874 | 338 / 471 | 16 105 | 20 660 |
| Empezar → escribir en el sencillo (dos clics) | 822 / 903 | 560 / 570 | 955 731 | 171 157 |
| Desde cero → escribir en el sencillo | 434 / 470 | 150 / 165 | 593 669 | 127 132 |
| Reabrir desde la ruta, sencillo | 324 / 374 | 112 / 116 | 9 128 | 7 121 |
| Continuar → escribir en el sencillo | 525 / 603 | 198 / 251 | 637 254 | 159 115 |
| Reabrir desde Inicio, sencillo | 418 / 467 | 113 / 148 | 9 980 | 7 376 |
| Taller directo, Monaco, caché vacía | 1 386 / 1 443 | 960 / 1 093 | 3 171 529 | 1 997 078 |
| Recarga, Monaco | 916 / 1 002 | 702 / 735 | 22 490 | 24 341 |
| Taller directo, sencillo, caché vacía | 622 / 662 | 290 / 322 | 1 934 117 | 765 026 |
| Recarga, sencillo | 425 / 496 | 163 / 170 | 16 789 | 18 938 |
| Inicio → Rutas | 364 / 370 | 332 / 349 | 8 518 | 6 914 |
| Rutas → Ejercicios | 365 / 367 | 333 / 336 | 8 444 | 5 312 |
| Filtrar por Iniciación | 132 / 146 | 65 / 80 | 8 240 | 16 518 |
| Ejercicios filtrados → Progreso | 384 / 404 | 348 / 353 | 25 121 | 19 335 |

El primer arranque, incluido en cada serie, tardó 47,65 s en desarrollo
(compilación inicial de portada incluida) y 19,43 s en compilado. Las imágenes
se construyeron aparte, con etapas compartidas y trabajos solapados: unos
200 s en desarrollo según las etapas de BuildKit y 267 s de reloj en compilado. No es una
comparación de la velocidad de construcción.

#### Trabajo del servidor

En una tanda independiente, 20 GET de documento por escenario y modo dieron
los mismos recuentos en todas las repeticiones. Una sonda local temporal
precargada en Node agrupó por petición los eventos `operation` y `db_query`
de Prisma 7.10. No se guardaron sentencias ni parámetros. Se cuentan las
consultas emitidas por Prisma, no el trabajo interno de PostgreSQL, las
precargas del navegador ni las acciones posteriores a la hidratación.

| Documento | Operaciones Prisma | Consultas SQL | `learningPath.findMany` |
| --- | ---: | ---: | ---: |
| Portada sin sesión | 0 | 0 | 0 |
| Desde cero sin sesión | 2 | 6 | 0 |
| Taller de saludo sin sesión | 4 | 12 | 0 |
| Inicio con sesión | 13 | 22 | 1 |
| Taller con borrador de dos líneas | 10 | 26 | 0 |
| Rutas | 12 | 22 | 2 |
| Ejercicios, con o sin filtro | 6 | 14 | 0 |
| Progreso | 22 | 43 | 2 |

- **Fase 2:** Rutas y Progreso piden las rutas en la página y dentro de
  `getPracticeNavigation`. Compartir la lectura dentro de cada petición y
  volver a medir. El recuento no demuestra cuánto aporta a la latencia.
- **Fase 3:** Chromium descargó el bloque de teoría de 98 931 B (31 462 B
  transferidos) y Nunito normal y cursiva (130 307 y 141 434 B) en las 20
  entradas directas en compilado con cada editor. En recarga transfirieron
  0 B. Comprobar el efecto de cada cambio por separado.
- **Fase 5:** tres consultas de Progreso seleccionaron `code`. Los marcadores
  del borrador anterior y del envío archivado aparecieron en el HTML de la
  propia cuenta sin abrir los desplegables en todas las repeticiones.

#### Comprobaciones de interacción

Pasaron los cuatro recorridos de aceptación y el arrastre en cada modo.
La prueba de movimiento pasó 20 veces por modo: tres suscripciones y un
cambio de tamaño en los cuatro fotogramas observados. La mediana / p95 de
aparición del enunciado fue 314 / 331 ms en desarrollo y 171 / 187 ms en
compilado. La aparición de texto en Monaco fue 1 339 / 1 371 y 1 115 / 1 139 ms.
Esta prueba usa las esperas de Playwright en otra serie; sus tiempos no son
hitos de la prueba de escritura. En desarrollo se recuperaron las 20 muestras
del registro porque la opción `--repeat-each` sobrescribía el JSON. Se
corrigió el sufijo y se verificaron 20 archivos distintos en compilado.

Con una salida real de Piston visible, se insertaron 20 caracteres por editor
y modo. Mediana / p95 hasta observar cada cambio: sencillo 22 / 53 ms y
Monaco 25 / 61 ms en desarrollo; sencillo 9 / 16 ms y Monaco 9 / 11 ms en
compilado. Se conservó el foco al escribir y el texto tras arrastrar ambos
separadores y contraer y expandir los resultados. Es una muestra automatizada
local por editor; no mide la percepción de usuarios ni la capacidad del ejecutor.

### Método de la fase 1

Se midió la revisión `e5e024d` en Windows y Docker Engine 29.9.2 sobre
Ubuntu 24.04 (WSL2). Node 24.16.0, Next 16.4.6, Prisma 7.10.0, PostgreSQL
18.3, Playwright 1.64.0 y Chromium 156.0.8078.4 sin interfaz a 1440 × 1000.
Misma base de Docker: 224 ejercicios publicados. Una cuenta de prueba por
serie con un ejercicio resuelto, otro pendiente, un borrador de versión
anterior y un envío archivado; sesiones de invitado independientes.

Para repetir las [mediciones de navegador](verification.md#línea-base-con-docker),
separar la primera ronda de navegación y calcular la mediana (promedio de los puestos
10 y 11) y el p95 (puesto 19) de 20 repeticiones ordenadas por métrica.

- **Arranque:** `stop` de los tres servicios, después desde `up -d --no-build`
  hasta recibir la portada completa con `landing-title` en el host. Se prueba
  cada 100 ms si todavía no hay respuesta. Incluye la espera de PostgreSQL.
  WSL y el motor ya están en marcha. El primer arranque cambia el contenedor
  de aplicación; los siguientes conservan su caché en disco.
- **Navegación:** desde el clic hasta que el enlace de destino tiene dimensiones
  en pantalla. En el filtro, desde seleccionar Iniciación hasta poder quitarlo.
  El recorrido interno con sesión es Inicio → Rutas → Ejercicios → filtro →
  Progreso. La comprobación del archivo inspecciona además el HTML completo
  de una petición autenticada con marcadores ficticios.
- **Taller:** desde el clic o el inicio del documento hasta ver el texto
  insertado con el teclado de Playwright. Se espera al código inicial y se
  comprueba que deshacer lo recupera. Incluye el coste de automatizar el foco
  y la escritura. En la reapertura se vuelve al origen en el mismo contexto y
  se repite el clic. La entrada directa y la recarga usan `logica-dos-parametros`.
- **Transferencia:** `transferSize` de Navigation y Resource Timing para los
  recursos iniciados y terminados durante cada intervalo. Es una estimación
  del navegador, no una captura de red. Excluye precargas anteriores al clic,
  recursos pendientes al acabar y datos de un documento anterior si se
  reemplaza. Las filas de un mismo recorrido pueden solaparse.

### Evidencia inicial del 17 de diciembre de 2026

- Seis lecturas de `sourceSnapshot` con Node 24.16.0 en Windows recorrieron
  510 archivos y 4 443 012 bytes por ronda. Duraron 402, 268, 263, 272, 276
  y 268 ms. La prueba aislada mide el seguimiento de archivos en desarrollo;
  el sincronizador de Windows no estaba activo en las series de Docker.

### Seguimiento de archivos en la fase 7

El 18 de diciembre de 2026 se comparó `sourceSnapshot` de `4c56e10` con la
[lectura por lotes](../scripts/docker-watch.mjs) en Windows y Node 24.16.0.
Ambas versiones recorrieron los mismos 514 archivos (4 220 514 bytes) desde
la raíz. Se descartó el calentamiento y se alternó el orden de ejecución
durante 20 rondas. En cada una coincidieron las rutas, su orden y todos
los valores SHA-256.

| Lectura | Mediana | p95 |
| --- | ---: | ---: |
| Un archivo por vez | 140,4 ms | 147,3 ms |
| Hasta ocho archivos a la vez | 42,7 ms | 45,4 ms |

Cada sondeo sigue leyendo el contenido completo. Las
[pruebas del seguimiento](../tests/docker-watch.test.ts) cubren ediciones
con el mismo tamaño y fecha, altas, renombrados, borrados y exclusiones.
La medición abarca solo el recorrido en el host. Quedan fuera la espera de
un segundo, las consultas a Docker, la copia al contenedor y la recarga de Next.js.

### Regresiones que se deben evitar

Perfilar escritura con resultados visibles y arrastres antes de añadir cachés,
índices o modificar la reconciliación del seguimiento. Conservar el presupuesto
de caducidad, reserva idempotente y progreso atómico. Las pruebas relevantes
incluyen `tests/e2e/workspace-optimization.spec.ts`,
`tests/e2e/performance.spec.ts` y las regresiones de catálogo.

Las comparaciones antiguas de desarrollo no son un benchmark actual. Las pruebas
de navegador requieren autorización de arranque; los recorridos con doble HTTP
no validan Piston real. Resultados y límites: [verification.md](verification.md).
