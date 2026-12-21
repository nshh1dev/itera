# Verificación local

Desde la raíz de la [instalación preparada](local-setup.md), con dependencias y
cliente Prisma generados, elegir según el alcance de la entrega.

| Comando sin servicios | Cobertura |
| --- | --- |
| `npm run check:docs` | Enlaces e índice de documentación, reglas del proyecto y errores de formato del diff local y preparado. Revisar también el contenido. |
| `npm run check:quick` | Lint, tipos, `check:docs` y una selección de pruebas de configuración, autorización editorial, catálogo, navegación, recuperación de borradores y repasos. |
| `npm run check` | En orden, `npm run lint`, `npm run typecheck`, `npm test` con dos procesos de pruebas y `npm run build`. Se detiene al primer error. |

`npm run typecheck` ejecuta `next typegen` antes de TypeScript. Así se generan
`next-env.d.ts` y los tipos de rutas en `.next/` incluso si nunca se ha iniciado
Next. Estos archivos quedan fuera de Git.

`npm test` ejecuta las pruebas de `tests/**/*.test.ts` y requiere Python local
(`PYTHON_BIN`). No ejecuta código de estudiantes fuera de Piston. `npm run build`
regenera Prisma y `.next`, sin migrar ni publicar contenido.

No ejecutar tipos a la vez que el build regenera Prisma. No ejecutar lint mientras
Playwright crea o elimina resultados.

En una PR, GitHub Actions ejecuta las cuatro comprobaciones en entornos
independientes y valida la estructura de la descripción. Los controles de
[revisión y fusión](code-review.md#antes-de-fusionar) se aplican a `main`.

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

Comprobar el estado inicial, la base de destino y los puertos. Las dos suites
de navegador inician su propio Next en el puerto 3000; no detener el servidor
del usuario para liberarlo. Usar cuentas y datos de prueba. Al terminar, incluso
si hay fallos, cerrar solo los servicios iniciados para verificar y retirar los
puertos temporales sin borrar volúmenes. Esta autorización no incluye restaurar
datos, activar catálogos ni ejecutar las sondas optativas de seguridad.

| Comando | Preparación y alcance |
| --- | --- |
| `npm run test:acceptance` | Selección `@aceptacion` de la suite con doble HTTP. Comprueba Inicio entre dos cuentas, entrada desde la portada y recuperación de ruta y borrador tras registrarse, lectura sin JavaScript y continuidad en móvil. Requiere el recorrido de Python activado. |
| `npm run test:performance` | Abre B01.1 de lógica por defecto. Mide la aparición del enunciado y del texto en Monaco, recursos JavaScript, movimiento y tamaño del editor. Guarda resultados en `.local/performance/`. |
| `npm run test:e2e` | PostgreSQL, Chromium y puertos 3000/2001 libres. Doble HTTP de Piston; no ejecuta código ni verifica aislamiento. |
| `npm run test:e2e:real` | PostgreSQL, puerto 3000 libre y Piston real en 2000. Se omite si el sandbox está apagado. |
| `npm run test:runner` | Adaptador real; se omite si Piston está detenido. |
| `npm run docker:test:e2e` | App Docker activa; expone PostgreSQL temporalmente. |
| `npm run test:runner:security` | Sondas optativas con `ITERA_RUNNER_SECURITY=1`. |
| `npm run test:backup:real` | Restauración optativa con `ITERA_BACKUP_RESTORE=1`. |

### Edición de lógica

Con las migraciones al día y las 295 actividades publicadas, estos dos comandos
comprueban el taller sin instalar otra edición. Ejecútalos por separado, con
`ITERA_E2E_LEGACY` sin definir. El primero incluye
los cuatro casos de aceptación, borradores, zoom, presentación y rendimiento.
El segundo requiere Piston real y selecciona los proyectos de práctica, no la
publicación administrativa de un ejercicio de prueba.

```sh
npm run test:workspace
npm run test:e2e:real -- projects.spec.ts --grep-invert "administración:"
```

Si Prisma informa que falta `TrainingSession`, comprueba el destino y las
migraciones de esa base antes de repetir. El catálogo por sí solo no garantiza
que las tablas del entrenamiento estén creadas. No cambies la instalación para
hacer pasar una prueba.

Los [datos del taller](../tests/support/workspace.ts) usan A01.1 y B01.1.
Los [proyectos](project-execution.md#alcance-y-límites) usan C12.5 y C12.6.
Solo el inventario anterior ofrece la copia entre hitos (`@inventario`);
en lógica se comprueba la recarga del borrador y la protección de archivos.
Las suites generales aún contienen pruebas que requieren ediciones distintas.

Para repetir `test:workspace` contra la compilación local, ejecuta antes
`npm run build` y define `ITERA_E2E_PRODUCTION=1` solo para esa ejecución.
Playwright inicia Next en el puerto 3000 y mantiene el doble HTTP de Piston.

Para repetir archivos concretos con `test:e2e` o `test:e2e:real` en una instalación de 224 actividades,
`ITERA_E2E_LEGACY=1` selecciona `logica-dos-parametros` en rendimiento,
borradores, zoom y presentación (`redesign.spec.ts`), y el inventario en
`real/projects.spec.ts`. No convierte `@aceptacion` ni los demás casos de
`workspace-optimization.spec.ts` a la edición anterior. Quita la variable al
terminar. No hay sustitución automática si falta un ejercicio.

### Probar el catálogo en Piston sin publicarlo

Para revisar las 295 actividades de las rutas antes de instalarlas, prepara
[Piston con Python](execution-sandbox.md) y ejecuta esta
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

Para comprobar una instalación limpia usa una base **temporal** nueva `itera_l7_*` en `127.0.0.1:55434`. Con `DATABASE_URL` apuntando exclusivamente a ella, Piston real activo y autorización explícita para la activación, ejecuta desde la raíz:

```sh
npm run db:migrate
npm run db:seed
node --import tsx --test tests/integration/logic-install.integration.ts
npm run content:python -- --apply
npm run test:acceptance
npx playwright test -c tests/playwright.logic.config.ts --grep "Fase 10"
node --conditions=react-server --import tsx --test tests/integration/training-runner.integration.ts
npx playwright test -c tests/playwright.logic.config.ts --grep "E[12345] ·"
```

La activación valida las 295 referencias y plantillas. El navegador comprueba la portada, una cuenta nueva, el repaso y el cierre de las rutas.

Para el [ensayo de transición con archivo](../tests/logic-edition.spec.ts),
usa otra base temporal `itera_l7_*` con exactamente las 224 actividades anteriores
publicadas y **sin cuentas**. Selecciona `--grep "L7"` en la configuración
`tests/playwright.logic.config.ts`. El ensayo activa la edición nueva y requiere
autorización. Sin esa base, usa la [prueba de transición en memoria](../tests/learning/python-install.test.ts).
No reutilices estas bases para datos personales.

### Entrenamiento con Piston y navegador

Los dos últimos comandos del [ensayo de instalación](#ensayo-de-instalación-y-transición)
se pueden ejecutar por separado:

- [Banco de entrenamiento](../tests/integration/training-runner.integration.ts):
  Piston ejecuta las dos soluciones, la plantilla y un error previsto por ficha,
  incluidas las variantes. Esta prueba funciona sin PostgreSQL.
- **Navegador (E1–E5):** comprueba selección, reanudación, aislamiento por cuenta
  y conservación de la práctica de ruta. Para probar estos recorridos sin instalar
  el catálogo basta un índice ficticio en la base temporal con las 295 identidades
  de lógica, versiones y variantes vacías de Python y sus cuatro `LearningPath`
  con los elementos en orden. Esto no comprueba la instalación ni el contenido de ruta.

En E1 se comprueba que la ruta conserva su borrador y avance. En E2 se entrega la solución del reto base a una variante que pide otro resultado y después se corrige. Se ensayan «Más difícil» con T36-actual y T84-total y «Otro reto» con T69-visitas, T86-cierre y T113-todos. La [auditoría local](../tests/learning/python-pilot-audit.test.ts) contrasta las doce parejas y el resto de fichas con entrada de E2.3 mediante cálculos independientes en dominios pequeños.

En E3 se consulta la solución de T01 antes del primer acierto, se recarga y se comprueba que «Otro reto» propone T83 para aplicar la misma decisión. Las [pruebas del selector](../tests/learning/training.test.ts) simulan 6.000 elecciones con las cuatro finalidades y otras 6.000 sin refuerzo. Comprueban también los límites de grado, las versiones retiradas y las repeticiones de un mismo contexto.

En E4.1 se habilitan sucesivamente T22, T24 y T23 con los antecedentes de cada ficha. En T24 se ejecutan los ejemplos de la plantilla, se prueba una corrección que arregla el primer caso pero rompe el segundo y se recarga antes de enviar una alternativa válida. El [contraste local](../tests/learning/python-pilot-audit.test.ts) cubre todos los códigos de puerta con tres cantidades de paquetes, todas las alturas de T28, todos los planos de hasta 3 × 3 de T49 y todos los precios con y sin oferta de T64.

En E4.2, `node --import tsx --test --test-name-pattern="E4.2" tests/learning/python-pilot-audit.test.ts` contrasta las 849 entradas válidas de T121 y T122 con cálculos independientes. También prueba salidas fuera del dominio, varias líneas, interrupciones y privacidad. El recorrido de navegador prueba una coincidencia, una propuesta no permitida y contraejemplos distintos a los de las fichas. Comprueba que «Probar propuesta» no resuelve el reto, que el resultado se recupera en móvil y que solo el envío completo guarda el acierto.

En E4.3, `node --import tsx --test --test-name-pattern="E4.3" tests/execution/execution-tracker.test.ts tests/learning/python-pilot-audit.test.ts tests/learning/training.test.ts` comprueba la respuesta guardada antes del envío, el reintento tras perder la conexión, el contraste con el programa fijo y el tratamiento de las correcciones. Solo en Predecir se exige que la plantilla completa de solo lectura dé la salida correcta. En navegador se rechazan los envíos sin respuesta o con código, se corrige T123 tras retomar el borrador y se anticipa T124 en móvil. La predicción no debe ejecutarse como Python ni cambiar al editar el borrador.

En E4.4, `node --import tsx --test --test-name-pattern="E4.4" tests/learning/python-pilot-audit.test.ts` contrasta dos estrategias por reto en todo el dominio de T02 y en 1.112 listas de T99. En navegador, enviar una respuesta incorrecta y luego otra válida en cada ficha. Consultar la explicación después de acertar debe conservar el código y el acierto sin ayuda. La pregunta de reflexión queda fuera del envío.

En E5, `node --import tsx --test --test-name-pattern="E5" tests/learning/training.test.ts` comprueba los nombres de las habilidades y las doce parejas de variantes. En navegador, repetir T26 después de practicar su variante, verificar los favoritos en móvil y cambiar de cuenta con la página abierta. Tras resolver las cuatro rutas, repetir T123 desde dos pestañas solo debe crear una sesión nueva con la predicción vacía. Comprobar que dos respuestas en una sesión cuentan como una práctica y que los ejemplos y las interrupciones quedan fuera del resumen.

### Selección y medición

Con `-- --list` se pueden enumerar los casos de aceptación o rendimiento sin
arrancar el servidor ni ejecutar las pruebas. Para repetir la medición con
servicios autorizados, usar `npm run test:performance -- --repeat-each=20`.
Cambiar `ITERA_PERF_LABEL` entre series para conservarlas. Los archivos
`motion-logica-…` y `motion-legacy-…` incluyen el identificador del ejercicio.
Comparar solo mediciones de la misma ficha y el mismo entorno. La aparición de texto
en Monaco es una señal visual. La disponibilidad para escribir, los tiempos
de Docker y las consultas siguen el [protocolo de rendimiento](optimization.md#mediciones-de-la-etapa-de-consolidación).

### Línea base con Docker

La [configuración](../tests/playwright.baseline.config.ts) reúne pruebas de
ediciones distintas. Selecciona solo las compatibles con los datos publicados:

- **Lógica (295 actividades):** los cuatro casos `@aceptacion`, el arrastre y el movimiento.
- **Python histórico (224 actividades):** la [serie `@linea-base`](../tests/baseline.spec.ts)
  usa `logica-saludo`, `logica-dos-lineas` y `logica-dos-parametros`. Con la
  selección histórica, el movimiento usa este último. No cambies la edición
  de una instalación para medir.

Con las imágenes de Docker actualizadas, Playwright instalado y los puertos
3000, 2000 y 55434 libres, ejecutar desde la raíz en PowerShell.
Usar una etiqueta distinta en cada serie. Si el
motor corre dentro de WSL, mantener una terminal de esa distribución abierta
durante las pruebas para evitar que se suspenda.

```powershell
$modo = @() # Para desarrollo: $modo = @("--dev")
$filtro = if ($env:ITERA_E2E_LEGACY -eq '1') {
  '@linea-base|el movimiento no multiplica'
} else {
  '@aceptacion|el arrastre confirma|el movimiento no multiplica'
}
$env:ITERA_PERF_LABEL = "compilado-01"
try {
  node scripts/docker.mjs @modo -f docker/compose.verify.yaml up -d --wait --no-build
  if ($LASTEXITCODE -ne 0) { throw "Falló el arranque" }
  npx.cmd playwright test -c tests/playwright.baseline.config.ts --grep $filtro
  if ($LASTEXITCODE -ne 0) { throw "Falló la verificación" }
} finally {
  node scripts/docker.mjs @modo -f docker/compose.verify.yaml down
  Remove-Item Env:ITERA_PERF_LABEL
}
```

Esta configuración usa la aplicación Docker y publica PostgreSQL solo en
loopback. Para repetir solo la serie histórica con cuenta temporal y como
invitado, asigna `@linea-base` a `$filtro`. Sus JSON de `.local/performance/` contienen tiempos y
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

`tests/integration/real-runner.integration.ts` importa `server-only` mediante `piston.ts`:
ejecutarlo con `tsx --conditions=react-server` y mantenerlo fuera de
`tests/**/*.test.ts`. `tests/integration/runner-timing.integration.ts` mide duración real solo con
`ITERA_RUNNER_TIMING=1` y falla si falta Piston; ejecutarlo con
`tsx --conditions=react-server --test tests/integration/runner-timing.integration.ts`, sin
otras suites del sandbox en paralelo.

Las suites pueden regenerar `test-results/`, `.local/screenshots/` e informes. No
borrar `.local` completa: contiene la base nativa, respaldos, correo y secretos.
