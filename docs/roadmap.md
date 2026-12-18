# Plan de Itera · Lógica de programación y práctica

Actualizado el 18 de diciembre de 2026.

**El objetivo es aprender lógica de programación desde cero.** Usaremos Python
para expresar y comprobar soluciones. Quien aprende debería poder entender
un problema, seguir los datos, decidir, repetir, dividir el trabajo en partes
y explicar por qué funciona su solución. La práctica libre sigue disponible.

**Siguiente entrega · L1.** Redactar y revisar los [diez retos piloto](plan-logica-programacion.md#5-primer-lote-piloto-los-primeros-diez-retos).
Antes de la fase 8 se revisarán también los saltos de dificultad al construir
una cuenta atrás y al pasar de un contador a varios.

## Decisiones de esta etapa

- Concentrar el esfuerzo en la página. Mantener la [instalación local](local-setup.md)
  y los dos modos de Docker, desarrollo y compilado.
- Sustituir los [224 ejercicios actuales](recorrido-python.md) por un
  [recorrido nuevo de cuatro rutas](plan-logica-programacion.md#4-mapa-de-aprendizaje).
  Las tres primeras llevan a resolver problemas con autonomía y la cuarta permite
  profundizar en algoritmos. El número de ejercicios dependerá de la práctica necesaria.
- Mantener el catálogo actual durante la preparación. Al activar el nuevo recorrido
  completo, archivar el anterior con sus versiones, borradores, intentos y progreso.
  Cada reto nuevo empieza pendiente. Conservar el contenido personalizado y los
  datos históricos de JavaScript y TypeScript.
- Mantener la interfaz en español y la identidad [Atlas](DESIGN.md). Dar prioridad
  al código y a la comprensión del resultado. Las herramientas secundarias se
  podrán abrir cuando hagan falta.
- Eliminar duplicaciones y código en desuso comprobado. Antes de retirar una
  función completa, documentar qué problema resuelve, qué se perdería y cuánto
  cuesta mantenerla. Acordar la retirada por separado.
- Trabajar con la arquitectura actual, sin migraciones, dependencias nuevas,
  reorganizaciones generales de carpetas ni cachés compartidas de datos personales.

## Orden de entrega

Cada fase tendrá una rama corta y una PR en español. Al cerrarla, marcar la
casilla, enlazar la PR y registrar los resultados y límites de la verificación.
Las fases numeradas corresponden a la experiencia de práctica. Las entregas L0–L8
corresponden a la [renovación del recorrido](plan-logica-programacion.md#9-orden-de-entrega-y-relación-con-las-fases-810).

- [x] **0. Preparar la verificación.** [PR de la fase 0](https://github.com/nshh1dev/itera/pull/28).
  Protección de `main` activa,
  [comprobaciones](verification.md) unificadas y [guía de revisión](code-review.md)
  incorporada. Las pruebas locales verifican el rechazo de las cuatro acciones
  editoriales sin sesión y con rol de estudiante. Playwright reconoce cuatro
  recorridos de aceptación y una prueba de rendimiento.
- [x] **1. Auditoría y mediciones.** [PR de la fase 1](https://github.com/nshh1dev/itera/pull/29).
  [Resultados y límites](optimization.md#resultados-de-la-fase-1--17-de-diciembre-de-2026)
  de 20 repeticiones por modo de Docker. Pasaron los cuatro recorridos de
  aceptación, movimiento y arrastre. El taller cumple los tiempos previstos
  en compilado. La navegación supera la meta y Progreso descarga código
  histórico antes de abrir el archivo.
- [x] **2. Servidor.** [PR de la fase 2](https://github.com/nshh1dev/itera/pull/30).
  Rutas y Progreso leen las rutas una vez por petición. El taller usa un índice
  reducido y valida las visitas sin cargar la actividad completa. Inicio y
  Progreso solapan las lecturas de repaso con la navegación. Se verificaron
  orden, recomendación y aislamiento entre cuentas en los
  [recorridos de la fase 2](optimization.md#resultados-de-la-fase-2).
- [x] **3. Navegador.** [PR de la fase 3](https://github.com/nshh1dev/itera/pull/31).
  Rutas, Ejercicios y Progreso pasan a 66, 51 y 85 ms de mediana en compilado.
  Los enlaces y títulos ya no cargan el currículo completo, se evita la descarga
  de Nunito cursiva y las ayudas se montan al abrirlas. La entrada directa al
  taller descarga menos pero tarda más en aceptar texto. [Mediciones y límites](optimization.md#resultados-de-la-fase-3).
- [x] **4. Portada e Inicio.** [PR de la fase 4](https://github.com/nshh1dev/itera/pull/32).
  La portada abre el primer paso publicado de Desde cero en un clic. Inicio
  distingue práctica libre, avance de ruta y ejercicio en progreso. Pasaron
  659 pruebas locales, la compilación y 10 recorridos por modo de Docker,
  incluido el [retorno tras el registro](learning-experience.md#inicio-y-contexto).
  [Tiempos, zoom y límites de la fase 4](optimization.md#resultados-de-la-fase-4).
- [x] **5. Rutas, Ejercicios y Progreso.** [PR de la fase 5](https://github.com/nshh1dev/itera/pull/33).
  Rutas señala el módulo actual. Volver al catálogo conserva los filtros y la
  página. Progreso solicita el código histórico al abrir cada registro. Pasaron
  662 pruebas locales y 12 recorridos por modo Docker, incluidos los de zoom y
  separación entre cuentas. [Resultados y límites](optimization.md#resultados-de-la-fase-5).
- [x] **6. Taller.** [PR de la fase 6](https://github.com/nshh1dev/itera/pull/34).
  Las ayudas se separan de las herramientas de práctica. La barra del editor
  reúne las opciones y las secciones permanecen al alcance en móvil. Pasaron
  662 pruebas locales y [31 recorridos por modo de Docker](browser-interaction.md#taller-de-la-fase-6),
  incluidos proyectos multarchivo, conflictos de borradores y recuperación del
  envío al salir del repaso.
- [x] **7. Mantenimiento.** [PR de la fase 7](https://github.com/nshh1dev/itera/pull/35).
  Se retiraron `@fontsource/geist`, Nunito cursiva y código sin uso. El
  editor conserva Geist Mono. Se actualizaron las guías de práctica y fuentes.
  La mediana del [recorrido local de archivos](optimization.md#seguimiento-de-archivos-en-la-fase-7)
  bajó de 140,4 a 42,7 ms. Pasaron 663 pruebas locales y la compilación.
  Quedó fuera la sincronización con un contenedor activo.
- [x] **L0. Alinear la planificación.** [PR de L0](https://github.com/nshh1dev/itera/pull/37).
  Se documentaron el mapa de habilidades, el piloto, la evaluación y la transición
  entre catálogos. Pasaron `check:docs` y la revisión de requisitos de los 49
  bloques. La validación con principiantes sigue pendiente.
- [ ] **L1. Revisar el piloto.** Redactar las diez fichas iniciales y comprobar
  qué decisiones se practican antes de retirar cada ayuda en los bloques B03–B08
  y C06–C07.
- [ ] **L2. Preparar la transición.** Probar con datos ficticios que los borradores
  parciales no alteran la práctica publicada y que una colisión local detiene
  la sustitución sin perder trabajo.
- [ ] **8. Entender el resultado.** Usar errores del piloto como ejemplos.
  Mostrar junto al resumen si se ha editado
  el código desde el último intento, incluso con una salida larga. Si fallan
  varios ejemplos, destacar la primera diferencia visible. Si solo fallan
  pruebas ocultas, orientar a revisar las condiciones del enunciado sin
  revelar datos ni adivinar la causa. Distinguir estos casos de un error
  de Python, un concepto pendiente o una ejecución interrumpida.
- [ ] **9. Corregir y volver a probar.** Facilitar el regreso desde Resultados
  al código con teclado y en móvil. Comprobar en ambos editores que se conservan
  el archivo activo, la posición del cursor y el borrador al consultar una
  pista y volver. Evitar duplicar controles que ya están al alcance.
- [ ] **L3. Desde cero.** Practicar decisiones y límites hasta poder resolver
  el proyecto de la sala de lectura y trasladar la regla a otra situación.
- [ ] **L4. Construye tus bases.** Practicar repetición, secuencias y cambios
  de estado hasta resolver el recorrido del ascensor.
- [ ] **L5. Conecta las ideas.** Separar responsabilidades, coordinar estados
  y recuperar datos antes de combinarlos en el proyecto de la ludoteca.
- [ ] **L6. Ve un paso más allá.** Comparar estrategias, justificar descartes
  y elegir un método para cada pregunta de la expedición de rescate.
- [ ] **L7. Integrar el catálogo.** Verificar el recorrido completo, la instalación
  limpia, la actualización y el archivo con datos de prueba.
- [ ] **10. Continuar o repasar.** Con el orden nuevo, revisar el paso del taller a Inicio, Rutas
  y Progreso al terminar un ejercicio o un módulo. Distinguir el siguiente
  paso de la ruta de un repaso opcional. Comprobar que, tras repasar un
  ejercicio resuelto, se puede retomar el pendiente con su borrador intacto.
  Distinguir el cierre del tramo principal de la profundización opcional.
  Repetir la aceptación de las fases 8 y 9 con el contenido definitivo.
- [ ] **L8. Activar y comprobar.** Con autorización para la instalación concreta,
  respaldo y validación completa en Piston, activar el nuevo recorrido y comprobar
  el [archivo del catálogo anterior](plan-logica-programacion.md#10-sustitución-y-archivo-sin-pérdida-de-trabajo).

## Experiencia que queremos conseguir

| Pantalla | Acción principal y comportamiento esperado |
| --- | --- |
| Portada | Sin sesión, «Empezar a aprender» abre el primer ejercicio publicado de la ruta Desde cero según el orden del catálogo. «Explorar ejercicios» lleva a la práctica libre. Si falta contenido, explicar su disponibilidad y ofrecer una salida válida. Con sesión, «Continuar» lleva a Inicio. |
| Inicio | Destacar «Continuar» cuando haya un ejercicio pendiente, junto al objetivo de la sesión y el avance de la ruta. Distinguir un catálogo vacío de uno completado. |
| Rutas | Mostrar las cuatro rutas, abrir el módulo activo y permitir saltar a otros temas. El diagnóstico seguirá siendo opcional. |
| Ejercicios | Mantener la búsqueda que ignora acentos, los filtros, el orden y la paginación al explorar el catálogo. |
| Taller | Permitir explorar y escribir como invitado. Avisar antes de escribir que hace falta una cuenta para ejecutar código real y guardar el progreso. Tras el acceso, recuperar el borrador y permitir comparar copias si hay conflicto. |
| Progreso | Priorizar avance y repasos. Dejar disponibles el diario, las notas, las habilidades, el historial y los archivos bajo demanda. |
| Configuración y administración | Agrupar cuenta, aprendizaje y preferencias. Mantener las herramientas editoriales separadas del recorrido del estudiante y restringidas a administradores. |

La separación de aprendizaje guiado y práctica libre se inspira en
[futurecoder](https://futurecoder.io/). [CodingBat](https://codingbat.com/help.html)
ofrece un ejemplo de continuidad al crear una cuenta. Para las primeras
actividades tomamos como referencia la secuencia de explicación y ejercicio de
[LearnPython](https://www.learnpython.org/es/Hello,%20World!), la recuperación
local del editor de [Programiz](https://www.programiz.com/python-programming/online-compiler/)
y la organización por temas de [W3Schools](https://www.w3schools.com/python/python_exercises.asp).

## Condiciones de entrega

- Seguir la [guía de verificación](verification.md) y especificar qué se ejecutó,
  qué falló y qué quedó pendiente. En cambios de interfaz revisar ambos temas,
  móvil, teclado, foco, movimiento reducido y [zoom real al 200 %](browser-interaction.md).
- Conservar la [continuidad de práctica](learning-experience.md), los borradores
  recuperables, el control de revisiones y los envíos idempotentes. Solo superar
  la comprobación completa concede progreso. Esto registra práctica realizada
  sin certificar dominio.
- Preservar el aislamiento por cuenta y lenguaje, los casos ocultos y los
  límites de ejecución. La [medición de Piston](runner-timing.md) cubre el
  ejecutor y deja fuera la navegación, PostgreSQL y la saturación.
- Mantener separadas la preparación, revisión y [activación del currículo](recorrido-python.md).
  Conservar los borradores editoriales y actualizar el contenido sin resetear
  bases de datos. Las bases nativa y de [Docker](docker.md) son independientes.
- La [validación con principiantes](beginner-validation.md) sigue aplazada
  hasta coordinar participantes. No hay resultados de sesiones reales.
