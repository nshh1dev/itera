# Desarrollar Itera dentro de Docker

## Dos modos, una aplicación a la vez

Los comandos de la tabla son lanzadores opcionales que instala
`scripts/install-docker-launchers.ps1`; no vienen con el clon. Sin ellos, se usan los
comandos Compose indicados en [Docker completo](docker.md).

| Comando | Resultado |
| --- | --- |
| `docker-iniciar` | Ejecuta la última imagen compilada, `itera-local:docker`. |
| `docker-iniciar --dev` | Construye/inicia `itera-local:development`, ejecuta Next.js dev y sincroniza el código. |
| `docker-apagar` | Detiene los servicios y termina la distribución WSL, conservando los datos. |

El comando anterior `docker-desarrollar` sigue disponible como alias de `docker-iniciar --dev`.

Ambos modos usan **http://127.0.0.1:3000** y el mismo servicio `app`: cambiar de modo reemplaza ese contenedor, no levanta otra aplicación en otro puerto. La imagen de desarrollo no sobrescribe la imagen compilada. Los modos comparten la base PostgreSQL, los paquetes de Piston y los correos locales: **las acciones sobre cuentas, ejercicios y progreso afectan a la misma base Docker**. No es una base de pruebas desechable.

El código permanece en la carpeta del proyecto del host. Las imágenes comparten
la etapa `prepared` del [Dockerfile](../docker/Dockerfile): dependencias Linux,
Monaco y cliente Prisma. Solo `runtime` compila Next.js. Cada contenedor mantiene
su propia carpeta `.next`. No se ejecutan seed, migraciones ni publicación al
iniciar o guardar archivos.

## Preparación y uso diario en Windows

Requiere el entorno Docker completo ya preparado, una distribución WSL2 con Docker y **Node.js 24 LTS en el host** para el sincronizador. No necesita dependencias npm adicionales para seguir los archivos. El uso de la versión compilada sigue sin requerir Node en el host.

Si faltan los lanzadores, instálalos desde la raíz del proyecto. Para otra
distribución, consulta la [selección de WSL](docker.md#uso-diario-y-lanzadores-windows):

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/install-docker-launchers.ps1
```

Después, en una terminal nueva:

```powershell
docker-iniciar --dev
```

Esperar al mensaje de disponibilidad y abrir **http://127.0.0.1:3000**. Dejar esa terminal abierta: muestra el seguimiento, las reconstrucciones y los registros iniciales de Next.js. Editar los archivos con el editor habitual en Windows. Los cambios se sincronizan aproximadamente cada segundo y Next.js actualiza el navegador; algunas modificaciones requieren una recarga completa que el propio servidor realiza.

`Ctrl+C` detiene **el seguimiento**, no borra ni apaga la aplicación. Para volver a la versión compilada, detener primero el seguimiento y ejecutar `docker-iniciar`. Si el seguimiento sigue activo, `docker-iniciar` y `docker-apagar` solicitan su cierre y esperan hasta cinco minutos: una reconstrucción en curso debe terminar antes de cambiar de modo o apagar WSL. El sincronizador también termina si detecta el cambio al modo compilado o el apagado de WSL. Antes de cada lote comprueba el modo y dirige las copias al ID del contenedor de desarrollo, no al contenedor de producción.

Al terminar:

```powershell
docker-apagar
```

Nada arranca al iniciar Windows. Si ya hay un servidor nativo en 3000, cerrarlo manualmente antes de cambiar de modo; los scripts no lo detienen.

## Qué ocurre al guardar

| Archivos | Acción |
| --- | --- |
| `src/`, `public/`, `scripts/`, `tests/` | Copiar altas/cambios al contenedor y retirar los archivos borrados; Next.js recarga lo que corresponde. |
| `content/` | Sincronizar las fuentes educativas. El servidor lee el banco de entrenamiento desde el código. Las rutas conservan la edición publicada en la base de datos. |
| `next.config.ts`, `tsconfig.json`, `postcss.config.mjs`, `prisma.config.ts` | Sincronizar y reiniciar la app. |
| `package.json`, `package-lock.json`, `docker/Dockerfile`, `.dockerignore`, `.npmrc` | Reconstruir y recrear **solo la app de desarrollo**. La primera instalación puede tardar. |
| `prisma/` | Sincronizar y avisar; no ejecutar migraciones ni regenerar el cliente automáticamente. |
| Documentación y otros archivos fuera de la lista | No se sincronizan: no afectan a la aplicación en ejecución. |

Se excluyen secretos `.env*`, `.local`, `.git`, `.next`, `node_modules`, `src/generated`, `public/monaco`, archivos temporales y enlaces simbólicos del seguimiento Windows. Los archivos generados dentro de Linux no se copian de vuelta al host. Los cambios en el propio sincronizador requieren cerrar y volver a ejecutar `docker-iniciar --dev`.

Windows usa sondeo de contenido desde Node y copias mediante Docker: los eventos de archivos de Windows en sistemas de archivos montados no son fiables para Compose Watch ejecutado dentro de WSL. No necesita un puerto del motor Docker ni montar su socket dentro de la app. Un archivo de exclusión mutua en `.local/docker-development.lock` impide dos sincronizadores a la vez. Si un cierre forzado deja ese archivo, comprobar que ya no existe el proceso indicado antes de retirarlo; no eliminarlo con un seguimiento activo.

Cada sondeo lee hasta ocho archivos a la vez y compara su contenido mediante
SHA-256. Así detecta también ediciones que conservan el tamaño y la fecha de
modificación. La [medición en Windows](optimization.md#seguimiento-de-archivos-en-la-fase-7)
se limita a la lectura local.

En Linux, con el proyecto y Docker preparados, puede utilizarse Compose Watch directamente:

```sh
docker compose --project-directory . --env-file .local/docker.env -f docker/compose.yaml -f docker/compose.app.yaml -f docker/compose.dev.yaml up --build --watch
```

Las reglas están en `docker/compose.dev.yaml`. `--project-directory .` conserva las rutas de sincronización y el contexto de construcción en la raíz. El comando anterior no es el flujo recomendado para archivos guardados desde Windows en una unidad distinta. No se ha verificado otra plataforma como equivalente al entorno Windows/WSL probado.

## Prisma y base de datos

Antes de modificar la base compartida, realizar un respaldo con `npm run docker:backup`. Una edición de `schema.prisma` no aplica cambios a PostgreSQL. Para regenerar el cliente dentro del contenedor, explícitamente:

```powershell
node scripts/docker.mjs --dev exec -T app node node_modules/prisma/build/index.js generate
```

Para aplicar migraciones **ya preparadas y revisadas**, explícitamente:

```powershell
node scripts/docker.mjs --dev exec -T app npm run db:migrate
```

No ejecutar `migrate reset`, `db push` ni preparar migraciones que puedan resetear la base compartida. Crear y ensayar nuevas migraciones sobre una base separada. La generación también se repite al construir la imagen de desarrollo, sin conectarse a la base.

## Publicar los cambios y actualizar la versión compilada

Verificar los cambios y guardarlos en GitHub mediante commit/push es independiente de Docker. La sincronización no publica nada en GitHub y no altera la imagen compilada.

Para actualizar la versión compilada con el código terminado:

```powershell
# Tras detener el seguimiento con Ctrl+C:
npm.cmd run docker:build
docker-iniciar
```

`scripts/docker.mjs --dev` añade el archivo de desarrollo a los comandos de mantenimiento. Por ejemplo, `node scripts/docker.mjs --dev logs --tail=50 app` muestra registros del modo de desarrollo.

## Comprobaciones

Con `docker-iniciar --dev` activo, comprueba la recarga automática:

```powershell
node tests/integration/docker-development.integration.mjs
```

La prueba crea una página temporal única, comprueba altas, cambios y restauración
en un navegador abierto sin `page.reload`, y retira la página al terminar.
El navegador se construye bajo demanda y comparte la red de la app de desarrollo
y solo la carpeta de la página temporal con el host. Los
[recorridos Docker para lógica](docker.md#recorridos-de-navegador) se ejecutan
por separado en un contenedor con su propio navegador.

### Verificación local y límites

Verificado antes de reorganizar las rutas, en Windows x64 con Docker en WSL2: construcción de ambas imágenes, recarga en Chromium, reconstrucción automática al editar el Dockerfile, reinicio de configuración, cambio de desarrollo a compilado y los ocho recorridos reales en cada modo. Typecheck y las 115 pruebas unitarias/editoriales aprobaron; lint mantenía 97 avisos de herramientas locales ajenas a aquella entrega, sin errores. Esto no equivale a repetir la verificación real tras mover las configuraciones.

Durante los recorridos en desarrollo se observaron un aviso de sistema de archivos lento, mensajes de stream interrumpido al navegar y una discrepancia de hidratación de las fechas de `/progreso` (UTC del contenedor frente a la zona local del navegador). Los recorridos aprobaron, pero no verifican ausencia de errores de consola. El formato de fechas pertenece a la aplicación existente y no se cambia en esta tarea de infraestructura. Compose Watch nativo de Linux no se ensayó en una instalación independiente. Las cinco vulnerabilidades altas notificadas por `npm ci` en dependencias de desarrollo tampoco se corrigen aquí.
