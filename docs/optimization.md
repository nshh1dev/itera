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

La práctica solapa ejercicio, catálogo y ruta; el historial empieza cuando se
conoce el ejercicio. Se descartó separar la lectura de una variante de sus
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

La [fase 1 del plan](roadmap.md#orden-de-entrega) estableció la línea base.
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
2. Recorrer Portada → Desde cero → taller como invitado e Inicio → taller
   con una cuenta que tenga trabajo pendiente. Medir también Rutas, Ejercicios
   con filtros y Progreso con historial. Cuando cambie la portada, comparar
   el tiempo total desde «Empezar» hasta poder escribir y registrar los pasos.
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

### Regresiones que se deben evitar

Perfilar escritura con resultados visibles y arrastres antes de añadir cachés,
índices o modificar la reconciliación del seguimiento. Conservar el presupuesto
de caducidad, reserva idempotente y progreso atómico. Las pruebas relevantes
incluyen `tests/e2e/workspace-optimization.spec.ts`,
`tests/e2e/performance.spec.ts` y las regresiones de catálogo.

Las comparaciones antiguas de desarrollo no son un benchmark actual. Las pruebas
de navegador requieren autorización de arranque; los recorridos con doble HTTP
no validan Piston real. Resultados y límites: [verification.md](verification.md).
