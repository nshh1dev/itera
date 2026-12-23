# Recorrido específico de Python

Las instalaciones nuevas usan `logica-python-v1`: 295 actividades, 49 módulos y cuatro rutas. No hace falta instalar primero las 224 actividades de la edición anterior.

| Ruta | Actividades | Módulos | Proyecto |
| --- | ---: | ---: | --- |
| Desde cero | 55 | 11 | Sala de lectura |
| Construye tus bases | 68 | 12 | Ascensor |
| Conecta las ideas | 72 | 12 | Ludoteca |
| Ve un paso más allá (opcional) | 100 | 14 | Expedición de rescate |

El [orden de los módulos](../content/python/curriculum/python-logic-curriculum.ts) y el [manifiesto de la edición](../content/python/exercises/python-logic-edition.ts) determinan el recorrido. No se incluyen muestras de entrenamiento. Las rutas, la navegación y el progreso usan la edición publicada, no los borradores.

## Mapa de aprendizaje

| Tramo | Qué se aprende a decidir | Ejemplo de comprobación |
| --- | --- | --- |
| A01–A11 | Interpretar datos, seguir cambios y decidir en los límites. | ¿Entra el grupo si ocupa la última plaza? |
| B01–B12 | Devolver un resultado, repetir, conservar el estado y detenerse. | ¿Qué piso queda registrado tras rechazar una orden? |
| C01–C12 | Repartir responsabilidades, combinar reglas y conservar datos. | ¿Qué debe seguir prestado al reabrir la ludoteca? |
| D01–D14 | Elegir una estrategia y justificar qué alternativas descartar. | ¿Por qué hallar la distancia mínima y contar rutas requieren información distinta? |

Las tres primeras rutas llevan a construir programas pequeños. Después de C
se puede seguir practicando o elegir D. Para revisar la secuencia, consulta
la [guía de autoría](autoria-python.md). El [entrenamiento](entrenamiento.md)
recupera decisiones ya practicadas y mantiene su propio historial.

## Preparación y activación

En una base nueva, la [primera instalación](local-setup.md#primera-instalación)
explica los requisitos de `npm run docker:prepare`, su equivalente sin Node
en el equipo y la activación antes del primer arranque. Para actualizar una
instalación existente, identifica la edición, confirma el destino y comprueba el
[respaldo](docker.md#respaldo-y-restauración). El [mantenimiento](docker.md#mantenimiento-en-docker)
ejecuta las escrituras con las fuentes de `app` activa: actualiza la imagen
o comprueba la sincronización en desarrollo antes de continuar.

1. **Comprobar las fuentes.** `npm run content:python` valida la edición con
   las [herramientas locales](verification.md#verificación-local) sin conectarse a PostgreSQL.
2. **Preparar borradores.** Con la base ya migrada, `npm run db:seed` y `npm run content:python -- --prepare`
   **solo preparan borradores**. Reutilizan los que coinciden y se detienen si
   encuentran uno distinto. Las rutas activas se mantienen.
3. **Publicar con autorización explícita.** Confirma el destino. Si existe una
   edición anterior, revisa primero la [transición](#instalaciones-anteriores).
   `npm run content:python -- --apply` prepara lo que falte, valida referencias
   y plantillas con Piston y vuelve a comprobar la instantánea bajo bloqueo
   antes de publicar en una transacción. Un fallo conserva la publicación
   anterior. Resuelve cualquier discrepancia con las revisiones locales antes de reintentar.
4. **Verificar el recorrido.** Con una cuenta nueva, comprueba que la portada
   e Inicio conducen a A01.1 y que las cuatro rutas tienen los recuentos de la tabla.

Por compatibilidad, `npm run content:revisions` muestra una vista previa y
`npm run content:revisions -- --apply` **solo prepara borradores**. No uses
`content:replace`, seed ni reset para publicar una revisión.

## Instalaciones anteriores

Las bases nativa y Docker son independientes. Los dos modos de Docker comparten datos. Antes de cambiar una instalación, identifica el destino y comprueba el [respaldo](data-and-git.md#respaldos) y la recuperación. Ningún comando de catálogo borra cuentas ni reinicia la base.

- Si las 224 actividades están publicadas, `--apply` puede preparar borradores, pero no retira la edición existente. Para **archivar** el recorrido anterior tras confirmar el cambio, usa `npm run content:python -- --logic --apply`. Las actividades nuevas empiezan pendientes. Se conservan las versiones, el contenido personalizado y el historial de cada cuenta. Una edición parcial o modificada impide el cambio.
- Para una instalación sin contenido histórico, utiliza una base nueva. No uses `content:replace` ni borres volúmenes para cambiar de edición.
- Las fuentes de las ediciones anteriores ya no se distribuyen. No se pueden reinstalar ni preparar revisiones desde el repositorio. Las [identidades y huellas](../prisma/python-archive.ts) y las [entregas reconocidas](../prisma/python-releases.ts) sirven para validar la transición, no para reconstruir los ejercicios. Retirar las fuentes no modifica lo publicado en una instalación ni el archivo personal.

## Archivo y conservación del trabajo

El [plan de transición](../prisma/python-transition.ts) comprueba las identidades,
versiones y huellas del catálogo anterior. Una colisión, una edición incompleta
o un borrador incompatible detienen el cambio. La retirada usa identificadores
verificados; un prefijo de nombre nunca basta para retirar contenido.

El [instalador](../prisma/python-logic-install.ts) vuelve a comprobar la
instantánea bajo bloqueo. En una misma transacción archiva las identidades
anteriores con `Exercise.published = false`, publica las nuevas y actualiza las
cuatro rutas. El archivo retira el ejercicio de la práctica en todos los lenguajes
y conserva sus versiones. Los aprobados, intentos y borradores siguen ligados
al ejercicio original. El contenido personalizado ajeno al lote se conserva.

Al revisar la transición, comprueba en una base temporal que:

- Repetir la preparación no duplica borradores. Una validación fallida o una
  instantánea modificada conserva la publicación anterior.
- El catálogo, las recomendaciones, el diagnóstico y el entrenamiento usan la
  edición correcta. Una cuenta nueva empieza en A01.1. El historial antiguo
  no completa pasos nuevos.
- Un envío iniciado antes del cambio queda asociado al ejercicio original.
  Una pestaña antigua conserva el trabajo recuperable sin copiarlo a otro reto.
  Las copias de invitado siguen en el navegador.
- Los enlaces retirados permiten volver a las rutas o consultar el archivo.
  Solo la cuenta titular accede a sus borradores e intentos, incluidos los
  [proyectos multarchivo](project-execution.md#consulta-de-instantáneas-históricas-python).

Consulta las [simulaciones](../tests/learning/python-install.test.ts), la
[prueba del instalador](../tests/integration/logic-install.integration.ts) y el
[ensayo de transición con servicios](verification.md#ensayo-de-instalación-y-transición).
Una recuperación posterior debe preservar también el trabajo nuevo.
