# Mapa del proyecto

Itera es una aplicación local de Next.js. La interfaz y el servidor se desarrollan
juntos. El navegador muestra el editor Monaco; el servidor comprueba permisos,
consulta PostgreSQL mediante Prisma y pide a Piston que ejecute Python. GitHub
aloja el código, no la instalación ni los datos personales.

## Organización del código

| Si buscas… | Abre… |
| --- | --- |
| Una pantalla o una petición HTTP | [src/app/](../src/app/): `page.tsx` define la página, `layout.tsx` la estructura compartida y `route.ts` atiende peticiones. |
| Una pieza de la interfaz | [src/components/](../src/components/): `ui/` contiene los controles básicos y `practice/` reúne el editor, las ayudas y los resultados. |
| Acceso a cuentas, datos o ejecución | [src/server/](../src/server/): autenticación, consultas, acciones del servidor y evaluación. |
| Una regla o cálculo | [src/lib/](../src/lib/): navegación, validaciones, tipos y utilidades. Por ejemplo, la selección de un reto se calcula aquí con las opciones que autoriza el servidor. |
| Contenido actual de Python | [Mapa público de módulos](../content/python/curriculum/), [ejercicios de las rutas](../content/python/exercises/) y [banco de entrenamiento](../content/python/training/). |
| Compatibilidad histórica | [Identificadores, categorías y huellas](../prisma/python-archive.ts) para [reconocer la edición anterior](../prisma/python-transition.ts). No contiene fichas instalables. |
| Persistencia | [Esquema de Prisma](../prisma/schema.prisma), [migraciones](../prisma/migrations/) y [preparación de datos](../prisma/seed.ts). |
| Cómo arrancar o comprobar Itera | [Compose desde la raíz](../compose.yaml), [desarrollo](../compose.dev.yaml), [servicios](../docker/), [comandos de npm](../package.json), [scripts locales](../scripts/) y [pruebas](../tests/). |

En `src/app/`, los grupos `(auth)`, `(platform)` y `(workspace)` organizan el
código sin aparecer en la URL. Por ejemplo, `/ejercicios` abre el
[catálogo](../src/app/%28platform%29/ejercicios/page.tsx), mientras que
`/ejercicios/[slug]` abre el [taller](../src/app/%28workspace%29/ejercicios/[slug]/page.tsx).
`[slug]` representa el identificador del ejercicio. Una carpeta con solo
`page.tsx` puede definir una pantalla completa.

## Dónde cambiar cada función

| Función | Interfaz en `src/components/` | Operaciones en `src/server/` |
| --- | --- | --- |
| Cuenta y configuración | [accounts/](../src/components/accounts/) | [accounts/](../src/server/accounts/) y [sesión y permisos](../src/server/auth.ts) |
| Administración | [admin/](../src/components/admin/) | [Edición y estadísticas](../src/server/admin/); los cambios de rol y estado pasan por [cuentas](../src/server/accounts/administration.ts) |
| Bienvenida, diagnóstico y rutas | [learning/](../src/components/learning/) | [Preferencias, diagnóstico y resumen](../src/server/learning/) y [catálogo](../src/server/catalog.ts) |
| Taller | [practice/](../src/components/practice/) | [Borradores, ayudas y navegación](../src/server/practice/) y [ejecución](../src/server/execution/) |
| Progreso y repasos | [progress/](../src/components/progress/) | [Actividad, historial y repasos](../src/server/progress/) |
| Un reto más | [training-workspace.tsx](../src/components/training-workspace.tsx) | [Sesión e historial](../src/server/training/) y [evaluación](../src/server/execution/training.ts) |

La carpeta indica la función, no dónde se ejecuta el código. Por defecto, las
páginas se renderizan en el servidor. `"use client"` marca la entrada al código
interactivo y sus dependencias. Desde ahí se pueden invocar las funciones de
un `actions.ts` con `"use server"`, pero no importar consultas marcadas con
`server-only`. La acción comprueba los permisos aunque la interfaz oculte el botón.

Por ejemplo, para investigar un borrador que no se guarda, sigue `saveDraft`
desde el [taller](../src/components/practice/workspace.tsx) hasta la
[acción](../src/server/practice/actions.ts). Si dos pestañas editan la misma
revisión, la segunda no debe sobrescribir la primera. Comprueba el
[conflicto de revisiones](../tests/practice/draft-sync.test.ts) y la
[recuperación en el navegador](../tests/e2e/draft-sync.spec.ts).

El navegador puede importar el mapa de módulos. Las fichas completas contienen
soluciones y pruebas ocultas. Impórtalas solo desde el servidor, los scripts o
las pruebas. El [servidor de entrenamiento](../src/server/training/content.ts) selecciona
qué datos del reto recibe el navegador.

Para seguir una lectura de datos, abre [el catálogo del servidor](../src/server/catalog.ts)
y su [conexión a Prisma](../src/server/db.ts). El esquema describe las tablas;
los borradores y el progreso de cada cuenta están en la base de la instalación.
Los [respaldos y archivos locales](data-and-git.md#qué-se-versiona) no viajan con Git.

## Cambiar la pantalla de rutas

Para cambiar cómo se muestra el avance en `/rutas`, abre la
[página de rutas](../src/app/%28platform%29/rutas/page.tsx). `PathsPage` cuenta
los ejercicios resueltos y presenta el total en el texto y en el nombre accesible
del enlace. Comprueba que ambos coincidan. Para cambiar solo el espacio entre
las filas, busca `.atlas-guide .path-index-entry` en [atlas.css](../src/app/atlas.css).

Si el problema es **qué ruta se recomienda**, sigue `getPracticeNavigation` en
[el servidor](../src/server/practice/navigation.ts) hasta `personalizedPractice`
en [las reglas de navegación](../src/lib/practice-navigation.ts). Comprueba la
[selección del siguiente paso](../tests/practice/practice-navigation.test.ts) por separado
del [reflujo de la pantalla en ambos temas](../tests/e2e/redesign.spec.ts).

## Qué ocurre al comprobar una solución

1. El [taller](../src/components/practice/workspace.tsx) inicia el envío. El
   [seguimiento en el navegador](../src/lib/execution-tracker.ts) conserva la
   petición pendiente para poder retomarla sin duplicar el intento.
2. [POST /api/executions](../src/app/api/executions/route.ts) comprueba el origen,
   la sesión y la petición. Para un ejercicio de ruta valida la versión publicada,
   registra el intento y devuelve su identificador. Aún no hay un aprobado.
3. El [servicio de evaluación](../src/server/execution/service.ts) envía los casos
   al [adaptador de Piston](../src/server/execution/piston.ts), compara resultados
   y guarda el intento. Solo una comprobación completa aprobada fuera del diagnóstico
   marca el ejercicio como resuelto. [Un reto más](entrenamiento.md#historial-y-continuidad)
   guarda sus intentos por separado.
4. El navegador consulta [el estado del intento](../src/app/api/executions/[id]/route.ts)
   con `GET /api/executions/[id]`.
   El servidor busca el intento de esa cuenta y el [panel de resultados](../src/components/practice/results.tsx)
   muestra la respuesta. Si solo falla la presentación, empieza por este panel.

## Revisar una regla de evaluación

Si `solve` devuelve `"8"` cuando se pide el número `8`, el [juez](../src/server/execution/judge.ts)
debe rechazarlo. `judge` compara valores JSON y distingue tipos; `judgeProgram`
compara el texto impreso por un programa. Si la salida coincide pero falta un
concepto exigido, revisa la [regla de la versión](educational-validation.md#política-versionada).

Contrasta el [contrato](exercise-contract.md) con las [pruebas del juez](../tests/execution/judge.test.ts):
una respuesta válida debe pasar, el tipo equivocado debe fallar y los casos ocultos
no deben revelar sus datos. Para cambios de ejecución añade los
[recorridos con Piston real](verification.md#suites-con-servicios).

## Localizar un ejercicio de Python

Por ejemplo, para revisar «Cajas o botellas» (A03.3):

1. Ubica el módulo A03 en el [orden de aprendizaje](../content/python/curriculum/python-logic-curriculum.ts).
   Sigue `logicRoute` en el [manifiesto](../content/python/exercises/python-logic-edition.ts) hasta
   `logicPilot` y busca `A03.3` en el [lote inicial](../content/python/exercises/python-logic-pilot.ts).
2. Compara la consigna, la plantilla y los ejemplos. ¿Queda claro que se pide el
   número de cajas, tanto si es mayor como si es menor que el de botellas?
   Revisa la [ficha de autoría](autoria-python.md#ficha-de-autoría) y las
   [pruebas del lote](../tests/learning/python-pilot-audit.test.ts).
3. `npm run content:audit` revisa las fuentes. Para comprobar las soluciones y
   plantillas, [prueba el catálogo en Piston sin publicarlo](verification.md#probar-el-catálogo-en-piston-sin-publicarlo).
   Si el taller muestra otra versión, identifica la [edición publicada](recorrido-python.md)
   antes de cambiar nada. La publicación requiere autorización explícita.

## Stack

Next.js con App Router, React y TypeScript; Tailwind CSS y shadcn/ui sobre Radix;
Better Auth, PostgreSQL y Prisma; Monaco, Piston, Docker y Playwright. Sin IA,
Redis, servicios de pago ni analítica externa.

## Diseño

El [layout principal](../src/app/layout.tsx) carga los [tokens globales](../src/app/globals.css)
y los [estilos de Atlas](../src/app/atlas.css). Las fuentes se empaquetan con la
aplicación. Monaco deriva su tema de los mismos tokens, en hexadecimal de seis
dígitos, y lo sincroniza con la clase raíz al cambiar de tema.

Consulta el [sistema visual](DESIGN.md), las [pruebas de interfaz](verification.md#interfaz-y-accesibilidad)
y el [índice de documentación](README.md) para las demás áreas.
