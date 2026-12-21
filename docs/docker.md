# Itera completa en Docker

## Alcance

Desde la raíz, Docker Compose descubre `compose.yaml`. Con `include` combina Piston (`docker/compose.yaml`), Next.js y PostgreSQL (`docker/compose.app.yaml`) usando `.local/docker.env`. La entrada `compose.dev.yaml` añade la configuración de desarrollo. Las dos fijan el proyecto `itera`, la raíz como contexto de construcción y los mismos volúmenes de datos. No incluyen Playwright ni las bases temporales.

Usa Compose 2.20.3 o posterior. Si conservas un `.env` de Windows, sus antiguos `DATABASE_URL`, `BETTER_AUTH_SECRET` y `PISTON_URL` no configuran estos servicios. Compose sí interpreta sus propias variables: comprueba que no tengas `COMPOSE_FILE`, `COMPOSE_PROJECT_NAME`, `DOCKER_HOST` ni credenciales `DOCKER_*` que sustituyan la configuración prevista.

Versiones fijadas: Node 24.16.0 y PostgreSQL 18.3 con digest de imagen, Piston con digest, dependencias mediante `package-lock.json`; preparación de Python 3.12.0 en Piston. Las actualizaciones son explícitas: no cambiar versiones mayores de PostgreSQL sin migrar datos. Las herramientas de mantenimiento se conservan en la imagen para ejecutar Prisma, importaciones y pruebas sin instalar dependencias en el host.

Se verificó Windows x64 con Docker en WSL2 y cgroup v2. No se promete soporte ARM/macOS sin comprobar la imagen y el aislamiento de Piston. No es un despliegue público: la aplicación escucha solo en loopback, Piston permanece en `127.0.0.1:2000` y PostgreSQL no publica puerto. Solo Piston necesita `privileged`; la app usa el usuario `node`, no tiene el socket Docker ni carpetas del host montadas.

## Instalación nueva

Con Git, Docker Engine y Compose preparados, clona el repositorio y abre una terminal en su raíz. En Windows sin Desktop se necesita una distribución WSL2 con el motor instalado; una CLI sola no basta. Los comandos siguientes requieren Docker activo. No es necesario instalar Node ni PostgreSQL en el host para usar la aplicación.

En Windows sin Desktop, consulta [cómo abrir la terminal de WSL](#uso-diario). Para crear secretos locales sin Node ni PostgreSQL en el host, elige **una** opción. Desde PowerShell en la raíz del proyecto:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/docker-configure.ps1
```

Desde Linux o WSL:

```sh
docker run --rm --mount "type=bind,source=$(pwd),target=/app" -w /app node:24.16.0-bookworm-slim@sha256:2c87ef9bd3c6a3bd4b472b4bec2ce9d16354b0c574f736c476489d09f560a203 node scripts/docker-configure.mjs
```

Con Node instalado también sirve `npm run docker:configure`. Los secretos se guardan en `.local/docker.env`, excluido de Git y del contexto de construcción. Respalda ese archivo de forma privada; no compartas la salida de `docker compose config`, porque expande las contraseñas.

Solo en una instalación nueva, desde la terminal con Docker, prepara imagen, base y ejecutor:

```sh
docker compose build
docker compose up -d --wait database piston
docker compose run --rm --no-deps app node scripts/docker-prepare.mjs
```

La preparación aplica migraciones, crea borradores sin publicarlos e instala Python. Para activar el currículo nuevo, explícitamente y con Piston funcionando:

```powershell
docker compose run --rm --no-deps app npm run content:python -- --apply
docker compose up -d --wait
```

Abrir **http://127.0.0.1:3000**. La primera validación del catálogo puede tardar varios minutos. No se ejecuta al arrancar ni se publica contenido implícitamente. Para promover una cuenta existente, ejecutar el script `admin` dentro de `app`.

## Uso diario

Ejecuta los comandos desde la raíz, en el motor donde viven tus volúmenes. En Linux o con la CLI de Docker Desktop usa tu terminal habitual. Si el motor está dentro de WSL2, entra desde PowerShell con `wsl -d Ubuntu-24.04` (sustituye la distribución si corresponde). Comprueba `pwd`, `command -v docker` y `docker info`. Si usas systemd y el motor está detenido, ejecuta `sudo systemctl start docker`. Usa una cuenta con acceso al motor y mantén abierta esa sesión mientras uses Itera. No es necesario instalar lanzadores.

```sh
docker compose up -d
docker compose ps
```

Cuando `app` esté `healthy`, abre **http://127.0.0.1:3000**. Para consultar registros usa `docker compose logs -f` y sal con Ctrl+C. `docker compose restart` reinicia los contenedores existentes, no aplica una imagen nueva.

Espera a que terminen las evaluaciones antes de ejecutar `docker compose down`. Retira los contenedores y la red de Itera, no los volúmenes ni el motor o WSL. Usa `docker compose stop` si prefieres conservar los contenedores detenidos.

Para usar la [CLI de Windows con el mismo motor de WSL2](docker-development.md#edición-desde-windows-con-wsl2), prepara una sesión de PowerShell. Permite los mismos comandos de uso diario y recibe los eventos de Compose Watch al editar en Windows. Las herramientas Node ejecutadas desde Windows siguen usando WSL2. Comprueba que `.local/docker-wsl.txt` contiene el nombre de la distribución correcta si no es `Ubuntu-24.04`. No alternes entre motores con bases distintas.

## Copiar una instalación Windows existente

No ejecutes el seed ni la activación del catálogo encima de la copia como parte de esta migración. Cierra la aplicación original para impedir escrituras durante el respaldo, pero deja PostgreSQL disponible. Conserva el volumen de destino vacío y levanta únicamente `database` y `piston`.

Con Node, dependencias y el cliente PostgreSQL de Windows disponibles, prepara `.local/docker.env` en PowerShell con `npm.cmd run docker:configure`. En la terminal con Docker ejecuta `docker compose build` y `docker compose up -d --wait database piston`. Confirma que el destino está vacío y que ambas terminales usan el mismo motor. Desde PowerShell:

```powershell
npm.cmd run docker:import-local
npm.cmd run db:migrate
```

Después de comprobar la copia, en la terminal con Docker:

```sh
docker compose up -d --wait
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
docker compose exec database pg_dump -U itera -d itera -Fc --no-owner --no-privileges -f /tmp/itera.dump
docker compose cp database:/tmp/itera.dump ./itera.dump
docker compose exec database rm /tmp/itera.dump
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
docker compose exec -T app ls -t .local/mail
docker compose exec -T app cat .local/mail/ARCHIVO.txt
```

La lista muestra primero los archivos recientes. Sustituye `ARCHIVO.txt` por un
nombre de esa lista. Comprueba que la línea `Para:` coincida con tu correo antes
de abrir el enlace: el archivo más reciente podría ser de otra persona. Si no
tienes acceso al proyecto o a Docker, pide ayuda a quien mantiene la instalación.
El enlace permite cambiar la contraseña; no lo compartas ni adjuntes archivos o
capturas con él. No es necesario copiarlo al equipo ni publicarlo por HTTP.

## Actualización y verificación

Los [atajos de mantenimiento](local-setup.md#mantenimiento-en-docker) ejecutan
Prisma, administración y cambios del catálogo en `app`. Tras actualizar el
repositorio, reconstruye la imagen antes de usarlos. `npm run doctor` comprueba
la instalación en ejecución sin modificar datos.

Con el entorno activo y un respaldo reciente:

```powershell
docker compose build
docker compose run --rm --no-deps app npm run db:migrate
docker compose up -d --wait
docker compose exec -T app npm run doctor
docker compose exec -T app npm run test:runner
```

La imagen no incorpora secretos ni la base local. Las migraciones son explícitas y no se ejecutan durante el build. Los datos viven en `database-data`, los runtimes en `piston-packages` y la recuperación local en `local-mail`.

La imagen compilada **no recarga al editar código**. Para editar con recarga automática dentro de Docker, consulta la [guía de desarrollo](docker-development.md).

### Publicar revisiones Python

Si todavía tienes las 224 actividades publicadas, consulta antes la
[transición de edición](recorrido-python.md#instalaciones-anteriores).
Para la edición de lógica, con la imagen ya reconstruida y Piston activo:

```powershell
npm.cmd run docker:backup
npm.cmd run content:python -- --prepare
npm.cmd run content:python -- --apply
```

`--prepare` crea o reutiliza borradores; `--apply` valida las referencias y
plantillas en Piston y publica el lote de forma atómica, conservando el resto de
lenguajes y los datos. No usar `content:replace`, seed ni reset para esta
ampliación. Un borrador ajeno o una versión local distinta bloquean el proceso:
resolver la discrepancia explícitamente. Procedimiento y límites:
[recorrido Python](recorrido-python.md#preparación-y-activación).

### Recorridos de navegador

Prepara [el navegador y el Piston de pruebas](verification.md#navegador-en-docker).
Para las 295 actividades de lógica, con `ITERA_E2E_LEGACY` sin definir, comprueba
cuentas, recuperación, bienvenida y proyectos con Piston real:

```powershell
npm.cmd run docker:test:e2e -- tests/docker/http-security.spec.ts tests/docker/user-authorization.spec.ts tests/e2e/onboarding.spec.ts tests/real/projects.spec.ts --grep-invert "administración:"
```

El script inicia su propio proyecto Compose y genera datos de prueba sin
publicar puertos. La suite completa mezcla ediciones: `e2e/onboarding.spec.ts`
usa lógica y `docker/python-curriculum.spec.ts` requiere la edición anterior.
Las suites con doble HTTP se comprueban por separado.

Para comprobar únicamente cabeceras, registro, acceso y recuperación local:

```powershell
npm.cmd run docker:test:e2e -- tests/docker/http-security.spec.ts --repeat-each=2
```

Los filtros se pasan a Playwright; el lanzador reserva `-c`, `--config` y
`--output` para mantener el aislamiento. Sin filtros se ejecuta la suite
Docker completa. El recorrido acotado crea una cuenta aleatoria, consulta su correo
en el contenedor de prueba y elimina únicamente esa cuenta, sus tokens y sus mensajes.
Respeta los límites reales de autenticación mediante `Retry-After`. Las trazas y
capturas de fallos pueden contener datos de la cuenta temporal o el enlace de
recuperación: son privadas, quedan fuera de Git y no deben adjuntarse sin revisión.

Para comprobar autorización entre dos cuentas en PostgreSQL y Chromium reales:

```powershell
npm.cmd run docker:test:e2e -- tests/docker/user-authorization.spec.ts --repeat-each=5
```

Este recorrido crea dos cuentas y un ejercicio temporales, con intentos sintéticos
en la base temporal; no evalúa programas ni acredita Piston. Usa sesiones separadas y
reenvía Server Actions capturadas de la interfaz con propietario/revisión
manipulados. Comprueba lectura de intentos e historial, borradores propios y ajenos,
rechazo de invitado y concurrencia optimista. Cierra los contextos antes de eliminar
solo sus datos en `finally`.
