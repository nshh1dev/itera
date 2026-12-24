# Administración y perfiles locales

Con la aplicación Docker iniciada, `npm run admin -- correo@example.com` ejecuta la
operación dentro de `app` desde la raíz del proyecto. Comprueba el correo y la
instalación antes de conceder permisos. Consulta [Mantenimiento en Docker](docker.md#mantenimiento-en-docker).

## Panel y permisos

`/admin` muestra estadísticas, actividad reciente y el contenido editorial existente.
`/admin/cuentas` permite buscar por nombre/correo y filtrar por rol y estado, en páginas
de 20 cuentas. El detalle muestra actividad y progreso actual por ruta y lenguaje,
sin enviar código privado, credenciales ni hashes al navegador administrativo.

`USER` conserva las funciones normales. `ADMIN` añade administración de cuentas y
contenido; el registro y la actualización de perfil no admiten asignarse ese rol.
Todas las páginas y acciones administrativas verifican permisos en el servidor.

Activar, desactivar o cambiar un rol requiere confirmación y contraseña del
administrador (cinco comprobaciones por minuto, compartidas con otras acciones de
cuenta). La transacción vuelve a verificar sesión vigente, rol, estado del actor y
estado esperado de la cuenta. Los cambios quedan registrados en `AuditLog` y revocan
las sesiones del destinatario. No se escriben contraseñas en el registro.

Desactivar o degradar al último administrador activo está prohibido, incluso con
acciones simultáneas. La autodesactivación, el panel y la promoción local por CLI
comparten el bloqueo de administración. Modificar tu propia cuenta obliga a volver
a iniciar sesión. Para preparar el primer administrador, registra una cuenta y usa
`npm run admin -- tu-correo`; esta herramienta local no necesita una sesión web y
no reactiva cuentas desactivadas.

## Desactivación, no borrado

Configuración permite desactivar con contraseña y confirmación. Se conserva el
usuario, preferencias, borradores, intentos y progreso. Se revocan sus sesiones y
la autenticación impide crear otras mientras esté desactivado. El panel permite
reactivarlo: recupera sus datos, nunca sus sesiones anteriores. No hay acción de
borrado permanente en la configuración ni en el panel.

## Crear diez perfiles de prueba

El comando detecta la edición publicada: lógica (295 actividades) o histórica (224).
Antes de escribir credenciales o cuentas comprueba los identificadores, el orden de las
cuatro rutas y las variantes Python con ejemplos. Rechaza catálogos incompletos,
mezclados o con fichas publicadas adicionales. Si la transición conservó las cuatro
rutas históricas intactas, usa el orden de lógica que muestra el navegador.
No publica ni sustituye ejercicios y no se ejecuta durante el arranque ni el build.

Con [la aplicación en desarrollo](docker-development.md) actualizada y activa, desde
la raíz en PowerShell:

```powershell
$env:ITERA_DEV_USERS = "1"
npm.cmd run db:seed:users -- --apply
Remove-Item Env:ITERA_DEV_USERS
```

El comando exige activación explícita, desarrollo y la base habitual de Docker.
Rechaza producción y parámetros que puedan sustituir el servidor, puerto o esquema.
Las pruebas usan credenciales y bases independientes.

Perfiles: nuevo sin actividad; iniciación en «Desde cero»; principiante; intermedio
con varias rutas parciales; avanzado; repaso; práctica con fallos y
borradores sin completaciones; sin actividad reciente; desactivado con historial;
y administrador. Las preferencias de nivel corresponden a cada perfil.
El progreso se registra por ejercicio y lenguaje; los ejemplos no lo aumentan.

### Acceso y credenciales

El volumen `dev-profiles` conserva `.local/profiles/dev-users.json` dentro del
contenedor de desarrollo. Contiene el correo y contraseña aleatoria de cada perfil.
Para consultarlo en privado usa `docker compose exec -T app cat .local/profiles/dev-users.json`.
No compartas la salida ni capturas. El archivo anterior de Windows
`.local/dev-users.json` pertenece a la instalación nativa.

Inicia Itera manualmente y entra en `http://127.0.0.1:3000/iniciar-sesion`.
El perfil administrador accede a `/admin`. El desactivado rechazará el login hasta
que un administrador lo reactive; después usará su contraseña local original.

PostgreSQL guarda hashes de Better Auth, nunca esas contraseñas en claro. El archivo
local se escribe de forma exclusiva antes de insertar datos y queda vinculado a la
identidad local de la base. No lo borres para intentar restablecer contraseñas.
Si ya existen perfiles y falta el archivo, el comando aborta sin generar claves falsas.
Si cambias correo/contraseña desde la aplicación, el archivo puede quedar obsoleto:
usa el correo actualizado y la [recuperación local](docker.md#recuperación-de-contraseña).

### Repetición y conservación

Identidades, claves de idempotencia y fechas iniciales son estables. Cada cuenta
creada tiene una marca de propiedad del seed en `AuditLog`. Una colisión de ID o
correo sin esa marca cancela toda la transacción: nunca se adopta ni sobrescribe
una cuenta existente. Las cuentas de prueba ya creadas se conservan **sin actualizar
ningún dato**, incluidos los cambios de rol, estado y práctica posteriores. Si se
cambia de edición, repetir el comando no traslada los historiales anteriores.

Los intentos son **sintéticos**, con soluciones de referencia para aciertos y código
que provoca un error para fallos. En proyectos se conservan los archivos de cada
intento y, si está pendiente, la plantilla como borrador. Llevan un mensaje explícito de desarrollo y sus
resultados no contienen entradas, salidas esperadas/reales ni stderr ocultos.
No son evidencia de que Piston haya ejecutado esos programas. No se añade ninguna
vía de ejecución simulada a la aplicación normal.

## Interpretación de estadísticas

- Cuenta activa significa habilitada; no que tenga una sesión abierta.
- Actividad en siete días: visitas a ejercicios, guardados de borrador o intentos.
- Los totales incluyen perfiles ficticios, cuentas desactivadas y catálogo histórico.
- El resumen general cuenta una completación por usuario y ejercicio de Python, aunque se reintente.
- Comprobaciones correctas/incorrectas solo cuentan `submit` evaluados; los ejemplos,
  errores de infraestructura y evaluaciones pendientes se distinguen del progreso.
- El detalle por ruta utiliza el mismo catálogo publicado que las vistas estudiantiles.

## Verificación

```powershell
npm.cmd run test:admin
$env:ITERA_DEV_USERS = "1"
try {
  npm.cmd run test:dev-users
} finally {
  Remove-Item Env:ITERA_DEV_USERS
}
npm.cmd run test:e2e -- tests/e2e/admin.spec.ts tests/e2e/account.spec.ts
```

`test:admin` comprueba permisos, sesión caducada o revocada, estado obsoleto,
último administrador y concurrencia en un esquema temporal. `test:dev-users`
comprueba el rechazo de una cuenta ajena y de un catálogo incompleto, crea los
perfiles, cambia un nombre y repite la preparación. Contrasta las credenciales,
cuentas, historial, archivos e intentos con el progreso. Cada comando inicia una base
vacía independiente de la instalación y la retira al terminar.

E2E inicia su servidor y crea cuentas en la [base temporal de Docker](verification.md#navegador-en-docker).
El contenedor usa el doble HTTP de Piston y no monta credenciales del equipo.
El caso de diez perfiles se omite por defecto. Para comprobar los diez accesos
y el progreso con 295 actividades, usa PowerShell sin `ITERA_E2E_LEGACY`.
El archivo de contraseñas se crea dentro del contenedor y desaparece al retirarlo.

```powershell
$env:ITERA_DEV_USERS = "1"
try {
  npm.cmd run test:e2e -- admin.spec.ts --grep "perfiles locales"
} finally {
  Remove-Item Env:ITERA_DEV_USERS
}
```

Para repetir ambas pruebas con las [224 fichas históricas](verification.md#edición-histórica-de-224-actividades),
prepáralas y establece también `ITERA_E2E_LEGACY=1` durante la ejecución.
No uses las credenciales de la instalación habitual.
