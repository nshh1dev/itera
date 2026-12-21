# Itera completa en Docker

## Alcance

`docker/compose.yaml` conserva Piston y sus paquetes. `docker/compose.app.yaml` añade la aplicación Next.js/Node y PostgreSQL. Ejecutar desde la raíz con `--project-directory .`: mantiene el contexto, el nombre de proyecto y los volúmenes anteriores, sin crear otra instalación por mover los archivos. El Dockerfile reside en `docker/Dockerfile`; `.dockerignore` permanece en la raíz del contexto. El modo nativo sigue disponible, pero ambas aplicaciones no pueden ocupar 3000 a la vez. La base Docker y la base Windows son **copias independientes**: los cambios posteriores no se sincronizan.

Los lanzadores que ya usan `docker/compose.yaml` y `docker/compose.app.yaml`
en Ubuntu-24.04 siguen funcionando. Si apuntan a rutas antiguas o usas otra
distribución, actualízalos según [Uso diario](#uso-diario-y-lanzadores-windows).
Conserva los volúmenes y la configuración de la instalación.

Versiones fijadas: Node 24.16.0 y PostgreSQL 18.3 con digest de imagen, Piston con digest, dependencias mediante `package-lock.json`; preparación de Python 3.12.0 en Piston. Las actualizaciones son explícitas: no cambiar versiones mayores de PostgreSQL sin migrar datos. Las herramientas de mantenimiento se conservan en la imagen para ejecutar Prisma, importaciones y pruebas sin instalar dependencias en el host.

Se verificó Windows x64 con Docker en WSL2 y cgroup v2. No se promete soporte ARM/macOS sin comprobar la imagen y el aislamiento de Piston. No es un despliegue público: la aplicación escucha solo en loopback, Piston permanece en `127.0.0.1:2000` y PostgreSQL no publica puerto. Solo Piston necesita `privileged`; la app usa el usuario `node`, no tiene el socket Docker ni carpetas del host montadas.

## Instalación nueva

Con Git, Docker Engine y Compose preparados, clona el repositorio y abre una terminal en su raíz. En Windows sin Desktop se necesita una distribución WSL2 con el motor instalado; una CLI sola no basta. Los comandos siguientes requieren Docker activo. No es necesario instalar Node ni PostgreSQL en el host para usar la aplicación.

En Windows sin Desktop, instala primero los lanzadores desde PowerShell (puede requerir permisos de administrador para registrar la tarea) y reabre la terminal. Esto no inicia la aplicación:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/install-docker-launchers.ps1
```

Crear secretos locales sin Node ni PostgreSQL en el host (no utiliza ni modifica `.env`):

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/docker-configure.ps1
Start-ScheduledTask -TaskName Docker-WSL
```

La tarea mantiene WSL activo durante la preparación inicial; se inicia solo porque ejecutaste este comando, no al entrar en Windows. Para equipos con Docker Desktop o Linux no se usa esa tarea.

En Linux, la alternativa sin Node en el host es:

```sh
docker run --rm --mount "type=bind,source=$(pwd),target=/app" -w /app node:24.16.0-bookworm-slim@sha256:2c87ef9bd3c6a3bd4b472b4bec2ce9d16354b0c574f736c476489d09f560a203 node scripts/docker-configure.mjs
```

Con Node instalado también sirve `npm run docker:configure`. Los secretos se guardan en `.local/docker.env`, excluido de Git y del contexto de construcción. Respalda ese archivo de forma privada; no compartas la salida de `docker compose config`, porque expande las contraseñas.

Preparar imagen, base y ejecutor:

```powershell
docker compose --project-directory . --env-file .local/docker.env -f docker/compose.yaml -f docker/compose.app.yaml build app
docker compose --project-directory . --env-file .local/docker.env -f docker/compose.yaml -f docker/compose.app.yaml up -d --wait database piston
docker compose --project-directory . --env-file .local/docker.env -f docker/compose.yaml -f docker/compose.app.yaml run --rm --no-deps app node scripts/docker-prepare.mjs
```

La preparación aplica migraciones, crea borradores sin publicarlos e instala Python. Para activar el currículo nuevo, explícitamente y con Piston funcionando:

```powershell
docker compose --project-directory . --env-file .local/docker.env -f docker/compose.yaml -f docker/compose.app.yaml run --rm --no-deps app npm run content:python -- --apply
docker compose --project-directory . --env-file .local/docker.env -f docker/compose.yaml -f docker/compose.app.yaml up -d --wait
```

Abrir **http://127.0.0.1:3000**. La primera validación del catálogo puede tardar varios minutos. No se ejecuta al arrancar ni se publica contenido implícitamente. Para promover una cuenta existente, ejecutar el script `admin` dentro de `app`.

## Uso diario y lanzadores Windows

En Windows con WSL2 y el motor ya instalados, preparar los lanzadores una vez desde PowerShell:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/install-docker-launchers.ps1
```

Este comando instala `docker`, `docker-iniciar` y `docker-apagar` para el usuario actual y registra la tarea `Docker-WSL` **sin disparadores automáticos**. También instala `docker-desarrollar` como alias de `docker-iniciar --dev`. Conserva una copia de los lanzadores previos. El motor y la distribución deben existir antes; el instalador no los descarga. Si cambia el directorio del proyecto, repetirlo.

Para usar otra distribución, añade por ejemplo `-Distribution Debian` al comando
de instalación. Indícala en cada reinstalación. El instalador guarda el nombre
en `.local/docker-wsl.txt` para que el sincronizador, los respaldos y los demás
comandos Node de Windows usen el mismo motor. Comprueba que sea la distribución
donde están tus volúmenes. El valor predeterminado y los argumentos de Compose
que comparten PowerShell y Node están en [docker/cli.json](../docker/cli.json).

Reabrir la terminal y usar:

```powershell
docker-iniciar
# Usar Itera en http://127.0.0.1:3000
docker-apagar
```

No hace falta `npm run dev`. Espera a que finalicen las evaluaciones antes de apagar. El apagado termina también otros procesos de esa distribución. Para comprobar que quedó apagada sin activarla: `wsl --list --verbose`. Los detalles propios de un equipo concreto, si existen, se guardan en `.local/entorno-local.md`, que no se versiona.

En Linux, o sin lanzadores, usar el comando Compose completo con `up -d --wait` y `stop`. Los atajos npm `docker:up`, `docker:stop`, `docker:status` y `docker:build` requieren Node en el host, pero no son necesarios para el uso normal. `docker:stop` detiene contenedores, no el motor/WSL.

## Copiar una instalación Windows existente

No ejecutes el seed ni la activación del catálogo encima de la copia como parte de esta migración. Cierra la aplicación original para impedir escrituras durante el respaldo, pero deja PostgreSQL disponible. Conserva el volumen de destino vacío y levanta únicamente `database` y `piston`.

Con Node y las dependencias del modo nativo disponibles:

```powershell
npm.cmd run docker:configure
node scripts/docker.mjs up -d --wait database piston
npm.cmd run docker:import-local
node scripts/docker.mjs run --rm --no-deps app npm run db:migrate
npm.cmd run docker:up
```

Solo `import-local` y `verify-local` leen `.env` para localizar el origen nativo.
El script de datos no exporta esas variables a Compose. El importador usa
`PG_BIN` o las rutas habituales para `pg_dump`. Crea un respaldo en `.local/backups`, restaura mediante `pg_restore` en una transacción **solo si el destino está vacío**, compara recuentos y hashes de las filas de todas las tablas públicas con ambas sesiones en UTC y conserva el secreto de autenticación original. No borra ni detiene la base Windows. Si el origen cambia o las huellas difieren, informa del bloqueo; no sobrescribe un destino existente para reintentar.

`node scripts/docker-data.mjs verify-local archivo.dump` compara de nuevo las dos bases sin restaurar ni copiar secretos. Las diferencias después de usar una de ellas son esperables: no hay sincronización automática.

## Respaldo y restauración

Con la base Docker encendida:

```powershell
npm.cmd run docker:backup
```

Sin Node en el host, puede hacerse un respaldo dentro del contenedor y copiarlo sin redirección binaria de PowerShell:

```powershell
docker compose --project-directory . --env-file .local/docker.env -f docker/compose.yaml -f docker/compose.app.yaml exec database pg_dump -U itera -d itera -Fc --no-owner --no-privileges -f /tmp/itera.dump
docker compose --project-directory . --env-file .local/docker.env -f docker/compose.yaml -f docker/compose.app.yaml cp database:/tmp/itera.dump ./itera.dump
docker compose --project-directory . --env-file .local/docker.env -f docker/compose.yaml -f docker/compose.app.yaml exec database rm /tmp/itera.dump
```

Guarda los respaldos fuera de Git y cópialos a otro dispositivo de forma privada. Contienen datos personales. Guarda también `.local/docker.env` para conservar el secreto de autenticación. Los archivos de recuperación de contraseña viven en el volumen `local-mail`; consulta [cómo leerlos](#recuperación-de-contraseña).

`pg_dump -Fc` comprime, **no cifra**. El respaldo contiene correos, hashes de
contraseñas, progreso y posiblemente sesiones o tokens. Usa almacenamiento cifrado
y acceso limitado para la copia externa; no lo adjuntes a incidencias ni lo subas
a repositorios. Conserva los secretos de configuración de forma privada y separada
del dump cuando sea posible. No hace falta copiar los enlaces temporales de
recuperación para restaurar el progreso; evita conservarlos sin necesidad.

Los comandos Node `backup` e `import-local` reservan el archivo exclusivamente y
no sobrescriben una ruta existente. Escriben directamente al descriptor, sin
redirección binaria de PowerShell ni acumular todo el dump en memoria. Si el
productor falla o no entrega una cabecera `PGDMP` con contenido, eliminan su copia
parcial y no anuncian éxito. Esa cabecera **no valida todo el archivo** ni sustituye
una restauración de prueba en una base vacía. Un cierre forzado o corte de energía
puede dejar un archivo incompleto: conserva las copias anteriores y usa un nombre
nuevo al reintentar. La restauración actual sigue leyendo el dump en memoria;
el envoltorio Docker mantiene `maxBuffer` de 256 MiB para la salida capturada.

Los archivos nuevos solicitan modo `0600` y el directorio nuevo `0700` en sistemas
POSIX. Esto no restringe las ACL heredadas de Windows ni modifica las de archivos
existentes. Su corrección sigue siendo una operación independiente autorizada.
El directorio debe ser de confianza: la creación exclusiva no impide que otra
persona con acceso de modificación borre o sustituya posteriormente el archivo.
Usa la extensión `.dump`: Git y el contexto Docker excluyen ese formato y sus
informes `*.dump.*.verification.json`, incluso fuera de `.local`; no cubren nombres
arbitrarios ni sustituyen el control de acceso. El procedimiento manual con Compose
`cp` de arriba no incorpora las garantías de creación exclusiva y limpieza de Node.

Mantén al menos una copia anterior fuera del equipo, revisa periódicamente la
retención y comprueba la restauración antes de depender del respaldo. No se elimina
ninguna copia automáticamente. No restaures dumps de procedencia no confiable:
pueden contener instrucciones SQL que se ejecutarán con el usuario de destino.

Para restaurar, prepara **una base vacía** en otro equipo o volumen y ejecuta:

```powershell
node scripts/docker-data.mjs restore ruta/al/respaldo.dump
```

Sin Node en el host: copia el archivo con Compose `cp` a `database:/tmp/itera.dump` y ejecuta `pg_restore -U itera -d itera --no-owner --no-privileges --exit-on-error --single-transaction /tmp/itera.dump` dentro del servicio. No restaura sobre una instalación en uso. Nunca utilices `down -v` ni elimines volúmenes para apagar el proyecto.

### Comprobación real de restauración

Con autorización operativa, Docker/base preparados y sin escrituras de la app,
desde PowerShell en el host con Node y dependencias:

```powershell
$env:ITERA_BACKUP_RESTORE = "1"
npm.cmd run test:backup:real
Remove-Item Env:ITERA_BACKUP_RESTORE
```

No inicia servicios por sí misma, pero consultar Docker puede activar WSL. Sin la
variable la prueba se omite sin contactar la base. Con ella, utiliza el exportador
real para conservar un dump nuevo en `.local/backups/restore-check-*.dump`, analiza
su índice y restaura transaccionalmente en una base nueva
`itera_restore_check_<identificador aleatorio>`, creada desde `template0` en el
mismo servidor PostgreSQL. Necesita permiso para crear/eliminar esa base temporal.
Nunca llama a `pg_restore` sobre `itera` ni elimina una base preexistente.

Compara nombres, recuentos y huellas de filas de todas las tablas públicas entre
origen previo, restauración y origen posterior, sin imprimir filas ni huellas. Si
hay diferencias o falla una operación, la prueba falla. El `finally` elimina solo
la base temporal que consiguió crear; conserva el dump. Un cierre forzado puede
dejar la base temporal y el respaldo: revisa la ejecución antes de eliminarlos,
sin borrar ni resetear la base de uso diario.

El respaldo contiene datos reales y **no está cifrado**; protégelo igual que las
otras copias. Esta prueba no valida roles/permisos del clúster, secuencias o datos
de otros esquemas, recuperación en otra versión mayor ni el arranque de la app
restaurada. `--no-owner --no-privileges` conserva el contrato actual de importación.

## Recuperación de contraseña

En `/recuperar-cuenta`, solicita el enlace con tu correo. La respuesta es la misma
exista o no la cuenta. No se envía correo electrónico: si está registrada, el
archivo queda en el volumen `local-mail`, montado en `/app/.local/mail` del
contenedor. No se escribe en `.local/mail/` del proyecto de Windows.

Con Itera ya iniciada, desde la raíz del proyecto:

```powershell
node scripts/docker.mjs exec -T app ls -t .local/mail
node scripts/docker.mjs exec -T app cat .local/mail/ARCHIVO.txt
```

La lista muestra primero los archivos recientes. Sustituye `ARCHIVO.txt` por un
nombre de esa lista. Comprueba que la línea `Para:` coincida con tu correo antes
de abrir el enlace: el archivo más reciente podría ser de otra persona. Si no
tienes acceso al proyecto o a Docker, pide ayuda a quien mantiene la instalación.
El enlace permite cambiar la contraseña; no lo compartas ni adjuntes archivos o
capturas con él. No es necesario copiarlo al equipo ni publicarlo por HTTP.

En modo nativo, abre directamente `.local/mail/` del proyecto y comprueba el
destinatario del archivo. La página de recuperación y Configuración → Seguridad
incluyen las mismas instrucciones para ambos modos.

## Actualización y verificación

Con el entorno activo y un respaldo reciente:

```powershell
npm.cmd run docker:build
node scripts/docker.mjs run --rm --no-deps app npm run db:migrate
npm.cmd run docker:up
node scripts/docker.mjs exec -T app npm run test:runner
```

La imagen no incorpora secretos ni la base local. Las migraciones son explícitas y no se ejecutan durante el build. Los datos viven en `database-data`, los runtimes en `piston-packages` y la recuperación local en `local-mail`.

`docker-iniciar` sirve la compilación de producción: **no recarga al editar código**. Tras cambios terminados, reconstruye esa imagen y recrea la app con los comandos anteriores. Para editar con recarga automática dentro de Docker, usa `docker-iniciar --dev`: [guía de desarrollo](docker-development.md). El modo nativo sigue disponible con su propia base.

### Publicar revisiones Python

Si todavía tienes las 224 actividades publicadas, consulta antes la
[transición de edición](recorrido-python.md#instalaciones-anteriores).
Para la edición de lógica, con la imagen ya reconstruida y Piston activo:

```powershell
npm.cmd run docker:backup
node scripts/docker.mjs exec -T app npm run content:python -- --prepare
node scripts/docker.mjs exec -T app npm run content:python -- --apply
```

`--prepare` crea o reutiliza borradores; `--apply` valida las referencias y
plantillas en Piston y publica el lote de forma atómica, conservando el resto de
lenguajes y los datos. No usar `content:replace`, seed ni reset para esta
ampliación. Un borrador ajeno o una versión local distinta bloquean el proceso:
resolver la discrepancia explícitamente. Procedimiento y límites:
[recorrido Python](recorrido-python.md#preparación-y-activación).

### Recorridos de navegador

Con la app Docker activa en 3000, Node, las dependencias y Chromium instalados
en el host, elige pruebas compatibles con el catálogo publicado. Para la edición
de lógica de 295 actividades y `ITERA_E2E_LEGACY` sin definir, comprueba cuentas,
recuperación, bienvenida y proyectos con Piston real:

```powershell
npm.cmd run docker:test:e2e -- tests/docker/http-security.spec.ts tests/docker/user-authorization.spec.ts tests/e2e/onboarding.spec.ts tests/real/projects.spec.ts --grep-invert "administración:"
```

El script publica PostgreSQL temporalmente en **127.0.0.1:55434**, ejecuta los
recorridos contra la base Docker y retira el puerto en `finally`. No inicia un
servidor Next nativo. La suite completa mezcla ediciones: `e2e/onboarding.spec.ts`
usa lógica y `docker/python-curriculum.spec.ts` requiere la edición anterior.
Las pruebas crean y limpian datos temporales. Evita ejecutarlas durante una
evaluación. Las suites con doble HTTP se comprueban por separado.

Para comprobar únicamente cabeceras, registro, acceso y recuperación local, con
los mismos requisitos y el entorno ya activo:

```powershell
npm.cmd run docker:test:e2e -- tests/docker/http-security.spec.ts --repeat-each=2
```

Los argumentos se pasan a Playwright; sin argumentos sigue ejecutándose la suite
Docker completa. El recorrido acotado crea una cuenta aleatoria, consulta su correo
en el volumen de la app y elimina únicamente esa cuenta, sus tokens y sus mensajes.
Respeta los límites reales de autenticación mediante `Retry-After`. Las trazas y
capturas de fallos pueden contener datos de la cuenta temporal o el enlace de
recuperación: son privadas, quedan fuera de Git y no deben adjuntarse sin revisión.

Para comprobar autorización entre dos cuentas en PostgreSQL y Chromium reales:

```powershell
npm.cmd run docker:test:e2e -- tests/docker/user-authorization.spec.ts --repeat-each=5
```

Este recorrido crea dos cuentas y un ejercicio temporales, con intentos sintéticos
en la base real; no evalúa programas ni acredita Piston. Usa sesiones separadas y
reenvía Server Actions capturadas de la interfaz con propietario/revisión
manipulados. Comprueba lectura de intentos e historial, borradores propios y ajenos,
rechazo de invitado y concurrencia optimista. Cierra los contextos antes de eliminar
solo sus fixtures en `finally`; no ejecuta seed ni migraciones.

Si se interrumpe el proceso a la fuerza, ejecutar `npm run docker:up` para retirar de nuevo ese puerto temporal.
