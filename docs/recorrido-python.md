# Recorrido de Python

[Crear una actividad](#autoría) · [Evaluarla](#qué-comprueba-itera) · [Un reto más](#un-reto-más) · [Publicar](#preparación-y-activación) · [Cambiar de edición](#instalaciones-anteriores)

Las instalaciones nuevas usan `logica-python-v1`, con 295 actividades en 49
módulos. El [mapa curricular](../content/python/curriculum/python-logic-curriculum.ts)
define el orden. El [manifiesto](../content/python/exercises/python-logic-edition.ts)
reúne los lotes en `logicRoute` y las fuentes del instalador en `logicSources`.
En una instalación concreta comprueba qué está publicado. Editar una ficha o
preparar un borrador conserva lo que ven las cuentas hasta la activación.

| Ruta | Actividades | Decisión que integra el proyecto |
|---|---:|---|
| A01–A11 · Desde cero | 55 | Sala de lectura. ¿Cabe el grupo entero si ocupa la última plaza? |
| B01–B12 · Construye tus bases | 68 | Ascensor. ¿Qué piso se recuerda al rechazar una orden? |
| C01–C12 · Conecta las ideas | 72 | Ludoteca. ¿Qué sigue prestado al reabrirla? |
| D01–D14 · Ve un paso más allá | 100 | Rescate. ¿Qué cambia entre hallar la distancia mínima y contar rutas? |

A–C enseñan a construir programas pequeños. D es opcional. Las rutas son de
acceso libre. El diagnóstico conserva sus propios intentos y borradores.
Orienta el inicio sin acreditar conocimientos ni completar la ruta.
Al repasar desde cero se usa una copia temporal. Se conservan el borrador
original, los envíos y la primera resolución, incluso tras un fallo posterior.

## Autoría

Empieza por la decisión que deberá tomar quien aprende. «Conserva en orden los
pedidos aceptados» deja abierta la estrategia. Pide una operación concreta
solo cuando sea el objetivo didáctico.

1. **Establece los antecedentes.** Contrasta el paso anterior y el siguiente.
   Para cada requisito de `requires`, identifica dónde se practicó. Si el bucle
   venía en la plantilla, acertar aporta evidencia sobre lo que faltaba completar.
2. **Introduce una dificultad cada vez.** Al cambiar el formato de respuesta,
   conserva una tarea conocida. Por ejemplo, al pasar de A11 a B01, primero se
   muestran las plazas libres y luego se devuelve la misma cantidad.
   Alterna seguir, completar, corregir, construir y aplicar en otro contexto.
3. **Escribe la consigna en español.** Explica datos, resultado, vocabulario,
   unidades, orden, empates, ausencias y límites cuando importen. Resuelve a
   mano un ejemplo pequeño y cambia un dato que obligue a decidir de otra forma.
4. **Retira el apoyo gradualmente.** Prepara teoría con otro ejemplo, tres
   pistas para observar, relacionar y comprobar, un error común reparable y
   una solución explicada a petición. Deja la decisión central para quien practica.
5. **Contrasta la evaluación.** Deriva las respuestas independientemente de
   la referencia. Prueba otra solución válida y un error plausible. La plantilla
   editable debe ejecutarse y dejar trabajo pendiente. Documenta habilidad,
   familia, variante, grado, modalidad y próxima aplicación.

### Revisar un ejemplo

Lee enunciado, plantilla y ejemplos con la teoría plegada. Si falta una regla
necesaria, corrige la consigna. Si la regla está clara pero cuesta reconstruir
la salida, prueba una nota breve que explique el paso decisivo. Abre después
la teoría y comprueba qué añade. Un aviso de `content:audit` por falta de
`explanation` indica que falta esa nota individual. Revisa la claridad antes
de cambiar la ficha.

En A03.3 se pide elegir las cajas. Con dos cajas y nueve botellas, escoger
el menor valor acierta por casualidad. Con cinco cajas y una botella falla.
Usa el [piloto](../content/python/exercises/python-logic-pilot.ts) y la
[matriz de los diez primeros retos](https://github.com/nshh1dev/itera/blob/63ad2778194bb32c254d40193a5769021fdcc875/docs/autoria-python.md#los-diez-primeros-retos)
como referencia. V01–V03 son muestras de revisión ajenas al banco.

### Consultas del taller

Las [guías](../content/python/learning-guides.ts) añaden material público por
edición e identidad de ruta o por identificador y versión del banco. No
sustituyen el enunciado publicado ni cambian sus pruebas. Para añadir una:

1. Nombra el concepto del antecedente y comprueba que su teoría se entienda
   sola. La [consulta](../prisma/python-material.ts) incluye su primer ejemplo
   visible. Si el resultado necesita contexto, describe el paso decisivo.
2. Sigue un caso público sin código. En B10.2 y B10.3 el cierre cuenta como
   cambio pero no como apertura. En T77 y T77-ambas importa si basta un puerto
   o si hay que esperar a los dos. Sin pasos propios se solicita solo la
   explicación narrativa oficial. En «Predecir» y «Buscar un contraejemplo»
   usa siempre una guía propia que no entregue la respuesta.
3. Incluye una comparación solo cuando haya dos estrategias probadas que
   razonen de forma distinta. Explica el coste de repetir trabajo o guardar
   datos. Una variación de comillas no la justifica. Ver el código de cualquiera
   de las dos soluciones sí registra su consulta. Leer conceptos, razonamiento
   o comparaciones no lo hace. El aprobado se mantiene tras consultar código.

Comprueba la [muestra](../tests/learning/study-help.test.ts) y las consultas
con `npm run test:e2e:logic -- --grep "Aprendizaje|E3 ·"`.

### Revisión de los enunciados

Las [cinco propuestas](../content/python/exercises/python-learning-review.ts)
conservan las plantillas y los resultados de los 13 ejemplos públicos.
Siguen fuera del instalador. Antes de preparar otra edición, revisa su
[equivalencia](#revisar-un-cambio-de-catálogo) con el usuario.

| Paso | Recomendación y motivo |
|---|---|
| A01.1 | Pedir una predicción antes de pulsar «Comprobar solución». La plantilla ya muestra «listo» en la primera línea. Basta con corregir un mensaje. |
| A01.2 | Usar «La puerta cerrada». Describe el estado inicial y deja que el alumno deduzca el orden. Actualizar el título del antecedente en A01.3, A04.1, A04.4 y A09.3 sin cambiar los enlaces. |
| A03.2 | Pedir que prediga qué mostraría cada panel al cambiar de 3 a 4 y que entregue el programa con 3. La predicción permite distinguir dos lecturas del mismo dato de dos mensajes que solo coinciden. |
| C12.5 | Separar el cierre de la reapertura. Aclarar que `data` es una lista de órdenes y `rechazados` cuenta las órdenes rechazadas en ese turno. En el primer ejemplo, B sigue prestado al reabrir con `solve([])` y el contador vuelve de 1 a 0. |
| D14.7 | Identificar el destino como `[fila, columna]` y separar el tiempo mínimo a pie del número de rutas con camilla. En el segundo ejemplo, el rodeo de cuatro minutos exige subir, un movimiento que la camilla no permite. |

## Qué comprueba Itera

- **Programa.** Lee la entrada estándar y muestra texto. El [juez](../src/server/execution/judge.ts)
  normaliza finales de línea y espacios finales.
- **Función.** `solve(data)` devuelve un valor JSON. Importan los tipos y el
  orden de los arreglos. Las claves de un objeto pueden cambiar de orden.
  En la instalación con Piston termina cada impresión de depuración con un salto
  de línea: el adaptador histórico lee el retorno en la última línea.
- **Casos.** Las [reglas editoriales](../src/lib/editorial-tests.ts) exigen de
  uno a diez casos y algún ejemplo visible. Con entrada, incluye al menos tres
  entradas distintas y un caso oculto. En un programa fijo sin entrada basta
  un ejemplo. Las pruebas ocultas solo combinan condiciones declaradas.
  Mantén privados datos, resultados, archivos y errores ocultos.
- **Progreso.** Solo «Comprobar solución» con todos los casos aprobados en
  práctica de ruta o catálogo concede progreso. Ejemplos, datos personales de
  prueba, ayudas, diagnóstico e interrupciones quedan fuera. En Iniciación,
  salvo proyectos, se muestran ejemplos y solo se ofrece la comprobación completa.
- **Conceptos.** Cinco programas guiados actuales añaden una
  [regla de la versión](../src/lib/concept-validation.ts) al envío completo.
  El análisis se ejecuta en Piston. Distingue un concepto pendiente de un fallo
  del ejecutor. Acepta estrategias equivalentes en los desafíos. Un retorno
  correcto por sí solo no demuestra técnica, complejidad o ausencia de mutación.

En A02.2 y A02.3 se anuncia la suma con `+`, en A03.4 la suma de dos
valores guardados y en A05.1 la actualización a partir del valor anterior.

En A03.2 la regla [`variable`](../src/lib/concept-validation.ts) de v1 acepta
que un solo panel lea la variable si ambos muestran 3. Al cambiar el origen
a 4, el panel que imprime un 3 fijo se queda atrás. Se recomienda mantener
la regla de v1 y sus aprobados. Para exigir que los dos paneles respondan
al cambio, crea un ejercicio con otra identidad.

### Proyectos multarchivo

Cada hito debe poder retomarse con su propia plantilla. Copiar archivos
compatibles requiere comparar y elegir, sin transferir el aprobado. Respeta
el [manifiesto y los archivos protegidos](../src/lib/project.ts). El juez
compara salida, archivos esperados y, si se declara `verifyPersistence`,
una segunda llamada a `solve([])` en otro proceso del mismo caso. Los archivos
creados al ejecutar se descartan entre casos. Las pruebas propias no conceden progreso.

## Un reto más

En Modo infinito, una cuenta puede sortear las 136 fichas del
[banco](../content/python/training/python-training-expansion.ts) desde el primer
día. Son 124 retos base y doce variantes. La instalación histórica de 224
ejercicios no ofrece sorteos nuevos. Los antecedentes sirven para consultar
conceptos y ejemplos sin tener que aprobar ejercicios de Rutas.

El [selector](../src/lib/training.ts) combina nivel, tema y modalidad. Dentro
de la selección procura alternar familias y contextos, da prioridad a fichas
sin abrir e identifica los repasos por versión. «Más fácil» y «Más difícil»
buscan la opción más cercana según el nivel y, dentro de él, el grado de la
decisión. Los aciertos, fallos y consultas de soluciones no fijan la dificultad.

Explorar propuestas no crea sesiones ni intentos. Al confirmar se guardan
los filtros por cuenta en el navegador y la nueva sesión en la cuenta.
Cambiar de reto conserva el borrador anterior en el historial. Si hay una
comprobación en curso, su resultado pertenece a la sesión original. Saltar,
repetir y resolver dejan intactos los borradores y el progreso de Rutas.

Una variante debe cambiar una decisión y mostrar una entrada pública que
distinga ambas respuestas. Verifica en Piston dos soluciones, la plantilla y
un error previsto. En «Predecir» guarda la predicción como texto antes de
ejecutar exclusivamente el programa fijo. Probar un contraejemplo deja el
reto pendiente. Conserva el trabajo de versiones retiradas aunque ya no
se puedan ofrecer.

## Seguimiento

La [regla de recuento](../src/server/progress/checks.ts) se aplica por
cuenta. Rutas usa el ejercicio y el lenguaje; Modo infinito, la sesión de
la edición del banco. El diagnóstico queda fuera.

| Vista | Qué cuenta |
|---|---|
| Historial | Una entrada por ejercicio o práctica, ordenada por la última apertura registrada. Si falta, se usa la actividad guardada del ejercicio o la creación de la práctica. Se pueden consultar los envíos, también los interrumpidos. Una propuesta sin confirmar no crea una entrada. |
| Aciertos y fallos | Cada comprobación de solución (`submit`) terminada en `PASSED` o `FAILED`. Un reenvío con la misma clave conserva el intento. Los ejemplos, pruebas propias, casos personales, saltos, interrupciones y evaluaciones en curso no suman aciertos ni fallos. |
| Rutas | El primer aprobado de cada ejercicio oficial suma una vez. El mapa agrupa las comprobaciones por módulo. Se cuenta la ayuda si se abrió una pista o la solución antes de aprobar. Las actividades propias pueden aparecer en el historial y en su ruta. |
| Modo infinito | Cada práctica se cuenta una vez como superada, pendiente actual o saltada. Las estadísticas por habilidad solo incluyen prácticas con comprobaciones. Distinguen si se abrió la solución antes del primer acierto y si falta el registro histórico. Corregir conserva la práctica; «Volver a intentar» crea otra. |
| Diario | Un día local con al menos una ejecución terminada, incluidos los ejemplos. Cada modo tiene su calendario y objetivo. Una pausa de 30 minutos separa dos sesiones del diario. |

Los [repasos](../src/lib/reviews.ts) son voluntarios. Se sugieren tras
un día desde la última ejecución terminada si hubo ayuda o tres o más
comprobaciones, y tras siete días en los demás casos. En Modo infinito
solo se propone la práctica más reciente de cada variante si se superó
y sigue disponible. Repetir abre una nueva desde la plantilla, sin alterar
los filtros del sorteo. En Rutas el repaso conserva el borrador original.

La estrella de Rutas pertenece a la cuenta, el ejercicio y el lenguaje.
Se conserva entre versiones equivalentes. Si se retira la ficha se puede
quitar la estrella. Se ofrece el archivo si hay progreso, borradores o
envíos propios. En Modo infinito la estrella pertenece a una práctica
concreta. Los apuntes y las metas se guardan en este navegador bajo claves
distintas por cuenta. No se trasladan a la base.

Si cambia la sesión en otra pestaña, el taller de Rutas comprueba la
cuenta de origen antes de guardar el borrador, enviar un intento o
registrar una ayuda. El historial hace la misma comprobación al pedir
los intentos. Solo la sesión del servidor identifica al titular.

## Revisar un cambio de catálogo

El identificador permanente de un módulo o ejercicio es su `slug`. Los códigos
de la primera entrega, como `python-logica-a01-1`, conservan su valor aunque
cambien de posición. La identidad mantiene el aprobado de cada cuenta e idioma.
La versión de la ficha fija el texto y su variante fija plantilla, referencias,
proyecto y pruebas. Cada intento sigue apuntando a la variante que se evaluó.

1. Conserva el mapa y las fichas de la entrega anterior. En el
   [mapa público](../content/python/curriculum/python-logic-curriculum.ts)
   agrega a `structures` una estructura con otro `id`. Lista los identificadores
   explícitamente en cada módulo. Revisa las cuatro rutas, sus descripciones,
   niveles, preguntas y los tres ejercicios de diagnóstico de cada nivel.
   La tabla numerada de v1 solo reconstruye esa entrega histórica.
2. En los [archivos de fichas](../content/python/exercises/python-logic-edition.ts)
   añade al final de `editions` un lote creado con
   [`assembleEdition`](../prisma/python-transition.ts). Reutiliza sin modificar
   las entradas intactas. Cada ficha aporta `slug`, `skill`, `category` y `content`.
   El orden lo da el mapa. Escribe la consigna en `statement`, la explicación en
   `theory` y los antecedentes en `prerequisiteSlugs`. Cada antecedente debe
   aparecer antes y aportar teoría y un ejemplo visible. Conserva en la variante
   privada la solución y, si existe, `alternative` con `alternativeFiles` para
   proyectos. Revisa si cambia el razonamiento antes de ofrecer una comparación.
3. Compara la consigna, la habilidad y las soluciones admitidas. Si cambia la
   lógica o hay dudas, usa una identidad nueva y retira la anterior. Documenta
   en `review.from` la huella anterior, en `equivalent` las revisiones aprobadas
   por una persona y en `retire` las retiradas revisadas. La actualización de
   una edición de lógica exige que el origen instalado coincida con esa huella.
   Revisa las entregas intermedias por orden. Cambiar la habilidad,
   el modo de ejecución, la regla conceptual, el contrato, los casos evaluados
   o el proyecto requiere otra identidad incluso con revisión. Mover un paso
   intacto conserva su versión. Fija en el archivo el resultado revisado de
   `pythonEditionFingerprint`. Evita recalcular la huella al instalar.
   El [ensayo con datos ficticios](../tests/support/catalog-update.ts) ilustra
   el formato y calcula su huella solo para las pruebas.
4. Ejecuta la auditoría, la vista previa local y las
   [pruebas de catálogo](verification.md#catálogo-y-entrenamiento). Revisa
   también la comparación con la instalación de destino antes de autorizar
   escrituras. La comparación muestra los pasos que conservarían los aprobados
   y los totales por ruta sin listar cuentas, código ni casos privados.

El banco mantiene su identificador histórico y distingue cada reto por
`challengeId` y `version`. Incrementa la versión al cambiar una variante.
Las sesiones nuevas guardan título y habilidad para el historial. Una versión
retirada sin metadatos conserva el código de su titular. Los
[conceptos del banco](../prisma/python-material.ts) apuntan a los antecedentes
de v1 con su ejemplo público, incluso si cambia el orden publicado. Consultarlos
no equivale a aprobar el ejercicio de origen.

## Catálogo de prueba para el navegador

La [vista previa local](verification.md#generar-el-catálogo-web-de-prueba) `python-web-p1-v1`
se deriva de las fuentes de `logica-python-v1` y del banco, no de una instalación.
No incluye contenido personalizado, cuentas, sesiones ni historial. Tampoco cambia
las reglas de la aplicación actual. Los identificadores, versiones y relaciones
con las fichas base indican **procedencia**, no equivalencia de aprobados.

| Fuente | Fichas | Casos originales | Ejemplos incluidos | Ocultos excluidos | Especiales reservados | Propuestas nuevas |
|---|---:|---:|---:|---:|---:|---:|
| Rutas, 49 módulos | 295 | 1.870 | 1.025 | 845 | 0 | 3 |
| Modo infinito, incluidas 12 variantes | 136 | 798 | 331 | 463 | 4 | 4 |

El [generador](../scripts/python-web-catalog.ts) separa índice y detalles. Selecciona
el mapa de rutas, diagnóstico, metadatos, consignas, teoría, antecedentes, ayudas,
plantillas y ejemplos visibles. Las tablas de seguimiento de una explicación son
material didáctico, no registros de ejecuciones. Quedan fuera las soluciones,
las alternativas, su explicación privada, los errores de referencia de la
auditoría y las pruebas ocultas. Todo lo descargable sería inspeccionable,
incluidas las ayudas.

- En los 13 proyectos se incluye el manifiesto inicial completo y, cuando
  corresponde, los archivos de salida de ejemplos visibles. En C10.3, C10.5 y
  C12.4 el archivo principal ya está resuelto; el trabajo está en otros archivos.
  Cuatro proyectos necesitan probar persistencia. No se incluye el resultado
  privado de la segunda ejecución.
- En dos predicciones se muestra el programa fijo, no su salida. En dos
  contraejemplos se conserva la consigna y la plantilla, no la regla privada.
  Aunque los cuatro casos consten como visibles, no son ejemplos resueltos.
- Las siete propuestas adicionales ensayan el aforo justo y su exceso (A11.2),
  devolver en vez de imprimir (B01.2), el viaje de vuelta con nombres iguales
  o acentuados (T01) y entrar o permanecer en alerta (T03). No proceden de los
  casos de esas fichas ni sustituyen las comprobaciones que se han retirado.

Las 431 fichas quedan **pendientes y sin progreso**, incluso las doce ordinarias
que solo tenían casos visibles. Para evaluar con otros casos o reglas hace falta
[otra identidad en Rutas u otra versión en el banco](#revisar-un-cambio-de-catálogo).
Conserva la relación con el antecedente sin transferirle ni heredar sus aprobados.
La revisión de la vista previa no autoriza publicar el material.

### Seguimiento en la vista previa local

El [recorrido en el navegador](verification.md#aprendizaje-en-el-navegador)
usa el cuaderno de este sitio y perfil. El catálogo aporta las fichas públicas.
IndexedDB conserva el trabajo del alumno. Inicio y Progreso consultan ese
cuaderno sin leer cuentas ni contactar con el servidor de la instalación.

- **Rutas.** Los cuatro recorridos se pueden explorar desde el principio.
  Los ejemplos de una ficha ordinaria ejecutan únicamente su plantilla
  revisada. La excursión (`excursion-v1`) tiene dos ejercicios propios
  con evaluación acotada. Sus aprobados se muestran por separado.
- **Modo infinito.** El [selector](../src/lib/training.ts) usa nivel, tema,
  modalidad, dificultad e historial. Confirmar la propuesta crea una práctica
  y guarda los filtros en una sola transacción. Si otra pestaña ya cambió el
  reto, se rechaza la confirmación antigua. Repetir abre una práctica nueva.
  Los enlaces directos de ensayo conservan el borrador independiente de la
  versión anterior (`preview`). El historial de cada práctica confirmada
  abre su propia sesión mediante un fragmento local de la dirección.
- **Diagnóstico opcional.** Se anticipa el resultado pedido en el primer
  ejemplo público de cada ficha del nivel elegido. Se guardan las respuestas
  al comprobarlas. Si las dos primeras difieren del ejemplo, se sugiere repasar
  el nivel anterior cuando existe. El tercer ejemplo es de contraste. Se puede
  elegir cualquier ruta y corregir las respuestas sin alterar las estadísticas.
- **Cuaderno.** La [clave de actividad](../src/lib/browser-work.ts) conserva
  edición, modalidad, ejercicio, variante, sesión y versión. Un cambio de título
  conserva el trabajo si la identidad sigue vigente. Una ficha retirada o con
  otra lógica deja el intento, apuntes y borradores en Historial. El alumno
  puede quitarla de Favoritos. El diario cuenta días de actividad por modalidad,
  incluidos ejemplos terminados. Saltar o detener un reto no suma fallos.

El envío conserva su código y sesión de origen si el alumno cambia de reto
durante la comprobación. Al cerrar la pestaña se puede interrumpir la ejecución.
Al volver, el cuaderno distingue un intento interrumpido de uno que sigue
en marcha en otra pestaña y conserva el borrador sin volver a ejecutar Python.

### Evaluación de prueba en el navegador

El [juez `python-web-1`](../src/lib/evaluation.ts) comparte con Piston las
comparaciones de texto, valores, archivos y persistencia. El [conductor de Python](../src/lib/python-driver.py)
recibe una sola entrada. El coordinador conserva las expectativas y decide el
veredicto. El taller sigue usando Piston. La [prueba local](verification.md#probar-el-juez-portable)
permite comprobar estas diferencias sin modificar la edición instalada:

| Regla | Instalación con Piston | Ensayo con Pyodide |
|---|---|---|
| B01.2, consola y retorno | Una impresión sin salto se puede mezclar con el resultado y provocar un rechazo. | `solve(7)` puede imprimir `suma: ` y devolver 9. Imprimir 9 y devolver `None` falla. |
| C08.2–C08.6 y D08.6–D08.7 | Se comprueba el retorno. | Se compara además la entrada con su estado al terminar la llamada. Se detectan cambios persistentes, incluidos los anidados. Una modificación deshecha antes de volver queda fuera de esta comprobación. |
| Técnica anunciada | El analizador histórico reconoce un subconjunto de Python secuencial. | En otro intérprete, el analizador admite también una interpolación simple como `f"{total}"`. Un cálculo sin usar no basta. Si la sintaxis excede lo que entiende, la comprobación queda pendiente. |

Solo las cinco prácticas guiadas que declaran una técnica la comprueban.
Se conserva el criterio de A03.2 v1. Una pista o una estrategia sugerida no
añade una condición de aprobación. La comprobación de cambios de entrada es
una propuesta de evaluación para las siete fichas indicadas. Sigue pendiente
la revisión de identidad antes de acreditar cualquier resultado.

### Proyectos y entrenamiento en la vista previa

El [recorrido de prueba](verification.md#proyectos-y-modalidades-de-prueba)
incluye los 13 proyectos de C10 a C12 y las fichas T121 a T124. Se pueden
editar y retomar sin sesión. Las prácticas usan la identidad de la edición
de prueba y un cuaderno separado por actividad. Ninguna concede aprobados.
La selección no incluye soluciones, comparadores de autoría ni casos ocultos.

- El [coordinador de proyectos](../src/lib/python-project.ts) valida el conjunto
  completo y reconstruye los archivos de solo lectura desde la plantilla.
  Los 13 manifiestos actuales son autónomos. Ninguno declara un hito anterior.
  El cuaderno guarda únicamente las ediciones personales. No copia archivos
  de salida ni aplica automáticamente un borrador a otro proyecto.
- Cada ejemplo empieza con archivos en memoria en un intérprete nuevo. Para
  C11.5, C11.6, C12.5 y C12.6 el primer intérprete se cierra y otro llama a
  `solve([])` con las mismas fuentes y solo los datos autorizados por la ficha.
  El turno vacío debe conservar el estado y reiniciar el recuento de rechazos
  si lo hay. Esta regla se deriva del enunciado. Se compara también el archivo
  final. Una salida adicional que impida la reapertura deja el caso sin calificar.
- Las dos llamadas comparten 3 s de ejecución y 64 KiB de consola. Cada
  intérprete tiene hasta 30 s para cargar y arrancar. Se admiten hasta 20
  archivos iniciales, 64 KiB por archivo y 256 KiB en total. Los datos generados
  tienen otro límite de 20 archivos y 32 KiB en conjunto.
- En «Predecir» la respuesta se guarda como texto antes de ejecutar el programa
  fijo. Las [reglas de prueba](../src/lib/browser-trials.ts) de T121 y T122
  se basan en la definición de palabra y de vuelta de sus consignas públicas.
  Se distingue entre datos inválidos, coincidencia y contraejemplo. Explorar
  una propuesta y comprobarla son acciones distintas.

El contraste privado con Piston sirve para detectar regresiones del conductor.
No demuestra que los ejemplos públicos sustituyan a la evaluación original.
Antes de ofrecer una comprobación completa hay que revisar la identidad de
cada proyecto y la versión de cada ficha de entrenamiento.

Los valores admitidos son `None`, booleanos, texto Unicode, números finitos,
listas y diccionarios con claves de texto. Los números enteros deben estar
entre −(2⁵³−1) y 2⁵³−1. La comparación numérica es exacta dentro de esa
representación; distingue booleanos y números. Se comprueban los tipos antes
de convertirlos: una tupla, un conjunto, una clave numérica o un valor que
exceda el límite de anidamiento de 64 no se convierten silenciosamente.

El juez distingue `PASSED`, `FAILED`, `INCONCLUSIVE` (faltan datos o una regla
no se pudo verificar) y `ERROR` (cancelación, límite o fallo técnico). Los dos
últimos permiten reintentar sin penalización. Solo una comprobación completa
de Rutas o entrenamiento puede contar en su modalidad. Los ensayos, ejemplos,
pruebas propias, casos personales y diagnóstico quedan fuera.

## Preparación y activación

Para una base nueva sigue la [instalación](docker.md#primera-instalación).
En una existente confirma edición, destino y [respaldo](docker.md#respaldo-y-restauración).
Las escrituras usan las fuentes de `app` activa. Actualiza la imagen o comprueba
la sincronización antes de escribir.

| Intención | Orden y efecto |
|---|---|
| Revisar fuentes | `npm run content:audit` y `npm run content:python` con [herramientas locales](verification.md). La vista previa no escribe en PostgreSQL. |
| Comparar con la instalación | Con destino confirmado y migraciones al día, `npm run content:python -- --preview` usa una transacción de solo lectura. Revisa altas, revisiones, orden, retiradas, dependencias y conflictos. |
| Probar referencias y plantillas | [Comprobación en Piston sin publicar](verification.md#catálogo-y-entrenamiento). |
| Preparar borradores | `npm run content:python -- --prepare` reutiliza los idénticos y se detiene ante diferencias. `db:seed` y el antiguo `content:revisions -- --apply` solo preparan. |
| Publicar con autorización explícita | `npm run content:python -- --apply` prepara lo pendiente, valida en Piston y vuelve a comprobar la instantánea bajo bloqueo antes de activar en una transacción. |

La marca `Exercise.catalogEdition` se actualiza junto con todas las versiones
en la misma transacción. La vista previa y la preparación dejan navegable la
publicación anterior. La aplicación reconoce las 295 fichas antiguas sin marca
y lee su teoría integrada. La migración agrega columnas opcionales y conserva
los datos existentes. Una variante antigua sin alternativa sigue sin ella.

Al revisar una ficha equivalente se copia el borrador por titular, incluidos
los archivos y la fecha, sin sustituir una copia existente. Las pestañas de la
versión retirada conservan la recuperación local. El original sigue en
Progreso. Un intento en curso termina sobre su propia versión. Al añadir cinco
pasos a una ruta de 55, quien ya la había terminado verá 55/60.

Si falla la validación o la segunda lectura bajo bloqueo, la publicación anterior
sigue disponible y pueden quedar borradores. Comprueba primero `--preview`.
Ante una colisión conserva la ficha local y compara su procedencia con los
archivos aprobados. Corrige las fuentes o elige otra identidad. Tras resolver el
problema, repetir la preparación reutiliza los borradores idénticos. Si se perdió
la respuesta tras confirmar la transacción, comprueba la edición y los recuentos
antes de reintentar. Una corrección posterior requiere otra entrega revisada.
Una [restauración](docker.md#respaldo-y-restauración) necesita autorización
independiente y destino vacío aparte.

## Instalaciones anteriores

Si hay 224 actividades publicadas, la activación ordinaria se detiene antes de
archivarlas. Solo con autorización expresa para el cambio de edición y respaldo
verificado usa `npm run content:python -- --logic --apply`. La
[transición](../prisma/python-transition.ts) rechaza ediciones parciales,
modificadas o incompatibles. El [instalador](../prisma/python-logic-install.ts)
archiva las identidades reconocidas y conserva versiones y contenido personalizado.

Los pasos nuevos empiezan pendientes. Intentos, aprobados y borradores previos
siguen vinculados al ejercicio original. Solo su titular consulta las instantáneas
multarchivo en Progreso. Conserva el trabajo recuperable de pestañas antiguas
sin copiarlo automáticamente a otro contrato.

La [auditoría histórica](https://github.com/nshh1dev/itera/blob/63ad2778194bb32c254d40193a5769021fdcc875/docs/auditoria-logica-python.md)
y la [progresión de 57 módulos](https://github.com/nshh1dev/itera/blob/63ad2778194bb32c254d40193a5769021fdcc875/docs/progresion-python.md)
corresponden a las 224 actividades, incluidas las 176 del currículo común.
Las fuentes antiguas se consultan en Git en `495c95c`. No se reinstalan con
los comandos actuales.
