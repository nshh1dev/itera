<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Cómo trabajar

- Trabajar siempre desde la carpeta principal `itera`, cambiando de rama según corresponda. No crear worktrees, clones ni carpetas adicionales del proyecto sin autorización explícita del usuario.
- Preservar el trabajo ajeno, incluidos archivos sin seguimiento. Investigar cambios desconocidos antes de sobrescribirlos o eliminarlos.
- Itera es una aplicación local y en español. No añadir IA, nube, telemetría ni servicios externos sin una decisión explícita.
- Ejecutar comandos desde la raíz. En PowerShell usar `npm.cmd` / `npx.cmd` si los envoltorios `.ps1` están bloqueados.
- Ejecutar Itera con Docker Compose. Confirmar [terminal y motor](docs/local-setup.md#terminal-y-motor) antes de operar. La versión compilada y el [desarrollo con recarga](docs/docker-development.md) comparten la base habitual.
- Antes de implementar, definir qué demostrará que el cambio funciona. Revisar [operaciones sensibles](docs/code-review.md#operaciones-sensibles) antes de afectar datos, permisos o historial. Publicar contenido exige petición explícita.
- Para ejercicios, identificar la edición en [Recorrido de Python](docs/recorrido-python.md). Distinguir las rutas actuales, el banco de «Un reto más» y los registros históricos. Verificar qué está publicado si la consulta trata de una instalación concreta.

## Planes de trabajo

- Guardar los [planes de Itera](docs/data-and-git.md#planes-de-trabajo) en `.local/planes/<tema>.md`, dentro del proyecto. Si el modo actual solo permite escribir fuera de Itera, presentar el plan en la conversación y guardarlo aquí cuando sea posible.
- Al retomar, comprobar el estado de la rama y las PR. Actualizar el mismo archivo con lo verificado, los bloqueos y el siguiente paso. Si se acordó revisar por fases, parar en cada punto de revisión.
- Al cerrar, trasladar las decisiones vigentes a sus guías y los pendientes al roadmap. Retirar el plan solo después de la revisión y con autorización del usuario.

## Verificación según el encargo

- Consulta o auditoría: investigar y explicar los hallazgos. Limitar los cambios a los que se hayan solicitado.
- Solo documentación: contrastar el contenido con el proyecto y ejecutar `npm run check:docs`.
- Código, pruebas o configuración: usar `npm run check:quick` durante el desarrollo y `npm run check` para la entrega. Reutilizar resultados recientes si el código comprobado no cambió.
- Antes de abrir la PR, ejecutar los recorridos E2E afectados y, si interviene la ejecución, las pruebas con Piston real. `npm test` no los incluye. Resolver regresiones y documentar bloqueos.
- Las [pruebas E2E y con Piston real](docs/verification.md#suites-con-servicios) y el arranque temporal de Docker y los servicios de Itera que necesiten están autorizados. No incluye restauraciones, activaciones ni sondas optativas de seguridad. Comprobar antes estado, destino y puertos. Respetar el servidor del usuario y cerrar solo lo iniciado para las pruebas, sin borrar volúmenes.
- Informar de aprobaciones, fallos y omisiones. Distinguir fallos previos de regresiones, justificar cambios de pruebas y comparar antes y después en optimizaciones.
- No ejecutar `typecheck` a la vez que el build regenera Prisma; no ejecutar `lint` mientras Playwright crea o elimina resultados.

## Entrega

- Todo cambio versionado, incluida la documentación, va en una rama corta `feat/...`, `fix/...` o `docs/...` y una PR en español. Comprobar los controles del último commit y dejar la PR lista para revisar. No hacer commits en `main`. Fusionar solo por petición explícita.
- Commits con prefijo Conventional en español. El cuerpo explica qué cambió, por qué, qué se verificó y qué límites quedan.
- Antes del commit: revisar `git status`, diff, rama y remoto; ejecutar `git diff --cached --check`; añadir rutas explícitas; excluir secretos, `.env`, archivos generados, `.local`, capturas y resultados.
- No forzar pushes ni reescribir historial publicado sin aprobación explícita.

## Diseño

- Atlas es la identidad de toda Itera, también en páginas nuevas. Seguir `docs/DESIGN.md` y la referencia `/rutas`: papel cálido, tinta de pino, terracota y paisajes locales. Usar los tokens de `src/app/globals.css` en ambos temas.
- Fraunces para títulos, Nunito para leer y operar, Geist Mono para código. Priorizar índices, líneas finas y enlaces neutros con acento al interactuar. Evitar tarjetas anidadas y texto de relleno.
- En el taller manda el código: ancho completo, herramientas compactas, sin ilustraciones ni barras laterales globales. Mantener accesibles enunciado, ejecución y resultados, con teclado y en móvil. Revisar contraste, foco, zoom y movimiento reducido.
- Los desplegables usan `appearance: base-select` dentro de `@supports`; conservar etiquetas, teclado y envío de formularios.
