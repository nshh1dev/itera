# Itera

Aprende lógica de programación en español resolviendo problemas cortos en Python.
Escribe código en el navegador, comprueba el resultado y usa la primera diferencia
para decidir qué cambiar. Puedes empezar sin experiencia previa.

[Instalar Itera](docs/docker.md) · [Volver a abrirla](docs/docker.md#uso-diario) · [Recuperar mi cuenta](docs/docker.md#recuperación-de-contraseña)

## Cómo empezar

Itera abre directamente en **Inicio**. Pulsa «Empezar» para abrir el primer
reto o elige **Rutas** en la navegación para explorar las etapas. Como invitado puedes escribir y
guardar un borrador en este navegador. Para ejecutar Python y registrar
tu progreso necesitas una cuenta local. Si te registras desde el taller,
vuelves al ejercicio. El diagnóstico opcional orienta tu elección de ruta.

1. Predice el resultado del ejemplo. En «¿Qué necesito saber?» puedes
   repasar un concepto sin salir del reto. Abre «¿Cómo se razona?» para
   seguir la decisión y «Otra forma de resolverlo» para comparar estrategias
   cuando las haya. Las pistas, los errores comunes y el código de la solución
   se consultan por separado.
2. Pulsa «Comprobar solución» y compara las salidas. Al aprobar, puedes
   seguir con el siguiente pendiente o revisar tu código. Si cierras la
   celebración, el enlace para continuar queda junto a «Comprobar solución».
   Más adelante podrás ejecutar ejemplos sin completar el ejercicio.
3. En Inicio, elige **Rutas** para avanzar paso a paso o retomar un ejercicio.
   Con tu cuenta puedes **sortear un reto en Modo infinito** desde el primer
   día. Prueba los filtros de nivel, tema y modalidad o pide algo más fácil
   o más difícil. Al empezar se guardan los filtros en este navegador.
   Puedes cambiar de reto sin penalización y recuperar el anterior desde
   su historial. El botón de sonido de la cabecera silencia la navegación.

En la navegación, **Progreso** muestra el avance de Rutas y, por separado, las
prácticas de Modo infinito. Consulta los aciertos y fallos por habilidad,
elige una meta semanal para cada modo o prueba un repaso voluntario.
**Historial** reúne los ejercicios y las prácticas que abriste. Saltar un
reto no suma fallos ni cambia tu ruta.

Los marcadores del antiguo listado de Ejercicios llevan a **Rutas**. Allí
puedes desplegar **Ejercicios sin ruta** cuando haya fichas independientes.
Los enlaces a talleres siguen abriendo el ejercicio correspondiente.

Usa la estrella para guardar un ejercicio o una práctica en **Favoritos**.
En **Apuntes**, elige un ejercicio de Rutas y escribe algo que quieras
recordar, por ejemplo «El primer elemento de una lista está en la posición 0».
Puedes buscar por título o por lo que escribiste, editar el apunte o volver
al ejercicio. En el taller, la pestaña **Apuntes** muestra el mismo texto.
Se guarda al escribir, solo en este navegador y para tu cuenta.

## Rutas de aprendizaje

Las instalaciones nuevas ofrecen [295 actividades en 49 módulos](docs/recorrido-python.md)
de acceso libre.

Elige una ruta en el mapa o en la lista. Cada etapa muestra los ejercicios
en orden, con su objetivo y su duración. Puedes saltar a otra etapa desde
el índice o abrir cualquier ejercicio. «Mi ruta» te devuelve al paso que
estabas mirando. Si tienes cuenta, «Retomar» abre el último ejercicio
pendiente en el que guardaste código o hiciste un intento.

| Ruta | Qué vas a construir |
|---|---|
| Desde cero | Un control de plazas para una sala de lectura. |
| Construye tus bases | Un ascensor que procesa órdenes y recuerda el piso. |
| Conecta las ideas | Una ludoteca que guarda préstamos en archivos. |
| Ve un paso más allá (opcional) | Un planificador de rutas de rescate. |

## Usar Itera en tu equipo

Necesitas Git y Docker con Compose y contenedores Linux. La
primera instalación requiere internet. Para volver a abrir Itera,
ejecuta `docker compose up -d --wait` desde la raíz con el mismo motor y abre
[Itera](http://127.0.0.1:3000). Para cerrar, usa `docker compose down` sin borrar volúmenes.

Itera guarda cuentas y progreso localmente. Haz un
[respaldo](docs/docker.md#respaldo-y-restauración) antes de cambiar de instalación.
Los borradores de invitado, las notas y el objetivo semanal dependen del navegador.

## Desarrollar Itera

| Tarea | Guía |
|---|---|
| Trabajar con recarga y mantener los datos | [Docker](docs/docker.md#desarrollo-con-recarga) |
| Diseñar una pantalla o cambiar el taller | [Atlas](docs/DESIGN.md) |
| Crear, revisar o publicar ejercicios | [Recorrido de Python](docs/recorrido-python.md) |
| Probar y entregar un cambio | [Verificación](docs/verification.md) |
| Preparar y revisar la carpeta web sin publicarla | [Entrega estática](docs/verification.md#entrega-estática) |
| Resolver un programa y una función sin cuenta ni Docker | [Recorrido local de prueba](docs/verification.md#recorrido-local-de-prueba) |
| Recorrer las cuatro rutas, sortear un reto y retomar el cuaderno sin cuenta | [Aprendizaje en el navegador](docs/verification.md#aprendizaje-en-el-navegador) |
| Ensayar proyectos, predicciones y contraejemplos sin sumar progreso | [Modalidades de prueba](docs/verification.md#proyectos-y-modalidades-de-prueba) |
| Probar Python en el navegador con muestras ficticias | [Prueba local, separada del taller](docs/verification.md#prueba-local-de-python-en-el-navegador) |
| Comparar la evaluación en Pyodide y Piston | [Pruebas del juez portable](docs/verification.md#probar-el-juez-portable) |
| Probar el autoguardado y descargar una copia con datos ficticios | [Cuaderno de prueba](docs/verification.md#probar-el-guardado-en-el-navegador) |
| Revisar las fichas de la futura web sin publicarlas | [Inventario y vista previa local](docs/verification.md#generar-el-catálogo-web-de-prueba) |
| Medir Atlas y estimar el coste de una futura web | [Rendimiento y capacidad](docs/rendimiento.md) |

Las [páginas](src/app/) usan [componentes](src/components/). El [servidor](src/server/)
comprueba permisos, consulta PostgreSQL mediante Prisma y delega la ejecución
en Piston. Revisa las [fuentes educativas](content/python/) antes de publicar.

## Prioridades

- Antes de habilitar código libre en el navegador, revisar el aislamiento,
  el coste de iniciar un intérprete por caso y los límites en móviles físicos.
  El taller instalado sigue usando Piston. Falta revisar la identidad de las fichas
  afectadas por las [reglas de evaluación de prueba](docs/recorrido-python.md#evaluación-de-prueba-en-el-navegador).
  Las 431 fichas del catálogo de prueba siguen pendientes de revisión para
  acreditar resultados. Solo las dos prácticas de la excursión registran aprobados.
- Auditar la [entrega estática](docs/verification.md#entrega-estática) en un
  teléfono real y contrastarla con la instalación. Probar la misma carpeta en
  otro servidor estático antes de aceptar la entrega. La web requiere conexión
  para abrirse y cargar recursos. El trabajo se guarda en el navegador. La copia
  permite leerlo; importarla queda pendiente de decisión.
- Acordar el pico de evaluaciones simultáneas y el entorno aislado antes de
  autorizar carga. Repetir por separado las [series de interfaz y ejecución](docs/verification.md#interfaz-y-rendimiento)
  al cambiar el juez. Antes de abrir una web pública, validar el aislamiento,
  la protección frente a abusos y la recuperación de cuentas y datos.
- Observar con personas de distinta experiencia cómo corrigen su primer
  error, pasan al siguiente reto y recuperan el trabajo desde Historial,
  Favoritos y Apuntes. Queda contrastar la navegación con otras aplicaciones.

- Antes de preparar otra edición, revisar con el usuario la equivalencia de
  las [cinco propuestas y las cuatro referencias a A01.2](docs/recorrido-python.md#revisión-de-los-enunciados).
  Si se exige que ambos paneles de A03.2 dependan del dato para aprobar,
  crear un ejercicio con otra identidad y conservar los aprobados de v1.

- Probar los primeros diez retos y los saltos B01, B10, C07 y D14 con la teoría
  plegada. Contrastar el cierre de la puerta y la segunda llegada a puerto
  antes de pedir el código.
- Identificar qué decisiones necesitan más práctica antes de ampliar variantes.
  Las [sesiones con principiantes](https://github.com/nshh1dev/itera/blob/63ad2778194bb32c254d40193a5769021fdcc875/docs/beginner-validation.md)
  siguen aplazadas. Completar ejercicios aún no demuestra aprendizaje.
- Al actualizar dependencias, revisar DOMPurify dentro de Monaco, los ajustes
  de Prisma y la compatibilidad de los complementos con ESLint 10.
- Actualizar las [reglas de confirmación](.codex/rules/itera.rules) para retirar
  comandos antiguos y cubrir el uso de `--logic` antes de preparar o activar contenido.
