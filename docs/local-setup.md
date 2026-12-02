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
node scripts/docker.mjs run --rm --no-deps app npm run content:replace -- --apply
npm run docker:up
```

Abre **http://127.0.0.1:3000**. La primera activación puede tardar varios minutos:
descarga la imagen de Piston, prepara sus runtimes y valida referencias y plantillas
antes de publicar. Sin Piston no se publica el catálogo nuevo.

`content:replace` activa las 176 actividades comunes. Para el recorrido completo de
Python (224 pasos), ejecuta después:

```sh
node scripts/docker.mjs exec -T app npm run content:python -- --apply
```

No uses `content:replace` para esa ampliación; su procedimiento y sus límites están en
[recorrido-python.md](recorrido-python.md).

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

```sh
node scripts/docker.mjs exec -T app npm run content:replace -- --apply
```

Las revisiones posteriores usan `content:revisions -- --apply`; el recorrido Python
tiene su propio procedimiento en [recorrido-python.md](recorrido-python.md). No hace
falta resetear la base: se conservan cuentas, intentos, borradores y progreso. Detalles
en [currículo](curriculum.md).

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

### Activar el catálogo

Con Piston preparado:

```sh
npm run content:replace -- --apply
```

La validación publica 176 actividades comunes. Para el recorrido completo de Python
(224 pasos) sigue [recorrido-python.md](recorrido-python.md). Sin Piston no se publica
el catálogo nuevo ni se retira el anterior.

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

`npm run doctor` comprueba configuración, base, editor, Docker y lenguajes del ejecutor
sin mostrar credenciales. Si necesitas investigar PostgreSQL, consulta
`.local/postgres.log`.

## Comandos

| Comando | Función |
| --- | --- |
| `npm run setup` | Preparación local completa e idempotente. |
| `npm run dev` | Iniciar PostgreSQL privado y desarrollo en `127.0.0.1:3000`. |
| `npm run build` / `npm start` | Build y ejecución de producción local. |
| `npm run db:start` / `npm run db:stop` | Controlar el clúster privado. |
| `npm run db:migrate` / `npm run db:seed` | Migraciones y catálogo en borrador. |
| `npm run db:seed:users -- --apply` | Crear perfiles ficticios sin sobrescribir cuentas. |
| `npm run db:studio` | Inspección local mediante Prisma Studio. |
| `npm run content:replace` | Previsualizar la sustitución; `-- --apply` valida en Piston y activa. |
| `npm run content:python` | Preparar o activar el recorrido Python; ver su guía. |
| `npm run content:revisions` | Preparar revisiones sin publicar ni modificar versiones existentes. |
| `npm run content:paths` / `npm run content:metadata` | Actualizar navegación o metadatos de forma explícita. |
| `npm run content:audit` | Auditar el catálogo y sus reglas conceptuales. |
| `npm run doctor` | Estado de dependencias locales. |
| `npm run lint` / `npm run typecheck` | Calidad estática. |
| `npm test` | Evaluador, validación y referencias editoriales. |
| `npm run test:e2e` | Recorridos de navegador con un doble HTTP de Piston. |
| `npm run test:e2e:real` / `npm run test:runner` | Recorridos y referencias contra Piston real. |

## Respaldos

El código y la base se respaldan por separado. Para el modo nativo usa `pg_dump` de tu
versión de PostgreSQL, o copia `.local/postgres` únicamente con el clúster detenido. En
Docker usa `npm run docker:backup` y conserva `.local/docker.env`. Los respaldos
contienen datos personales: guárdalos fuera de Git y en almacenamiento cifrado.
