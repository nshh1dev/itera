# Itera con Docker

[Instalar](#primera-instalación) · [Abrir y cerrar](#uso-diario) · [Desarrollar](#desarrollo-con-recarga) · [Actualizar](#actualizar-itera) · [Importar](#importar-desde-windows) · [Respaldar](#respaldo-y-restauración) · [Recuperar la cuenta](#recuperación-de-contraseña)

| Situación | Qué hacer |
|---|---|
| Primera instalación sin datos | Prepara una base nueva y decide si vas a publicar el catálogo. |
| Ya usas Docker | Conserva `.local/docker.env` y los volúmenes. Ve a uso diario o actualización. |
| Tienes PostgreSQL instalado en Windows | Conserva `.env` y `.local/postgres`. Importa a un destino vacío. Las bases son independientes. |
| Tienes un respaldo | Verifica su procedencia y restaura en una base vacía aparte. |

Los modos compilado y de desarrollo reemplazan el mismo servicio `app` y
**comparten cuentas, ejercicios, progreso y correo**. El proyecto `itera` usa
los volúmenes `itera_database-data`, `itera_piston-packages` e `itera_local-mail`.
No borres volúmenes ni reinicialices la base para resolver fallos.
Mantén Itera en el equipo local. Solo la aplicación y Piston publican puertos
en `127.0.0.1` (3000 y 2000 respectivamente). PostgreSQL permanece en la red interna.

## Terminal y motor

Necesitas Git, contenedores Linux con cgroup v2 y Compose 2.20.3 o posterior
para la aplicación compilada. Se probó Windows x64 con Docker en WSL2.
La primera preparación descarga imágenes y paquetes. Si falta el código, desde
la carpeta que contendrá el proyecto ejecuta `git clone https://github.com/nshh1dev/itera.git`
y luego `cd itera`. Ejecuta el resto desde la raíz.

- En **Linux o Docker Desktop** usa tu terminal habitual.
- Con **motor en WSL2** abre `wsl -d Ubuntu-24.04`, ajusta la distribución
  y comprueba `pwd` y `command -v docker`. Con systemd puedes iniciar el motor
  detenido con `sudo systemctl start docker`. Mantén abierta la sesión.
- Si editas en **Windows** con motor en WSL2, prepara el
  [cliente nativo](#cliente-de-windows-para-wsl2).

Comprueba `docker compose version`, `docker info --format '{{.ID}}'`,
`docker ps -a`, `docker volume ls` y la disponibilidad de los puertos 3000 y 2000.
Si faltan volúmenes esperados o hay otra instancia, confirma el destino antes
de continuar. Revisa si la consola o un `.env` antiguo cambian el contexto,
el proyecto, los archivos de Compose o los secretos. Evita compartir la salida
de `docker compose config`, que expande contraseñas. Usa `config --quiet`.

En Windows los [scripts Node](../scripts/docker-command.mjs) invocan el cliente
**Linux** como root mediante WSL, incluso desde PowerShell con el cliente nativo.
Si usas otra distribución, escribe su nombre en `.local/docker-wsl.txt`.
Compara desde PowerShell el ID siguiente con el de la terminal elegida.
Si falta uno o difieren, detente y revisa el motor.

```powershell
wsl.exe -d Ubuntu-24.04 -u root --exec docker info --format '{{.ID}}'
```

Para usar npm en el equipo necesitas Node 24. Si PowerShell bloquea los
envoltorios, usa `npm.cmd` y `npx.cmd`.

## Primera instalación

### Crear los secretos

Elige una opción. Conserva `.local/docker.env` y guarda una copia privada externa.

- Con Node 24, ejecuta `npm run docker:configure`.
- En PowerShell sin Node, ejecuta
  `powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/docker-configure.ps1`.
- En Linux o WSL sin Node, usa el motor local y tu identificador de usuario.

```sh
docker run --rm --user "$(id -u):$(id -g)" --mount "type=bind,source=$(pwd),target=/app" -w /app node:24.16.0-bookworm-slim@sha256:2c87ef9bd3c6a3bd4b472b4bec2ce9d16354b0c574f736c476489d09f560a203 node scripts/docker-configure.mjs
```

### Preparar una base nueva

Confirma la [terminal y el motor](#terminal-y-motor). Ejecuta una orden cada
vez y detente ante cualquier fallo. **Si estás importando o restaurando datos,
omite esta preparación.**

```sh
docker compose config --quiet
docker compose build app
docker compose up -d --wait database piston
docker compose run --rm --no-deps app node scripts/docker-prepare.mjs
```

El último paso aplica migraciones, prepara borradores e instala Python 3.12.0
en Piston. `npm run docker:prepare` sustituye solo ese paso. PostgreSQL puede
estar listo mientras Piston sigue arrancando. Si falta Python, revisa el
[mantenimiento](#mantenimiento-y-cuentas).

### Activar las rutas

**Solo con autorización explícita para publicar en esta base nueva**, ejecuta
la validación y activación de las [295 actividades](recorrido-python.md#preparación-y-activación)
con Piston. Puede tardar varios minutos.

```sh
docker compose run --rm --no-deps app npm run content:python -- --apply
```

Si termina correctamente, inicia Itera y comprueba que una cuenta nueva
puede abrir el primer reto de Desde cero.

## Uso diario

Inicia la imagen compilada en la [terminal del motor](#terminal-y-motor).

```sh
docker compose up -d --wait
docker compose ps
```

Cuando `app` esté `healthy`, abre [Itera](http://127.0.0.1:3000).
Consulta la fase y el identificador de `itera.operational_failure` con
`docker compose logs --tail 100 app`. Excluye datos privados al compartir registros.

Para cerrar espera a que terminen las evaluaciones y detén el seguimiento de
archivos si lo usas. `docker compose stop` conserva los contenedores.
`docker compose down` retira contenedores y red. **Nunca añadas `-v`**.
Comprueba `docker compose ps -a`. Puedes cerrar la consola del cliente y luego
la de WSL con `exit`. Respeta otras sesiones y servicios.

## Desarrollo con recarga

### Cliente de Windows para WSL2

Para detectar archivos editados en una unidad de Windows usa Compose nativo
de Windows. En `/mnt/d` el cliente Linux puede mostrar «Watch enabled» sin
recibir cambios. Con el motor de WSL activo, abre Windows PowerShell 5.1 x64
sin elevar permisos. Instala una vez con `.\scripts\docker-windows.ps1 -InstallClient`.
El [instalador](../scripts/docker-windows.ps1) verifica las descargas en
`%LOCALAPPDATA%\Programs\IteraDocker`. Si falla la verificación, no uses esos binarios.

En cada consola nueva que vaya a usar este cliente ejecuta lo siguiente.

```powershell
.\scripts\docker-windows.ps1
Get-Command docker -All
docker version --format '{{.Client.Os}}/{{.Server.Os}}'
```

Comprueba que `docker.exe` aparece primero y que obtienes `windows/linux`.
El script comprueba que sea el mismo motor. Si falla, detente. La conexión
local da control del motor mediante root en WSL. Usa código de confianza y
cierra la consola para desconectar. Los montajes del motor requieren rutas Linux.

### Sincronizar cambios

Usa Compose con `initial_sync` y `sync+restart`. Verifica primero la configuración.

```sh
docker compose -f compose.dev.yaml config --quiet
docker compose -f compose.dev.yaml up --build --watch
```

Espera a «Watch enabled». Al editar `src/` comprueba la sincronización de `app`
y la recarga en el navegador. Si se borraron archivos durante una pausa,
reconstruye la imagen. Las [reglas de desarrollo](../docker/compose.dev.yaml)
determinan qué cambios reinician o reconstruyen la aplicación. Sincronizar
`content/` conserva la edición publicada.

Si el cliente nativo no está disponible, detén Watch y ejecuta
`node scripts/docker-develop.mjs` desde Windows con Node 24 y WSL activo.
Sondea cada segundo. Usa un solo seguimiento. Tras una interrupción, comprueba
que el proceso terminó antes de retirar `.local/docker-development.lock`.

Para verificar altas, cambios y borrados con Chromium, ejecuta desde otra
terminal del sistema del editor `node tests/integration/docker-development.integration.mjs`.
En Windows comprueba que indique `win32`. La página temporal debe responder
200 al crearla y 404 al retirarla.

### Prisma y vuelta a compilado

Sincronizar Prisma no regenera el cliente ni aplica migraciones. Para regenerar
en desarrollo usa `docker compose exec -T app npx prisma generate`. Prepara
y ensaya migraciones nuevas en una base separada. Solo con destino confirmado,
autorización y respaldo, aplica migraciones revisadas ya sincronizadas con
`docker compose exec -T app npm run db:migrate`. Evita `migrate reset` y `db push`.

Detén el seguimiento con Ctrl+C. Con `up --watch` también se detienen los
contenedores. El sondeo y `watch --no-up` los dejan activos. Para volver a
compilado sin migraciones pendientes, usa la terminal habitual y
`docker compose build app` seguido de `docker compose up -d --wait`.
Omite el build para recuperar la imagen anterior.

## Mantenimiento y cuentas

Los [comandos de mantenimiento](../scripts/maintenance-commands.mjs) requieren
sus dependencias activas. Incluso las instancias temporales usan la base habitual
`database:5432/itera`. Confirma destino y efecto antes de escribir.

| Necesidad | Procedimiento |
|---|---|
| Diagnosticar | Con `app` activa usa `docker compose exec -T app npm run doctor`. Revisa Monaco, Prisma, conexión, historial de migraciones y Python. |
| Preparar Python | Con Piston activo usa `docker compose run --rm --no-deps app npm run runner:setup`. El navegador de pruebas tiene [otro volumen](verification.md#suites-con-servicios). |
| Primer administrador | Registra la cuenta y comprueba el correo. Con autorización y `app` activa, `npm run admin -- correo@example.com` concede el rol y revoca las sesiones. |
| Perfiles ficticios | Crea diez cuentas con historial sintético en la base habitual. **Una tiene permisos de administración incluso al volver a compilado** y otra queda desactivada. Requiere autorización explícita, desarrollo y una edición completa reconocida de lógica o la histórica de 224 actividades. Define `ITERA_DEV_USERS=1` solo para `npm run db:seed:users -- --apply`. |

Las contraseñas de prueba están en el volumen `dev-profiles`. Consulta en privado
`docker compose exec -T app cat .local/profiles/dev-users.json`. Repetir la
preparación conserva las cuentas existentes. Si cambiaste sus claves, el archivo
puede quedar desactualizado. Usa la recuperación local.

En `/admin/cuentas`, cambiar roles o estado exige contraseña y confirmación
y revoca las sesiones afectadas. Desactivar conserva datos y progreso.
Reactivar exige iniciar sesión de nuevo. Mantén un administrador activo.
Cambiar el correo no demuestra propiedad del buzón.

## Recuperación de contraseña

Solicita el enlace en `/recuperar-cuenta`. La respuesta es idéntica para todos.
Las cuentas registradas reciben el enlace en el volumen `local-mail` de Docker.
Con Itera iniciada, lista los mensajes y sustituye `ARCHIVO.txt` por el elegido.

```sh
docker compose exec -T app ls -t .local/mail
docker compose exec -T app cat .local/mail/ARCHIVO.txt
```

Comprueba que `Para:` coincida con tu correo. El mensaje más reciente puede
pertenecer a otra persona. Pide ayuda a quien administra Itera si no tienes
acceso. No compartas enlaces, mensajes ni capturas. Restablecer la contraseña
revoca las sesiones anteriores.

## Respaldo y restauración

Con `database` activa, Node 24 y dependencias instaladas con `npm ci`, usa
`npm run docker:backup`. Guarda un archivo nuevo en `.local/backups/`.
Sin Node, usa un nombre libre en ambos destinos y copia el archivo binario
con Compose para evitar redirecciones de PowerShell.

```sh
docker compose exec database pg_dump -U itera -d itera -Fc --no-owner --no-privileges -f /tmp/itera.dump
docker compose cp database:/tmp/itera.dump ./itera.dump
```

Comprueba la copia antes de retirar el archivo temporal. El método manual
puede sobrescribir archivos. Una interrupción puede dejar copias incompletas.
Conserva otra copia anterior y prueba la restauración antes de depender de ella.

**El respaldo contiene datos privados y no está cifrado.** Guárdalo fuera de
Git en almacenamiento externo cifrado. Protege por separado `.local/docker.env`.
Revisa quién puede acceder en Windows antes de cambiar permisos. Nunca borres
`.local` en bloque. Puede contener datos, secretos, correo, planes y respaldos.

Para restaurar, usa solo copias de confianza, autorización explícita y **otra
base vacía**. Confirma el motor, conserva los secretos de la instalación e
inicia solo `database` con `docker compose up -d --wait database`. Con `app`
detenida ejecuta `node scripts/docker-data.mjs restore ruta/al/respaldo.dump`.
El script comprueba el destino y restaura en una transacción.

Sin Node, verifica manualmente que la base esté vacía. Usa `docker compose cp`
para copiar el respaldo a `database:/tmp/itera.dump` y ejecuta
`docker compose exec database pg_restore -U itera -d itera --no-owner --no-privileges --exit-on-error --single-transaction /tmp/itera.dump`.
Esta vía omite la comprobación automática de destino. Revisa los datos antes
de [actualizar e iniciar](#actualizar-itera).

La [prueba real](../tests/integration/backup-restore.integration.ts) exige
autorización aparte y ausencia de escrituras. Define `ITERA_BACKUP_RESTORE=1`
solo para `npm run test:backup:real`. Usa el servidor habitual, compara recuentos
y huellas de tablas públicas en otra base temporal y conserva un respaldo real.
Una interrupción puede dejar ambos. No valida roles, secuencias ni otras versiones mayores.

## Importar desde Windows

Cierra la aplicación nativa y deja PostgreSQL activo. Comprueba el origen en
`.env` y en la consola, que tiene prioridad. Necesitas Node 24, `npm ci` y un
`pg_dump` de versión igual o posterior al origen, localizable mediante `PG_BIN`
o las rutas habituales de Windows.

Con autorización, [crea los secretos](#crear-los-secretos), confirma el mismo
motor y un destino vacío. Ejecuta `docker compose build app` y luego
`docker compose up -d --wait database piston`. Desde PowerShell ejecuta
`npm.cmd run docker:import-local`. Guarda un respaldo, restaura y verifica
recuentos y huellas. Conserva el secreto de autenticación original si está disponible.

Si falla, conserva el origen y revisa la discrepancia antes de reintentar.
Solo tras verificar la copia, aplica las migraciones revisadas con
`npm.cmd run db:migrate`, prepara Python si falta e inicia Itera.
Omite el seed y la activación. Las bases no se sincronizan después.

## Actualizar Itera

Revisa las migraciones y confirma el motor. Espera a que terminen los envíos,
detén el seguimiento y, si sigue activa, usa `docker compose stop app`.
Inicia `database` si hace falta. Comprueba el respaldo y la autorización para
migrar. Un cambio de versión mayor de PostgreSQL requiere migrar los datos aparte.

Ejecuta cada paso solo si el anterior tuvo éxito. Si falla una migración,
deja `app` detenida.

```sh
docker compose build app
docker compose run --rm --no-deps app npm run db:migrate
docker compose up -d --wait
docker compose exec -T app npm run doctor
docker compose exec -T app npm run test:runner
```

Revisa las [omisiones del ejecutor](verification.md#piston-habitual).
Actualizar la imagen conserva el catálogo. Para cambiar de edición consulta
[instalaciones anteriores](recorrido-python.md#instalaciones-anteriores).
