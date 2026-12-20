# Datos, respaldos y Git

## Qué se versiona

`.env`, `.local`, los binarios de Monaco, las dependencias y los builds están excluidos
de Git. Se versionan el código, el lockfile, las migraciones y el catálogo editorial;
nunca sesiones, credenciales, correos de recuperación ni borradores personales.

No edites manualmente ni subas `src/generated/`, `public/monaco/`, `.next/`, `.local/`
ni archivos `.env` reales. Tras actualizar Monaco, repite la preparación para renovar
sus recursos servidos.

Las skills de agentes y los informes de herramientas de diseño no son necesarios para
ejecutar Itera. Las decisiones útiles se conservan en [PRODUCT.md](PRODUCT.md),
[DESIGN.md](DESIGN.md) y las guías del [índice](README.md). Los diarios antiguos siguen
disponibles en el historial de Git.

## Limpieza

Para limpiar residuos, retira solo resultados, capturas, registros y cachés
identificados. No borres `.local` en bloque: contiene la base nativa, respaldos, correo
de recuperación, credenciales de desarrollo, configuración Docker y posibles copias de
trabajo de Git. `.next` y `node_modules` son archivos generados, pero se conservan en
esta limpieza para mantener la instalación preparada.

## Respaldos

El código y la base se respaldan por separado. Para el modo nativo usa `pg_dump` de tu
versión de PostgreSQL, o copia `.local/postgres` únicamente con el clúster detenido. En
Docker usa `npm run docker:backup` y conserva `.local/docker.env`. Los respaldos
contienen datos personales: guárdalos fuera de Git y en almacenamiento cifrado. Las
bases nativa y Docker son independientes; cambiar de modo no transfiere el progreso.

## Actualizar el catálogo

El recorrido de lógica se activa con `npm run content:python -- --apply` según el
[procedimiento de Python](recorrido-python.md). El alias `content:replace` también usa
el instalador de Python; no reinstala el antiguo currículo común. Preparar una revisión nunca la publica ni
cambia el progreso, los borradores de estudiantes o los intentos históricos. No hace
falta resetear la base. Detalles en [curriculum.md](curriculum.md).

## Flujo de Git

`main` conserva el estado entregado. Los cambios nuevos se preparan en ramas cortas
`feat/...`, `fix/...` o `docs/...` y se integran tras las comprobaciones. No se reescribe
el historial publicado ni se hace force push. Los commits son pequeños, en español y
con prefijos Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`); el cuerpo explica
qué cambió y qué se verificó.

Regla práctica: si el cambio necesita más de un commit o toca código y documentación,
se abre una rama. Las correcciones triviales acordadas pueden ir a `main` con un único
commit. Antes de integrar, se ejecutan las comprobaciones indicadas en
[verification.md](verification.md) según el alcance; un cambio solo documental revisa
contenido, enlaces y diff.

El código se versiona en [github.com/nshh1dev/itera](https://github.com/nshh1dev/itera).
La aplicación sigue ejecutándose localmente; el repositorio no despliega un sitio web ni
contiene tu base de datos. Las comprobaciones disponibles están en
[verification.md](verification.md).
