# Instalación y comandos

Itera usa Docker Compose para Next.js, PostgreSQL y Piston. La versión compilada y el desarrollo comparten **http://127.0.0.1:3000** y la misma base de datos. Las pruebas con navegador usan una instalación temporal independiente.

## Docker completo

### Requisitos

- Git, Docker Engine con Compose 2.20.3 o posterior (`include`), contenedores Linux y cgroup v2. Para desarrollo con Watch usa una versión reciente de Compose.
- Ejecuta `docker compose` en la terminal que dispone del motor. Si está en WSL2 y no usas Docker Desktop, abre [la terminal de la distribución](docker.md#uso-diario). No necesitas instalar alias, Node.js ni PostgreSQL en Windows para usar la aplicación compilada.

### Primera instalación

Desde la carpeta que contendrá el proyecto:

```sh
git clone https://github.com/nshh1dev/itera.git
cd itera
```

Sigue la [instalación nueva](docker.md#instalación-nueva) para generar `.local/docker.env`, construir la imagen y preparar la base y Python. La activación del catálogo es un paso explícito, separado de la preparación y del arranque. La primera instalación requiere conexión para descargar las imágenes y los paquetes.

Si ya usabas Docker, conserva `.local/docker.env` y los volúmenes: [actualiza la imagen](docker.md#actualización-y-verificación) en vez de repetir la instalación. Si usabas PostgreSQL en Windows, conserva `.env` y `.local/postgres` y consulta [cómo trasladar una instalación anterior](docker.md#copiar-una-instalación-windows-existente). No hay copia automática de cuentas ni progreso.

### Uso diario

Desde la raíz, con el motor activo:

```sh
docker compose up -d
docker compose ps
# Abre http://127.0.0.1:3000 cuando app esté healthy.
docker compose down
```

El último comando es para cuando termines. Conserva los volúmenes; no añadas `-v`. Para editar con recarga automática, sigue la [guía de desarrollo](docker-development.md).

### Actualizar el catálogo

Para una instalación que ya usa la edición de lógica, respalda los datos y confirma que deseas publicar antes de ejecutar:

```sh
npm run content:python -- --apply
```

Si todavía usas las 224 actividades, el comando no las retira. Consulta la [transición desde el catálogo anterior](recorrido-python.md#instalaciones-anteriores). Si hay revisiones locales incompatibles, la operación se detiene sin sobrescribirlas.

### Mantenimiento en Docker

Ejecuta los comandos npm desde la raíz con Node 24. El lanzador usa `.local/docker.env` y comprueba el destino dentro de `app`. Los dos modos comparten `database:5432/itera`. Un `.env` de Windows no selecciona la base de mantenimiento. Antes de cambiar datos o permisos confirma la instalación, el efecto solicitado y el [respaldo](#respaldos).

| Operación | Requisito |
| --- | --- |
| `npm run doctor` | Con la aplicación iniciada, comprueba Monaco, Prisma, conexión e historial de migraciones y Python 3.12.0 en Piston. Devuelve un error si falta algún componente. |
| `npm run admin -- correo@example.com` | Usa la aplicación activa. Concede el rol y revoca las sesiones de la cuenta. Consulta [Administración](administration.md). |
| `npm run db:seed` y `npm run content:python -- --prepare` | Usan las fuentes de la aplicación activa y preparan borradores. |
| `npm run db:migrate` | Aplica las migraciones de la imagen compilada en una instancia temporal de `app`. Reconstrúyela primero. Para cambios sincronizados sigue [la guía de desarrollo](docker-development.md#prisma-y-base-de-datos). |
| `npm run runner:setup` | Requiere la imagen compilada y el servicio `piston` activo. Prepara Python en el volumen habitual. |
| `npm run db:studio` | Requiere la imagen compilada y la base iniciada. Abre manualmente http://127.0.0.1:5555 y termina con Ctrl+C. Studio permite editar los datos. |

Las instancias temporales de mantenimiento comparten la base habitual. Las [pruebas de navegador](verification.md#navegador-en-docker) crean su propia base. La vista previa `npm run content:python` y `content:audit` leen las fuentes del equipo con las dependencias instaladas y el cliente Prisma generado.

## Comandos

Para trabajar con las herramientas locales desde una instalación limpia, sigue la [preparación de las verificaciones](verification.md#verificación-local). En PowerShell usa `npm.cmd` y `npx.cmd` si los envoltorios `.ps1` están bloqueados.

| Comando | Función |
| --- | --- |
| `docker compose build` | Construir la imagen compilada, sin iniciar servicios. |
| `npm run build` | Verificar la compilación local, sin iniciar Next ni PostgreSQL. |
| `npm run db:seed:users -- --apply` | [Perfiles ficticios](administration.md) para el catálogo histórico; no usar en la edición de lógica. |
| `npm run content:python` | Validar las fuentes de Python sin publicar. |
| `npm run content:revisions` | Vista previa de lógica. Por compatibilidad, `-- --apply` en este comando solo prepara borradores; no publica. |
| `npm run content:audit` | Auditar las 295 actividades de lógica, sin conexión a la base. |
| `npm run lint` / `npm run typecheck` | Calidad estática. |
| `npm test` | Evaluador, validación y referencias editoriales. |
| `npm run test:e2e` | [Navegador en Docker](verification.md#navegador-en-docker) con base temporal y doble HTTP de Piston. |
| `npm run docker:test:prepare` | Preparar Python para el Piston de pruebas. |
| `npm run test:e2e:real` | Recorridos de navegador con el Piston de pruebas. |
| `npm run test:runner` | Adaptador y referencias contra el Piston habitual. |

## Respaldos

El código y la base se respaldan por separado. Conserva `.local/docker.env` y sigue la [guía de respaldo y restauración](docker.md#respaldo-y-restauración). Los respaldos contienen datos personales: guárdalos fuera de Git y en almacenamiento cifrado.
