# Rendimiento y capacidad de Itera

Itera sigue siendo local. Para repetir las mediciones, sigue la
[guía de verificación](verification.md#interfaz-y-rendimiento).
El tamaño del catálogo, la actividad guardada y los envíos simultáneos
afectan a partes distintas de la aplicación.

## Referencia local de Atlas · 27-12-2026

Comparación de la edición `logica-python-v1` (295 actividades, 49 módulos;
banco separado de 136 opciones). Intel i7-10700F, 16 procesadores lógicos,
7,7 GiB asignados a WSL2, Ubuntu 24.04, Docker 29.9.2, Compose 5.6.1,
PostgreSQL 18.3 efímero y Next 16.4.6 compilado. En Atlas: Node 24.16.0,
Chromium 156.0.8078.4 y Python 3.12.0 en la
[imagen fijada de Piston](../docker/compose.yaml). Un trabajador.
Cada par indica **mediana / p95** de 20 rondas tras excluir el calentamiento.

### Navegación y escritura

La primera columna de tiempos viene de `41d1c5a`. La segunda corresponde
a Atlas con paginación, sobre `00424d0`. Se usaron los mismos ejercicios y
actividad de referencia. Cambió la navegación de Inicio y desapareció el
listado independiente de Ejercicios. Las filas de Modo infinito son nuevas.

| Acción | Fase 1 (ms) | Atlas (ms) | Bytes en Atlas | SQL en Atlas |
|---|---:|---:|---:|---:|
| Inicio con cuenta, Monaco | 121 / 146 | 130 / 159 | 460919 / 460919 | 20 / 20 |
| Rutas | 40 / 68 | 46 / 56 | 6638 / 6640 | 19 / 19 |
| Progreso | 58 / 78 | 81 / 96 | 18973 / 18976 | 41 / 41 |
| Invitado, empezar con Monaco | 892 / 1033 | 947 / 1026 | 1380301 / 1396563 | 8 / 8 |
| Cuenta, abrir con Monaco | 943 / 999 | 962 / 1047 | 1382429 / 1386069 | 35 / 35 |
| Cuenta, volver con Monaco | 310 / 386 | 345 / 415 | 13493 / 13495 | 35 / 35 |
| Cuenta, abrir con editor sencillo | 180 / 218 | 196 / 236 | 117014 / 120656 | 35 / 35 |
| Cuenta, volver con editor sencillo | 113 / 131 | 116 / 148 | 8394 / 8397 | 35 / 35 |
| Directo, Monaco | 1040 / 1169 | 1066 / 1175 | 1836222 / 1836224 | 6 / 6 |
| Directo, sencillo | 286 / 331 | 323 / 338 | 570808 / 570810 | 6 / 6 |
| Retomar T01, primera carga de Monaco | — | 954 / 992 | 1361349 / 1361354 | 22 / 22 |
| Retomar T01, primera carga del sencillo | — | 160 / 163 | 95935 / 95942 | 22 / 22 |

Las medianas cumplen los objetivos locales de 300 ms para navegar, 2,5 s
para escribir al abrir y 1 s al volver. Progreso aumentó 23 ms y pasó de
16.331 a 18.973 bytes de mediana con las mismas 41 llamadas. Abrir con
cuenta pasó de 33 a 35 llamadas. El acceso directo con Monaco sigue en
torno a 1,84 MB. Diferencias pequeñas entre series pueden deberse a
variación del equipo. Falta medir el efecto de una red pública.

### Volumen y paginación

Se reutiliza la pestaña y su caché, con una práctica pendiente de T01.
Cada fila añade datos a la anterior. Historial abre la sección de Progreso
desde Inicio y Rutas se abre desde allí. Los envíos sintéticos no se ejecutan.

| Datos tras cada incremento | Inicio (ms) | Historial (ms) | Rutas (ms) |
|---|---:|---:|---:|
| Una cuenta, borrador y un aprobado | 112 / 121 | 82 / 88 | 51 / 59 |
| +1.000 cuentas y 10.000 envíos ajenos | 117 / 140 | 83 / 97 | 50 / 62 |
| +2.000 envíos propios y 2.000 prácticas con un intento | 113 / 132 | 229 / 236 | 56 / 65 |
| +1.000 fichas sin ruta | 130 / 138 | 240 / 247 | 99 / 110 |

En el último escenario, Rutas generaba las mil filas aunque el desplegable
estuviera cerrado. Al presentar 24 por página y consultar sus estrellas,
pasó de **532 / 569 a 99 / 110 ms** y de **698964 / 698965 a
22466 / 22467 bytes**, con 20 llamadas SQL en ambas series. Los metadatos
del catálogo se siguen leyendo completos para calcular rutas y recomendaciones.
El historial propio reciente elevó el coste de Progreso aun manteniéndose
en 42 llamadas. Conviene repetir con actividad repartida en el tiempo antes
de cambiar el cálculo del diario, que usa el calendario local del navegador.

### Piston real, una evaluación a la vez

| Referencia v1 | POST (ms) | Hasta primera ejecución (ms) | Consultar Python (ms) | Ejecutar (ms) | Veredicto por API (ms) |
|---|---:|---:|---:|---:|---:|
| Rutas A01.1, programa | 16 / 19 | 20 / 22 | 2 / 2 | 45 / 61 | 80 / 141 |
| Rutas B01.1, función | 16 / 19 | 20 / 24 | 2 / 3 | 312 / 374 | 389 / 454 |
| Modo infinito T01, programa | 12 / 16 | 14 / 17 | 1 / 1 | 132 / 176 | 192 / 254 |

Los 60 envíos medidos fueron admitidos y aprobados. Al repetir el POST
de cada calentamiento con la misma clave se recuperó el mismo identificador,
sin otro intento. Los resultados corresponden a estos tres ejercicios.
Quedan pendientes la saturación, las interrupciones reales del ejecutor,
los proyectos y las evaluaciones largas. Una serie anterior en el mismo equipo
dio medianas de 74, 317 y 133 ms hasta el veredicto: conviene repetir una
referencia contemporánea antes de atribuir un cambio al juez.

## Cómo interpretar las series

### Interfaz

La [prueba de navegador](../tests/baseline.spec.ts) usa Chromium a
1440 × 1000. Mide la entrada al mostrar la acción de Inicio, la navegación
desde el clic hasta que el destino tiene dimensiones y el taller hasta
insertar texto. Deshace la escritura y exige recuperar el contenido original.
Hay un contexto nuevo por editor y tipo de acceso. La vuelta reutiliza
el contexto de apertura. El enlace directo a B01.1 evita precargas desde
Inicio. Modo infinito reanuda el borrador de T01 sin un nuevo sorteo.

`bytes` suma `transferSize` de los recursos iniciados y terminados en la
ventana observada. Puede excluir precargas o descargas aún en curso.
`sql` es la diferencia de llamadas de `pg_stat_statements` en la base
efímera, excluyendo el propio contador y la comprobación de disponibilidad.
Incluye actividad auxiliar coincidente como autoguardados. No se ejecuta
Python al medir estas acciones.

### Ejecución de Python

La [serie de Piston](../tests/piston-baseline.spec.ts) envía referencias
fijas por la API de Itera, una cada vez. En el contenedor del navegador,
el servidor de prueba [observa las peticiones HTTP](../tests/support/piston-timing.mjs)
al ejecutor con el mismo reloj monotónico que el cliente de prueba.
Se conservan solo duraciones por envío y estadísticas de cada escenario.

| Campo (ms) | Intervalo observado |
|---|---|
| `postMs` | Inicio del POST hasta la respuesta de admisión. |
| `firstExecuteMs` | Inicio del POST hasta la primera petición de ejecución. Incluye validación, reserva, preparación y consulta de Python. |
| `lookupMs` | Suma de llamadas de consulta de entornos a Piston durante el intento. |
| `executeMs` | Suma de llamadas de ejecución hasta recibir sus respuestas; incluye transporte y preparación interna. |
| `verdictMs` | Inicio del POST hasta leer el primer veredicto final por API, con 50 ms entre consultas. |

Los intervalos se solapan. Evita sumarlos o deducir tiempo de CPU, espera
en cola o capacidad a partir de ellos. Para comparar otro ejecutor, conserva
la misma tarea, versión, entorno, sondeo y concurrencia; registra de nuevo
las marcas que cambien de significado. La comparación común más directa
es el tiempo hasta el veredicto. Separa el coste interno del nuevo ejecutor
y, si existe, la espera en cola.

## Python en el navegador

La [prueba local](verification.md#prueba-local-de-python-en-el-navegador) mide
una muestra ficticia con `input()` y dos impresiones. No mide Monaco, el juez
ni el catálogo de Itera y no es comparable con un veredicto de Piston. La
[serie de Playwright](../tests/browser-python/measure.mjs) usa un perfil nuevo
por ronda, escribe un espacio, restablece la muestra y la ejecuta dos veces.
Después inicia un bucle y lo detiene. Se descarta un calentamiento por motor.

- **Escribir**: desde la navegación hasta comprobar que el editor ha cambiado.
- **Descargar**: petición del manifiesto, transferencia desde `127.0.0.1`,
  verificación y preparación en memoria. La cifra de bytes suma el tamaño
  comprimido de esos cuerpos HTTP, sin cabeceras, página ni fuentes.
- **Arrancar**: desde que están disponibles los recursos hasta que el worker
  avisa de que Python está listo. Cada caso crea un intérprete nuevo.
- **Primera y repetición**: tiempo total del controlador hasta leer la salida.
  Solo la primera descarga Python. **Ejecutar** mide el tramo de la repetición
  posterior al arranque, incluido el intercambio de mensajes.
- **Detener**: desde la acción de cancelar hasta que el marco confirma que llamó
  a `terminate()` y se actualiza el estado. No mide cuándo se libera la memoria.

**Referencia de la prueba · 28-12-2026.** Windows x64, i7-10700F, 16 GiB,
Node 24.16.0 y Playwright 1.64.0 sin interfaz gráfica. Pyodide 314.0.8 con
Python 3.14.2. Mediana / p95 en ms, 20 rondas por motor sobre `b28b2b8`
con el prototipo local. No incluye la latencia de una red pública.

| Intervalo | Chromium 156.0.8078.4 | Firefox 157.0 | WebKit 27.2 |
|---|---:|---:|---:|
| Escribir | 84 / 87 | 126 / 135 | 115 / 138 |
| Descargar | 120 / 126 | 548 / 550 | 215 / 250 |
| Arrancar en frío | 1888 / 2023 | 2546 / 2559 | 1967 / 2042 |
| Primera ejecución completa | 2021 / 2154 | 3101 / 3114 | 2210 / 2279 |
| Repetición completa | 1920 / 1973 | 2553 / 2585 | 1961 / 2020 |
| Ejecutar tras arrancar, repetición | 13 / 14 | 7 / 8 | 27 / 30 |
| Detener | 0,5 / 0,7 | 1 / 1 | 3 / 4 |

Los tres motores recibieron **6.400.970 bytes** de recursos comprimidos de
Python al principio y **0 bytes** al repetir. La página debe permanecer
abierta: no hay caché para reiniciar sin conexión. La estimación de memoria
JS de la página en Chromium (31,2 MB tras cancelar) no mide el pico del
worker ni la memoria Wasm. Los otros motores no dieron esa estimación.

Incluso sin repetir la descarga, el arranque domina el tiempo de esta
muestra. El p95 de la repetición supera los 2 s en Firefox y por poco en
WebKit. Antes de conectar el taller hay que medir varios casos por intento
y revisar cómo reducir el arranque sin compartir estado entre programas.

## Antes de abrir una web pública

- **Ejecución.** El [Piston local](../docker/compose.yaml) es privilegiado.
  El límite de memoria por trabajo y la red deshabilitada para los programas
  no acreditan aislamiento del equipo anfitrión. Separar físicamente o en
  máquinas virtuales la ejecución de la aplicación y los datos. Probar el
  aislamiento de cada trabajo, la limpieza del almacenamiento temporal y los
  límites conjuntos de CPU, memoria, procesos, disco y salida. El ejecutor
  debe carecer de acceso a las credenciales de la aplicación y a PostgreSQL.
- **Admisión.** [Rutas y Modo infinito](../src/server/execution/service.ts)
  comparten una reserva por cuenta y cuatro en total. Cuando se agotan,
  la API responde 429. Acordar pico y espera admisible antes de autorizar
  carga aislada. Medir solicitudes admitidas y rechazadas, tiempo hasta
  el veredicto, recursos y recuperación al bajar la demanda. Verificar que
  un reintento conserva el intento original y que una interrupción no
  penaliza ni concede progreso. La cola y el cambio de ejecutor se estudian
  por separado.
- **Acceso y abuso.** Definir dominio, HTTPS, orígenes de confianza, cookies,
  límites por cuenta y origen y controles de alta. Hoy la [API de ejecución](../src/app/api/executions/route.ts)
  admite orígenes locales y el [límite de autenticación](../src/lib/auth-security.ts)
  se comparte en el equipo. Definir qué proxy puede informar de la IP
  de origen. Repetir pruebas de titular, revocación, dos
  pestañas y protección de soluciones y casos privados. Evitar guardar
  programas, respuestas o credenciales en registros operativos.
- **Recuperación.** El [correo local](docker.md#recuperación-de-contraseña)
  requiere acceso al equipo. Para internet hace falta un canal de entrega
  verificado, enlaces de un uso y revocación. Acordar retención, pérdida
  máxima de datos y tiempo de recuperación. Cifrar copias independientes
  de PostgreSQL y probar restauración en destino aislado con autorización.
  Los apuntes, el objetivo y los borradores de invitado dependen del
  navegador y quedan fuera de esas copias.

## Escenarios de coste mensual

Referencia de planificación en USD a 27 de diciembre de 2026. Se plantea una
región, Linux, PostgreSQL autogestionado y servidores encendidos todo el mes.
Las cifras de actividad son hipótesis para presupuestar. La viabilidad de
cada configuración depende de una prueba autorizada en hardware equivalente.
No se ha contratado ningún servicio.

| Escenario ilustrativo | Cuentas / evaluaciones diarias | Web y PostgreSQL | Ejecución separada | Otros | USD/mes |
|---|---:|---|---|---|---:|
| Equipo local actual | Uso personal | Equipo existente | Piston local | Sin alojamiento | 0 |
| Piloto | 100 / 200 | Una VM 2 vCPU, 4 GiB: 24 | Una VM 2 vCPU dedicadas, 4 GiB: 42 | Copias: 5 | **71** |
| Varios grupos | 1.000 / 2.000 | Web 2/4: 24; BD 4/8: 48 | Una VM dedicada 4/8: 84 | Copias: 5 | **161** |
| Varias sedes | 10.000 / 20.000 | Dos web 2/4: 48; BD 8/16: 96 | Dos VM dedicadas 4/8: 168 | Copias: 5; balanceador: 12 | **329** |

En la tabla, 2/4 indica 2 vCPU y 4 GiB de RAM por máquina. Fuente de precios:
[Droplets Basic Regular y CPU-Optimized Regular](https://www.digitalocean.com/pricing/droplets),
[Spaces Standard](https://docs.digitalocean.com/products/spaces/details/pricing/)
y [balanceador HTTP regional](https://docs.digitalocean.com/products/networking/load-balancers/details/pricing/)
de DigitalOcean. Es una referencia de precios, sin elección de proveedor.
El coste local excluye equipo, electricidad y mantenimiento.

- **Cálculo:** sumar web, base de datos, ejecutores, almacenamiento de copias
  y balanceador. Se supone tráfico dentro de la franquicia y hasta 250 GiB
  de copias en total; cada GiB adicional cuesta 0,02 USD/mes. Una VM
  dedicada 4/8 adicional suma 84 USD/mes. Una réplica de la BD del último
  escenario sumaría 96 USD/mes; la tabla mantiene una única BD.
- **Sensibilidad:** 2.000 envíos uniformes en diez horas son 0,056 envíos/s;
  si 200 llegan en un minuto son 3,33 envíos/s en ese minuto. Para estimar
  la ocupación media, multiplicar la tasa de llegada por la duración media
  de la reserva bajo esa mezcla de ejercicios. Verificar también ráfagas,
  proyectos y programas lentos antes de decidir cuántos ejecutores hacen falta.
- **Datos:** a 20.000 envíos diarios y 10 KiB por intento como supuesto,
  90 días ocuparían unos 17,2 GiB antes de índices, versiones, archivos
  y copias. Medir tamaños y retención reales antes de fijar almacenamiento.
  Los ejemplos sintéticos de rendimiento tienen cuerpos pequeños.
- **Fuera del subtotal:** impuestos, dominio, correo, operación, supervisión,
  defensa adicional, exceso de transferencia, alta disponibilidad y ensayos
  de recuperación. Revisar tarifas, ubicación y privacidad antes de contratar.
