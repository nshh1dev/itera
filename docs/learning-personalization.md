# Bienvenida y personalización del aprendizaje

## Experiencia

El registro crea la cuenta y continúa en `/bienvenida`, salvo que proceda de un
ejercicio: en ese caso vuelve al ejercicio conservando `volver`, lenguaje y ruta,
y deja la personalización pendiente. La secuencia consta de Cuenta y Punto de
partida. Guardar lenguaje y nivel lleva a la ruta recomendada, sin diagnóstico ni
resumen obligatorios. Un ejercicio de retorno tiene prioridad sobre la ruta.

El diagnóstico es una alternativa secundaria tras guardar la selección y sigue
disponible en Configuración → Aprendizaje. Orienta el punto de partida; no
certifica el nivel. La bienvenida no bloquea el catálogo: se puede salir y
retomarla desde Inicio.

Las cuentas con `onboardingStep = 0` quedan exentas y `/bienvenida` las dirige a
Aprendizaje. Las altas por Better Auth comienzan en el estado 2. Los estados
antiguos 1–4 se mantienen compatibles sin migración: los enlaces `paso=1`, `2` y
`4` muestran la personalización; `paso=3` abre el diagnóstico solo si existe un
perfil guardado. Sin `paso` se muestra personalización.

Guardar y empezar completa la bienvenida en la misma transacción que guarda las
preferencias; guardar para diagnosticar conserva el flujo pendiente. No se borran
sesiones diagnósticas ni se escribe progreso al completar estos pasos.

## Diagnóstico

`src/lib/learning-profile.ts` elige dos retos del nivel declarado y un tercero
opcional de contraste, usando las últimas versiones publicadas al crear la sesión.
Esos identificadores quedan fijos; si falta contenido publicado, se puede seguir
sin diagnóstico. Ninguna tarea acredita por sí sola una etapa completa.

Las reglas orientan, no certifican. En v1 (JavaScript/TypeScript): con menos de dos
retos evaluados no hay sugerencia; si no se supera ninguno, se refuerza el nivel
anterior (mínimo Iniciación); con uno o dos se conserva el declarado; con ambos y
el tercero se propone el siguiente (máximo Avanzado). En v2 (Python): menos de dos
conserva la declaración; ninguno propone la ruta anterior sin bloquear la elegida;
uno o dos conservan la ruta; los tres invitan a explorar sin cambiar el punto de
partida. `ERROR`, `RUNNING`, omisiones y ejemplos no cuentan como fallos.

`Diagnostic.rulesVersion` fija la versión al crear la sesión (2 para Python nuevo,
1 para JavaScript/TypeScript); una sesión abierta se retoma con sus variantes y una
versión desconocida termina sin sugerencia nueva. Un diagnóstico histórico de un
lenguaje no público muestra «Diagnóstico no disponible» y conserva el progreso.

## Aislamiento y concurrencia

`DiagnosticItem` guarda el código y su revisión aparte de `Draft`; las copias
locales usan `itera:diagnostic:<usuario>:<item>` y no se transfieren al convertir
un invitado en cuenta. `Submission.diagnosticItemId` identifica la finalidad sin
cambiar los modos `examples`/`submit`: el endpoint comprueba propiedad, variante y
sesión abierta, y la idempotencia incluye ese contexto. Solo `submit` sin
diagnóstico modifica `Progress`.

Reservar y terminar comparten el bloqueo breve de reservas; la ejecución ocurre
fuera de él. `src/lib/execution-limits.ts` comparte el presupuesto entre evaluador
y endpoints, con reconciliación de intentos interrumpidos y mínimo de dos minutos.
Catálogo, historial, archivo y estadísticas excluyen los envíos diagnósticos, y
abrir el editor diagnóstico no escribe `PracticeContext`, `Draft`, `HelpUsage` ni
`Progress`.

## Comprobaciones

La bienvenida, los estados históricos, la transferencia de invitado y la
continuidad desde un ejercicio se cubren en `tests/e2e/onboarding.spec.ts` y
`tests/real/onboarding.spec.ts`. Las reglas de autorización y los borradores se
cubren en `tests/learning/diagnostic-authorization.test.ts` y
`tests/learning/diagnostic-rules.test.ts`. Las [pruebas de navegador](verification.md#navegador-en-docker)
usan su propio servidor y una base temporal en Docker.

Para [actualizar una instalación](docker.md#actualización-y-verificación),
reconstruir la imagen y aplicar la migración aditiva antes de arrancar la versión nueva. No
ejecutar reset ni seed para esta actualización.
