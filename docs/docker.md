# Operar Itera con Docker

[Primera instalación](local-setup.md) · [Uso diario](#uso-diario) · [Mantenimiento](#mantenimiento-en-docker) · [Respaldos](#respaldo-y-restauración) · [Actualizar](#actualización-y-verificación) · [Desarrollar con recarga](docker-development.md)

## Alcance

Desde la raíz, Docker Compose descubre `compose.yaml`. Con `include` combina Piston (`docker/compose.yaml`), Next.js y PostgreSQL (`docker/compose.app.yaml`) usando `.local/docker.env`. La entrada `compose.dev.yaml` añade la configuración de desarrollo. Las dos fijan el proyecto `itera`, la raíz como contexto de construcción y los mismos volúmenes de datos. No incluyen Playwright ni las bases temporales.

Los volúmenes `itera_database-data`, `itera_piston-packages` e `itera_local-mail` conservan la base, los entornos de ejecución y el correo local. Si conservas un `.env` de Windows, sus antiguos `DATABASE_URL`, `BETTER_AUTH_SECRET` y `PISTON_URL` no configuran estos servicios.

Versiones fijadas: Node 24.16.0 y PostgreSQL 18.3 con digest de imagen, Piston con digest, dependencias mediante `package-lock.json`; preparación de Python 3.12.0 en Piston. Las actualizaciones son explícitas: no cambiar versiones mayores de PostgreSQL sin migrar datos. La imagen incluye las herramientas para ejecutar Prisma y diagnosticar la instalación.

Se verificó Windows x64 con Docker en WSL2 y cgroup v2. No se promete soporte ARM/macOS sin comprobar la imagen y el aislamiento de Piston. No es un despliegue público: la aplicación escucha solo en loopback, Piston permanece en `127.0.0.1:2000` y PostgreSQL no publica puerto. Solo Piston necesita `privileged`; la app usa el usuario `node`, no tiene el socket Docker ni carpetas del host montadas.

## Uso diario

Con la instalación preparada, abre la [terminal del motor](local-setup.md#terminal-y-motor)
en la raíz del proyecto. Para iniciar la última imagen compilada:

```sh
docker compose up -d
docker compose ps
```

Cuando `app` esté `healthy`, abre [http://127.0.0.1:3000](http://127.0.0.1:3000).
Usa `docker compose up -d --wait` si quieres esperar la comprobación de salud.
Para consultar [registros](operational-logging.md) usa `docker compose logs -f`;
Ctrl+C termina la consulta. `docker compose restart` reinicia los contenedores
existentes. Para incorporar cambios sigue la [actualización](#actualización-y-verificación).

### Apagar Itera

Espera a que terminen las evaluaciones. En desarrollo, [detén primero el seguimiento](docker-development.md#volver-a-la-versión-compilada).
Desde la misma instalación, elige una opción:

- `docker compose down` retira los contenedores y la red del proyecto. **Nunca añadas `-v`**: eliminaría volúmenes con datos.
- `docker compose stop` conserva los contenedores detenidos y sus volúmenes.

Comprueba el resultado con `docker compose ps -a`. Ambos comandos dejan el
motor y WSL disponibles. Si activaste el cliente de Windows, `exit` en esa
consola cierra su conexión. Después puedes salir de tu terminal WSL con `exit`.
Otros procesos pueden mantener la distribución activa; desde PowerShell puedes
consultarlo con `wsl --list --running`. No interrumpas otras sesiones o servicios.

## Mantenimiento en Docker

Desde la raíz, con Node 24 y el [cliente correspondiente](local-setup.md#terminal-y-motor),
el [lanzador](../scripts/maintenance-commands.mjs) usa `.local/docker.env` y
comprueba el destino dentro de `app`. Ningún comando de la tabla inicia sus
dependencias. **Las instancias temporales de mantenimiento también usan la base
habitual** `database:5432/itera`. Antes de cambiar datos o permisos, confirma
la instalación, el efecto solicitado y el [respaldo](#respaldo-y-restauración).

| Comando en el equipo | Dónde actúa y qué necesita |
| --- | --- |
| `npm run doctor` | En `app` activa. Comprueba Monaco, Prisma, conexión, existencia del historial de migraciones y Python 3.12.0 en Piston. Falla si falta algún componente. |
| `npm run admin -- correo@example.com` | En `app` activa. Concede el rol y revoca las sesiones de la cuenta. Consulta [Administración](administration.md). |
| `npm run db:seed` o `npm run content:python -- --prepare` | Usan las fuentes de `app` activa y preparan borradores. Para publicar, sigue el [procedimiento de Python](recorrido-python.md#preparación-y-activación). |
| `npm run db:migrate` | Instancia temporal de la imagen compilada, con `database` activa. Reconstruye antes la imagen. Para migraciones sincronizadas en desarrollo, sigue [Prisma y base de datos](docker-development.md#prisma-y-base-de-datos). |
| `npm run runner:setup` | Instancia temporal de la imagen compilada, con `piston` activo. Prepara Python en el volumen habitual. |
| `npm run db:studio` | Instancia temporal de la imagen compilada, con `database` activa. Publica un puerto local para editar datos. Abre http://127.0.0.1:5555 y termina con Ctrl+C. |

Sin Node en el equipo, usa `docker compose exec -T app npm run doctor` para el
diagnóstico y `docker compose run --rm --no-deps app npm run runner:setup`
para preparar Python. Studio necesita la publicación de puerto que configura
su lanzador. Los [diez perfiles ficticios](administration.md#crear-diez-perfiles-de-prueba)
requieren desarrollo, consentimiento explícito y una edición completa de Python (295 o 224 actividades).

## Copiar una instalación Windows existente

No ejecutes el seed ni la activación del catálogo encima de la copia como parte de esta migración. Cierra la aplicación original para impedir escrituras durante el respaldo, pero deja PostgreSQL disponible. Conserva el volumen de destino vacío y levanta únicamente `database` y `piston`.

Confirma el origen antes de importar. En el script de datos, solo `import-local`
y `verify-local` leen `.env` para localizar la base anterior. Las variables
de la consola tienen prioridad; comprueba el origen sin imprimir secretos.
Ambos comandos buscan `pg_dump` en `PG_BIN` o las rutas habituales de Windows.
Usa la versión del origen o una posterior.

Con Node 24 y dependencias (`npm ci`) en Windows, [crea los secretos](local-setup.md#crear-los-secretos-una-vez).
En la [terminal con Docker](local-setup.md#terminal-y-motor)
ejecuta `docker compose build app` y `docker compose up -d --wait database piston`.
Confirma que el destino está vacío y que ambas terminales usan el mismo motor.
Desde PowerShell, ejecuta primero la importación. **Solo si termina y verifica
la copia**, aplica las migraciones revisadas:

```powershell
npm.cmd run docker:import-local
if ($LASTEXITCODE -ne 0) { throw "Revisa la importación antes de migrar" }
npm.cmd run db:migrate
```

Si el volumen de Piston aún no tiene Python, prepáralo según
[mantenimiento](#mantenimiento-en-docker). Después, en la terminal con Docker:

```sh
docker compose up -d --wait
```

El importador crea un respaldo en `.local/backups`, restaura mediante `pg_restore` en una transacción **solo si el destino está vacío**, compara recuentos y hashes de las filas de todas las tablas públicas con ambas sesiones en UTC y conserva el secreto de autenticación original si está disponible. No borra ni detiene la base Windows. Si el origen cambia o las huellas difieren, informa del bloqueo; no sobrescribe un destino existente para reintentar.

`node scripts/docker-data.mjs verify-local archivo.dump` compara de nuevo las dos bases sin restaurar ni copiar secretos. Las diferencias después de usar una de ellas son esperables: no hay sincronización automática.

## Respaldo y restauración

Con `database` activa, Node 24 y dependencias (`npm ci`) en el equipo,
ejecuta desde la raíz en PowerShell (en Linux, `npm run docker:backup`).
El script usa el [cliente Linux](local-setup.md#terminal-y-motor), ejecuta
`pg_dump` dentro de `database` y guarda la copia en `.local/backups/`:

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

Para restaurar con Node y dependencias, confirma la autorización y prepara
**una base vacía** en otro equipo o volumen. Verifica el destino con `database`
activa y `app` detenida antes de ejecutar:

```powershell
node scripts/docker-data.mjs restore ruta/al/respaldo.dump
```

Sin Node en el host: copia el archivo con Compose `cp` a `database:/tmp/itera.dump` y ejecuta `pg_restore -U itera -d itera --no-owner --no-privileges --exit-on-error --single-transaction /tmp/itera.dump` dentro del servicio. La vía manual carece de la comprobación de base vacía del script. Nunca restaures sobre una instalación en uso ni elimines volúmenes para apagar el proyecto.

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

Tras actualizar el repositorio, revisa las migraciones y confirma el
[motor de destino](local-setup.md#terminal-y-motor). Espera a que terminen
las evaluaciones y detén el seguimiento. Si `app` sigue en marcha, usa
`docker compose stop app` para evitar escrituras desde la aplicación.
Si `database` está detenida, inicia solo la base con
`docker compose up -d --wait database`.

Comprueba el [respaldo](#respaldo-y-restauración) y la autorización para migrar.
Construye la imagen con `docker compose build app`. **Solo si la construcción
termina correctamente**, aplica las migraciones con esa imagen:

```sh
docker compose run --rm --no-deps app npm run db:migrate
```

Si falla la migración, deja `app` detenida y revisa el error. Tras una
migración correcta, inicia Itera y espera a que `app` esté `healthy` antes
de ejecutar las comprobaciones:

```sh
docker compose up -d --wait
docker compose exec -T app npm run doctor
docker compose exec -T app npm run test:runner
```

La construcción prepara Prisma y Monaco sin migrar ni incorporar secretos.
Tras el arranque, `doctor` comprueba la instalación y `test:runner` prueba
el Piston habitual. Revisa las [omisiones](verification.md#piston-habitual).
La imagen compilada no recarga al editar código.

Actualizar la imagen conserva la edición publicada. Para publicar revisiones,
consulta [preparación y activación](recorrido-python.md#preparación-y-activación)
o, si aún tienes 224 actividades, la [transición de edición](recorrido-python.md#instalaciones-anteriores).

### Recorridos de navegador

Prepara [el navegador y el Piston de pruebas](verification.md#navegador-en-docker).
Para las 295 actividades de lógica, deja `ITERA_E2E_LEGACY` e `ITERA_E2E_PRODUCTION`
sin definir. Desde PowerShell, comprueba con Next compilado
cuentas, recuperación, bienvenida y proyectos con Piston real:

```powershell
npm.cmd run docker:test:e2e -- tests/docker/http-security.spec.ts tests/docker/user-authorization.spec.ts tests/e2e/onboarding.spec.ts tests/real/projects.spec.ts --grep-invert "administración:"
```

Sin filtros la suite Docker incluye también pruebas de publicación administrativa,
que requieren autorización. `tests/docker/python-curriculum.spec.ts` funciona con
ambas ediciones. Para verificar los recorridos con y sin Piston, usa las
[selecciones por edición](verification.md#edición-de-lógica).

Para comprobar únicamente cabeceras, registro, acceso y recuperación local:

```powershell
npm.cmd run docker:test:e2e -- tests/docker/http-security.spec.ts --repeat-each=2
```

El recorrido acotado crea una cuenta aleatoria, consulta su correo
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
