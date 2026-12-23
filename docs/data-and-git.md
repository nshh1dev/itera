# Datos, respaldos y Git

## Qué se versiona

`.env`, `.local`, `next-env.d.ts`, los binarios de Monaco, las dependencias y los builds están excluidos
de Git. Se versionan el código, el lockfile, las migraciones y el catálogo editorial;
nunca sesiones, credenciales, correos de recuperación ni borradores personales.

No edites manualmente ni subas `src/generated/`, `public/monaco/` ni `.next/`.
Mantén los archivos `.env` reales y el contenido de `.local/` fuera de Git.
Para escribir planes usa solo `.local/planes/`. Conserva los datos y la
configuración del resto de `.local/` sin editarlos manualmente.
Tras actualizar Monaco, [reconstruye la imagen](docker.md#actualización-y-verificación)
para renovar los recursos servidos.

Las skills de agentes y los informes de herramientas de diseño no son necesarios para
ejecutar Itera. Las decisiones útiles se conservan en [PRODUCT.md](PRODUCT.md),
[DESIGN.md](DESIGN.md) y las guías del [índice](README.md). Los diarios antiguos siguen
disponibles en el historial de Git.

## Planes de trabajo

Guarda un plan cuando lo pida el usuario o cuando haga falta retomar una tarea
en varias sesiones. Para un cambio breve suele bastar la conversación.

1. **Crear o retomar.** Busca el tema en `.local/planes/` desde la raíz de Itera.
   Si falta la carpeta, créala. Usa un archivo Markdown por objetivo, por ejemplo
   `.local/planes/mejorar-el-editor.md`. Conserva el nombre al cambiar de fase o
   rama. Evita copias por fecha, agente o sesión.
2. **Delimitar.** Describe el resultado esperado y cómo comprobarlo. Divide el
   trabajo en pasos que puedan revisarse por separado. Anota los puntos de
   revisión acordados. Un plan no autoriza [operaciones sensibles](code-review.md#operaciones-sensibles).
3. **Avanzar.** Contrasta el plan con el código y las PR al retomar. Actualiza
   el estado al terminar una fase, cambiar de dirección o hacer una pausa.
   Deja un siguiente paso concreto. Si hay un bloqueo, indica qué falta para
   resolverlo. En una entrega por fases, explica qué revisar antes de continuar.
4. **Cerrar.** Comprueba los criterios de cierre y distingue una PR abierta de
   una fusionada. Conserva las decisiones duraderas en las guías correspondientes,
   la evidencia de la entrega en la PR y los pendientes de producto en la
   [hoja de ruta](roadmap.md). Marca el plan como cerrado y revisa si queda
   información única antes de pedir autorización para eliminarlo.

Git y Docker excluyen `.local/`. Los planes sobreviven a los cambios de rama
en esta carpeta, pero no viajan con el repositorio ni se recuperan desde Git.
No guardes secretos, datos personales, casos ocultos ni registros completos.
Evita enlazar archivos locales desde la documentación compartida.

### Plantilla breve

```md
# Objetivo de la mejora

Estado: en curso | en revisión | bloqueado | cerrado
Actualizado: AAAA-MM-DD
Resultado esperado:
Criterio de cierre:

## Pasos
- [ ] Primer resultado revisable y cómo comprobarlo.

## Para retomar
Último avance y evidencia (rama o PR, pruebas y límites):
Bloqueo o decisión pendiente:
Siguiente paso:
```

## Limpieza

Para limpiar residuos, retira solo resultados, capturas, registros y cachés
identificados. No borres `.local` en bloque: puede contener planes, una base anterior,
respaldos, correo de recuperación, credenciales de desarrollo y configuración
Docker. Revisa también si contiene copias de trabajo de Git.

## Respaldos

El código y la base se respaldan por separado. Sigue la
[guía de respaldo y restauración](docker.md#respaldo-y-restauración) y conserva
`.local/docker.env`. Los respaldos contienen datos personales: guárdalos fuera de Git
y en almacenamiento cifrado. Si conservas una base de Windows anterior, usa `pg_dump`
de tu versión de PostgreSQL o copia `.local/postgres` únicamente con el clúster detenido.
Esa base es independiente de Docker; los dos modos de Docker sí comparten el progreso.

## Actualizar el catálogo

Identifica el destino y comprueba el respaldo antes de seguir el
[procedimiento de Python](recorrido-python.md#preparación-y-activación).
Preparar una revisión conserva las rutas activas, el progreso, los borradores de
estudiantes y los intentos. Para [cambiar de edición](recorrido-python.md#instalaciones-anteriores)
se requiere una decisión explícita. El alias `content:replace` usa el instalador
de Python y no reinstala el antiguo currículo común. Evita reiniciar la base.

## Flujo de Git

`main` conserva el estado entregado. Todo cambio versionado, incluso una corrección
documental de una línea, pasa por una rama corta (`feat/...`, `fix/...` o `docs/...`)
y una PR en español. No se hacen commits directos en `main`. Los commits llevan
prefijos Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`); el cuerpo explica
qué cambió, por qué, qué se verificó y qué límites quedan.

Antes de abrir la PR, ejecutar las [comprobaciones según el alcance](verification.md).
Revisar los [controles del último commit](code-review.md#antes-de-fusionar).
Fusionar requiere una petición explícita. No forzar pushes ni reescribir historial
publicado sin aprobación explícita.

El código se versiona en [github.com/nshh1dev/itera](https://github.com/nshh1dev/itera).
La aplicación sigue ejecutándose localmente; el repositorio no despliega un sitio web ni
contiene tu base de datos. Las comprobaciones disponibles están en
[verification.md](verification.md).
