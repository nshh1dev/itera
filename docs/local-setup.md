# Instalar Itera con Docker

Itera ejecuta Next.js, PostgreSQL y Piston con Docker Compose. Para preparar la
aplicación compilada necesitas Git, acceso a un motor Docker para contenedores
Linux con cgroup v2 y Compose 2.20.3 o posterior (`include`). La primera
instalación necesita internet para descargar imágenes y paquetes. Puedes hacerla sin
instalar Node.js, PostgreSQL ni lanzadores en Windows.

**Si ya tienes datos**, elige el procedimiento antes de preparar nada:

- **Docker:** conserva `.local/docker.env` y los volúmenes. Elige la [terminal](#terminal-y-motor)
  y pasa al [uso diario](docker.md#uso-diario) o a la [actualización](docker.md#actualización-y-verificación).
- **PostgreSQL en Windows:** conserva `.env` y `.local/postgres`. Sigue la
  [importación a un destino vacío](docker.md#copiar-una-instalación-windows-existente).
  Las cuentas y el progreso no se copian automáticamente.

Si aún no tienes el código, desde la carpeta que contendrá el proyecto:

```sh
git clone https://github.com/nshh1dev/itera.git
cd itera
```

## Terminal y motor

En cada sesión, ejecuta los comandos desde la raíz de `itera`. Usa siempre
el motor que contiene tus volúmenes. El cliente ejecuta `docker compose`;
el motor mantiene los contenedores y sus datos.

| Entorno | Dónde ejecutar Compose |
| --- | --- |
| Linux o Docker Desktop con contenedores Linux | En tu terminal habitual, con el motor activo. |
| Motor instalado en WSL2, uso diario | En la terminal de la distribución. Desde PowerShell abre `wsl -d Ubuntu-24.04` y comprueba `pwd` y `command -v docker`. Si usas systemd y el motor está parado, ejecuta `sudo systemctl start docker`. Mantén abierta la sesión. |
| Motor en WSL2 y editor en Windows | Mantén el motor activo como en la fila anterior. Para Watch, [instala el cliente de Windows una vez y actívalo en cada consola](docker-development.md#edición-desde-windows-con-wsl2). Esa consola también sirve para el uso diario. |

Sustituye `Ubuntu-24.04` por tu distribución. Si es otra, indica su nombre en
`.local/docker-wsl.txt` para el cliente de Windows y las herramientas Node.
En Windows, los [scripts Node que invocan Docker](../scripts/docker-command.mjs)
usan el cliente Linux como `root` vía `wsl.exe`, incluso con PowerShell activado.
Necesitan Docker y Compose en esa distribución y acceso al mismo motor.
En Linux usan `docker` del `PATH`. En PowerShell usa `npm.cmd` y `npx.cmd`
si los envoltorios `.ps1` están bloqueados.

Comprueba `docker compose version` y `docker info --format '{{.ID}}'` en la
terminal elegida. Si también vas a usar los scripts Node desde Windows,
consulta desde PowerShell el motor que usan esos scripts (ajusta la distribución):

```powershell
wsl.exe -d Ubuntu-24.04 -u root --exec docker info --format '{{.ID}}'
```

Si usas ambos clientes, los identificadores deben coincidir. Si falta uno o
son distintos, detente y revisa el contexto de cada cliente.
Comprueba también si la consola o un
`.env` anterior definen variables que puedan sustituir el destino o los secretos
(`DOCKER_HOST`, `DOCKER_CONTEXT`, `COMPOSE_FILE`, `COMPOSE_PROJECT_NAME`,
`DOCKER_DB_PASSWORD`, `DOCKER_AUTH_SECRET`).

Antes de arrancar, revisa `docker ps -a`, `docker volume ls` y los puertos
locales 3000 y 2000. En una instalación nueva es normal que aún no existan los
[volúmenes de Itera](docker.md#alcance). Si esperabas recuperar tus datos y
faltan esos volúmenes, o si hay otra instancia activa, confirma el destino
antes de continuar.

## Primera instalación

### Crear los secretos una vez

Elige **una** opción en la raíz. En PowerShell:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/docker-configure.ps1
```

En Linux o WSL con el motor local, sin Node en el equipo, usa tu identificador
de usuario para poder leer el archivo privado que crea el contenedor:

```sh
docker run --rm --user "$(id -u):$(id -g)" --mount "type=bind,source=$(pwd),target=/app" -w /app node:24.16.0-bookworm-slim@sha256:2c87ef9bd3c6a3bd4b472b4bec2ce9d16354b0c574f736c476489d09f560a203 node scripts/docker-configure.mjs
```

Con Node 24 también puedes usar `npm run docker:configure`. Las tres opciones
conservan `.local/docker.env` si ya existe. Guarda una copia privada de ese
archivo, excluido de Git y del contexto de construcción. No compartas la
salida de `docker compose config`: expande las contraseñas.

### Preparar una base nueva y Python

En la [terminal con Compose](#terminal-y-motor), comprueba la configuración
con `docker compose config --quiet`. Confirma que el proyecto `itera` es nuevo
y ejecuta los pasos en orden. Si alguno falla, detente.

```sh
docker compose build app
docker compose up -d --wait database piston
docker compose run --rm --no-deps app node scripts/docker-prepare.mjs
```

El último comando aplica las migraciones, prepara borradores e instala Python
3.12.0 en Piston. Con Node 24 en el equipo, `npm run docker:prepare` equivale
solo a ese último paso. `--wait` espera la salud de PostgreSQL; Piston puede
seguir arrancando. Si falta Python, consulta [mantenimiento](docker.md#mantenimiento-en-docker).

### Activar el catálogo y abrir Itera

La preparación deja los ejercicios en borrador. **Solo si has decidido publicar
el [recorrido de Python](recorrido-python.md#preparación-y-activación) en esta
base nueva**, con Piston listo, ejecuta:

```sh
docker compose run --rm --no-deps app npm run content:python -- --apply
```

La validación de las 295 actividades puede tardar varios minutos. Cuando
termine correctamente, ejecuta `docker compose up -d --wait` y abre
[http://127.0.0.1:3000](http://127.0.0.1:3000). Para cerrar y volver otro
día sigue el [uso diario](docker.md#uso-diario). El arranque no repite la
preparación ni la publicación.
