# Verificar y entregar un cambio

Define qué acción probarás, qué resultado esperas y qué fallo quieres detectar.
Desde la raíz instala las dependencias con Node 24 y `npm ci`. La suite completa
usa Python local. Para reproducir CI usa Python 3.12. Si el ejecutable se llama
de otra forma o tienes varias versiones, indica su ruta en `PYTHON_BIN`.
En PowerShell puedes usar `npm.cmd` y `npx.cmd`.

## Comprobaciones locales

Estas órdenes funcionan sin Docker, base de datos ni archivo `.env`.
Para desactivar la telemetría local de Next define `NEXT_TELEMETRY_DISABLED=1`,
como en Docker y CI.

| Cambio | Qué ejecutar |
|---|---|
| Solo documentación | Contrasta las instrucciones con el proyecto. `npm run check:docs` revisa enlaces, guías, reglas, recuperación local y formato del diff. Usa el índice de Git para encontrar archivos. |
| Código, pruebas o configuración | Durante el desarrollo, `npm run check:quick` incluye lint, tipos, documentación y pruebas seleccionadas. Para entregar, `npm run check` ejecuta lint, tipos, pruebas locales y build en orden. Reutiliza resultados recientes de la misma revisión. |
| Contenido de Python | Comprueba la [edición](recorrido-python.md), ejecuta `npm run content:audit` y `npm run content:python`. Verifica las referencias y plantillas aparte con [Piston](#catálogo-y-entrenamiento). |

`npm test` descubre `tests/**/*.test.ts` y deja fuera las suites con servicios.
Cada proceso de `npm test` ejecuta hasta cuatro archivos a la vez. En CI,
Node reparte los archivos entre dos máquinas con `--test-shard`. El control
`types` ejecuta el grupo 1/2 después de comprobar los tipos y `tests` el
grupo 2/2 después de validar Compose. Ambos son obligatorios. Para reproducir
un grupo en PowerShell:

```powershell
$anterior = $env:NODE_OPTIONS
try {
  $env:NODE_OPTIONS = '--test-shard=1/2' # o 2/2
  npm.cmd test
} finally {
  $env:NODE_OPTIONS = $anterior
}
```

Para comparar otros límites de concurrencia coloca la opción **antes** del patrón:
`npx tsx --test --test-concurrency=2 "tests/**/*.test.ts"`. Después del patrón
Node la ignora.

La suite incluye las auditorías de Python. En ejercicios de un archivo las soluciones
comparten un arranque de Python por lote, con datos y ámbito nuevos por caso.
Los proyectos usan un proceso y un directorio por caso y variante. Al optimizar
estas pruebas compara también las entradas evaluadas y comprueba que las
soluciones incorrectas siguen fallando.

Si ejecutas pruebas que importan Prisma antes de `typecheck`, genera el cliente
con `npx prisma generate`. No solapes `typecheck` con el build que regenera
Prisma, ni lint con Playwright mientras crea o retira resultados.

## Datos y permisos

- Confirma destino, efecto y autorización antes de cambiar cuentas, permisos,
  catálogo o datos. Si puedes sobrescribirlos, verifica el
  [respaldo y la recuperación](docker.md#respaldo-y-restauración).
  Las [reglas locales](../.codex/rules/itera.rules) solo detectan ciertos prefijos.
- Comprueba en el servidor sesión, origen y titular antes de leer o escribir.
  Prueba dos cuentas, sesión revocada, cambios simultáneos de rol y protección
  del último administrador. Conserva los límites de autenticación y verifica
  que el enlace de recuperación solo funcione una vez.
- Prueba conflictos de borradores y reintentos. Repetir un envío debe recuperar
  el mismo intento. Una interrupción del ejecutor no debe penalizar al alumno
  ni conceder progreso. Separa diagnóstico, entrenamiento y práctica.
- Solo Piston ejecuta programas del alumnado. El juez compara resultados fuera
  del ejecutor. Las fichas completas, soluciones privadas y casos ocultos
  pertenecen al servidor. Revisa respuestas, registros y trazas. Usa datos
  ficticios en CI y comparte únicamente información revisada.
- En actualizaciones compara `npm audit` con `npm audit --omit=dev` y revisa
  la cadena con `npm explain`. La imagen incluye herramientas de mantenimiento.
  Monaco integra su propia copia de DOMPurify en `editor-*.js`. Comprueba el
  archivo servido tras reconstruir la imagen, además del lockfile.

## Prueba local de Python en el navegador

Es una [página de ensayo](../tests/browser-python/index.html), no el taller de Itera.
Usa Node 24 y `npm ci` desde la raíz. No requiere cuenta, `.env`, Next en
marcha, PostgreSQL, Piston ni alojamiento externo. No contiene ejercicios,
soluciones ni pruebas del catálogo. Solo ejecuta [muestras fijas](../tests/browser-python/samples.mjs).

- `npm run python:browser` muestra una dirección temporal en `127.0.0.1`.
  Ábrela, prueba «Bucle sin fin», pulsa «Detener» y vuelve a ejecutar «Entrada
  y salida». Si escribes en el editor, restablece la muestra antes de ejecutar.
  Cierra con Ctrl+C. Solo se recuerda el identificador de la última muestra
  enviada, en ese origen y perfil, no las ediciones de texto libre.
- Para automatizar, instala los motores de Playwright del lockfile una vez con
  `npx --no-install playwright install --no-remove chromium firefox webkit`.
  `npm run test:python:browser` sirve la página en un puerto libre y prueba
  los tres motores. Comprueba los veredictos de las muestras, el plazo de carga
  con el reloj simulado, la recuperación tras fallo de descarga y la cancelación
  sin red. No equivale a probar Safari o un móvil físico.
- Ejecuta `npm run measure:python:browser` por separado, sin otras suites.
  Hace un calentamiento y 20 rondas por motor. Consulta [qué mide](rendimiento.md#python-en-el-navegador).
  Ambos comandos automáticos cierran su servidor y sus navegadores.

El [servidor local](../tests/browser-python/server.mjs) sirve una lista cerrada
con Pyodide 314.0.8 (MPL-2.0, Python 3.14.2) desde npm. La página verifica los
recursos con el manifiesto local y los conserva en memoria. El marco `sandbox`
sin `allow-same-origin` inicia un worker de módulo desechable por caso. Los
módulos `data:` contienen solo código fijo; el intento viaja por mensajes.
La política del marco impide conexiones (`connect-src 'none'`). Se exigen
orígenes opacos para marco y worker. El programa tiene 3 s desde el arranque
del intérprete y 64 KiB conjuntos de consola; la carga tiene su propio plazo
de 30 s. El proyecto reabre únicamente `cuenta.txt` junto con las fuentes fijas.

**Límites:** no hay cuota dura de memoria. El identificador del canal, la
validación de respuestas y la restricción de las API de JavaScript son
precauciones, no una certificación de aislamiento para código arbitrario.
No habilites programas libres. La instalación sigue enviando código a Piston.
Las sondas de seguridad requieren autorización aparte.

## Probar el guardado en el navegador

Con Node 24 y las dependencias instaladas, ejecuta `npm run storage:browser`
y abre el [cuaderno local](http://127.0.0.1:4174/cuaderno). Usa datos ficticios.
La página no ejecuta código, no consulta el catálogo ni concede progreso real.
Se puede cerrar con Ctrl+C y volver a abrir con el mismo comando. Mantén el
mismo perfil, protocolo, host y puerto para recuperar tus datos.

1. Escribe en `main.py`, `saludo.py` y «Mi apunte». Espera a ver «Guardado en
   este navegador». Cierra y vuelve a abrir el navegador. Comprueba los tres campos.
2. Abre la misma dirección en dos pestañas. Edita en la primera y luego en la
   segunda. Sigue escribiendo tras el aviso. Recarga ambas y usa «Comparar
   versiones» para comprobar que conservas los dos textos.
3. Pulsa «Descargar mi progreso». Abre el JSON con un editor de texto. Compara
   los archivos y apuntes de ambas versiones. Cambia un texto, desactiva el
   recordatorio y vuelve a abrir la página. La descarga sigue disponible.

La [copia personal](../src/lib/browser-work.ts) es JSON en UTF-8, versión 1.
Contiene datos personales, incluido lo que escribas en el código y los apuntes.
No incluyas contraseñas. Guarda el archivo en privado. Se puede consultar fuera
de Itera. No hay importación ni sincronización. El navegador solo permite
registrar que se solicitó la descarga. Comprueba que tengas el archivo.
Si hay cambios en memoria se incluyen en `unsaved`. Si la lectura falla,
`partial: true` indica que solo se pudo copiar lo disponible en la pestaña.
El [respaldo de Docker](docker.md#respaldo-y-restauración) sigue siendo independiente.

El [repositorio](../src/lib/browser-storage.ts) usa IndexedDB `itera-personal` v1.
Conserva las identidades de edición, modalidad, actividad, variante, sesión y
versión de ejercicio aunque la ficha se retire. El historial incluye visitas
e intentos con versiones del juez, Pyodide y Python. Un dato histórico desconocido
queda en `null`. Al comprobar se guarda primero el código enviado. El resultado
y su efecto en el progreso se confirman juntos una sola vez. Web Locks permite
distinguir un intento aún activo en otra pestaña de uno interrumpido. La
recuperación no vuelve a ejecutar programas. Los ejemplos quedan fuera del progreso.

El [autoguardado](../src/lib/browser-notebook.ts) contrasta la revisión al
escribir. Si cambió, crea otra versión y deja el editor activo. La pestaña
recuerda su identificador en `sessionStorage`. Si falta, abre la versión más
reciente y permite consultar las demás. No se leen ni migran los borradores
y apuntes de otras cuentas. Un perfil compartido da acceso al mismo cuaderno.
El modo privado, la falta de espacio o el borrado de datos pueden hacer que
el navegador pierda el trabajo. Ante un error, conserva la pestaña, descarga
una copia y reintenta el guardado. No se promete recuperación tras borrar los
datos y cerrar todas las pestañas.

Ejecuta `npm run test:storage:browser` con los motores de Playwright instalados
como en la [prueba de Python](#prueba-local-de-python-en-el-navegador).
Las [pruebas del cuaderno](../tests/browser-python/storage.integration.mjs)
usan orígenes locales y perfiles desechables. Incluyen intentos ficticios,
reenvíos, respuestas tardías, una actualización abortada, acceso denegado y
falta de espacio simulada. Comparan la descarga con IndexedDB en Chromium,
Firefox y WebKit. Chromium prueba además zoom real al 200 % y cierre y reapertura
del navegador. Falta comprobar el guardado en un teléfono físico.

## Recorrido local de prueba

En la raíz del proyecto, con Node 24 y las dependencias instaladas, genera el
cliente de Prisma con `npx prisma generate` si aún no ejecutaste `npm run typecheck`.
Next comprueba los tipos del proyecto completo, aunque la exportación no usa la
base de datos. Ejecuta `npm run build:web` y luego `npm run preview:web`. Abre
[Inicio](http://127.0.0.1:4175/inicio) con datos ficticios. Usa el mismo perfil,
dirección y puerto para volver a tu trabajo. Cierra la vista previa con Ctrl+C.
Este origen tiene su propio cuaderno, independiente de la instalación y de las
otras pruebas. No traslada cuentas ni modifica el catálogo.

1. Entra en Rutas y abre «Botas para la excursión». Predice el resultado para
   tres pares. Comprueba la plantilla y busca la primera diferencia.
2. Cambia la segunda línea a `print(pares + pares)` y pulsa Ctrl+Enter. Cierra
   la celebración con «Revisar mi código». Abre la solución explicada. El primer
   acierto conserva su clasificación en Progreso.
3. Continúa a «Plazas en el refugio». Pide una pista y consulta la solución.
   Escribe `return literas * 2` con la sangría de la plantilla. Espera al aviso
   de guardado, cierra la pestaña y vuelve a Inicio. Retoma y comprueba. Progreso
   debe mostrar dos aciertos, el segundo con ayuda.
4. Recarga [el primer ejercicio](http://127.0.0.1:4175/ejercicios/pares-de-botas).
   Comprueba que conserva el borrador y el enlace para continuar. La celebración
   solo aparece al conseguir el primer acierto.

Las [dos fichas de prueba](../src/lib/browser-route.ts) solo permiten evaluar
cálculos en las plantillas con enteros de hasta tres cifras, su variable y
hasta tres operaciones de suma, resta o multiplicación. Se puede guardar otra
edición sin evaluarla. Cada ejemplo es público. Una interrupción no cuenta como
fallo. Los intentos y la primera aprobación se registran en IndexedDB. La
[solución explicada](../src/lib/browser-route-help.ts) se carga al pedirla.

La [compilación](../scripts/build-web.mjs) selecciona solo las entradas
`*.web.tsx` y genera una [entrega estática](#entrega-estática) nueva. La
[vista previa](../scripts/serve-web.mjs) comprueba sus archivos y aplica la
política de aislamiento del marco de Python.
No expongas la carpeta con un servidor sin esas cabeceras. Evita ejecutar a la
vez las dos compilaciones porque Next utiliza `.next` en ambas. El taller
comparte los componentes de Atlas y el juez. En esta vista, los [eventos del
navegador](../src/lib/browser-execution.ts) sustituyen al envío y al sondeo
de la API. La instalación conserva el adaptador de cuentas y Piston.

Después de compilar, ejecuta `npm run test:web` con los tres motores de Playwright.
Las [pruebas del recorrido](../tests/browser-python/route.integration.mjs)
abren la exportación en un puerto libre, sin Next en ejecución, servicios de
Docker ni credenciales. Comprueban el recorrido, ambos editores, la cancelación,
el teclado y la vista de 320 px en modo oscuro con movimiento reducido. Chromium
prueba también zoom real al 200 %. La traza admite lecturas locales de archivos
y el parámetro técnico `_rsc` de Next. Solo al entrar en el taller se descargan
el manifiesto y Python. La prueba interrumpe la descarga, edita, guarda y
reintenta. Si IndexedDB falla al abrir, «Reintentar guardado» recupera el código
y el apunte o conserva ambas versiones si ya editaste la plantilla.
Los cuerpos, las cookies y las peticiones a otro origen hacen fallar
la prueba. Para contrastar por separado las dos soluciones con Piston usa
`npm run test:runner` con el ejecutor habitual disponible.

### Entrega estática

La web requiere Internet para abrirse y cargar recursos. En la revisión local
`127.0.0.1` sustituye al alojamiento. No hay instalación, descarga íntegra del
catálogo para el alumno ni modo sin conexión. Python y el cuaderno son locales.
No se necesita un servicio de cuentas ni una API de ejecución para servir la web.

Desde la raíz del repositorio, con Node 24, `npm ci` y el cliente Prisma generado:

```sh
npm run build:web
npm run verify:web
npm run preview:web
```

1. `build:web` crea `.local/web-XXXXXX/` con un nombre nuevo. **Solo `web/`
   contiene los archivos de la web.** `revision.json`, fuera de ella, identifica
   el commit, si había cambios locales, las páginas, los tamaños y las huellas
   SHA-256. Es una lista de revisión, no una firma ni un permiso de publicación.
   No sirvas `.local/` ni incluyas el informe, credenciales o datos de prueba.
2. `verify:web` [compara el contenido](../scripts/web-release.mjs) con el informe.
   Repite la compilación en el mismo entorno y compara los dos `revision.json`.
   Para una entrega revisable usa una revisión limpia. El catálogo de prueba
   contiene 431 fichas sin acreditación y las dos prácticas de la excursión
   siguen separadas. No habilites programas libres.
3. `preview:web` abre un servidor en `127.0.0.1:4175` con la última compilación
   completada. Vuelve a compilar y reinicia el servidor para revisar cambios.
   Puedes añadir `-- web-XXXXXX` a `verify:web` o `preview:web` con el nombre
   impreso por la compilación. Los archivos anteriores se conservan. Cambiar
   la carpeta no cambia el origen ni separa los datos del navegador. Usa solo
   perfiles ficticios y comprueba la compatibilidad del cuaderno antes de volver atrás.

**Contrato HTTP para servir desde la raíz.** En un alojamiento futuro se
requiere HTTPS y un origen estable. Abre la carpeta mediante HTTP en local,
no con `file://`. La [configuración de Next](../next.config.ts) no aplica
redirecciones ni cabeceras de servidor al exportar.

| Recurso | Respuesta esperada |
|---|---|
| Páginas | Resolver la dirección sin extensión con su `.html`. `/` abre `index.html` y lleva a `/inicio`; `/ejercicios` lleva a `/rutas`. Los dos conservan un enlace de texto. Admitir enlaces directos y recargas. Una página desconocida devuelve `404.html` con estado 404. Un recurso ausente nunca responde 200 con HTML. |
| Datos de navegación | Servir literalmente los `.txt` de Next como `text/x-component`, incluidos los segmentos con puntos. `_rsc` no cambia el archivo. Servir JSON como `application/json`, `.js` y `.mjs` como `text/javascript` y `.wasm` como `application/wasm`. |
| Políticas | `nosniff`, `no-referrer` y cámara, micrófono y ubicación desactivados. En páginas normales, `X-Frame-Options: DENY` y CSP con las huellas de los scripts integrados, recursos del mismo origen y sin objetos. Usar la [vista previa](../scripts/serve-web.mjs) como referencia exacta por página. |
| `/frame.html` | Excepción al bloqueo de marcos: omitir `X-Frame-Options` y usar la [política del marco](../scripts/browser-policy.mjs) con su huella, `frame-ancestors 'self'`, `sandbox allow-scripts` y `connect-src 'none'`. No relajar el aislamiento para adaptar el sitio al proveedor. |
| Caché HTTP | Solo `/_next/static/chunks/` y `/_next/static/media/` tienen caché larga e inmutable. Revalidar el resto con `ETag`, en particular HTML, `version.json`, el banco y el manifiesto de Python. No cambiar el contenido de los archivos. |

**Cambios de entrega.** El taller consulta `version.json` al abrirse, al recuperar
el foco o la conexión y cada cinco minutos si está visible. «Más tarde» mantiene
el trabajo abierto. «Actualizar» espera a que terminen los envíos de la pestaña
y el guardado. Si cambia el esquema, no ofrece recargar: permite descargar una
copia. No intentes una reversión incompatible. Las huellas del banco y del
manifiesto de Python evitan usar archivos de otra revisión con el juez abierto.

`npm run test:web` incluye las [pruebas de la entrega](../tests/browser-python/release.integration.mjs).
Para probar además dos carpetas distintas, asigna a `ITERA_WEB_PREVIOUS` el nombre
de una compilación anterior compatible. Por ejemplo, en Git Bash, sustituye el
nombre y ejecuta `ITERA_WEB_PREVIOUS=web-XXXXXX node --test tests/browser-python/release.integration.mjs`.
Este ensayo cambia los archivos del servidor temporal en ambos sentidos y
compara borradores, intentos y progreso en el mismo perfil. No restaura datos.

**Dependencias durante la transición.** Next todavía comprueba tipos de la
instalación con Prisma. La proyección pública usa validadores de `prisma/`;
el empaquetado de Python aún lee el analizador de `src/server/` y el puente
y el worker de `tests/browser-python/`. Copia únicamente los recursos necesarios,
no esas carpetas. Separar estas dependencias y sustituir las pruebas de Compose
y Piston antes de retirar la instalación. No forman parte del servidor estático.

### Aprendizaje en el navegador

Usa el [recorrido local de prueba](#recorrido-local-de-prueba) con dos perfiles
de navegador distintos en la misma dirección. Las ventanas de un mismo perfil
comparten el cuaderno. Usa datos ficticios. Las 431 fichas permiten guardar
ediciones. La [evaluación de prueba](recorrido-python.md#seguimiento-en-la-vista-previa-local)
mantiene los ejemplos separados de los dos ejercicios que conceden aprobados.

1. En el primer perfil abre «Diagnóstico opcional». Elige un nivel, comprueba
   las dos primeras respuestas y abre la ruta sugerida. Recarga. Comprueba
   que la orientación se conserva y el diagnóstico queda fuera de Progreso.
2. En Rutas abre «Desde cero», marca «Señales en el muelle» como favorito y
   ejecuta los ejemplos. Edita el código y escribe un apunte. Espera al aviso
   de guardado. Vuelve a Inicio y retoma. Solo la plantilla original debe
   poder ejecutarse en esta ficha.
3. En Modo infinito prueba «Más fácil», «Más difícil» y los filtros. Explorar
   propuestas deja el historial intacto. Selecciona «Predecir» y «Estado»,
   confirma y abre la práctica en una segunda pestaña. Comprueba una predicción
   y cambia el tema a «Decisiones» con «Otro reto». Edita la nueva respuesta.
   Una propuesta pendiente en la segunda pestaña debe pedirte que recargues.
4. En Progreso revisa Historial, Favoritos, Apuntes y las dos metas semanales.
   Abre cada práctica para comprobar su propio borrador. En Configuración
   desactiva el recordatorio y descarga el JSON. Comprueba que incluye tus
   apuntes y envíos. Abre la misma dirección en el segundo perfil y comprueba
   que empieza con el cuaderno vacío.

`npm run test:web` retrasa el arranque de un caso real de Python hasta que
el segundo reto ya tiene un borrador. Verifica la atribución del resultado,
el envío único, la recarga y las dos pestañas. También prepara un historial
ficticio con un título anterior y una versión retirada. Las [pruebas de
identidad y selección](../tests/practice/browser-learning.test.ts) verifican
el mapa de las 431 fichas y los límites de las plantillas. Mantén el servidor
de archivos disponible al volver. Si falla la descarga de un reto, reintenta la
carga sin confirmar una práctica distinta. Una interrupción no concede progreso.

### Proyectos y modalidades de prueba

Con la [vista previa local](#recorrido-local-de-prueba) abierta, entra en
[Rutas](http://127.0.0.1:4175/rutas) y baja a «Proyectos y retos de prueba».
Estas 17 fichas están separadas de los dos pasos de la excursión. Guardan
borradores y apuntes por actividad. Ningún resultado acredita progreso.

1. En [C10.5](http://127.0.0.1:4175/ejercicios/python-logica-c10-5) ejecuta los
   ejemplos. Cambia la comparación de precio y saldo en `reglas.py` para admitir
   la igualdad. Repite los ejemplos y ejecuta las pruebas propias. Añade
   `assert pagar(2, 2) == 2` en otra línea de `pruebas.py`. Debe fallar la
   aserción. Cambia de archivo y recarga. Comprueba ambas ediciones.
2. En [C11.5](http://127.0.0.1:4175/ejercicios/python-logica-c11-5) comprueba
   que `archivo.py` es de solo lectura. Prueba la plantilla y reemplaza la ficha
   inicial fija de `main.py` por la llamada a `cargar()`. Comprueba el archivo
   final y la reapertura. En Herramientas puedes probar tu propia entrada JSON
   y predecir el primer retorno. El caso personal no verifica la persistencia.
3. En [Predecir](http://127.0.0.1:4175/ejercicios/T123) escribe un número por
   línea. Compara con la salida del programa fijo. En
   [Buscar un contraejemplo](http://127.0.0.1:4175/ejercicios/T121) cambia el
   texto del único `print`. Distingue una entrada fuera de dominio, un acuerdo
   entre las dos cuentas y una diferencia. Prueba la propuesta y compruébala.

La [selección para Next](../scripts/python-web-trials.ts) usa la proyección
pública revisada antes de compilar. La [lista de cambios admitidos](../src/lib/browser-trials.ts)
limita la ejecución a plantillas y sustituciones concretas de C10.2, C10.5,
C11.2, C11.3 y C11.5. En los cuatro proyectos con pruebas propias puedes
añadir hasta cuatro aserciones con el formato de la plantilla. Los demás
cambios se guardan para revisión. Este ensayo no ofrece ejecución libre.

Después de `npm run build:web`, ejecuta `npm run test:web` con los tres motores.
Para verificar permisos, límites, interrupciones y los dominios de propuestas
usa `node --import tsx --test tests/execution/browser-trials.test.ts`.
Con [Piston real](#piston-habitual) ejecuta por separado las siguientes pruebas
privadas. No requieren PostgreSQL ni generan archivos para servir.

```sh
node --conditions=react-server --import tsx --test tests/integration/python-web-projects.integration.ts
node --conditions=react-server --import tsx --test tests/integration/python-web-special.integration.ts
```

La primera contrasta 80 casos de proyectos en cuatro versiones de los archivos
con un intérprete Pyodide nuevo por llamada. Incluye 108 reaperturas y añade
16 ejecuciones de pruebas propias. Puede tardar varios minutos. La segunda
contrasta las cuatro fichas de entrenamiento con Piston. No guardes trazas
de entradas o respuestas privadas.

## Generar el catálogo web de prueba

Desde la raíz, con Node 24, `npm ci` y el cliente generado (`npx prisma generate`
si aún no ejecutaste `npm run typecheck`):

1. `npm run content:web` valida las fuentes, genera la proyección en memoria y
   muestra totales. Funciona en local sin consultar la instalación ni usar Piston.
2. `npm run content:web -- --write` repite la comprobación y crea una carpeta
   nueva `.local/python-web-…/`. `web/index.json` referencia un detalle por ficha
   en `web/routes/` o `web/training/`. El inventario `inventory.json` queda fuera
   de `web/` y es privado. No sirvas `.local/` ni copies el resultado a `public/`.
3. `node --import tsx --test tests/learning/python-web-catalog.test.ts` contrasta
   identidad, cobertura, permisos, proyectos y modalidades especiales. La huella
   de los archivos bloquea cambios incluso en una ayuda o un ejemplo anidado.
   Si cambia, revisa en privado las diferencias y las [reglas de distribución](recorrido-python.md#catálogo-de-prueba-para-el-navegador)
   antes de actualizarla. No registres entradas, resultados ni trazas privadas.

La [auditoría local](../scripts/python-web-audit.ts) usa Pyodide en Node con un
intérprete compartido para código editorial fijo, ámbito y entrada nuevos por
caso y otro intérprete para el análisis de sintaxis. Contrasta las dos soluciones, la plantilla y un error previsto por ficha
con los casos originales y con la selección de prueba. Compara la salida de
78 programas y el retorno de 336 funciones, sin mezclarlo con las impresiones.
Las dos soluciones pasan en las 414 fichas y ninguna plantilla las resuelve.
Solo los ejemplos detectan 410 errores previstos. Las siete propuestas amplían
las entradas, sin detectar errores adicionales en esa muestra. Para A02.2, A03.2,
A03.4 y A05.1 hace falta la regla conceptual. Se conserva la regla de A03.2 de v1.

Esto **no prueba equivalencia** con los 2.584 casos originales de esas fichas,
ni valida el aislamiento o el coste en navegadores.
Los 13 proyectos y las cuatro fichas especiales del banco se comprueban
[por separado](#proyectos-y-modalidades-de-prueba). La página de muestras
fijas de Python sigue usando únicamente datos ficticios.

## Probar el juez portable

1. Ejecuta `node --import tsx --test tests/execution/portable-judge.test.ts`.
   Las [comparaciones](../src/lib/evaluation.ts) y el [protocolo](../src/lib/python-protocol.ts)
   funcionan sin cargar React, Piston ni Pyodide. Comprueba también los errores
   de proceso, las interrupciones tras un caso incorrecto y la privacidad de los resultados.
2. Ejecuta `node --import tsx --test tests/execution/python-protocol.test.ts tests/execution/concept-validation.test.ts tests/learning/python-web-catalog.test.ts`.
   Incluye los límites de representación, las cinco reglas guiadas y los 19
   ejemplos de las siete fichas que piden conservar la entrada. Para esos ejemplos
   la auditoría altera el argumento después de copiar el retorno correcto y
   exige que falle únicamente al activar esa regla.
3. Repite `npm run test:python:browser` con los tres motores. Cada caso y cada
   análisis usan un worker nuevo. La página solo permite las muestras fijas.
4. Con el [Piston habitual](#piston-habitual) preparado y activo, ejecuta
   `node --conditions=react-server --import tsx --test tests/integration/python-web-judge.integration.ts`.
   Se requieren 5.272 comparaciones: 1.311 ejemplos y siete propuestas por cada
   una de las cuatro variantes de código de las 414 fichas ordinarias. La prueba
   contrasta además el veredicto conjunto por ficha y variante. Ensaya aparte
   las [diferencias previstas](recorrido-python.md#evaluación-de-prueba-en-el-navegador)
   con Python 3.12.0 en Piston y 3.14.2 en Pyodide 314.0.8. No consulta PostgreSQL.

## Suites con servicios

Antes de abrir PR ejecuta los recorridos afectados. Si cambia la ejecución,
prueba el adaptador y los recorridos con Piston real. Están autorizadas las
pruebas locales E2E y con Piston real, incluido arrancar temporalmente Docker
y los servicios necesarios. **Restaurar, activar contenido y ejecutar sondas
de seguridad requieren autorización aparte**, también en pruebas.

Confirma [terminal, motor](docker.md#terminal-y-motor), servicios, base de destino
y puertos. Respeta el servidor en uso. Al finalizar cierra solo lo iniciado para
la prueba, sin borrar volúmenes. Comprueba aprobaciones, fallos y omisiones.
Una prueba omitida no demuestra el comportamiento.

### Piston habitual

Con Python 3.12.0 preparado, usa `npm run test:runner`. Revisa `PISTON_URL`
si tienes un entorno anterior. El equipo usa `http://127.0.0.1:2000`.
Desde `app` activa, `docker compose exec -T app npm run test:runner` usa
`http://piston:2000` y las fuentes del contenedor. Los entornos históricos
pueden faltar en instalaciones nuevas.

El [ejecutor local](../docker/compose.yaml) es privilegiado. Los límites por
trabajo y la red deshabilitada para los programas no garantizan un límite
global del contenedor ni aislamiento para un servicio público.
Solo con autorización específica y sin prácticas activas, define
`ITERA_RUNNER_SECURITY=1` durante `npm run test:runner:security`.
Las [sondas acotadas](../tests/integration/runner-security.integration.ts)
no certifican todos los límites bajo carga.

### Navegador en Docker

Usa Compose 2.24.4 o posterior. Mantén WSL activo en Windows. El
[lanzador](../scripts/docker-test.mjs) prepara Chromium, una red y PostgreSQL
efímero por ejecución. No requiere la base habitual. Conserva resultados
privados en `test-results/<id>/`. Las trazas pueden incluir enlaces de
recuperación. Tras una interrupción revisa `docker compose ls -a` y
`docker ps -a` antes de intervenir.

El doble HTTP en el puerto interno 2001 simula respuestas sin ejecutar Python.
Antes de usar Piston real en navegador, ejecuta `npm run docker:test:prepare`
para el volumen independiente `itera-e2e-python`. `runner:setup` prepara
el volumen habitual.

Para las 295 actividades deja `ITERA_E2E_LEGACY` sin definir. Estas selecciones
excluyen la publicación administrativa. Para enumerar casos sin servicios,
añade `--list` a los filtros o `-- --list` a la orden npm sin filtros.

| Recorrido | Orden |
|---|---|
| Aceptación, taller, borradores y zoom con doble HTTP | `npm run test:workspace` |
| Proyectos con Piston | `npm run test:e2e:real -- projects.spec.ts --grep-invert "administración:"` |
| Cuentas y recuperación en compilado | `npm run docker:test:e2e -- tests/docker/http-security.spec.ts tests/docker/user-authorization.spec.ts` |
| Conceptos, razonamiento, alternativa y consulta de código | `npm run test:e2e:logic -- --grep "Aprendizaje\|E3 ·"` |
| Cierre de rutas y repaso | `npm run test:e2e:logic -- --grep "Fase 10"` |
| Entrenamiento | `npm run test:e2e:logic -- --grep "Modo infinito\|E[12345] ·"` |
| Seguimiento, favoritos, metas y apuntes | `npm run test:e2e -- tracking.spec.ts dashboard-catalog.spec.ts` |

Para navegación, ayudas, configuración y evaluación, estas selecciones de
PowerShell mantienen juntos los casos con sesión compartida de `flows.spec.ts`.
La primera usa el doble y la segunda Piston real. Las suites sin filtros
pueden incluir publicaciones.

```powershell
node scripts/docker-test.mjs simulated 'tests/e2e/(controls|curriculum|execution-recovery|flows|help-motion|interface|learning-help|motion|plan-impeccable|ux-polish).spec.ts' --grep-invert 'administración guarda'
node scripts/docker-test.mjs docker 'tests/(real/(dashboard|flows|onboarding)|docker/python-curriculum).spec.ts' --grep-invert 'administración'
```

Para administración usa `npm run test:admin`. Para perfiles ficticios define
`ITERA_DEV_USERS=1` solo durante `npm run test:dev-users` y
`npm run test:e2e -- admin.spec.ts --grep "perfiles locales"`. Estas pruebas
usan bases independientes de la instalación habitual.

### Catálogo y entrenamiento

Con el Piston habitual activo, ejecuta desde PowerShell las dos pruebas por
separado. No necesitan PostgreSQL ni publican contenido. Comprueba las 295
actividades de ruta y, por separado, el banco con sus variantes. La primera
orden también contrasta las siete propuestas web con ambas soluciones en Piston.

```powershell
$anterior = $env:ITERA_PYTHON_CATALOG
try {
  $env:ITERA_PYTHON_CATALOG = '1'
  node --conditions=react-server --import tsx --test tests/integration/python-catalog.integration.ts
} finally {
  $env:ITERA_PYTHON_CATALOG = $anterior
}
```

```sh
node --conditions=react-server --import tsx --test tests/integration/training-runner.integration.ts
```

`npm run test:logic-install` comprueba en otra base temporal que preparar
dos veces conserva los borradores y que se rechaza una instantánea obsoleta.

`npm run test:catalog-update` usa PostgreSQL efímero con dos cuentas ficticias.
Compara en modo de solo lectura, prepara revisiones, comprueba los totales
proyectados, interrumpe la copia de borradores y verifica que el intento
en curso y el historial del banco siguen intactos. No activa la edición.
El cambio completo y la repetición se ensayan en memoria con
`node --import tsx --test tests/learning/python-install.test.ts`.
Para comprobar el HTML inicial sin JavaScript usa
`npm run test:e2e:logic -- --grep "Fase 3"`.

### Edición histórica

Con Prisma generado y la revisión `495c95c` disponible, usa
`node --import tsx scripts/browser-legacy.mjs` para obtener las 224 fichas
en `.local/fixtures/python-224.json`. Define `ITERA_E2E_LEGACY=1` solo durante
selecciones compatibles, como rendimiento, proyectos, perfiles y las dos
órdenes de navegación. La aceptación completa usa la edición actual.

El ensayo de transición L7 activa la edición nueva en la base temporal.
Solo con autorización explícita y las fichas históricas añade
`ITERA_E2E_TRANSITION=1` junto a `ITERA_E2E_LEGACY=1` durante
`npm run test:e2e:logic -- --grep "L7"`. Como alternativa sin activación,
consulta las [pruebas en memoria](../tests/learning/python-install.test.ts).

## Interfaz y rendimiento

Revisa [Atlas](DESIGN.md) con teclado, móvil, ambos temas, movimiento reducido
y texto ampliado. El [zoom real al 200 %](../tests/e2e/browser-zoom.spec.ts)
requiere Chromium y un perfil desechable. Ampliar la fuente cubre otro caso.
Quedan fuera lectores de pantalla y dispositivos físicos.

Compara la misma tarea, edición, máquina, navegador y modo. Separa calentamiento
y realiza al menos 20 rondas. Registra mediana, p95, bytes y consultas.
En compilado las metas iniciales de mediana son 300 ms para navegar, 2,5 s
para escribir al abrir el taller y 1 s al volver. Ver texto en Monaco aún
no prueba que se pueda escribir.

- Usa `npm run test:performance -- --repeat-each=20` con una etiqueta
  `ITERA_PERF_LABEL` distinta por serie. `ITERA_E2E_PRODUCTION=1` elige compilado.
- Para `npm run test:e2e:baseline` filtra con
  `-- --grep "@aceptacion|el arrastre confirma|el movimiento no multiplica"`
  en lógica o `-- --grep "@linea-base|el movimiento no multiplica"` en la histórica.
- La [medición del adaptador](../tests/integration/runner-timing.integration.ts)
  requiere Python, JavaScript y TypeScript, `ITERA_RUNNER_TIMING=1` y ausencia
  de otras suites simultáneas. No mide la latencia completa.

### Referencia de Atlas y del juez

Usa el [entorno efímero](#navegador-en-docker) con Python preparado, sin
otras suites en ejecución. En PowerShell, deja `ITERA_E2E_LEGACY`,
`ITERA_E2E_PRODUCTION` e `ITERA_PERF_RUNS` sin definir. El lanzador
`baseline` compila por defecto y realiza un calentamiento y 20 rondas
en un trabajador. Elige una etiqueta alfanumérica con la revisión y
distingue los cambios locales. Ejecuta las series por separado:

```powershell
$anterior = $env:ITERA_PERF_LABEL
try {
  $env:ITERA_PERF_LABEL = "atlas-$(git rev-parse --short HEAD)"
  node scripts/docker-test.mjs baseline --grep '@linea-base'
  if ($LASTEXITCODE) { throw "Falló la interfaz" }
  node scripts/docker-test.mjs baseline --grep '@crecimiento'
  if ($LASTEXITCODE) { throw "Falló el ensayo de volumen" }
  node scripts/docker-test.mjs baseline --grep '@piston-serie'
  if ($LASTEXITCODE) { throw "Falló la evaluación" }
} finally { $env:ITERA_PERF_LABEL = $anterior }
```

- `@linea-base`: una cuenta con el primer paso aprobado y borrador del
  segundo, invitado y enlace directo. Para la [edición histórica](#edición-histórica)
  selecciona solo esta prueba. Compara tareas equivalentes dentro de cada edición.
- `@crecimiento`: reanudar T01 con ambos editores y repetir Inicio,
  Historial y Rutas con volúmenes crecientes de datos ficticios. Cada
  escalón tiene su propio calentamiento. Sin usuarios concurrentes.
- `@piston-serie`: [envíos secuenciales](../tests/piston-baseline.spec.ts)
  por la API en compilado, sin interacción con el editor. La prueba exige
  un 202 y un aprobado por envío. Si falta el ejecutor, una marca o un
  veredicto, investiga antes de comparar.

Guarda junto al identificador del proyecto la revisión, máquina, versiones,
modo, edición y actividad. Cada JSON privado de
`test-results/<id>/performance/` separa `metadata`, `warmup`, `samples`
y `summary`. La mediana usa los dos valores centrales para 20 muestras
y p95 el puesto 19. `ITERA_PERF_RUNS=1` sirve para depurar el guion.
Consulta la [interpretación y los límites](rendimiento.md) antes de
comparar resultados. Comparte únicamente agregados revisados.

## Entrega

Usa ramas cortas `feat/…`, `fix/…` o `docs/…`. Antes del commit revisa
estado, diff, rama y remoto. Añade rutas explícitas y ejecuta
`git diff --cached --check`. Excluye secretos, `.env`, `.local`, generados,
capturas y resultados. Escribe commits Conventional en español y explica
el motivo. En la [PR](../.github/pull_request_template.md) resume evidencias
y límites, justifica cambios de pruebas, distingue fallos previos de regresiones
y compara antes y después en optimizaciones.

La [regla de main](https://github.com/nshh1dev/itera/rules/29856070) exige
rama actualizada, conversaciones resueltas y los controles `lint`, `types`,
`tests`, `build` y `pr-body` del último commit. Deja la PR lista para revisar.
Fusionar requiere una petición explícita.
