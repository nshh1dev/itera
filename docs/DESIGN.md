# Atlas · Sistema visual de Itera

Usa `/inicio` como referencia para toda la aplicación, incluidos acceso,
configuración, administración y estados vacíos. La idea es una guía de campo
ilustrada. La lectura y las acciones deben seguir siendo claras al ocultar el paisaje.

## Color y tipografía

- Usa los [tokens](../src/app/globals.css) en ambos temas. En claro, papel
  crema, tinta índigo y terracota. En oscuro, fondo índigo, texto marfil y
  albaricoque. Reserva el acento para acciones, foco, progreso y destinos activos.
  Acompaña los estados de éxito, aviso y error con texto.
- Usa [Fraunces, Nunito y Geist Mono locales](../src/app/fonts/README.md)
  para títulos, lectura e interacción, y código y salida, respectivamente.
  Deja que los títulos ocupen varias líneas y limita la prosa a unas 65 letras por línea.

## Composición e interacción

La raíz `/` lleva directamente a `/inicio`, con y sin sesión. El logotipo y
el cierre de sesión llevan al mismo Inicio. Los paisajes distinguen Rutas y
Modo infinito. Cada ilustración comparte destino con su acción de texto.
Al volver, da acceso directo al ejercicio o reto pendiente. Muestra el objetivo
antes de abrir el ejercicio y reserva la pregunta de reflexión para el cierre.

Mantén Inicio, Rutas y Progreso en la navegación. Cada tarjeta de Inicio
ofrece una acción directa para empezar o retomar la práctica. Debajo,
el cuaderno da acceso a Historial, Favoritos y Apuntes. Reserva las cifras
y los repasos para Progreso. Evita repetir el siguiente ejercicio.

Los marcadores de `/ejercicios` llevan a Rutas. Muestra las fichas publicadas
sin ruta en un desplegable independiente, solo cuando existan. Divide las
listas largas en páginas de 24. Mantén `/ejercicios/[slug]` para los
talleres y vuelve a la página que contiene el ejercicio, con el foco en él.

En Progreso, acompaña el porcentaje de Rutas con el número de ejercicios
resueltos y el siguiente paso. Modo infinito muestra prácticas superadas,
en curso y saltadas. Usa texto junto a cada barra de aciertos y fallos.
En la línea temporal identifica el modo y la fecha. En Favoritos agrupa
las estrellas por modo. Mantén la estrella fuera del enlace del ejercicio
para que se pueda guardar sin abrirlo. Consulta las
[reglas del seguimiento](recorrido-python.md#seguimiento).

Abre Apuntes en su propia vista desde Inicio y Progreso. Para el primer
apunte, muestra un ejemplo breve y permite elegir un ejercicio de Rutas.
Presenta primero los ejercicios que se abrieron hace poco. Distingue
editar el texto de abrir el taller. La pestaña Apuntes del taller usa
el mismo editor. Explica el guardado local y conserva el texto si falla.

En Modo infinito, muestra una propuesta con nivel, tema, modalidad y acceso
a los conceptos previos. Agrupa los filtros y explica si hay una sola opción
o ninguna. Desde el taller, abre la vista previa sobre el reto actual.
Conserva el editor y los resultados hasta confirmar el cambio. Al cancelar
con Escape, devuelve el foco a «Otro reto».

Rutas combina mapa e índice con enlaces equivalentes. Dentro de una ruta,
presenta cada módulo como una etapa abierta, con pasos numerados y enlazados
en orden. El índice de etapas permite saltar a cualquier módulo. Distingue
el paso recomendado (`aria-current="step"`) del foco al regresar del taller:
se puede explorar otro ejercicio y retomar el pendiente. Conserva el objetivo
y los minutos junto al título y deja el reto de cierre a petición.
Usa paisajes locales junto al texto, separadores finos y enlaces neutros que
respondan al foco y al puntero. Evita tarjetas anidadas y explicaciones redundantes.

Cuando la navegación deje de caber arriba, usa la barra inferior. Los
desplegables emplean `appearance: base-select` dentro de `@supports`.
Conserva etiquetas, teclado y envío nativo de formularios. El movimiento
responde a la interacción sin retrasar acciones, perder foco ni desmontar
contenido en uso. Respeta los cambios de preferencia de movimiento reducido.

La cabecera permite silenciar los sonidos de navegación y de cambio de tema.
Los [efectos](../src/components/navigation-sounds.ts) se generan al actuar,
sin descargar audio. Conserva el silencio en este navegador. Evita sonidos
al cargar, recuperar una sesión o escribir en el editor.

## Taller

Dedica todo el ancho al trabajo, sin ilustraciones ni barras laterales globales.
En escritorio coloca el enunciado ajustable a la izquierda y código, acciones
y resultados a la derecha. En pantallas estrechas usa pestañas y mantén
accesibles las acciones. La teoría y las ayudas se abren a petición.
En Rutas, el enunciado, sus condiciones y ejemplos se leen también sin JavaScript.

En Rutas de lógica y en entrenamiento, «¿Qué necesito saber?» despliega cada
concepto con un ejemplo sin abandonar el editor. Escape cierra el concepto
abierto y devuelve el foco a su título. Separa el repaso opcional de la consulta.
«¿Cómo se razona?» permite seguir los datos sin abrir código. Para las
[comparaciones revisadas](recorrido-python.md#consultas-del-taller), presenta
las dos decisiones y cuándo conviene cada una. Ver el código alternativo es
una acción aparte. No ocultes el error común detrás de las pistas.

Respeta las preferencias del editor. Al ampliar el código o cambiar de editor
conserva el borrador. Al regresar desde Pistas o Resultados con Escape,
recupera el foco en el código. Un resultado no debe interrumpir la escritura.

Los separadores admiten arrastre, flechas, Inicio y Fin. El control para ocultar
el enunciado conserva su ancho al volver. En un fallo visible, contrasta la salida
con la esperada y plantea una pregunta antes del detalle de línea y columna.
Si solo falla una prueba oculta, orienta con los datos públicos del problema.

En Rutas, celebra el primer aprobado de «Comprobar solución» con la habilidad
practicada, el avance y un enlace al siguiente pendiente o al cierre. Permite
leer el razonamiento y comparar estrategias también desde la celebración.
Si se consultó código, sugiere practicar más adelante sin exigir otro intento.
El servidor decide el aprobado. Las pruebas propias, los ejemplos, los casos
personales, el repaso y los intentos recuperados quedan fuera de la celebración.
Si el alumno sigue trabajando mientras llega la respuesta, conserva su foco.
Mantén la continuación junto a las acciones del editor, visible al cerrar la
ventana con Escape o «Revisar mi código», incluso con Resultados plegado.
Las flechas de la cabecera siguen recorriendo pasos contiguos.

## Revisión

Prueba ambos temas, contraste de texto de al menos 4,5 a 1, teclado, foco
visible, movimiento reducido, reflujo a 320 px y [zoom real](verification.md#interfaz-y-rendimiento).
Incluye código largo, proyectos multarchivo, errores y recuperación de borradores.
