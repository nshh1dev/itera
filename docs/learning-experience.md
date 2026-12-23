# Continuidad y práctica

## Estados compartidos

- **Sin empezar:** no hay borrador ni ejecución en ese lenguaje.
- **En progreso:** existe un borrador o un intento, incluso de ejemplos, sin
  finalización registrada.
- **Resuelto:** existe `Progress.firstPassedAt`. Un fallo posterior no elimina
  la finalización. La clave sigue siendo usuario, ejercicio y lenguaje; entrar
  desde una ruta o desde el catálogo no duplica el progreso.

La actividad considera versiones anteriores de la misma identidad. Los borradores
de invitado siguen siendo locales; el catálogo de la cuenta utiliza PostgreSQL.
No se reinterpretan las identidades retiradas como ejercicios del catálogo nuevo.

## Inicio y contexto

«Tu siguiente paso» da prioridad al ejercicio de Python en progreso con la
actividad más reciente. Después continúa según la ruta o el orden curricular.
Si falta actividad, utiliza el punto de partida del perfil y, como respaldo,
el primer pendiente disponible. La lista de Rutas usa esta misma recomendación
para destacar la ruta correspondiente.

Las flechas anterior/siguiente recorren posiciones contiguas de la ruta activa
o del catálogo del lenguaje, incluidos los ejercicios resueltos. No se confunden
con recomendaciones por similitud. Al terminar la secuencia, los resultados ofrecen
volver a la ruta o al catálogo, sin reiniciar el recorrido silenciosamente.

En la portada, «Empezar a aprender» abre en un clic el primer ejercicio
publicado de Desde cero en Python, con el mismo orden que la ruta. «Explorar
ejercicios» lleva al catálogo. Si la ruta no está disponible, se ofrece el
catálogo o, si tampoco hay ejercicios publicados, la demo interactiva.

Sin cuenta se puede escribir y conservar un borrador local. La portada y el
editor avisan de que ejecutar código y guardar progreso requiere iniciar sesión.
Tras registrarse desde el taller se vuelve al mismo ejercicio y ruta. Con sesión,
«Continuar» en la portada lleva a Inicio, que muestra el objetivo y el avance
de la ruta o identifica la práctica libre.

`PracticeContext` conserva por usuario, ejercicio y lenguaje la última visita y
el origen validado: `pathSlug` para una ruta o `null` para práctica libre. No
contiene código ni concede progreso. Se escribe desde una acción autenticada al
abrir el editor. Si se retira una ruta, su contexto deja de orientar las nuevas
recomendaciones. El borrado de cuenta o ejercicio elimina sus contextos.

Para una instalación existente, [aplicar la migración](docker.md#actualización-y-verificación) antes de iniciar
la aplicación con este cambio. La migración añade una tabla; no modifica
borradores, soluciones, intentos ni finalizaciones existentes.

## Pantallas

- El **editor** muestra el reto, las condiciones y los ejemplos. En
  [Ayudas](editor-help.md), «Teoría y objetivos» se abre a petición y reúne
  los objetivos, la teoría, el ejemplo del módulo y el coste orientativo.
  Repaso previo opcional plegado, pistas de una en una y solución voluntaria en
  un desplegable. Consultar ayuda no completa el ejercicio. Los diagnósticos técnicos quedan disponibles
  detrás de una orientación breve. Se conservan paneles ajustables, atajos,
  preferencias, pestañas móviles y sincronización optimista de borradores.
  El modo de concentración amplía el código. En Python se pueden consultar
  el glosario y ejemplos preparados paso a paso. El visualizador recorre esos
  ejemplos sin interpretar el código del editor.
- **Portada e Inicio.** La demostración permite predecir el resultado antes de
  verlo. Inicio presenta el objetivo de la recomendación principal, accesos a
  ruta y práctica libre, y un repaso opcional cuando corresponde.
- **Catálogo:** filtros automáticos, búsqueda por conceptos editoriales y orden
  curricular, dificultad o duración. Cambiar filtros reinicia la página; quitar
  uno conserva el resto y el lenguaje. «Volver a ejercicios» recupera búsqueda,
  filtros, orden y página incluso tras recargar el taller. Las flechas siguen el
  orden curricular. En móvil, las opciones se despliegan.
- **Rutas:** el índice identifica el módulo actual de la ruta sugerida. En la ruta
  se puede saltar a su encabezado y el módulo se abre inicialmente. La fila
  recomendada ofrece «Empezar/Continuar»; integradores publicados
  al cierre. No hay bloqueos ni casillas que simulen progreso. Si falta un
  integrador publicado se explica, sin inventar contenido.
- **Progreso.** Tras el resumen, la continuación y el avance por ruta aparecen
  los repasos disponibles, el diario, el mapa de habilidades y el historial.
  Se pueden comparar dos intentos archivo por archivo.
  Las categorías y la interpretación se consultan en desplegables secundarios.
  Se conservan el avance por ruta y las versiones anteriores. Los
  intentos se cargan de diez en diez mediante una acción que exige la cuenta
  actual y devuelve solo su código y resultado global, nunca casos ocultos.
  El archivo y los borradores históricos se paginan de veinte en veinte.
  `?archivo=1` y `?borradores=1` abren la primera página de cada listado, sin
  descargar código. Al desplegar un registro se consulta solo su contenido;
  el servidor comprueba de nuevo la cuenta y la versión de Python.

En Progreso, las instantáneas multarchivo históricas Python se consultan con sus
nombres y contenidos originales, también tras retirar el ejercicio. No se aplican
al manifiesto nuevo ni sustituyen el borrador actual. Los cambios de contrato y
sus límites de verificación se describen en
[project-execution.md](project-execution.md#consulta-de-instantáneas-históricas-python).

Resolver mide finalización de práctica, no dominio. La interfaz evita interpretar
los intentos, la ayuda consultada o las barras de avance como una evaluación de
conocimientos.

## Leer el resultado en el taller

«Ver código enviado» muestra la copia del intento, incluidos los archivos de un
proyecto, sin sustituir el borrador. La barra de resultados indica si coincide
con el editor, incluso mientras se evalúa o al desplazarse por una salida larga.
Al terminar, la copia queda en memoria. Si se recupera solo el identificador del
intento, se indica que no hay copia en vez de atribuir el resultado al editor.

En un fallo visible, el resumen señala la primera comprobación que revisar antes
de mostrar las salidas completas. Por ejemplo, si se imprime un espacio en lugar
de un salto de línea, indica la línea, la columna y ambos caracteres. Un error de
Python se explica antes del detalle técnico. Si solo fallan pruebas ocultas, se
propone probar otra entrada válida sin sugerir una causa. Si la salida coincide
pero falta aplicar un concepto, se explica qué pide el ejercicio. Una evaluación
interrumpida no califica el código.

## Repasos, práctica y diario

Inicio sugiere un repaso y Progreso muestra hasta tres. Un ejercicio resuelto
puede reaparecer al cabo de 24 horas si hubo ayudas o al menos tres intentos,
o al cabo de siete días en los demás casos. Se prioriza la antigüedad desde el
último envío de práctica, incluidos ejemplos, pruebas propias y casos personales.
Solo las comprobaciones completas cuentan para el umbral de tres intentos.
La prioridad suma siete puntos por ayuda y tres por alcanzar ese umbral.

Tras aprobar una solución, Resultados ofrece el siguiente pendiente y «Repasar
desde cero». La continuación omite los ejercicios resueltos y recupera los
huecos anteriores si no quedan pendientes más adelante. Al cambiar de módulo
indica cuál viene después. Las flechas del taller siguen recorriendo todos los
ejercicios, incluidos los resueltos.

«Reintentar desde cero» y los enlaces de repaso de ejercicios resueltos abren
la plantilla en una sesión temporal. «Volver a mi borrador» recupera el editor
habitual de ese ejercicio. «Volver al pendiente» lleva a la recomendación de
Inicio, con su ruta cuando corresponde. Al salir se
descartan las ediciones del repaso. El borrador original y los envíos se conservan.
Si queda un envío en curso, se puede recuperar también desde el editor habitual.
En ejercicios resueltos, la primera resolución, las visitas al editor habitual y
las ediciones guardadas guían la continuación. Los envíos posteriores siguen en
el historial y en la actividad reciente sin desplazar por sí solos esa continuación.

Con sesión iniciada se puede probar un caso personal en ejercicios de un archivo
fuera del diagnóstico. Las funciones reciben datos y predicción en JSON y los
programas usan texto. La ejecución se guarda en el historial sin conceder progreso.
El mapa de habilidades agrupa módulos por ruta. Cada módulo de Python termina con
un reto abierto opcional que se puede practicar sin cambiar la finalización.

El diario consulta los últimos 30 días de ejecuciones de práctica con resultado
aprobado o fallido. El calendario muestra la semana actual y las tres anteriores,
de lunes a domingo según la fecha local. Una pausa de 30 minutos separa sesiones.
El resumen distingue las comprobaciones completas superadas de otras ejecuciones.
El objetivo semanal opcional y las notas del cuaderno se guardan en este navegador
por cuenta y lenguaje. Las notas también se separan por ejercicio. Al borrar los
datos del sitio se pierden las notas y el objetivo.

En la edición de lógica, completar las tres primeras rutas permite elegir en
Inicio entre repasar por módulo y profundizar en la cuarta ruta. Esta última
es opcional: no se abre automáticamente al terminar la tercera. Si ya hay
trabajo pendiente, se puede retomar. Tras completar las cuatro rutas siguen
disponibles los repasos, el catálogo y el historial sin reiniciar el progreso.

## Orientación y recuperación

Los resúmenes de habilidades también se incluyen en la búsqueda del catálogo.
Las rutas retoman el pendiente iniciado más reciente y señalan su módulo; sus
cierres y repasos orientan sin bloquear ni conceder progreso.

La recuperación conserva ejercicio, lenguaje y ruta al volver a iniciar sesión.
Los mensajes distinguen borradores del navegador, datos de la instalación y
recuperación local de cuenta, sin prometer correo enviado ni copia en la nube.
Progreso distingue visitantes, cuentas nuevas y cuentas con borradores sin intentos.
