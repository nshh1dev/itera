# Verificación local

Desde la raíz, con Node.js 24, ejecuta `npm ci` para instalar las dependencias
locales. Para documentación contrasta las instrucciones con el proyecto
y ejecuta `npm run check:docs`. Para la verificación completa necesitas
además Python 3.12 local, como en CI.
No necesitas levantar Docker, crear `.env`, conectar una base ni copiar Monaco:
la imagen prepara el editor. Para ejecutar pruebas que importan Prisma sin
pasar por `npm run typecheck`, genera el cliente con `npx prisma generate`.
Para desactivar la telemetría de Next en el equipo, define `NEXT_TELEMETRY_DISABLED=1`
en la terminal antes de las comprobaciones; Docker y CI ya lo hacen.

| Comando sin servicios | Cobertura |
| --- | --- |
| `npm run check:docs` | Enlaces e índice de documentación, reglas del proyecto y errores de formato del diff local y preparado. Revisar también el contenido. |
| `npm run check:quick` | Lint, tipos, `check:docs` y una selección de pruebas de configuración, autorización editorial, catálogo, navegación, recuperación de borradores y repasos. |
| `npm run check` | En orden, `npm run lint`, `npm run typecheck`, `npm test` con dos procesos de pruebas y `npm run build`. Se detiene al primer error. |
| `npm run content:python` / `npm run content:audit` | Vista previa y [auditoría de las fuentes](educational-validation.md#revisión-del-catálogo) de las 295 actividades. Prepara el cliente Prisma local para la vista previa. |

`npm run typecheck` ejecuta `prisma generate` y `next typegen` antes de TypeScript. Así se generan
`next-env.d.ts` y los tipos de rutas en `.next/` incluso si nunca se ha iniciado
Next. Estos archivos quedan fuera de Git.

`npm test` ejecuta las pruebas de `tests/**/*.test.ts` y requiere Python local
(`PYTHON_BIN`). No ejecuta código de estudiantes fuera de Piston. `npm run build`
regenera Prisma y `.next`, sin migrar ni publicar contenido. Solo durante la
compilación de Next se usan una URL de base ficticia y un secreto nuevo en memoria.
No se guardan en `.env` ni sustituyen la configuración al iniciar la aplicación.

No ejecutar tipos a la vez que el build regenera Prisma. No ejecutar lint mientras
Playwright crea o elimina resultados.

En una PR, GitHub Actions ejecuta las cuatro comprobaciones en entornos
independientes y valida la estructura de la descripción. Los controles de
[revisión y fusión](code-review.md#antes-de-fusionar) se aplican a `main`.

## Dependencias y editor

Compara `npm audit` y `npm audit --omit=dev` con el [bloqueo](../package-lock.json).
Usa `npm explain` para identificar la cadena de cada aviso. La [imagen de
producción](../docker/Dockerfile) conserva herramientas de desarrollo para
el mantenimiento. Comprueba por separado qué código usa cada operación.
Cuando se actualice Prisma, revisa si `@prisma/config` ya permite retirar
la versión de Effect fijada en [package.json](../package.json).

El [editor](../src/components/practice/code-editor.tsx) carga los archivos de
`/monaco/vs` que Docker copia de `monaco-editor/min/vs`. El archivo compilado
`editor-*.js` incluye su propia copia de DOMPurify. El ajuste de npm solo
cambia la dependencia instalada. Comprueba la versión integrada en la imagen
reconstruida y revisa las opciones de saneamiento en
`node_modules/monaco-editor/esm/vs/base/browser/domSanitize.js`.
Los avisos [de la 3.4.17](https://github.com/advisories/GHSA-qm7q-q8h9-jg8q)
y [de la 3.4.18](https://github.com/advisories/GHSA-hrxw-jjj6-2g2j)
requieren `SAFE_FOR_TEMPLATES`, opción que el editor actual no activa.
Después verifica la carga, los borradores y la ejecución en los
[recorridos de lógica](#edición-de-lógica).

## Dónde están las pruebas

| En `tests/` | Qué comprueba |
| --- | --- |
| [accounts](../tests/accounts/) | Cuentas, permisos y protección de las peticiones. |
| [practice](../tests/practice/) | Pantallas, navegación, editor y recuperación de borradores. |
| [learning](../tests/learning/) | Catálogo, diagnóstico, edición de lógica, entrenamiento y transición. |
| [execution](../tests/execution/) | Envíos, juez, proyectos y límites de ejecución. |
| [tooling](../tests/tooling/) | Configuración, scripts, instrucciones y documentación. |

`npm test` ejecuta los grupos de la tabla. Para aislar una prueba local, usa
por ejemplo `node --import tsx --test tests/execution/judge.test.ts`.
Los archivos `*.integration.ts` y `*.integration.mjs` están en
[integration](../tests/integration/); consulta sus requisitos antes de ejecutarlos.
Playwright usa `*.spec.ts` y las configuraciones de la raíz de `tests/`.
[Support](../tests/support/) contiene utilidades compartidas.

## Interfaz y accesibilidad

Para revisar [Atlas](DESIGN.md), elige las pruebas según el cambio:

- [Contraste](../tests/practice/design-tokens.test.ts): calcula el contraste sRGB de
  texto y acciones principales en ambos temas. Quedan fuera la sintaxis de
  Monaco y las combinaciones de estados que no cubren los tokens evaluados.
- [Presentación de resultados](../tests/practice/redesign.test.ts): comprueba la
  numeración de las rutas y la comparación en función y programa, incluida
  la privacidad de los casos ocultos.
- [Reflujo e interacción](../tests/e2e/redesign.spec.ts): recorre portada,
  Inicio, catálogo, rutas, Progreso y acceso a 320, 390, 768, 1024 y 1440 px,
  en ambos temas y con movimiento reducido. Comprueba la demo, las ayudas,
  el foco y el reflujo al ampliar el texto raíz al 200 %. En Inicio también
  comprueba que sigan visibles los cuatro enlaces de navegación y que ningún
  control de las barras se superponga a otro.
- [Zoom real de Chromium](browser-interaction.md): amplía la página completa
  mediante una extensión en un perfil desechable. Es una prueba independiente
  de la ampliación del texto.

Los dos primeros archivos se ejecutan con `npm test`; los recorridos de navegador
requieren la [suite con servicios](#suites-con-servicios). Para comprobar el taller,
el teclado y el zoom en una instalación nueva usa la [selección de lógica](#edición-de-lógica).
Esta cobertura deja
pendientes los lectores de pantalla y los dispositivos físicos. No certifica
conformidad WCAG.

## Suites con servicios

Las pruebas locales E2E y con Piston real están autorizadas de forma permanente,
incluido el arranque temporal de los servicios de Itera que necesiten. Antes de
abrir la PR, ejecutar los recorridos afectados y, si interviene la ejecución,
probar también el adaptador y los recorridos con Piston real. Comprobar el
recuento de aprobados, fallos y omisiones: una suite omitida por falta de
Piston no verifica el ejecutor.

Comprobar el estado inicial, la base de destino y los puertos. Al terminar,
cerrar solo los servicios iniciados para verificar, sin borrar volúmenes. Esta
autorización no incluye activar catálogos, ejecutar [sondas de seguridad](runner-security.md#suite-real-explícita-y-acotada)
(`npm run test:runner:security`) ni restaurar datos. La [restauración de prueba](docker.md#comprobación-real-de-restauración)
(`npm run test:backup:real`) usa el servidor habitual y conserva una copia con datos reales.

### Piston habitual

`npm run test:runner` ejecuta el adaptador desde el equipo con las dependencias
locales y el [Piston de Itera](execution-sandbox.md#preparación) ya activo.
Comprueba `PISTON_URL` si conservas un `.env` anterior: desde el equipo se usa
`http://127.0.0.1:2000` por defecto. Con `app` activa también puedes ejecutar
`docker compose exec -T app npm run test:runner` sobre sus fuentes y el servicio
interno. Revisa las omisiones: si falta Python o el ejecutor no responde se
omiten pruebas. TypeScript solo está disponible en instalaciones anteriores.

### Navegador en Docker

Desde la raíz, usa Node 24 y Docker con Compose 2.24.4 o posterior. En Windows,
el [cliente Linux de WSL](local-setup.md#terminal-y-motor) resuelve el montaje
de resultados. Mantén activa la distribución durante las pruebas. El
[lanzador](../scripts/docker-test.mjs) construye bajo demanda `itera-local:browser`
con la versión de Chromium de Playwright fijada en el lockfile. La primera
construcción necesita acceso a las descargas. No hace falta abrir la aplicación,
instalar un navegador en Windows ni preparar la base habitual.

Cada ejecución crea un proyecto `itera-e2e-<id>` con su propia red, credenciales
aleatorias y PostgreSQL en memoria. Next, Playwright y el buzón temporal comparten
contenedor. Los puertos 3000 y 2001 son internos. Las [fichas de prueba](../tests/support/run-browser.ts)
se generan en la base vacía tras aplicar las migraciones; no se copia una
instalación ni se valida la publicación del catálogo. Los resultados se guardan en
`test-results/<id>/` (`playwright`, `screenshots` y `performance`). Playwright
escribe los archivos intermedios dentro del contenedor y copia al host los
resultados finales, incluso al fallar una prueba. Una interrupción puede impedir
esa copia. Las trazas pueden contener enlaces de recuperación: consérvalas en privado.

Antes de la primera suite de navegador con **Piston real**, ejecuta `npm run docker:test:prepare` para
preparar Python 3.12.0 en el volumen independiente `itera-e2e-python`. El
ejecutor conserva los límites de Piston. Las suites simuladas excluyen ese
servicio y solo admiten el doble en `127.0.0.1:2001`. Para los recorridos de
lógica, Docker, línea base y `test:e2e:real`, la falta de Python en ese
volumen hace fallar la ejecución. `runner:setup` prepara otro volumen.

El lanzador ejecuta `down` para su propio proyecto al terminar, también tras
errores o una interrupción normal. Tras un cierre forzado comprueba
`docker compose ls -a` y `docker ps -a` antes de intervenir. Identifica el proyecto y el
archivo `.local/itera-e2e-<id>.env` de la ejecución interrumpida; evita compartir
el archivo o la salida de `compose config`.

| Comando | Preparación y alcance |
| --- | --- |
| `npm run test:acceptance` | Selección `@aceptacion` con doble HTTP: cambio de cuenta, registro, borrador, lectura sin JavaScript y continuidad móvil. |
| `npm run test:performance` | B01.1 de lógica: enunciado, texto en Monaco, recursos JavaScript, movimiento y tamaño del editor. |
| `npm run test:e2e` | Doble HTTP de Piston; no ejecuta código ni verifica aislamiento. |
| `npm run test:e2e:real` | Piston de pruebas; falla si falta Python. |
| `npm run docker:test:e2e` | [Selección Docker](docker.md#recorridos-de-navegador), con Piston de pruebas y Next compilado por defecto. |
| `npm run test:e2e:logic` | Entrenamiento, cierre de rutas y [ensayo independiente de transición](#ensayo-de-instalación-y-transición). |
| `npm run test:e2e:baseline` | [Mediciones por edición](#línea-base-con-docker), con Next compilado por defecto. |

Las suites completas incluyen casos de publicación administrativa o exclusivos
de una edición. Elige los filtros según la edición y la autorización.
Los filtros se pasan a Playwright; el lanzador reserva `-c`, `--config` y
`--output` para mantener el aislamiento. La [prueba de recarga en desarrollo](docker-development.md#comprobaciones)
se ejecuta por separado y necesita `app` en marcha con seguimiento de archivos.

### Edición de lógica

Para comprobar el taller con las 295 actividades de lógica ejecuta estos dos
comandos por separado, con `ITERA_E2E_LEGACY` sin definir. El primero incluye
los cuatro casos de aceptación, borradores, zoom, presentación y rendimiento.
El segundo requiere Piston real y selecciona los proyectos de práctica, no la
publicación administrativa de un ejercicio de prueba.

```sh
npm run test:workspace
npm run test:e2e:real -- projects.spec.ts --grep-invert "administración:"
```

Para verificar navegación, cuenta, preferencias, ayudas, borradores, dos pestañas,
recuperación y evaluación, ejecuta desde PowerShell estas selecciones. La primera
usa el doble HTTP y la segunda Piston real. Los filtros excluyen la publicación
administrativa. Mantén juntos los casos de cada `flows.spec.ts`: comparten la
sesión de registro y el historial. Ninguno requiere fichas históricas.

```powershell
node scripts/docker-test.mjs simulated 'tests/e2e/(controls|curriculum|execution-recovery|flows|help-motion|interface|learning-help|motion|plan-impeccable|ux-polish).spec.ts' --grep-invert 'administración guarda'
node scripts/docker-test.mjs docker 'tests/(real/(dashboard|flows|onboarding)|docker/python-curriculum).spec.ts' --grep-invert 'administración'
```

Para los [diez perfiles de prueba](administration.md#verificación) establece
`ITERA_DEV_USERS=1` solo durante `npm.cmd run test:dev-users` y
`npm.cmd run test:e2e -- admin.spec.ts --grep "perfiles locales"`.
La integración y el navegador usan bases independientes. No se leen las claves
de la instalación habitual.

Los [datos del taller](../tests/support/workspace.ts) usan A01.1 y B01.1.
Los [proyectos](project-execution.md#alcance-y-límites) usan C12.5 y C12.6.
Solo el inventario anterior ofrece la copia entre hitos (`@inventario`);
en lógica se comprueba la recarga del borrador y la protección de archivos.

`ITERA_E2E_PRODUCTION=1` compila Next en el contenedor antes de probar;
`0` selecciona desarrollo. La selección del ejecutor se mantiene en ambos casos.

### Edición histórica de 224 actividades

Para repetir los casos históricos necesitas las dependencias de desarrollo,
el cliente Prisma generado y la revisión `495c95c` en el historial de Git:

```powershell
node --import tsx scripts/browser-legacy.mjs
$env:ITERA_E2E_LEGACY = '1'
try {
  npm.cmd run test:performance
} finally {
  Remove-Item Env:ITERA_E2E_LEGACY
}
```

El [script](../scripts/browser-legacy.mjs) lee las fuentes de esa revisión
sin cambiar de rama. Guarda solo `slug`, `category` y `content` por ficha en
`.local/fixtures/python-224.json` sin sobrescribir un archivo distinto.
El contenedor recibe el archivo en modo de solo lectura y vuelve a comprobar
que la huella coincide con una edición conocida.

Puedes repetir las dos selecciones generales y las comprobaciones de perfiles
de la [edición de lógica](#edición-de-lógica) con `ITERA_E2E_LEGACY=1`. Los casos
de rutas vuelven a usar la constante, sus vecinos y el centinela. Para los
[diez perfiles históricos](administration.md#verificación) se requiere además
`ITERA_DEV_USERS=1` tanto en la integración como en la suite simulada.

`ITERA_E2E_LEGACY=1` selecciona `logica-dos-parametros` en rendimiento,
borradores, zoom y presentación (`redesign.spec.ts`), y el inventario en
`tests/real/projects.spec.ts`. No convierte `@aceptacion` ni los demás casos de
`workspace-optimization.spec.ts` a la edición anterior. Quita la variable al
terminar. No hay sustitución automática si falta un ejercicio.

### Probar el catálogo en Piston sin publicarlo

Para revisar las 295 actividades de las rutas antes de instalarlas, prepara
el [Piston habitual](#piston-habitual) con Python y ejecuta esta
[prueba de las fuentes](../tests/integration/python-catalog.integration.ts)
desde la raíz en PowerShell. No necesita PostgreSQL ni crea borradores.

```powershell
$anterior = $env:ITERA_PYTHON_CATALOG
try {
  $env:ITERA_PYTHON_CATALOG = '1'
  node --conditions=react-server --import tsx --test tests/integration/python-catalog.integration.ts
} finally {
  $env:ITERA_PYTHON_CATALOG = $anterior
}
```

Comprueba que se ejecutaron las 295 actividades sin fallos ni omisiones.
Cada solución de referencia debe superar sus casos y la plantilla debe poder
ejecutarse sin resolver ya el ejercicio. Sin `ITERA_PYTHON_CATALOG=1` la prueba
se omite. El [banco de entrenamiento](#entrenamiento-con-piston-y-navegador)
se verifica por separado.

### Ensayo de instalación y transición

Las integraciones de base de datos usan la etapa `prepared` de Docker.
Cada ejecución crea su propio PostgreSQL en memoria, valida el destino y
aplica migraciones sin publicar puertos ni instalar Chromium. Para comprobar
la instalación de las 295 actividades en borrador, ejecuta desde la raíz:

```sh
npm run test:logic-install
```

El ensayo verifica que repetir la preparación conserva el estado y que una
instantánea obsoleta se rechaza. La [validación de referencias y plantillas](#probar-el-catálogo-en-piston-sin-publicarlo)
y las [pruebas de administración y perfiles](administration.md#verificación)
son independientes. Por separado, sobre
datos efímeros de navegador, `npm run test:e2e:logic -- --grep "Fase 10"`
comprueba la portada, una cuenta nueva, el repaso y el cierre de las rutas.

Para el [ensayo de transición con archivo](../tests/logic-edition.spec.ts),
se requieren las 224 fichas históricas y autorización explícita para activar
la nueva edición en la base temporal sin cuentas. Solo entonces define
`ITERA_E2E_LEGACY=1` e `ITERA_E2E_TRANSITION=1` para `npm run test:e2e:logic -- --grep "L7"`.
Quita ambas variables al terminar. En la edición actual se omite L7.
Sin esos requisitos usa la [prueba en memoria](../tests/learning/python-install.test.ts).

### Entrenamiento con Piston y navegador

Para los recorridos de navegador usa `npm run test:e2e:logic -- --grep "E[12345] ·"`.
La prueba del banco con Piston se puede ejecutar por separado:

- [Banco de entrenamiento](../tests/integration/training-runner.integration.ts):
  Piston ejecuta las dos soluciones, la plantilla y un error previsto por ficha,
  incluidas las variantes. Esta prueba funciona sin PostgreSQL.
- **Navegador (E1–E5):** comprueba selección, reanudación, aislamiento por cuenta
  y conservación de la práctica de ruta. El lanzador genera las 295 fichas de
  lógica y sus cuatro rutas en la base temporal.

En E1 se comprueba que la ruta conserva su borrador y avance. En E2 se entrega la solución del reto base a una variante que pide otro resultado y después se corrige. Se ensayan «Más difícil» con T36-actual y T84-total y «Otro reto» con T69-visitas, T86-cierre y T113-todos. La [auditoría local](../tests/learning/python-pilot-audit.test.ts) contrasta las doce parejas y el resto de fichas con entrada de E2.3 mediante cálculos independientes en dominios pequeños.

En E3 se consulta la solución de T01 antes del primer acierto, se recarga y se comprueba que «Otro reto» propone T83 para aplicar la misma decisión. Las [pruebas del selector](../tests/learning/training.test.ts) simulan 6.000 elecciones con las cuatro finalidades y otras 6.000 sin refuerzo. Comprueban también los límites de grado, las versiones retiradas y las repeticiones de un mismo contexto.

En E4.1 se habilitan sucesivamente T22, T24 y T23 con los antecedentes de cada ficha. En T24 se ejecutan los ejemplos de la plantilla, se prueba una corrección que arregla el primer caso pero rompe el segundo y se recarga antes de enviar una alternativa válida. El [contraste local](../tests/learning/python-pilot-audit.test.ts) cubre todos los códigos de puerta con tres cantidades de paquetes, todas las alturas de T28, todos los planos de hasta 3 × 3 de T49 y todos los precios con y sin oferta de T64.

En E4.2, `node --import tsx --test --test-name-pattern="E4.2" tests/learning/python-pilot-audit.test.ts` contrasta las 849 entradas válidas de T121 y T122 con cálculos independientes. También prueba salidas fuera del dominio, varias líneas, interrupciones y privacidad. El recorrido de navegador prueba una coincidencia, una propuesta no permitida y contraejemplos distintos a los de las fichas. Comprueba que «Probar propuesta» no resuelve el reto, que el resultado se recupera en móvil y que solo el envío completo guarda el acierto.

En E4.3, `node --import tsx --test --test-name-pattern="E4.3" tests/execution/execution-tracker.test.ts tests/learning/python-pilot-audit.test.ts tests/learning/training.test.ts` comprueba la respuesta guardada antes del envío, el reintento tras perder la conexión, el contraste con el programa fijo y el tratamiento de las correcciones. Solo en Predecir se exige que la plantilla completa de solo lectura dé la salida correcta. En navegador se rechazan los envíos sin respuesta o con código, se corrige T123 tras retomar el borrador y se anticipa T124 en móvil. La predicción no debe ejecutarse como Python ni cambiar al editar el borrador.

En E4.4, `node --import tsx --test --test-name-pattern="E4.4" tests/learning/python-pilot-audit.test.ts` contrasta dos estrategias por reto en todo el dominio de T02 y en 1.112 listas de T99. En navegador, enviar una respuesta incorrecta y luego otra válida en cada ficha. Consultar la explicación después de acertar debe conservar el código y el acierto sin ayuda. La pregunta de reflexión queda fuera del envío.

En E5, `node --import tsx --test --test-name-pattern="E5" tests/learning/training.test.ts` comprueba los nombres de las habilidades y las doce parejas de variantes. En navegador, repetir T26 después de practicar su variante, verificar los favoritos en móvil y cambiar de cuenta con la página abierta. Tras resolver las cuatro rutas, repetir T123 desde dos pestañas solo debe crear una sesión nueva con la predicción vacía. Comprobar que dos respuestas en una sesión cuentan como una práctica y que los ejemplos y las interrupciones quedan fuera del resumen.

### Selección y medición

Con `-- --list` se pueden enumerar los casos de aceptación o rendimiento sin
arrancar el servidor ni ejecutar las pruebas. Esta enumeración usa las
dependencias de desarrollo locales. Para repetir la medición con
servicios autorizados, usar `npm run test:performance -- --repeat-each=20`.
Cambiar `ITERA_PERF_LABEL` entre series para conservarlas. Los archivos
`motion-logica-…` y `motion-legacy-…` incluyen el identificador del ejercicio.
Comparar solo mediciones de la misma ficha y el mismo entorno. La aparición de texto
en Monaco es una señal visual. La disponibilidad para escribir, los tiempos
de Docker y las consultas siguen el [protocolo de rendimiento](optimization.md#mediciones-de-la-etapa-de-consolidación).

### Línea base con Docker

La [configuración](../tests/playwright.baseline.config.ts) reúne pruebas de
ediciones distintas. Selecciona solo las compatibles con las fichas de prueba:

- **Lógica (295 actividades):** los cuatro casos `@aceptacion`, el arrastre y el movimiento.
- **Python histórico (224 actividades):** la [serie `@linea-base`](../tests/baseline.spec.ts)
  usa `logica-saludo`, `logica-dos-lineas` y `logica-dos-parametros`. Con la
  selección histórica, el movimiento usa este último. No cambies la edición
  de una instalación para medir.

Con [Python de pruebas preparado](#navegador-en-docker), usa una etiqueta
distinta en cada serie, desde la raíz en PowerShell:

```powershell
$filtro = if ($env:ITERA_E2E_LEGACY -eq '1') {
  '@linea-base|el movimiento no multiplica'
} else {
  '@aceptacion|el arrastre confirma|el movimiento no multiplica'
}
$env:ITERA_PERF_LABEL = "compilado-01"
try {
  npm.cmd run test:e2e:baseline -- --grep $filtro
  if ($LASTEXITCODE -ne 0) { throw "Falló la verificación" }
} finally {
  Remove-Item Env:ITERA_PERF_LABEL
}
```

Para repetir solo la serie histórica con cuenta temporal y como
invitado, asigna `@linea-base` a `$filtro`. Sus JSON de `test-results/<id>/performance/` contienen tiempos y
tamaños de recursos por escenario, sin cookies ni código. Para Rutas, Ejercicios
y Progreso, `responseMs` mide desde el clic hasta el fin de la respuesta `_rsc`
del destino si hay exactamente una dentro del intervalo. Restarlo de `ms` en
cada muestra da el tiempo posterior hasta detectar el enlace. Separar la ronda
`-0` de calentamiento de las 20 siguientes. `ITERA_PERF_RUNS` permite acortar
una prueba del procedimiento. La tabla de consola resume mediana y p95 de
tiempos y bytes. El recuento de consultas y los arranques se
miden por separado.

### Límites de las suites

`tests/e2e/flows.spec.ts` es serial y comparte estado: ejecutar el archivo
completo. Una suite con doble HTTP no acredita aislamiento; una muestra de
referencias no valida todo el catálogo. La validación con principiantes está
aplazada.

`tests/integration/real-runner.integration.ts` importa `server-only` mediante
`piston.ts`: `test:runner` incluye `--conditions=react-server`. Mantenerlo
fuera de `tests/**/*.test.ts`. La [medición de duración](runner-timing.md#repetir)
requiere también los entornos históricos y debe ejecutarse sin otras suites
del sandbox en paralelo.

Las suites de navegador escriben en `test-results/<id>/`. No
borrar `.local` completa: puede contener una base anterior, respaldos, correo y secretos.
