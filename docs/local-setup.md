# Instalación y comandos

Itera puede ejecutarse de dos formas: **Docker completo** (recomendado para usar la
aplicación) o **modo nativo** (Node y PostgreSQL en el host). Ambos usan
**http://127.0.0.1:3000** y no deben ocupar ese puerto a la vez. La base de cada modo
es independiente: cambiar de modo no transfiere cuentas, progreso ni borradores.

## Docker completo

### Requisitos

- Git para obtener el código.
- Docker Engine con Compose, contenedores Linux y cgroup v2. En Windows puede usarse
  Docker Desktop o un motor dentro de WSL2; una CLI sin motor no ejecuta contenedores.
- Node.js solo para los scripts de preparación del host. La aplicación, PostgreSQL y
  Piston se ejecutan en contenedores.

### Primera instalación

Desde la raíz del proyecto:

```sh
git clone https://github.com/nshh1dev/itera.git
cd itera
npm run docker:configure
npm run docker:build
node scripts/docker.mjs up -d --wait database piston
npm run docker:prepare
node scripts/docker.mjs run --rm --no-deps app npm run content:python -- --apply
npm run docker:up
```

Abre **http://127.0.0.1:3000**. La primera activación puede tardar varios minutos:
descarga la imagen de Piston, prepara sus runtimes y valida referencias y plantillas
antes de publicar. Sin Piston no se publica el catálogo nuevo.

La activación publica 295 actividades de Python en 49 módulos y cuatro rutas. Si ya tenías una instalación, sigue la [guía de actualización](recorrido-python.md).

`npm run docker:configure` crea `.local/docker.env` con secretos aleatorios; no usa ni
modifica el `.env` del modo nativo. Respalda ese archivo de forma privada: contiene la
contraseña de PostgreSQL y el secreto de autenticación. No compartas la salida de
`docker compose config`, porque expande esos valores.

En PowerShell, si los envoltorios `.ps1` están bloqueados, usa `npm.cmd` y `npx.cmd`.
Los detalles de imágenes, volúmenes, respaldo y restauración están en
[Docker completo](docker.md).

### Uso diario

```sh
npm run docker:up
# Abrir http://127.0.0.1:3000
npm run docker:stop
```

`docker:stop` detiene los contenedores, no borra volúmenes ni datos. Si instalaste los
lanzadores opcionales de Windows, puedes usar `docker-iniciar` y `docker-apagar`; no
forman parte del clon y deben instalarse con `scripts/install-docker-launchers.ps1`.
Los detalles propios de un equipo concreto, si existen, se guardan en
`.local/entorno-local.md`, que no se versiona.

### Actualizar el catálogo

Para una instalación que ya usa la edición de lógica, respalda los datos antes de ejecutar:

```sh
npm run content:python -- --apply
```

Si todavía usas las 224 actividades, el comando no las retira. Consulta la [transición desde el catálogo anterior](recorrido-python.md#instalaciones-anteriores). Si hay revisiones locales incompatibles, la operación se detiene sin sobrescribirlas.

### Mantenimiento en Docker

Ejecuta los comandos npm desde la raíz con Node 24. El lanzador usa
`.local/docker.env` y comprueba el destino dentro de `app`. Los modos de uso diario
y desarrollo comparten `database:5432/itera`. Un `.env` de Windows no selecciona
la base de mantenimiento. Antes de cambiar datos o permisos confirma la instalación,
el efecto solicitado y el [respaldo](#respaldos).

| Operación | Requisito |
| --- | --- |
| `npm run doctor` | Con la aplicación iniciada, comprueba Monaco, Prisma, conexión e historial de migraciones y Python 3.12.0 en Piston. Devuelve un error si falta algún componente. |
| `npm run admin -- correo@example.com` | Usa la aplicación activa. Concede el rol y revoca las sesiones de la cuenta. Consulta [Administración](administration.md). |
| `npm run db:seed` y `npm run content:python -- --prepare` | Usan las fuentes de la aplicación activa y preparan borradores. |
| `npm run db:migrate` | Aplica las migraciones de la imagen compilada en una instancia temporal de `app`. Reconstrúyela primero. Para cambios sincronizados sigue [la guía de desarrollo](docker-development.md#prisma-y-base-de-datos). |
| `npm run runner:setup` | Requiere la imagen compilada y el servicio `piston` activo. Prepara Python en el volumen habitual. |
| `npm run db:studio` | Requiere la imagen compilada y la base iniciada. Abre manualmente http://127.0.0.1:5555 y termina con Ctrl+C. Studio permite editar los datos. |

Las instancias temporales de mantenimiento comparten la base habitual. Las
[pruebas con servicios](verification.md#suites-con-servicios) crean su propia base.
La vista previa `npm run content:python` y `content:audit` siguen leyendo las
fuentes del equipo con las dependencias instaladas y el cliente Prisma generado.

## Modo nativo

### Requisitos

- **Node.js 24 LTS** y npm (también compatible Node 22.12+).
- **PostgreSQL 16 o superior**, con `initdb`, `pg_ctl`, `psql` y `createdb`.
- **Python 3.12** para las pruebas editoriales (`PYTHON_BIN` permite elegir el
  ejecutable).
- Docker con Piston para ejecutar código y validar la primera activación. Una
  instalación con el catálogo ya activado funciona sin Piston; el botón de ejecución
  informa si el sandbox está detenido.

### Primera preparación

Desde la raíz del proyecto:

```sh
npm ci
npm run setup
npm run dev
```

Abre **http://127.0.0.1:3000** y crea tu cuenta. Usa siempre el mismo hostname para
conservar la sesión.

`setup`:

1. Crea `.env` con contraseñas aleatorias si todavía no existe.
2. Copia Monaco a `public/monaco`; no utiliza CDN.
3. Inicializa un clúster privado en `.local/postgres`, puerto **5434**, escuchando solo
   en loopback.
4. Genera Prisma, aplica migraciones y prepara el catálogo nuevo en borrador, sin
   sobrescribir trabajo existente ni publicarlo.
5. Desactiva la telemetría de Next.js.

No modifica los servicios PostgreSQL ni las bases existentes. No sobrescribe un `.env`
personalizado; únicamente añade la desactivación de telemetría si falta.

Si PostgreSQL está instalado en una ruta no habitual, define `PG_BIN` en `.env`. Debe
corresponder a la misma versión mayor con la que creaste el clúster. Si ya tienes una
base propia, copia `.env.example` a `.env`, establece `DATABASE_URL` y un secreto de
autenticación aleatorio de al menos 32 caracteres, y ejecuta `npm run setup`. Una URL
distinta de `127.0.0.1:5434` se trata como un servidor administrado por ti; el script
no lo inicia ni lo detiene.

Los atajos npm de mantenimiento ya apuntan a Docker. Para trasladar una instalación
anterior, sigue el [procedimiento de importación](docker.md). La preparación
nativa mantiene su base separada.

### Inicios siguientes y cierre

```sh
npm run dev
```

`npm run dev` inicia primero el PostgreSQL privado mediante `predev` y después Next.js.
Si la base ya está encendida, la reutiliza; si no puede arrancar, no inicia Next.js. No
aplica migraciones ni ejecuta el seed: la primera preparación sigue siendo
`npm run setup`. Con una `DATABASE_URL` personalizada debes iniciar tu servidor
PostgreSQL por separado.

Para terminar:

- `Ctrl+C` detiene Next.js, pero PostgreSQL sigue activo.
- `npm run db:stop` detiene solo el clúster privado del proyecto; no una base externa ni
  la base Docker.

Para investigar el PostgreSQL nativo consulta `.local/postgres.log`.

## Comandos

| Comando | Función |
| --- | --- |
| `npm run setup` | Preparación local completa e idempotente. |
| `npm run dev` | Iniciar PostgreSQL privado y desarrollo en `127.0.0.1:3000`. |
| `npm run build` / `npm start` | Build y ejecución de producción local. |
| `npm run db:start` / `npm run db:stop` | Controlar el clúster privado. |
| `npm run db:migrate` / `npm run db:seed` | Migraciones y catálogo en borrador. |
| `npm run db:seed:users -- --apply` | Perfiles ficticios para el catálogo histórico; no usar en la edición de lógica. |
| `npm run db:studio` | Inspección local mediante Prisma Studio. |
| `npm run content:python` | Validar las fuentes de Python; `-- --apply` valida en Piston y activa. |
| `npm run content:revisions` | Vista previa de lógica. Por compatibilidad, `-- --apply` en este comando solo prepara borradores; no publica. |
| `npm run content:audit` | Auditar las 295 actividades de lógica, sin conexión a la base. |
| `npm run doctor` | Estado de la instalación Docker. |
| `npm run lint` / `npm run typecheck` | Calidad estática. |
| `npm test` | Evaluador, validación y referencias editoriales. |
| `npm run test:e2e` | [Navegador en Docker](verification.md#navegador-en-docker) con base temporal y doble HTTP de Piston. |
| `npm run docker:test:prepare` | Preparar Python para el Piston de pruebas. |
| `npm run test:e2e:real` | Recorridos de navegador con el Piston de pruebas. |
| `npm run test:runner` | Adaptador y referencias contra el Piston habitual. |

## Respaldos

El código y la base se respaldan por separado. Para el modo nativo usa `pg_dump` de tu
versión de PostgreSQL, o copia `.local/postgres` únicamente con el clúster detenido. En
Docker usa `npm run docker:backup` y conserva `.local/docker.env`. Los respaldos
contienen datos personales: guárdalos fuera de Git y en almacenamiento cifrado.
