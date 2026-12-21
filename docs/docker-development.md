# Desarrollar Itera dentro de Docker

## Dos modos, una aplicación a la vez

Con la [instalación preparada](docker.md#instalación-nueva), ejecuta los comandos de Docker desde la raíz en la [terminal del motor](docker.md#uso-diario).

| Modo | Comando |
| --- | --- |
| Uso diario, última imagen compilada | `docker compose up -d` |
| Desarrollo, sin seguimiento | `docker compose -f compose.dev.yaml up -d --build` |
| Desarrollo con eventos de archivos disponibles | `docker compose -f compose.dev.yaml up --build --watch` |

`--watch` activa el seguimiento, **no selecciona la imagen de desarrollo**. Por eso se indica `-f compose.dev.yaml`. La versión compilada no incluye reglas de seguimiento. Si editas en una unidad de Windows con el motor dentro de WSL2, consulta la [alternativa para Windows](#edición-desde-windows-con-wsl2).

Ambos modos usan **http://127.0.0.1:3000** y el mismo servicio `app`. Cambiar de modo reemplaza esa aplicación y conserva la base PostgreSQL, los paquetes de Piston y los correos locales. **Las acciones sobre cuentas, ejercicios y progreso afectan a la misma base Docker**. Las imágenes `itera-local:docker` e `itera-local:development` son independientes y comparten dependencias Linux, Monaco y cliente Prisma. No se ejecutan migraciones, seed ni publicación al iniciar o guardar archivos.

## Edición desde Windows con WSL2

Con el proyecto en una unidad de Windows, Compose Watch dentro de WSL2 puede anunciar que está activo sin detectar las escrituras del editor. En la comprobación con Compose 5.6.1 sobre `/mnt/d`, un archivo nuevo de `public/` no llegó a `app` y la URL devolvió 404. No hace falta mover el proyecto para resolverlo.

Para este caso, con Docker activo en WSL y Node.js 24 en Windows, ejecuta desde PowerShell en la raíz:

```powershell
node scripts/docker-develop.mjs
```

Este sincronizador inicia el mismo modo de desarrollo con Compose y sondea el contenido de los archivos cada segundo. No requiere instalar paquetes npm, exponer el motor ni montar su socket en la aplicación. Mantén la terminal abierta. No ejecutes Compose Watch a la vez.

`Ctrl+C` detiene el sincronizador y deja la aplicación en marcha. Detén el seguimiento antes de cambiar de modo o apagar. El proceso comprueba el modo y dirige las copias al ID del contenedor de desarrollo. Si se interrumpe de forma abrupta y queda `.local/docker-development.lock`, comprueba que el proceso indicado ya no exista antes de retirarlo.

### Qué ocurre al guardar

| Archivos | Acción |
| --- | --- |
| `src/`, `public/`, `scripts/`, `tests/` | Sincronizar altas, cambios y borrados. Next.js recarga lo que corresponda. |
| `content/` | Sincronizar las fuentes educativas. Las rutas conservan la edición publicada en la base. |
| `next.config.ts`, `tsconfig.json`, `postcss.config.mjs`, `prisma.config.ts` | Sincronizar y reiniciar la aplicación. |
| `package.json`, `package-lock.json`, `docker/Dockerfile`, `.dockerignore`, `.npmrc` | Reconstruir la aplicación de desarrollo. |
| `prisma/` | Sincronizar sin ejecutar migraciones ni regenerar el cliente. |

El seguimiento de Windows excluye `.env*`, `.local`, `.git`, `.next`, `node_modules`, `src/generated`, `public/monaco`, temporales y enlaces simbólicos. Los archivos generados dentro de Linux no se copian al equipo. Si cambias el sincronizador, reinicia el proceso. La [medición de rendimiento](optimization.md#seguimiento-de-archivos-en-la-fase-7) cubre solo la lectura local.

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

Con el desarrollo activo y el seguimiento en marcha, desde otra terminal en la raíz:

```sh
node tests/integration/docker-development.integration.mjs
```

La prueba crea una página temporal, comprueba alta, cambio y restauración en Chromium sin recarga manual y comprueba el borrado. El navegador se construye bajo demanda y comparte la red de la aplicación y solo la carpeta de la página temporal con el host. Los [recorridos Docker para lógica](docker.md#recorridos-de-navegador) se ejecutan por separado con su propia base.
