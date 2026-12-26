# Itera

Itera enseña lógica de programación en español y funciona localmente. Añadir IA, nube, telemetría o servicios externos requiere una decisión explícita. Elige la solución técnica y cómo verificarla. En auditorías y consultas, cambia solo lo solicitado.

Trabaja desde la raíz de `itera`. Crear worktrees, clones o carpetas adicionales del proyecto requiere autorización explícita. Investiga cambios desconocidos y preserva el trabajo ajeno, incluidos archivos sin seguimiento.

- Usa [Docker Compose](docs/docker.md). Confirma terminal, motor y destino. Ambos modos comparten datos. Verifica el respaldo antes de arriesgarlos.
- Para cambios relacionados con Next.js, consulta cuando corresponda la documentación de la versión instalada en `node_modules/next/dist/docs/`.
- Respeta [Atlas](docs/DESIGN.md) y distingue la [edición de Python](docs/recorrido-python.md) publicada, el entrenamiento y el historial.
- Protege credenciales, datos privados y casos ocultos. Exige autorización explícita para publicar contenido, restaurar, cambiar permisos, descartar trabajo, forzar pushes, reescribir historial publicado o fusionar.

Guarda planes en `.local/planes/<tema>.md`. Al retomar, comprueba rama y PR. Actualiza el plan con resultados, bloqueos y próximo paso. Respeta las pausas acordadas. Al cerrar, traslada decisiones a las guías y pendientes al README. Retira el plan solo tras revisión y autorización.

## Entrega

Sigue la [verificación](docs/verification.md) correspondiente. Para documentación usa `npm run check:docs`. Para código, pruebas o configuración, `npm run check:quick` al desarrollar y `npm run check` al entregar. Antes de abrir PR ejecuta los E2E afectados y, si interviene la ejecución, prueba con Piston real. Se autorizan estas pruebas y su arranque temporal, salvo sondas de seguridad, restauraciones y activaciones.

Entrega cambios versionados en rama corta y PR en español. Nunca hagas commits en `main`. Comprueba los controles del último commit.
