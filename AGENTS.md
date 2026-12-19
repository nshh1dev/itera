<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Cómo trabajar

- Trabajar siempre desde la carpeta principal `itera`, cambiando de rama según corresponda. No crear worktrees, clones ni carpetas adicionales del proyecto sin autorización explícita del usuario.
- Resolver con el menor cambio necesario. Acordar antes renombrados, reestructuraciones, dependencias nuevas o arreglos independientes que no sean necesarios para la tarea.
- Preservar el trabajo ajeno, incluidos archivos sin seguimiento. Investigar cambios desconocidos antes de sobrescribirlos o eliminarlos.
- El usuario controla su servidor habitual. Para verificar cambios hay autorización permanente para ejecutar E2E y Piston real y levantar temporalmente Next, PostgreSQL y Docker de Itera. Comprobar antes el estado y los puertos; al terminar, cerrar solo lo iniciado para las pruebas, sin tocar servicios ajenos ni borrar volúmenes.
- Itera es una aplicación local y en español. No añadir IA, nube, telemetría ni servicios externos sin una decisión explícita.
- Ejecutar comandos desde la raíz. En PowerShell usar `npm.cmd` / `npx.cmd` si los envoltorios `.ps1` están bloqueados.
- Definir qué demostrará que el cambio funciona antes de implementarlo. Revisar [operaciones sensibles](docs/code-review.md#operaciones-sensibles) antes de afectar datos, permisos o historial.

## Verificación

- Usar `npm run check` para la entrega, `npm run check:quick` durante el desarrollo y `npm run check:docs` para cambios solo documentales. Reutilizar resultados recientes si el código comprobado no cambió.
- Informar de aprobaciones, fallos y omisiones. Distinguir fallos previos de regresiones, justificar cambios de pruebas y comparar antes y después en optimizaciones.
- No ejecutar `typecheck` a la vez que el build regenera Prisma; no ejecutar `lint` mientras Playwright crea o elimina resultados.
- `npm test` no ejecuta Piston real ni E2E. Antes de abrir la PR, ejecutar sin pedir permiso adicional los recorridos E2E pertinentes y, si interviene la ejecución, las pruebas con Piston real. Comprobar que no se omitieron y resolver las regresiones. Si hay un bloqueo, documentarlo. Ver [verificación](docs/verification.md#suites-con-servicios).

## Entrega

- Toda implementación va en una rama corta `feat/...`, `fix/...` o `docs/...` y una PR en español. Comprobar los controles del último commit y dejar la PR lista para revisar. No hacer commit en `main` ni fusionar sin petición explícita.
- Commits con prefijo Conventional en español. El cuerpo explica qué cambió, por qué, qué se verificó y qué límites quedan.
- Antes del commit: revisar `git status`, diff, rama y remoto; ejecutar `git diff --cached --check`; añadir rutas explícitas; excluir secretos, `.env`, archivos generados, `.local`, capturas y resultados.
- No forzar pushes ni reescribir historial publicado sin aprobación explícita.

## Diseño

- Atlas es la identidad de toda Itera, también en páginas nuevas. Seguir `docs/DESIGN.md` y la referencia `/rutas`: papel cálido, tinta de pino, terracota y paisajes locales. Usar los tokens de `src/app/globals.css` en ambos temas.
- Fraunces para títulos, Nunito para leer y operar, Geist Mono para código. Priorizar índices, líneas finas y enlaces neutros con acento al interactuar. Evitar tarjetas anidadas y texto de relleno.
- En el taller manda el código: ancho completo, herramientas compactas, sin ilustraciones ni barras laterales globales. Mantener accesibles enunciado, ejecución y resultados, con teclado y en móvil. Revisar contraste, foco, zoom y movimiento reducido.
- Los desplegables usan `appearance: base-select` dentro de `@supports`; conservar etiquetas, teclado y envío de formularios.
