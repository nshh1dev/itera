# Desarrollar Itera dentro de Docker

## Dos modos, una aplicación a la vez

Con la [instalación preparada](docker.md#instalación-nueva), ejecuta los comandos de Docker desde la raíz en la [terminal del motor](docker.md#uso-diario).

| Modo | Comando |
| --- | --- |
| Uso diario, última imagen compilada | `docker compose up -d` |
| Desarrollo, sin seguimiento | `docker compose -f compose.dev.yaml up -d --build` |
| Desarrollo con eventos de archivos disponibles | `docker compose -f compose.dev.yaml up --build --watch` |

`--watch` activa el seguimiento, **no selecciona la imagen de desarrollo**. Por eso se indica `-f compose.dev.yaml`. La versión compilada no incluye reglas de seguimiento. Si editas en una unidad de Windows con el motor dentro de WSL2, usa el [cliente de Windows](#edición-desde-windows-con-wsl2).

Ambos modos usan **http://127.0.0.1:3000** y el mismo servicio `app`. Cambiar de modo reemplaza esa aplicación y conserva la base PostgreSQL, los paquetes de Piston y los correos locales. **Las acciones sobre cuentas, ejercicios y progreso afectan a la misma base Docker**. Las imágenes `itera-local:docker` e `itera-local:development` son independientes y comparten dependencias Linux, Monaco y cliente Prisma. No se ejecutan migraciones, seed ni publicación al iniciar o guardar archivos.

## Compose Watch

Ejecuta `docker compose -f compose.dev.yaml up --build --watch` y espera a `Watch enabled`. Guarda un cambio en `src/`: Compose debe indicar `Syncing service "app"` y Next.js debe actualizar la página abierta. Para comprobar altas, ediciones y borrados, usa la [prueba de Chromium](#comprobaciones) desde el sistema del editor. No hace falta montar el código en `app`.

Si ya iniciaste **desarrollo** con `up -d --build`, puedes conectar solo el seguimiento con `docker compose -f compose.dev.yaml watch --no-up`. En ese caso Ctrl+C deja los servicios activos. Antes de cambiar de modo, detén siempre Watch. Si cambió el árbol de archivos mientras no había seguimiento, vuelve a construir la imagen: `initial_sync` no garantiza que se retiren archivos borrados durante la pausa.

## Edición desde Windows con WSL2

Ejecuta **Compose en Windows** para que reciba los eventos del editor. El motor y los volúmenes siguen en Ubuntu-24.04. No necesitas Docker Desktop, SSH ni cambiar de carpeta. Si ejecutas Compose dentro de WSL mediante `wsl.exe` o un `docker.cmd` que llama a WSL, puedes ver `Watch enabled` sin que lleguen cambios: [DrvFS no reenvía los eventos de Windows a inotify](https://github.com/microsoft/WSL/issues/4739). En `/mnt/d` el cliente Linux devolvía 404 al crear archivos y seguía sirviendo una versión obsoleta después de borrarlos.

### Preparar el cliente una vez

Desde la raíz en **Windows PowerShell 5.1 x64**, sin elevar permisos:

```powershell
.\scripts\docker-windows.ps1 -InstallClient
```

El [script](../scripts/docker-windows.ps1) descarga por HTTPS [Docker CLI 29.10.2](https://download.docker.com/win/static/stable/x86_64/), [Compose 5.8.1](https://github.com/docker/compose/releases/tag/v5.8.1) y [Buildx 0.39.1](https://github.com/docker/buildx/releases/tag/v0.39.1) para Windows x64. Comprueba los SHA-256 fijados antes de usar los archivos. Del ZIP solo extrae `docker.exe`. Usa `%LOCALAPPDATA%\Programs\IteraDocker` y su propio `config\cli-plugins`.

Si esa carpeta ya existe, el instalador solo verifica los binarios. Si la descarga se interrumpe o falla la verificación, no los ejecutes. Revisa el contenido y las sumas oficiales, cierra las sesiones del cliente y renombra la carpeta incompleta antes de repetir `-InstallClient`.

### Cada sesión de desarrollo

Mantén abierta [la sesión de WSL con el motor](docker.md#uso-diario). Si usas otra distribución, comprueba `.local/docker-wsl.txt`. Desde una consola nueva de Windows PowerShell en la raíz:

```powershell
.\scripts\docker-windows.ps1
Get-Command docker -All
docker version --format '{{.Client.Os}}/{{.Server.Os}}'
```

Confirma que aparece **`docker.exe` primero** y `windows/linux`. El script comprueba que el ID del motor coincide con el obtenido por WSL y rechaza variables que puedan seleccionar otro destino. Si falla, detente: `docker` puede seguir apuntando al lanzador anterior.

Para comprobar también permisos, proyecto, volúmenes y rutas de una instalación preparada, ejecuta desde **otra consola sin activar** `powershell.exe -NoProfile -File tests/integration/docker-windows.integration.ps1`. No inicia contenedores. El volumen `itera_dev-profiles` puede faltar hasta el primer arranque de desarrollo.

En la consola activada inicia Watch y prueba la [recarga en Chromium](#comprobaciones):

```powershell
docker compose -f compose.dev.yaml up --build --watch
```

La CLI envía el contexto de construcción desde Windows. Watch sincroniza, por ejemplo, `D:\Proyectos\itera\src` con `/app/src`. No uses una ruta `D:\…` como origen de un montaje del motor Linux. Los comandos Node de mantenimiento y pruebas siguen usando el cliente de WSL para las rutas que resuelve el motor. Para cambiar de modo usa el mismo cliente y detén antes el seguimiento.

### Seguridad y reversión

El [transporte](../scripts/DockerWslPipe.cs) crea una tubería con nombre aleatorio en el proceso de PowerShell. Windows rechaza conexiones remotas y solo admite el usuario actual. Cada conexión usa `wsl.exe` y `docker system dial-stdio` contra `/var/run/docker.sock` con el acceso de `root` de la distribución. **Da control del motor**: usa una cuenta y una copia de código de confianza. No abre puertos, no modifica el socket y no monta nada en `app`.

Para volver al entorno anterior, detén Watch, comprueba `docker compose ps` y, si corresponde, usa `docker compose down` sin `-v`. Sal de esa consola con `exit`: se cierra la tubería. `PATH`, `DOCKER_HOST` y `DOCKER_CONFIG` solo cambian en ese proceso y sus hijos. En una consola nueva `Get-Command docker -All` vuelve a mostrar la resolución anterior. No se modifica `docker.cmd`, el perfil, `%USERPROFILE%\.docker` ni la configuración de WSL. Para desinstalar, con las sesiones cerradas, revisa y retira únicamente `%LOCALAPPDATA%\Programs\IteraDocker`, incluida su configuración privada. No borres los volúmenes ni `.local/docker.env`.

### Alternativa para Windows

Si no puedes usar el cliente nativo de Windows, detén Watch. Con Docker activo en WSL y Node.js 24 en Windows, ejecuta desde PowerShell en la raíz:

```powershell
node scripts/docker-develop.mjs
```

Este sincronizador inicia el mismo modo de desarrollo con Compose y sondea el contenido de los archivos cada segundo. No requiere instalar paquetes npm, exponer el motor ni montar su socket en la aplicación. Mantén la terminal abierta. No ejecutes Compose Watch a la vez.

`Ctrl+C` detiene el sincronizador y deja la aplicación en marcha. Detén el seguimiento antes de cambiar de modo o apagar. El proceso comprueba el modo y dirige las copias al ID del contenedor de desarrollo. Si se interrumpe de forma abrupta y queda `.local/docker-development.lock`, comprueba que el proceso indicado ya no exista antes de retirarlo.

## Qué ocurre al guardar

| Archivos | Acción |
| --- | --- |
| `src/`, `public/`, `scripts/`, `tests/` | Sincronizar altas, cambios y borrados. Next.js recarga lo que corresponda. |
| `content/` | Sincronizar las fuentes educativas. Las rutas conservan la edición publicada en la base. |
| `next.config.ts`, `tsconfig.json`, `postcss.config.mjs`, `prisma.config.ts` | Sincronizar y reiniciar la aplicación. |
| `package.json`, `package-lock.json`, `docker/Dockerfile`, `.dockerignore`, `.npmrc` | Reconstruir la aplicación de desarrollo. |
| `prisma/` | Sincronizar sin ejecutar migraciones ni regenerar el cliente. |

El sincronizador alternativo excluye `.env*`, `.local`, `.git`, `.next`, `node_modules`, `src/generated`, `public/monaco`, temporales y enlaces simbólicos. Los archivos generados dentro de Linux no se copian al equipo. Si cambias el sincronizador, reinicia el proceso. La [medición de rendimiento](optimization.md#seguimiento-de-archivos-en-la-fase-7) cubre solo la lectura local.

## Prisma y base de datos

Antes de modificar la base compartida, confirma el destino y realiza un [respaldo](docker.md#respaldo-y-restauración). Para regenerar el cliente dentro de la aplicación de desarrollo:

```sh
docker compose exec -T app npx prisma generate
```

Para aplicar migraciones **ya preparadas y revisadas**, explícitamente:

```sh
docker compose exec -T app npm run db:migrate
```

No ejecutar `migrate reset`, `db push` ni preparar migraciones que puedan reinicializar la base compartida. Crear y ensayar nuevas migraciones sobre una base separada.

## Volver a la versión compilada

Detén el seguimiento con Ctrl+C. Si usaste `up --watch` en primer plano, esto también detiene los contenedores. Para incorporar los cambios de código y volver a la versión compilada:

```sh
docker compose build
docker compose up -d --wait
```

No se publica nada en GitHub. Para terminar, usa `docker compose down` sin `-v`. No apaga WSL ni elimina los volúmenes.

## Comprobaciones

Con el desarrollo activo y **un solo** seguimiento en marcha, abre otra terminal en la raíz. Si editas en la unidad D: desde Windows, ejecuta la prueba en PowerShell con Node.js de Windows, no desde WSL. Comprueba que indica `win32`:

```sh
node tests/integration/docker-development.integration.mjs
```

Node en el host crea una página temporal. Chromium abre la ruta una sola vez y confirma cada versión antes de que el host edite, restaure y borre el archivo. La prueba exige 200 al principio y 404 al final, sin reiniciar `app`. El contenedor de navegador se construye bajo demanda y solo comparte la red de `app`, no una carpeta con el host. Si el alta devuelve 404 y Compose no indica sincronización, revisa primero si el cliente recibe los eventos. Los [recorridos Docker para lógica](docker.md#recorridos-de-navegador) se ejecutan por separado con su propia base.
