# Itera · Plan de lógica de programación y práctica continua

**Plan unificado · 20 de diciembre de 2026 · Revisión 37**

**Itera enseña lógica de programación.** Las cuatro rutas usan Python para resolver problemas paso a paso. Con «Un reto más» se puede seguir practicando lo aprendido durante el recorrido y después de terminarlo.

**Estado del plan.** E5 cierra las entregas previstas de [«Un reto más»](#98-modalidades-y-seguimiento). Queda pendiente [observar la experiencia con principiantes](beginner-validation.md).

**Guía de lectura**

- [Qué se está haciendo y en qué orden](#orden-de-entrega) · [Qué se ha completado](#12-entregas-completadas).
- [Decisiones de producto](#1-decisión-y-criterio-de-éxito) · [Problemas detectados](#2-qué-justifica-el-cambio) · [Método de aprendizaje](#3-cómo-se-aprende-en-itera).
- [Cuatro rutas y 49 bloques](#4-mapa-de-aprendizaje) · [Primeros diez retos](#5-primer-lote-piloto-los-primeros-diez-retos) · [Ejemplos](#6-ejemplos-de-progresión) · [Proyectos](#7-proyectos-que-comprueban-una-idea).
- [Cómo redactar y evaluar](#8-contrato-de-autoría-y-evaluación) · [Un reto más](#9-un-reto-más) · [Sustitución y archivo](#10-sustitución-y-archivo-sin-pérdida-de-trabajo) · [Verificación](#11-verificación-y-límites).

## Orden de entrega

Los números identifican mejoras del taller y la navegación, **L** el aprendizaje guiado y **E** el entrenamiento. El [registro de entregas](#12-entregas-completadas) conserva el orden, las PR, los resultados y los límites. Cada entrega va en una rama corta y una PR en español. Dividir los lotes grandes por habilidades consecutivas y revisar la transición entre lotes.

**Dependencias.** El diseño del entrenamiento entra en L1 para evitar rehacer ejercicios después. El motor se implementa en E1–E5, una vez disponible el nuevo catálogo. A partir de E1 se puede entrenar desde los primeros bloques; la fecha de entrega del motor no es un requisito de nivel para el alumno. Las fases 8 y 9 utilizan el piloto sin esperar a las cuatro rutas. La 10 necesita el orden definitivo y E1 vuelve a comprobar esos recorridos con la nueva acción disponible.

## 1. Decisión y criterio de éxito

El alumno empieza sin experiencia y debería acabar pudiendo enfrentarse a un problema que nunca vio, elegir qué datos necesita, proponer una secuencia de pasos, detectar un fallo y defender su solución con ejemplos.

Decisiones acordadas:

- Rediseñar desde una hoja en blanco todos los ejercicios, su orden, teoría, ejemplos, plantillas, pistas y evaluación. Sustituir los 224 anteriores en la práctica y archivarlos con sus versiones e historial. Cada reto nuevo empieza pendiente.
- Mantener las cuatro rutas y el acceso libre. Las tres primeras llevan a construir programas pequeños con autonomía. La cuarta, de profundización opcional, enseña a comparar estrategias algorítmicas.
- Diseñar para personas que aún no conocen vocabulario técnico ni inglés. Usar situaciones concretas, sesiones cortas y explicaciones en español.
- Permitir que cada persona elija entre seguir aprendiendo, buscar un ejercicio concreto o abrir **Un reto más**. La selección es automática, con ajuste puntual de dificultad para el siguiente problema.
- Mantener la [instalación local](local-setup.md) y los dos modos de [Docker](docker.md), desarrollo y compilado. La interfaz en español sigue la identidad [Atlas](DESIGN.md). En el taller, el código tiene prioridad y las herramientas secundarias se abren cuando hacen falta.
- Usar la arquitectura actual como punto de partida. Evitar duplicaciones, dependencias nuevas, migraciones y reorganizaciones generales sin acuerdo previo. Antes de retirar una función, revisar qué problema resuelve, qué se perdería y su coste de mantenimiento. Mantener el aislamiento de los datos personales y la ejecución local.

**Prueba de diseño:** si quitamos el nombre de la instrucción de Python del título, ¿sigue quedando una decisión interesante para el alumno? «Usa `append`» se convierte en «Conserva en orden los pedidos aceptados». «Usa un diccionario» se convierte en «¿Qué necesitas recordar cuando vuelve a aparecer un equipo?».

**Prueba de aprendizaje propuesta:** ante una situación nueva, la persona puede contar qué entra y qué debe salir, resolver un caso a mano, explicar qué recuerda en cada paso, implementar la regla y encontrar un caso que contradiga un error plausible. La aplicación puede comprobar resultados y, en E4.3, una respuesta previa a la ejecución. La explicación y la independencia requieren observación. No hay todavía sesiones con principiantes que demuestren el efecto de este diseño.

### La experiencia completa

| Lugar | Comportamiento esperado |
| --- | --- |
| Portada | Sin sesión, «Empezar a aprender» abre el primer ejercicio publicado de Desde cero. «Explorar ejercicios» permite buscar libremente. Si falta contenido, explicar la situación y ofrecer una salida válida. Con sesión, «Continuar» lleva a Inicio. |
| Inicio | Priorizar el pendiente de la ruta, su objetivo y avance. Distinguir catálogo vacío de recorrido terminado. Cuando haya material compatible, «Un reto más» permite entrenar sin abandonar la ruta. |
| Rutas | Mostrar las cuatro rutas y el módulo activo. Permitir saltar, volver y usar un diagnóstico opcional. El entrenamiento no es una quinta ruta ni un requisito para completar las demás. |
| Ejercicios | Conservar búsqueda sin distinguir acentos, orden, filtros y paginación. Elegir manualmente un tema sigue siendo posible aquí. Las variantes generadas no llenan el catálogo de duplicados. |
| Taller | Permitir explorar y escribir como invitado. Avisar antes de escribir de que hace falta una cuenta para ejecutar y guardar progreso. Recuperar borradores y comparar copias tras el acceso. Distinguir el contexto de ruta, práctica libre, repaso o entrenamiento. |
| Progreso | Priorizar avance y repasos. Conservar diario de actividad, notas, habilidades, historial y archivos bajo demanda. Mostrar la práctica adicional separada de la finalización curricular. |
| Configuración y administración | Mantener cuenta, aprendizaje y preferencias accesibles. Las herramientas editoriales permanecen restringidas a administradores. El entrenamiento se abre directamente desde la práctica. |

Referencias de interfaz que orientaron las fases previas: [futurecoder](https://futurecoder.io/) para separar ruta y práctica libre, [CodingBat](https://codingbat.com/help.html) para la continuidad al registrarse, [LearnPython](https://www.learnpython.org/es/Hello,%20World!) para los primeros ejemplos, [Programiz](https://www.programiz.com/python-programming/online-compiler/) para recuperar el editor y [W3Schools](https://www.w3schools.com/python/python_exercises.asp) para organizar temas. Los ejercicios de Itera son originales.

## 2. Qué justifica el cambio

Se revisaron el orden de los 57 módulos, las modalidades del catálogo compuesto de 224 pasos y una muestra de transiciones con sus enunciados, plantillas, teoría y pistas. La validación estructural actual pasa. La autoría de un ejercicio no es un criterio de calidad.

| Situación observada | Decisión para el nuevo recorrido |
| --- | --- |
| En Iniciación hay 28 guiadas, 1 práctica y 3 integraciones. La etiqueta por sí sola no mide dificultad, pero hay poco espacio explícito entre completar y combinar. | Introducir práctica autónoma breve desde el primer bloque y volver a la misma idea en otro contexto. |
| En 22–26 se pasa de imprimir a devolver. En 25 la plantilla consulta dos claves; en 30 y 32 ya hay que usarlas con el apoyo del enunciado. La práctica específica de fichas llega en 68–72. | Al cambiar la forma de entregar el resultado, repetir una regla conocida y mantener un único dato sencillo. Enseñar a leer campos antes de pedir que se seleccionen. |
| En 40 (`logica-uno-n`) se corrige el `0` de un bucle preparado con `range`, lista y `append`. En 41 (`logica-cuenta-atras`) solo queda la firma y un retorno provisional. Hay que construir, retroceder y decidir si se incluye el cero. | Practicar repetición, avance, construcción del resultado y extremo incluido por separado. Véase B02–B08 y el ejemplo del apartado 6. |
| En 105 (`logica-gastos-registro`) ya se exigen varios subtotales y un total general dentro de un proyecto. La teoría lo anticipa, pero el conteo guiado por clave de 115 (`logica-frecuencias`) llega después. | Pasar de un contador a dos conocidos, después a una cantidad variable de contadores, luego a subtotales y solo después a un proyecto. |
| En 148 hay que preservar registros interiores. El concepto de copia figura en la teoría anterior, pero la práctica dedicada de copia de filas llega en 177. | Hacer observable la diferencia entre compartir y copiar antes de incorporar esa dificultad a una segunda tarea. |
| Cada una de las 36 actividades avanzadas es práctica o integración. Al empezar una estrategia nueva también puede hacer falta guía. | Volver a ofrecer un ejemplo trabajado y una tarea acotada al estrenar una forma de razonar, incluso al final. |

Fuentes de contraste: [progresión de Python](progresion-python.md), [auditoría de lógica](auditoria-logica-python.md), `prisma/python-content.ts` (resultado final de `pythonCatalog`), `src/lib/python-curriculum.ts` y `src/lib/python-module-theory.ts`. Son observaciones editoriales, no una medición del alumnado. Las rutas de archivos citadas son relativas a la raíz de `itera`.

## 3. Cómo se aprende en Itera

### Cinco preguntas que se repiten durante todo el recorrido

1. **¿Qué me piden?** Distinguir los datos que pueden cambiar, las reglas fijas y la respuesta. Poder descartar un dato irrelevante.
2. **¿Qué pasaría en un ejemplo pequeño?** Resolverlo a mano antes de programar. Buscar el ejemplo más pequeño en el que haya que decidir.
3. **¿Qué necesito recordar?** Dar nombre al estado. Distinguir lo que había antes, lo que llega ahora y lo que queda después.
4. **¿Cómo lo divido en pasos?** Elegir qué va primero, qué se repite, qué se decide y por qué se termina.
5. **¿Cómo podría estar equivocado?** Contrastar dos casos, encontrar el primer punto de desacuerdo, corregir y volver a probar.

Al principio se formula una sola pregunta por actividad. Al final quedan como recurso voluntario. Se usan en enunciados, ejemplos, pistas y cierres existentes, sin convertirlas en un formulario.

### Ritmo de un bloque

| Momento | Trabajo de la persona | Qué aporta Itera |
| --- | --- | --- |
| Entender | Seguir un caso resuelto y anticipar un cambio. | Explicación corta, un ejemplo distinto del reto y una pregunta concreta. Puede ser la introducción del ejercicio. |
| Completar | Decidir una operación, una condición o un cambio de estado. | Plantilla ejecutable con la mecánica secundaria preparada. |
| Corregir | Encontrar la primera diferencia y el supuesto que la explica. | Programa con un error lógico intencional y un contraste visible que lo descubre. |
| Construir | Resolver una variante conocida con menos apoyo. | Solo los elementos técnicos que todavía no se haya enseñado a escribir. |
| Transferir | Reconocer la misma idea bajo otra apariencia y distinguirla de una idea parecida. | Problema que no nombra la técnica. Se recupera también después de uno o más bloques. |

Estos momentos no obligan a crear cinco pantallas o cinco ejercicios por tema. Un ejemplo puede vivir en la explicación. Una práctica de corrección puede servir de repaso. En los aprendizajes difíciles se añaden pasos intermedios. En los simples se fusionan los que no aporten decisiones diferentes.

### Reglas contra los saltos bruscos

- **Una novedad de razonamiento por paso de enseñanza.** Si cambia el tipo de entrada, la forma de responder, la notación o el entorno, mantener conocido el problema lógico. Si se estrena la lógica, preparar la mecánica.
- **Retirar una ayuda cada vez.** Primero se ve una decisión, luego se completa, después se escribe. No retirar a la vez el recorrido, la inicialización y la condición de parada. Mantener disponibles las pistas voluntarias.
- **Ver no equivale a saber construir.** Para cada habilidad registrar dónde se explica, dónde la suministra la plantilla, dónde se practica y dónde se exige por primera vez sin ese apoyo. Solo un ejercicio anterior que haya dejado tomar la decisión sirve de antecedente autónomo.
- **Alternar problema y contraste.** Incluir pares donde una palabra cambie la solución: «al menos»/«más de», «cuántos»/«cuánto suman», «primero»/«mejor», «saltar»/«terminar», «ocupa una plaza»/«se acepta el grupo entero».
- **Recuperar sin repetir por repetir.** Al abrir un bloque recuperar una idea anterior necesaria. Al cerrarlo proponer una situación nueva. Más adelante intercalar un caso en el que aplicar mecánicamente la regla anterior falle.
- **Integrar solo lo ensayado.** Antes de un proyecto debe existir una práctica autónoma de cada parte y un puente para la primera combinación difícil. No estrenar archivos, estructura de datos y reglas de negocio en el mismo hito.
- **No exigir saber matemáticas ocultas.** Dar en lenguaje común la regla de dominio y un ejemplo cuando proceda. No convertir un fallo de vocabulario, formato o cálculo especializado en una prueba de lógica.
- **No inflar el catálogo.** Si dos ejercicios se resuelven cambiando solo nombres o constantes, justificar qué confusión distinta despejan o retirar uno. No hay cuota de 224 pasos ni de 57 módulos.

## 4. Mapa de aprendizaje

El mapa propone **49 bloques de razonamiento**: 11 en A, 12 en B, 12 en C y 14 en D. Cada fila representa una capacidad y una secuencia propuesta de retos, no una obligación de crear un módulo por fila. Las flechas indican orden dentro de la fila. La columna «Recupera» recoge apoyos directos importantes; antes de escribir cada lote se concretan los requisitos por ejercicio, incluyendo los de representación. Cada fila cierra con una pregunta que debería poder responderse sin copiar.

### Cuánta práctica preparar

| Tramo | Bloques | Estimación inicial de ejercicios de ruta | Qué justifica ampliar o recortar |
| --- | ---: | ---: | --- |
| A · Entender y decidir | 11 | 60–80 | Separar cada nueva representación de la decisión que se enseña y dar oportunidades tempranas de escribir sin ayuda. |
| B · Repetir y recordar | 12 | 80–110 | Ensayar por separado estado inicial, avance, parada, orden y extremos. |
| C · Coordinar reglas | 12 | 90–120 | Resolver cada responsabilidad, la interacción entre ellas y los errores que solo aparecen al combinarlas. |
| D · Elegir estrategias | 14 | 100–140 | Contrastar soluciones sencillas con alternativas, límites y contraejemplos. |
| **Total orientativo** | **49** | **330–450** | Ajustar con el piloto, la revisión de transiciones y, cuando sea posible, la observación de principiantes. |

Es una estimación de trabajo editorial, no un mínimo de publicación. Los diez retos de A01–A03 están incluidos. Un bloque breve puede necesitar solo tres ejercicios y uno difícil, más de diez. Antes de cerrar un lote, buscar las habilidades sin práctica autónoma, los pasos con varias novedades y las repeticiones que no cambian la decisión. Las variantes de entrenamiento quedan fuera del recuento y del porcentaje de ruta.

### A · Desde cero — Entender y decidir

**Entrada:** ninguna experiencia. **Salida:** interpretar una consigna breve, seguir cambios de estado y resolver una decisión con sus límites. Usar programas pequeños, inicialmente con datos preparados. Mostrar cómo se obtiene una entrada por separado; la lectura y las conversiones pueden venir resueltas mientras se practica otra idea.

| Bloque | Recupera | Secuencia de situaciones | Comprobación de salida |
| --- | --- | --- | --- |
| A01 · Una instrucción después de otra | — | Señales de salida → reparar un orden invertido → construir una secuencia corta. | ¿Cuál es la primera línea que cambia si intercambio dos órdenes? |
| A02 · Un mensaje o un cálculo | A01 | Mostrar una etiqueta → distinguir una cuenta de su escritura literal → combinar etiqueta y resultado. | ¿Cuándo debería aparecer `2 + 3` y cuándo `5`? |
| A03 · Dar nombre a un dato | A02 | Leer una cantidad ya guardada → guardarla y reutilizarla → elegir el dato correcto entre dos → transferirlo a otro contexto. | Si cambia un dato, ¿qué salidas deben cambiar con él? |
| A04 · Antes y después | A03 | Reemplazar un valor → sumar o restar al valor anterior → conservar el dato inicial → detectar una sobrescritura. | ¿En qué instrucción se perdió la información? |
| A05 · Resolver para datos distintos | A03, A04 | Cambiar un valor de prueba → recibirlo desde fuera → distinguir número y texto → aplicar una regla a dos entradas en orden. | ¿Por qué una respuesta fija acierta un ejemplo y falla otro? |
| A06 · Dividir un cálculo en pasos | A04, A05 | Identificar cantidades útiles → pasar de grupos iguales a multiplicación → calcular un subtotal → aplicar una regla una sola vez → detectar cuándo importa agrupar. | ¿Qué representa cada resultado intermedio? |
| A07 · Preguntas de sí o no | A05, A06 | Igualdad → comparar dos cantidades → superar frente a alcanzar → inventar el dato que separa las reglas. | ¿Qué pasa justo por debajo, en el límite y justo por encima? |
| A08 · Elegir entre dos acciones | A04, A07 | Seguir una rama → completar la alternativa → corregir una frontera → elegir entre cambiar un valor o conservarlo. | ¿Qué dato hace cambiar de camino? |
| A09 · Cubrir todos los casos | A08 | Tres zonas → revisar un hueco → corregir una rama que tapa otra → clasificar sin solapes. | ¿Existe una entrada para cada respuesta? |
| A10 · Combinar condiciones | A07, A09 | Cumplir ambos requisitos → bastar uno → negar una regla → resolver una excepción prioritaria → rechazar una operación sin alterar el valor anterior. | ¿Cuál es el caso mínimo que diferencia «y» de «o»? |
| A11 · Proyecto 1: sala de lectura | A06, A08, A09, A10 | Calcular plazas disponibles → aceptar un grupo completo o hacerlo esperar → informar si se llena la sala. | ¿Por qué rechazar al grupo no cambia las plazas? |

**Transferencia de A:** una carga solo se admite completa si no supera la capacidad restante. El enunciado pide el espacio que queda, no el mensaje de la sala. La persona debe elegir qué calcular y qué conservar.

### B · Construye tus bases — Repetir y recordar

**Entrada:** una regla sobre uno o dos datos, con condiciones. **Salida:** recorrer una secuencia, elegir qué debe cambiar y demostrar con una traza por qué termina y qué devuelve. Empezar con un dato sencillo, luego listas de números que ya proporciona Itera.

| Bloque | Recupera | Secuencia de situaciones | Comprobación de salida |
| --- | --- | --- | --- |
| B01 · Entregar una respuesta reutilizable | A06, A08 | Mostrar un resultado conocido de un solo dato → ver quién lo recibe → cambiar solo el retorno → arreglar una función que muestra pero no entrega → devolver por cuenta propia. | ¿Qué recibe quien pidió el cálculo? |
| B02 · Repetir una cantidad conocida | A04, B01 | Tres actualizaciones escritas → seguir tres vueltas preparadas → cambiar el número de vueltas → incluir cero vueltas. | ¿Qué vale el estado antes de la primera vuelta? |
| B03 · Repetir hasta que algo ocurra | A07, B02 | Verificar antes de actuar → hacer avanzar el estado → detenerse al llegar → reparar un avance incorrecto → escribir un recorrido descendente sencillo. | ¿Qué se acerca al final y qué pasa si ya empezó allí? |
| B04 · Varios datos en orden | B01, A07 | Leer una secuencia corta → distinguir valor y posición → consultar una posición válida → tratar el vacío antes de acceder. | ¿Pueden coincidir los valores y diferir las posiciones? |
| B05 · Resumir con un total | B02, B04 | Recorrer los datos recibidos → completar una suma → explicar un total parcial → generalizar a vacío, repetidos y negativos. | Tras procesar tres datos, ¿qué representa el total? |
| B06 · Contar o sumar según una regla | A08, B05 | Contar todos → contar solo los que pasan → sumar solo sus importes → elegir entre ambas preguntas. | ¿Qué ejemplo hace que el conteo difiera de la suma? |
| B07 · Construir una secuencia | B04, B05, B06 | Añadir un valor → conservar el orden → transformar cada dato → seleccionar algunos → distinguir omitir de terminar. | ¿Cuántos resultados puede producir cada entrada? |
| B08 · Controlar los extremos | B03, B07 | Registrar estados que descienden → decidir si se registra el último → producir una secuencia sin plantilla de bucle → invertir el contexto. | ¿Qué devuelve el caso inicial cero y por qué? |
| B09 · Encontrar o elegir | B04, B06, B07 | Detectar si existe → buscar la primera posición → manejar ausencia → mantener el mejor candidato → decidir empates. | ¿Cuándo puedo detenerme y cuándo falta mirar el resto? |
| B10 · Recordar algo de la vuelta anterior | B05, B06, B09 | Comparar vecinos → detectar un cambio → contar entradas en una zona → reiniciar una racha → conservar la más larga. | ¿Cuál es la diferencia entre contar lecturas y contar episodios? |
| B11 · Aceptar o rechazar un cambio | A11, B05, B06, B07 | Proponer el estado siguiente → descartar un cambio inválido → seguir con el próximo → contar rechazos → reconstruir el historial. | ¿Cuál es el primer paso en que dos historiales se separan? |
| B12 · Proyecto 2: el ascensor | B06, B07, B11 | Calcular el piso final → contar órdenes rechazadas → entregar el piso tras cada orden, incluidas las rechazadas. | ¿Por qué sumar todos los desplazamientos al principio no basta? |

**Transferencia de B:** dados los niveles de un depósito, identificar el primer episodio de nivel bajo y contar cuántos episodios hubo. Antes se practican por separado «encontrar el primero» y «contar comienzos». Si se piden ambos resultados juntos se proporciona primero el formato de salida.

### C · Conecta las ideas — Descomponer y coordinar reglas

**Entrada:** recorrer, decidir y mantener estado. **Salida:** diseñar varias reglas que colaboran, comprobar cada parte y construir un programa pequeño cuyos datos conservan su significado aunque haya rechazos.

| Bloque | Recupera | Secuencia de situaciones | Comprobación de salida |
| --- | --- | --- | --- |
| C01 · Separar responsabilidades | B01, B11 | Señalar una regla repetida → llamar una auxiliar preparada → completar una auxiliar → escribirla → conectar dos resultados. | ¿Qué necesita recibir cada parte y qué promete devolver? |
| C02 · Separar llamadas y probar hipótesis | A04, C01 | Seguir dos llamadas → localizar estado arrastrado → elegir un caso que falle → reducirlo → conservar una comprobación de regresión. | ¿Por qué la segunda llamada no debería depender de la primera? |
| C03 · Interpretar textos como secuencias | B04, B07, B10 | Recorrer símbolos → reconocer separadores → formar una palabra → contar grupos con separadores repetidos. | ¿Qué ocurre si no hay separador final? |
| C04 · Leer y construir fichas | B01, C01 | Un campo preparado → elegir el campo → construir una ficha → distinguir ausencia de cero → recorrer fichas. | ¿Cuándo significa «sin información» algo distinto de cero? |
| C05 · Recordar presencia | B09, C03 | Buscar repetidos comparando → recordar qué apareció → distinguir primera aparición de repetición → conservar el orden pedido. | ¿Qué información pierde quien solo recuerda los valores distintos? |
| C06 · Un contador para cada grupo | B06, C04, C05 | Dos contadores conocidos → acceder mediante una clave variable → inicializar una clave nueva → volver a una anterior → contar grupos desconocidos. | ¿Por qué un segundo registro del mismo grupo no empieza de cero? |
| C07 · Repartir cantidades | C04, C06 | Contar fichas → acumular importes por clave → mantener un total y subtotales → verificar que concuerdan. | ¿Qué se rompe si un grupo aparece en posiciones separadas? |
| C08 · Compartir o conservar el original | A04, B07, C04 | Dos nombres para una lista → copia independiente → copia de una ficha → evidencia antes/después → modificar un nivel interior sin alterar el original. | ¿Qué parte debe copiarse y qué parte se puede compartir? |
| C09 · Coordinar varios estados | B11, C06, C07, C08 | Mantener estado por identificador → comprobar la situación previa → validar una transición → rechazar sin cambiar → procesar eventos intercalados. | ¿Se puede aplicar dos veces la misma orden sin cambiar el resultado? |
| C10 · Seguir una regla entre archivos | C01, C02 | Seguir una llamada en un archivo → trasladar una regla ya resuelta → aislar el origen de un fallo → probar sin duplicar la regla. | ¿Dónde corregirías la decisión si se usa desde dos sitios? |
| C11 · Recordar entre ejecuciones | C04, C08, C10 | Distinguir estado inicial y recuperado → leer un recurso preparado → guardar un cambio → volver a abrirlo → comprobarlo en otro proceso. | ¿Qué prueba distingue guardar de recordar solo en memoria? |
| C12 · Proyecto 3: la ludoteca | C02, C09, C10, C11 | Resolver un préstamo → procesar devoluciones y rechazos → intercalar juegos → separar reglas y almacenamiento → recuperar el estado y probar una regresión. | ¿Qué secuencia breve haría desaparecer un préstamo por error? |

**Transferencia de C:** definir con palabras el estado mínimo de un sistema de reservas de herramientas y escribir una regla para cancelar sin afectar reservas ajenas. Contrastar una orden válida, una repetida y otra para una herramienta distinta. No dar la estructura de solución en el título.

### D · Ve un paso más allá — Elegir y justificar estrategias (opcional)

**Entrada:** modelar estados, organizar soluciones y defender sus casos límite. **Salida:** comparar una solución simple y una alternativa, justificar qué candidatos se pueden descartar y reconocer cuándo un método deja de servir. Empezar cada familia con un ejemplo diminuto a mano. Introducir las palabras técnicas después de la intuición.

| Bloque | Recupera | Secuencia de situaciones | Comprobación de salida |
| --- | --- | --- | --- |
| D01 · Comparar trabajo | B05, B09, C05 | Contar revisiones → seguir dos recorridos anidados → construir todas las parejas de dos grupos pequeños → contrastar una búsqueda repetida con recordar lo visto → comparar trabajo y memoria al crecer la entrada. | ¿Qué se repite y qué se puede guardar? |
| D02 · Aprovechar el orden | B04, B09, D01 | Mantener una parte ordenada → insertar sin perder elementos → mezclar dos secuencias → respetar empates. | ¿Qué parte ya está resuelta después de cada paso? |
| D03 · Descartar sin perder la respuesta | B03, D02 | Delimitar candidatos → calcular el centro con división entera explicada → eliminar una mitad → resolver ausencia y extremos → buscar la primera coincidencia. | ¿Qué dato garantiza que la mitad descartada no contiene la respuesta buscada? |
| D04 · Evitar recalcular tramos | B05, B10, D01 | Sumar de nuevo → guardar sumas hasta una posición → restar un tramo → deslizar un tramo fijo → razonar cuándo es seguro mover un extremo. | ¿Qué supuesto falla al admitir números negativos en una ventana de suma variable? |
| D05 · Elegir qué atender primero | B07, B11 | Deshacer la última acción → atender por llegada → contrastar pila y cola → seguir elementos pendientes. | ¿Qué cambia si se invierte el orden de atención? |
| D06 · Reducir un problema a otro menor | B03, C01, C02, D05 | Resolver el caso más pequeño → seguir llamadas pendientes → devolver en sentido inverso → construir una solución recursiva → detectar falta de reducción. | ¿Qué disminuye en cada llamada y qué queda pendiente? |
| D07 · Trabajar con jerarquías | C04, C08, D05, D06 | Leer un nodo y sus hijos → tratar ausencia → contar descendientes → comparar alturas → recorrer por niveles. | ¿Cuándo interesa terminar una rama y cuándo completar un nivel? |
| D08 · Moverse en una cuadrícula | B04, C08, D01 | Localizar fila y columna → separar límites → recorrer celdas → enumerar vecinos → marcar una visita sin alterar el original. | ¿Qué caso rectangular descubre que se confundieron las dimensiones? |
| D09 · Conectar y visitar | C05, C06, D05, D08 | Registrar vecinos por clave → explorar desde un origen → no repetir visitas → distinguir zonas desconectadas → tratar conexiones con dirección. | ¿Por qué un ciclo no hace que el recorrido sea infinito? |
| D10 · Buscar un camino | D05, D09 | Medir distancias por capas → elegir el menor número de pasos → distinguir inaccesible de distancia cero → encontrar un contraejemplo cuando los pasos cuestan distinto. | ¿Qué supuesto permite aceptar la primera distancia encontrada? |
| D11 · Elegir ahora o esperar | B09, D02 | Ensayar una elección local → construir un contraejemplo → ordenar intervalos por cierre → defender cuándo la elección deja sitio a más opciones. | ¿Basta con elegir siempre lo que empieza antes? |
| D12 · Explorar y deshacer | C08, D06, D11 | Dibujar decisiones posibles → probar una opción → restaurar el estado antes de otra → descartar solo ramas imposibles. | ¿Qué dato quedaría contaminado si se olvida deshacer? |
| D13 · Aprovechar subproblemas repetidos | C06, D06, D12 | Reconocer el mismo estado en dos ramas → guardar una respuesta → llenar una tabla sencilla → distinguir contar posibilidades de minimizar pasos. | ¿Qué información debe coincidir para reutilizar una respuesta? |
| D14 · Cierre: expedición de rescate | D08, D09, D10, D13 | Elegir qué destinos son alcanzables → encontrar el mínimo de movimientos uniformes → con movimientos solo a la derecha o abajo, contar rutas válidas → justificar el cambio de método. | ¿Por qué llegar una vez es suficiente para una pregunta y no para la otra? |

Antes de D14 practicar en D13 el paso de una tabla lineal a una cuadrícula pequeña con obstáculos y movimientos restringidos. No pedir contar caminos arbitrarios con ciclos. Si un bloque avanzado todavía exige dos ideas nuevas a la vez, dividirlo antes de redactar.

**Prioridad editorial:** aprender a elegir representaciones y estrategias. Expresiones condicionales compactas, comprensiones, `map`, `filter`, particularidades de parámetros predeterminados o formateo decimal se pueden mostrar como recursos de Python cuando aporten claridad. No son peldaños obligatorios para aprender lógica. Técnicas adicionales como montículos o caminos ponderados requieren su propio puente antes de entrar en el recorrido; no se presupone una réplica uno a uno del temario histórico.

## 5. Primer lote piloto: los primeros diez retos

**Predecir, modificar y construir.** Las [fichas de L1](../prisma/python-logic-pilot.ts) contienen los enunciados, teoría, plantillas, ejemplos, tres pistas por reto, explicación y pregunta de salida. Para revisar el primer intento con la teoría plegada, leer solo `task`, `starter` y los casos visibles. Hacer la predicción antes de ejecutar. Mostrar la explicación después de comparar el resultado con lo que se esperaba.

La matriz completa las fichas: cada fila indica qué práctica se recupera, qué apoyo cambia y cómo variar la pregunta. Los grados [1–3](#94-dificultad-automática-y-ajuste-puntual) describen el trabajo de esa versión. Los minutos son estimaciones. Las referencias de la edición piloto L1 y sus familias (versión 1) son locales, sin identidad de publicación.

| Paso | Decisión y apoyo | Prueba a mano y contraste | Variante o repaso |
| --- | --- | --- | --- |
| A01.1 | **Señales en el muelle · 1.** Se explica `print` y se ven dos órdenes. Localizar el aviso que falla. | `listo → volver`: el primer aviso sirve, el segundo debería ser `salir`. Invertirlos estropearía también el primero. | Primera toma de contacto, fuera del sorteo. Recuperar la lectura de arriba abajo en A01.2. |
| A01.2 | **Primero abre la puerta · 1.** Ya no sobra ninguna palabra. Corregir el orden de dos instrucciones dadas. | Con la puerta cerrada, `pasar` falla ya en el primer paso. `abrir → pasar` permite ambos. | V01: cambiar el requisito de la segunda acción. Si se pierde una línea, volver a A01.1. |
| A01.3 | **Cruzar el puente · 2.** Retirar las dos instrucciones. Se explica la nota `#`. | Puente levantado: `esperar → cruzar`. Si ya estuviera abajo, sobraría el primer aviso. | Escribir señales en otro contexto; recuperar el orden al construir A02.3. |
| A02.1 | **La cuenta en el cartel · 1.** Conservar la instrucción y distinguir un mensaje de una operación. | Sin comillas sale `5` y se pierde la pregunta. Con ellas se lee `2 + 3`. | Cambiar la cuenta manteniendo los signos. Contrastar con A02.2 y recuperar en V02. |
| A02.2 | **Reunir dos grupos · 1.** Se conserva la cuenta del cartel y cambia el objetivo. | Al reunir 2 y 3 hay 5 personas. El texto `2 + 3` deja el trabajo al lector. | Cambiar un grupo y predecir qué debe variar. Si se muestra el signo, volver a A02.1. |
| A02.3 | **Dos líneas para el recuento · 3.** Se retira el programa y se combinan la secuencia de A01.3 y la suma de A02.2. | `personas` y debajo `10`. Intercambiar 4 y 6 conserva el resultado; invertir las líneas no. | V02: sustituir la etiqueta por la cuenta. Repasar por separado el orden y el cálculo. |
| A03.1 | **Una cifra que puede cambiar · 1.** Itera deja la lectura hecha y explica el nombre. Reparar la consulta. | Con 7 y con 0, el aviso debe cambiar; la palabra `plazas` permanece igual. | Cambiar el valor sin tocar el código. Recuperar la diferencia entre texto y dato en A03.3. |
| A03.2 | **El mismo dato en dos paneles · 1.** Se retira la lectura automática. Reconstruir la línea que alimenta dos usos dados. | Una cantidad de 3 produce dos avisos de 3. Cambiarla a 1 debe cambiar ambos, no solo uno. | Variar un único origen. Retomar la escritura de nombres en A03.4 y el cambio de valor en A04. |
| A03.3 | **Cajas o botellas · 2.** Se mantienen las dos lecturas y se retira la instrucción de salida. Elegir un dato. | Con 2 cajas y 9 botellas interesan 2; con 5 y 1 interesan 5. Elegir siempre el menor falla. | Preguntar por el otro dato. Comparar con A03.4 y recuperar la selección en V03. |
| A03.4 | **Público de dos gradas · 3.** Los datos son fijos. Crear dos nombres como en A03.2 y usar sus valores en una suma conocida. | 8 y 5 aportan 13 personas. Si solo cambia la segunda grada a 6, el total pasa a 14. En A03.3 cambiaba un dato irrelevante. | V03: distinguir dos aportes de una capacidad. Pasar a lecturas propias solo en A05. |

**Alcance del juez.** Los programas fijos tienen un único ejemplo. En A01 y A02.1 se observa el texto y el orden, no una predicción ni el número de instrucciones. En A02.2, A02.3 y V02 se pide una suma calculada (`expression`); en A03.4 deben influir dos cantidades guardadas (`addition`). En A03.2 `variable` detecta dos literales, pero basta que una salida use una variable: comprobar a mano que ambas cambian juntas. Estas reglas se limitan a programas guiados. Los ejemplos de A03.1, A03.3 y V03 varían la entrada con la lectura ya preparada; acertarlos no demuestra saber escribir `int(input())`.

La [auditoría del piloto](../tests/python-pilot-audit.test.ts) contrasta el contrato editorial, dos soluciones, la plantilla y un error plausible por ficha, incluidas las muestras. Son fuentes de revisión separadas del instalador. Antes de publicar, revisar también el recorrido en el taller con la teoría plegada y observar qué decisión se puede explicar sin copiar el ejemplo.

### Ensayo de selección que acompaña a L1

Ensayo sobre fichas, sin selector. Distingue el repaso de pasos resueltos de las muestras de entrenamiento. Desde E1, cada reto del banco exige evidencia de cada antecedente de `requires`, incluida la propia decisión que se recupera. No cuentan las operaciones que ya daba la plantilla.

| Práctica ya realizada | Qué se puede pedir | Qué sería prematuro | Ejemplo de transferencia para E2 |
| --- | --- | --- | --- |
| Hasta A01.3 · Orden | Corregir A01.2 o escribir como en A01.3. | Hacer cuentas o pedir variables. | **V01:** detener antes de revisar. Comparte `invertir-par` con A01.2: marcar como repaso aunque cambie la historia. |
| Hasta A02.3 · Representación | Recuperar también el contraste del cartel y el cálculo. | Recibir datos del teclado por cuenta propia. | **V02:** mostrar `3 + 6` y debajo `9`. Cambia la función de la primera línea; calcular ambas pierde la pregunta. |
| Hasta A03.4 · Datos con nombre | Elegir los datos útiles y combinar dos aportes. | Actualizar un estado, usar una condición o procesar listas. | **V03:** entran 2 y 3 por puertas distintas. Con capacidad de 10 o de 20 siguen entrando 5. Las tres lecturas vienen dadas. |

**Salto de A01 a A03.** Con ambos bloques resueltos pero sin A02, ofrecer A03.3 para elegir un dato o V01 para ordenar. Descartar V02 y V03: falta la práctica de calcular una suma en A02.2, incluso si se resolvió A03.4 por separado. Con solo A03.4 no hay muestra compatible. «Más difícil» no elimina requisitos. Tras A01.3, si ya se está construyendo la secuencia y no hay otro grado superior compatible, ofrecer repaso o el siguiente paso de ruta.

### L3.1 · Antes y después, entradas y cálculos

Las [fichas A04–A06](../prisma/python-logic-calculations.ts) continúan A03.4. Identificadores locales, familias en versión 1 y tiempos estimados. La última columna indica cómo recuperar la decisión, no variantes ya generadas. Cambiar solo cifras o nombres cuenta como repaso.

| Paso | Decisión y apoyo | Prueba a mano y contraste | Variante o repaso |
| --- | --- | --- | --- |
| A04.1 | Distinguir un valor nuevo de un aporte. Las lecturas y los avisos vienen dados. | Pasar de la vía 3 a la 5 no lleva a la 8. También puede bajar. | Cambiar el orden de los avisos solo tras A04.4. |
| A04.2 | Reutilizar el valor anterior a la derecha de `=`. | Con 4 y 2 quedan 6; si no llega nadie siguen 4. | Contrastar con el reemplazo de A04.1. |
| A04.3 | Descontar una cantidad sin invertir los papeles. Se explica `-`. | De 7 se prestan 2: quedan 5. Prestar las 7 deja cero. | Recuperar con lectura propia en A05.4. |
| A04.4 | Reparar la copia tardía. Los dos avisos se dan al final. | De 5 a 8: informar 8 y 5, no dos veces 8. | Mover la copia solo si todavía está disponible el dato inicial. |
| A04.5 | Sin avisos preparados, reconstruir un cambio y conservar el origen. | De 9 se usan 4: quedan 5 y había 9. Sin uso coinciden. | Cambiar consumo por llegada con A04.2. Retomar en A08 al conservar el valor sin actuar. |
| A05.1 | Cambiar solo un dato de prueba y reparar una actualización fija. | Con 3 y dos más son 5; con 6 son 8. | Ensayo manual, fuera del sorteo. Recuperar el mismo cambio en A05.2. |
| A05.2 | Sustituir el dato local por una lectura numérica. Se mantiene la actualización. | Partir de 3 o 6 da 5 u 8 sin editar el programa. | Otra cantidad inicial; no exigir dos lecturas todavía. |
| A05.3 | Distinguir una etiqueta de una cantidad. | El código `007` debe conservar tres cifras, aunque `125` no revele el fallo. | Conservar otros códigos de ancho fijo. No pedir formato nuevo. |
| A05.4 | Escribir dos lecturas en orden para una resta conocida. | De 10 se ocupan 3 o 10: quedan 7 o 0. Invertirlos solo se nota en el primer caso. | Variar ocupación sin superar la capacidad. Retomar antes de A11. |
| A05.5 | Elegir la lectura de cada línea y construir ambos avisos. | Para `023` y 4, conservar `023` y entregar 6. Otro código no altera la cantidad. | Cambiar el orden de entrada manteniendo la salida solo con A05.3 y A05.4. |
| A06.1 | Descartar una parte ya incluida en un total. | Con 8 plazas y 5 viajeros quedan 3, viajen 2 o 4 menores. | Si el último dato solo cuenta adultos, recuperar la suma de A03.4 antes de descontar. |
| A06.2 | Pasar de grupos iguales a `*` con las lecturas dadas. | 3 grupos de 4 dan 12; uno solo da 4. | Variar el número de grupos, incluido cero. |
| A06.3 | Construir un subtotal y usarlo con unidades sueltas. | Dos cajas de 3 dan 6; con 4 sueltas hay 10. Sin cajas siguen las sueltas. | Quitar el primer aviso tras practicar el subtotal. |
| A06.4 | Corregir un cargo que se repite por unidad. | Un artículo de 5 más 2 cuesta 7. Tres cuestan 17, no 21. | Cambiar cargo por rebaja con A04.3 y sin importes negativos. |
| A06.5 | Distinguir lo que pertenece a cada grupo. Se explica la prioridad de `*`. | Dos mesas con 3 y 1 plazas cada una dan 8, no 7. Con una coinciden. | Alternar con A06.4: una plaza por mesa o una en toda la sala. |
| A06.6 | Reunir por grupo y descontar una vez sin receta. Solo se dan las lecturas. | Tres equipos de 2 y 1 necesitan 9 petos. Con 2 ya disponibles faltan 7. | Variar la reserva hasta cubrir todo. A07 podrá preguntar si alcanza antes de calcular lo que falta. |

| Decisión | Explicación | Con apoyo | Construcción propia | Recuperación |
| --- | --- | --- | --- | --- |
| Sustituir o actualizar | A04.1–2 | A04.2–3 | A04.5 | A05.1 recupera el aumento y A05.4 la resta. |
| Conservar un valor inicial | A04.4 | A04.4 | A04.5 | A08–A10 retomarán qué conservar al rechazar una acción. |
| Leer cantidades y códigos | A05.2–3 | A05.2–3 | A05.4 para dos cantidades, A05.5 para tipos distintos | A06 vuelve a dar las lecturas para aislar el cálculo. |
| Separar lo repetido de lo único | A06.2 | A06.3–5 | A06.6 | A07 podrá recuperar el subtotal con el cálculo preparado al estrenar comparaciones. |

**Límite de la evidencia.** El juez observa las salidas, no cómo se guardó una copia ni si se usaron paréntesis. En A05.1 comprueba una actualización (`update`), no el cambio manual de dato. Para un repaso exigir el paso resuelto y sus antecedentes: A04.5 no acredita lectura propia, A05.4 no acredita conservar ceros y A06.4 no basta para reagrupar en A06.6. Saltar una práctica no bloquea la ruta.

### L3.2 · Decisiones y límites

Las [fichas A07–A10](../prisma/python-logic-decisions.ts) mantienen las lecturas preparadas. Los tiempos son estimaciones y los identificadores locales; familias en versión 1. En A07 se ve el resultado de la pregunta. A08 usa esa respuesta para elegir una acción. A09 y A10 distinguen dos problemas: cubrir todas las situaciones y decidir qué regla manda si coinciden varias.

| Paso | Decisión y apoyo | Contraste a mano | Recuperación o variante |
| --- | --- | --- | --- |
| A07.1 | Leer `True` y `False`; distinguir `==` de guardar con `=`. | Solo 6 completa exactamente la caja; 5 y 7 no. | Cambiar la cantidad exacta, no pedir todavía un intervalo. |
| A07.2 | Comparar dos datos con `>` en la dirección correcta. | 4 supera a 3, no a 4 ni a 5. | Invertir la pregunta conservando el empate. |
| A07.3 | Corregir `>` frente a `>=` con el subtotal del torneo preparado. | Se necesitan 6: 5 no bastan, 6 y 7 sí. | Variar equipos y reserva. No inferir cálculo autónomo de A06.6. |
| A07.4 | Mirar desde el máximo: `<` frente a `<=`. | Un bulto de 8 cabe con máximo 8, no con 7. | Alternar máximo y mínimo tras A07.3. |
| A07.5 | Construir dos preguntas y proponer el dato que las separa. | Alcanzar y superar 10 discrepan solo al llegar a 10. | Variar la meta y el orden de las preguntas. |
| A07.6 | Calcular lo que queda antes de contrastar un mínimo. | De 9, gastar 5 deja 4; gastar 6 deja 3. Con reserva mínima 4 solo sirve el primero. | Recuperar A04.3 si se compara el gasto. |
| A08.1 | Seguir los dos caminos dados y reparar los avisos. | Con 0 encargos se descansa, con 1 se trabaja. | Cambiar los mensajes manteniendo la pregunta. |
| A08.2 | Añadir la alternativa que falta, con la primera rama dada. | En una carrera, 4 minutos mejoran 5; 5 no mejoran 5. | Variar el tiempo de referencia. |
| A08.3 | Localizar el primer dato que recibe un aviso incorrecto. | Un paquete de 2 kg aún viaja con tarifa normal; 3 no. | Cambiar «hasta» por «menos de» con A07.4. |
| A08.4 | Construir dos caminos sin plantilla de decisión. | Con 7 firmas de 7 se abre; con 6 no. | Pedir más de la meta solo tras A07.5. |
| A08.5 | Cambiar un dato solo cuando corresponde y mostrarlo siempre. | Con 3 sellos no hay premio; con 4 se añaden 2 puntos. | Cambiar el premio, no duplicar el aviso. |
| A08.6 | Decidir si se puede retirar todo lo solicitado. | Con 5 litros, retirar 5 deja 0; pedir 6 deja 5. | Cambiar la cantidad disponible. No introducir aún dos requisitos. |
| A09.1 | Seguir `elif` y completar el aviso central. | 4, 5 y 6 quedan por debajo, justo en la marca y por encima. | Mover la marca, mantener tres respuestas posibles. |
| A09.2 | Encontrar el único valor sin respuesta. | En 2 empieza la zona media y en 6 termina; 7 ya está fuera. | Mover un extremo sin vaciar el centro. |
| A09.3 | Reparar una pregunta amplia que oculta otra. | Desde 5 hay plata y desde 10 oro. Con 10 se cumplen ambas. | Probar si cada premio se alcanza. |
| A09.4 | Construir la clasificación con dos fronteras distintas. | A los 6 empieza el segundo turno y a los 12 el tercero. | Cambiar extremos, no solapar turnos. |
| A09.5 | Comparar un total con un objetivo variable. | Con meta 8, 3 y 4 no alcanzan; 3 y 5 igualan; 3 y 6 sobran. | Recuperar en A11 con la ocupación tras una llegada. |
| A10.1 | Exigir dos mínimos con `and`. | Para 2 panes y 1 fruta no basta tener solo los panes. | Variar un requisito por vez. |
| A10.2 | Permitir cualquiera con `or`, incluidos ambos. | Con el mismo inventario, ahora los panes solos sí bastan. | Alternar con A10.1 después de practicar ambos. |
| A10.3 | Negar la pregunta completa con `not`. | Una avería o una revisión impiden salir. Sin ninguna se puede. | Recuperar A10.2 antes de negar una alternativa. |
| A10.4 | Construir un intervalo con extremos distintos. | Se abre a las 9 y se cierra a las 17: 9 entra, 17 no. | Preguntar por el cierre en vez de la apertura. |
| A10.5 | Dar prioridad a una excepción aunque haya otra razón para avisar. | Con viento de 60 se suspende incluso si llueve. Con 59 solo hay cautela. | Cambiar el umbral sin perder la zona intermedia. |
| A10.6 | Reparar un rechazo que da el aviso correcto pero modifica el saldo. | Con 5 fichas, pagar 5 deja 0; pagar 6 se rechaza y deja 5. | Contrastar ambos avisos antes de retirar la estructura. |
| A10.7 | Decidir, actualizar y comunicar sin estructura preparada. | Con 8 semillas se pueden entregar 5 pero no 6 por el tope. Con 3, pedir 4 falla por existencias. | Pasar a A11: conservar tras rechazo y distinguirlo de una aceptación que llena la sala. |

| Decisión | Primera explicación | Con apoyo | Construcción propia | Recuperación |
| --- | --- | --- | --- | --- |
| Incluir la igualdad | A07.1–3 | A07.3–4 | A07.5–6 | A08.3–4 y A10.4 |
| Elegir y conservar | A08.1 | A08.2–3, A08.5 | A08.4 y A08.6 | A10.6–7 |
| Separar tres resultados | A09.1 | A09.2–3 | A09.4–5 | A10.5 y, después, A11 |
| Combinar y priorizar | A10.1–3 | A10.3 y A10.5 | A10.4 y A10.7 | A11 retomará la prioridad del rechazo. |

**Límites del repaso.** Para repetir un paso se pide el propio paso y cada antecedente de `requires`. Resolver A09.5 aislado no acredita reparar una rama inaccesible. No introducir una excepción prioritaria sin A09.3 ni dar por practicada la conservación del saldo por producir un aviso correcto. La predicción de A07.5 es voluntaria. El juez comprueba las salidas, no si se empleó una palabra concreta de Python ni cómo se encontró el ejemplo. Las variantes de esta tabla son propuestas, no un selector activo.

### L3.3 · Sala de lectura y cierre de Desde cero

[Cinco fichas de A11](../prisma/python-logic-reading-room.ts), con identificadores locales, familias en versión 1 y tiempos estimados. Cada programa se puede empezar por separado. Los cuatro primeros hitos comparten un límite de 12 plazas, pero no una ejecución ni un borrador. El último cambia de contexto y de respuesta.

| Paso | Decisión y apoyo | Contraste a mano | Repaso o transferencia |
| --- | --- | --- | --- |
| A11.1 | Calcular las plazas libres con un solo dato, incluida la lectura propia. | Con 9 ocupadas quedan 3. Con 12 quedan 0. | Recupera A05.4 y A06.1. B01 puede conservar esta regla y cambiar solo cómo se entrega el número. |
| A11.2 | Reparar la comparación. Se dan las lecturas, las plazas libres y los dos avisos. | Con 9 ocupadas caben 2 y 3; 4 deben esperar. | Repasar el máximo de A07.4. Cambiar la ocupación sin confundir el límite total con los sitios disponibles. |
| A11.3 | Corregir una entrada parcial. Se pide la ocupación **después** del intento. | Con 9 ocupadas, si llegan 3 quedan 12 ocupadas. Si llegan 4 siguen siendo 9. | Recupera A08.6 y A10.7. Contrastar una sala llena desde el principio con un rechazo que deja plazas libres. |
| A11.4 | Construir el aviso de la sala sin preguntas ni cálculos preparados. | Desde 9, los grupos de 2, 3 y 4 dan `disponible`, `completa` y `esperar`. Desde 12, incluso una persona espera. | Integra la clasificación de A09.5 y la prioridad de A10.5. Hito de proyecto fuera del sorteo; los pasos breves permiten repasar por separado. |
| A11.5 | Resolver una carga con capacidad variable y responder con el espacio libre final, sin receta. | Con capacidad 15 y 11 ocupadas, cargas de 3, 4 y 5 dejan 1, 0 y 4 libres. | Se recupera A11.3 cambiando qué se mide. No se exige A11.4 para repasar: no se elige entre tres mensajes. |

**Revisión de los 11 bloques.** Las matrices de [A01–A03](#5-primer-lote-piloto-los-primeros-diez-retos), [A04–A06](#l31--antes-y-después-entradas-y-cálculos) y [A07–A10](#l32--decisiones-y-límites) distinguen las decisiones tomadas por la persona de la mecánica ya escrita. Estas son las transiciones que afectan al cierre:

| Tramo | Evidencia anterior y retirada del apoyo | Qué no se puede inferir |
| --- | --- | --- |
| A01–A03 → A04 | A01.3 ordena avisos, A02.2 calcula y A03.4 usa dos nombres. A04.1 conserva las lecturas y cambia el significado del segundo dato: sustituir, no sumar. | Consultar un valor no acredita saber leerlo desde fuera. |
| A04–A06 → A07 | A04.5 distingue inicio y saldo. A05.4 escribe dos lecturas y resta; A06.1 descarta una cantidad ya incluida. A07.3 recupera el torneo con el subtotal dado para aislar la igualdad. | No exigir multiplicación, lectura de códigos ni agrupación en el proyecto solo porque ya se vieron. |
| A07–A08 → A09–A10 | A07.5 separa alcanzar de superar; A08.4 construye dos caminos y A08.6 conserva tras rechazar. A09.5 compara un total con la meta. A10.5 y A10.7 ensayan prioridad y rechazo por separado. | Un aviso correcto puede ocultar un saldo incorrecto. A10.6 y A11.3 lo hacen observable. |
| A10 → A11 → B01 | Primero se recuperan el cálculo y la decisión, después se comprueba el estado y finalmente se retira la estructura. La carga cambia la capacidad y la salida. En B01 volver a un solo dato antes de introducir una función. | A11.4 no prueba que se haya guardado el estado ni A11.5 que se sepan escribir tres lecturas. B01.1 retoma A11.1 sin pedir otra lectura. |

La ruta queda en **55 pasos**, frente a la estimación inicial de 60–80. No se añadieron repeticiones para alcanzar la cifra: con los mismos datos se practican por separado decisión, efecto y aviso, y la transferencia cambia el resultado solicitado. Las tres muestras V01–V03 no cuentan. La [auditoría](../tests/python-pilot-audit.test.ts) comprueba los antecedentes y la evaluación, no la comprensión ni la duración real. Falta observar con principiantes si persiste alguna dificultad al retirar las ayudas.

### L4.1 · Devolver y repetir

Las [fichas B01–B03](../prisma/python-logic-repetition.ts) reciben y devuelven un entero. Las lecturas de `PROGRAM` terminan en A. En `FUNCTION`, Itera llama a `solve(data)` y comprueba lo que devuelve, no lo que imprime. La cabecera viene preparada en todo el lote. Los identificadores son locales, las familias están en versión 1 y los tiempos son estimaciones.

| Paso | Decisión y apoyo | Contraste a mano | Recuperación o variante |
| --- | --- | --- | --- |
| B01.1 | A11.1 ya mostró las plazas libres. Se conserva la cuenta y se elige qué recibe quien la pidió. | Con 9 ocupadas se entregan 3, no 9. Con 12 se entregan 0. | Primer contacto con la función, fuera del sorteo. Cambiar solo el modo de dar la respuesta. |
| B01.2 | Reparar una cuenta correcta que solo se muestra. | A 3 sillas se añaden 2. Ver 5 no significa haber entregado 5. | Recupera A05.2. Una impresión de apoyo no invalida una devolución correcta. |
| B01.3 | Localizar el final prematuro de una función. | Dos libros de 4 cuestan 8 antes del envío y 10 después. | Recuperar el cargo único de A06.4. Retomar en B02.4. |
| B01.4 | Hacer llegar una respuesta por cada camino. | Al gastar 3 fichas, 3 pasan a 0 y 2 siguen siendo 2. | Contrastar rechazo con pago exacto como en A10.6. |
| B01.5 | Sin devolución preparada, calcular lo que falta, nunca el excedente. | Con meta 8 y 5 aportes faltan 3; con 9 faltan 0. | Variar el objetivo. No introducir aún varios datos. |
| B02.1 | Seguir tres cambios escritos por separado. | Con 1 punto y tres aumentos de 2 se pasa por 3, 5 y 7. | Volver a A04.2 si se recupera el origen en cada paso. |
| B02.2 | Seguir tres vueltas preparadas y corregir qué se repite. | Desde 1 se llega al mismo 7 de B02.1. Una sola subida deja 3. | Mismo problema para aislar la notación, no una nueva variante de cálculo. |
| B02.3 | Hacer que el dato decida las vueltas en vez del inicio. | Con 5 puntos iniciales y 0 vueltas siguen 5; con 2 hay 9. | Sustituir el número fijo de vueltas sin cambiar la actualización. |
| B02.4 | Reparar una salida en la primera vuelta. | Con 10 litros, tras 0, 1 y 3 riegos de 2 quedan 10, 8 y 4. | Comparar con B01.3. Con una vuelta no se descubre la salida temprana. |
| B02.5 | Escribir la repetición con el inicio y la devolución dados. | Con 1 vela encendida y 3 nuevas por mesa, 2 mesas dan 7. | Cambiar la aportación sin perder la cantidad inicial. |
| B02.6 | Construir desde la cabecera; el cambio depende de lo acumulado. | Una hoja doblada 0, 1 y 3 veces tiene 1, 2 y 8 capas. | Contrastar con sumar dos por vuelta. |
| B03.1 | Pasar de preguntar una vez a volver a preguntar antes de actuar. | Con carga 0 no se actúa; con 3 se pasa por 2 y se para en 1. | Distinguir B02.3: el dato ya no cuenta vueltas. |
| B03.2 | Corregir el tamaño de un avance sin cambiar la meta. | Desde 6, un salto de 3 llega a 9 y supera la marca de 8. Desde 8 no se salta. | Variar el avance sin recortar el último salto. |
| B03.3 | Detenerse al llegar al límite o al cruzarlo. | Al enfriar de 2 en 2 hasta 4 o menos, 6 llega a 4 y 5 a 3. | Repasar A07.5 si se da otra vuelta al llegar justo. |
| B03.4 | Comprobar si cabe el siguiente cambio entero. | En un estante de 10, añadir lotes de 3 desde 7 deja 10; desde 8 no cabe otro. | Contrastar con B03.2, donde sí se admite cruzar la marca. |
| B03.5 | Sin recorrido preparado, consumir grupos de dos. | Desde 5: 5 → 3 → 1. Desde 2 queda 0 y desde 1 no hay vuelta. | Retomar el descenso al construir secuencias en B08, no antes. |
| B03.6 | Transferir la parada a un consumo que debe respetar una reserva. | Con 5 se pueden gastar 3 y dejar 2; con 4 no se puede. | Variar reserva y consumo conservando una reserva posible al inicio. |

| Decisión | Explicación y apoyo | Construcción propia | Recuperación |
| --- | --- | --- | --- |
| Entregar el dato a quien lo pidió | B01.1–4 | B01.5 | B02.4 exige terminar después de la última actualización. |
| Distinguir inicio, vueltas y cambio | B02.1–4 | B02.5–6 | B03.1 conserva un estado pero cambia quién decide el final. |
| Progresar hasta una condición de parada | B03.1–4 | B03.5–6 | B08 separa qué se registra de cuándo se detiene el descenso. |

**Límites.** El juez comprueba resultados, no si se escribió un bucle o se hizo la predicción. Una plantilla con `range` no acredita construir el recorrido. Para repasar se exige haber resuelto el paso y sus antecedentes; no se deduce de B03.5 aislado que se domine B02.6. B04 introduce una lista ya entregada por Itera: primero distinguir posición y valor, sin pedir crear la lista, leer varios campos ni escribir un bucle nuevo.

### L4.2 · Listas, totales y conteos

En las [fichas B04–B06](../prisma/python-logic-lists.ts) cambia la entrada de `solve(data)`, no la respuesta. Itera entrega una lista de enteros y espera un entero. Se conservan la cabecera, los identificadores locales, los tiempos provisionales y las familias en versión 1.

| Paso | Decisión y apoyo | Contraste a mano | Recuperación o variante |
| --- | --- | --- | --- |
| B04.1 | Recuperar las plazas de B01.1. La resta está hecha; elegir la sala en una lista de dos. | `[9, 4]` deja 3 plazas en la primera sala; `[4, 9]` deja 8. | Estreno de la lista, fuera del sorteo. No hace falta construirla. |
| B04.2 | Corregir la consulta del segundo turno. | En `[3, 3, 1]` los dos primeros coinciden; en `[2, 3, 1]` no. | Cambiar el turno solo si existe. |
| B04.3 | Pasar de longitud a último índice, con la longitud dada por `len`. | Una marca ocupa el índice 0; tres llegan al 2. | Cambiar los valores no mueve el final. |
| B04.4 | Consultar el valor del último turno, ya sin índice preparado. | Con `[3, 3, 1]` el índice es 2 y la respuesta 1. | Volver a B04.2 si se devuelve una posición. |
| B04.5 | Reparar el caso sin turnos antes de consultar. | `[]` da 0, `[4]` da 4. | Recupera las dos salidas de B01.4. |
| B04.6 | Sin plantilla de decisión, aplicar una tarifa por defecto si falta el segundo tramo. | `[4]` no tiene segundo precio; `[4, 0]` sí, y es cero. | Variar la tarifa sin confundir ausencia y gratuidad. |
| B05.1 | Repetir B04.5 recorriendo valores, no posiciones. | En `[3, 3, 1]` se lee 3, 3 y 1; en `[]` se conserva el inicio. | Reparar la cabecera de B02.2: cambiar los índices por los datos, sin tocar la actualización. |
| B05.2 | Completar una suma en vez de sustituir lo anterior. | `[3, 3, 1]` pasa por 3, 6 y 7; `[1]` termina en 1. | Contrastar con guardar solo el último dato. |
| B05.3 | Reparar el reinicio en cada vuelta, también sin datos. | `[3, 3]` aporta 6; `[]` aporta 0. | Volver a B02.4 si la entrega ocurre demasiado pronto. |
| B05.4 | Aplicar cambios con signo con el recorrido preparado. | `[3, -2, -2]` pasa por 3, 1 y −1. Sin cambios queda 0. | El signo forma parte del cambio; no se decide si se acepta. |
| B05.5 | Sin recorrido, transferir a una partida que empieza con puntos. | Desde 5, `[]` deja 5 y `[3, -2]` deja 6. | Variar el inicio sin repetirlo por turno. |
| B06.1 | Cambiar la unidad de la respuesta: turnos, no puntos. | `[3, 3, 1]` son 3 turnos; `[0]` también ocupa un turno. | Contrastar con el total de cambios de B05.4. |
| B06.2 | Contar solo mejoras mayores que uno. Reparar la condición dentro del recorrido. | `[3, 3, 1]` da 2; `[1]` da 0. | Recuperar el límite estricto de A07.2 y la actualización opcional de A08.5. |
| B06.3 | Mantener la selección y cambiar la pregunta a puntos. | Para las mismas mejoras, 3 y 3 suman 6, no 2. | Cambiar el límite a la vez en ambas preguntas. |
| B06.4 | Corregir la salida al encontrar un turno que no aporta. | `[3, 1, 3]` y `[3, 3, 1]` aportan lo mismo. | Volver a B02.4; en B07 se conservarán los valores, no su suma. |
| B06.5 | Sin recorrido, decidir cuántas mediciones marcan cero o menos. | `[-2, 0, 3]` da 2; `[3]` da 0. | Incluir la igualdad y contar cada medición, no episodios. |
| B06.6 | Transferir a plazas ocupadas por grupos de al menos tres. | `[3, 2, 4]` ocupa 7 plazas, aunque solo pasan dos grupos. | Cambiar el mínimo conservando casos por debajo, en el límite y por encima. |

| Decisión | Explicación y apoyo | Construcción propia | Recuperación |
| --- | --- | --- | --- |
| Consultar solo una posición que existe | B04.1–3 y B04.5 | B04.4 y B04.6 | B05.1 resuelve el mismo final sin acceso directo. B09 retoma las posiciones. |
| Conservar el total tras cada valor | B05.1–4 | B05.5 | B06.3 y B06.6 cambian qué valores aportan. |
| Elegir entre una unidad y el valor al cumplir una regla | B06.1–4 | B06.5–6 | B07 recupera la selección antes de B10, donde cambiará qué se cuenta. |

**Límites.** El juez observa el resultado, no cómo se recorrió la lista ni la explicación de los pasos intermedios. Acertar con `len` no demuestra que se haya escrito un contador. Las fichas aptas solo se repasan con el paso y sus requisitos resueltos. B07 introduce una lista de salida vacía y cómo añadir un valor antes de pedir una transformación completa.

### L4.3 · Construir secuencias y elegir

Las [fichas B07–B09](../prisma/python-logic-sequences.ts) mantienen `solve(data)`. Primero cambia la respuesta: en lugar de resumir varios datos se conserva una lista. En B09 la pregunta determina si se devuelve un valor lógico, un índice o una cantidad. Identificadores locales, familias en versión 1 y tiempos provisionales.

| Paso | Decisión y apoyo | Contraste a mano | Recuperación o variante |
| --- | --- | --- | --- |
| B07.1 | Con la resta de B01.1 y la lista preparadas, decidir qué añadir. | Con 9 plazas ocupadas se entrega `[3]`, no `3` ni `[9]`. | Estreno de `append`, fuera del sorteo. |
| B07.2 | Conservar las lecturas en vez de empezar otra lista en cada vuelta. | `[3, 3, 1]` mantiene los dos tres; `[]` no produce datos. | Recuperar el reinicio de B05.3. Devolver la entrada también acierta. |
| B07.3 | Cambiar cada dato antes de guardarlo. | `[3, 1]` pasa a `[4, 2]`, no a un único total. | Variar el aumento, conservar el orden. |
| B07.4 | Elegir qué mejoras se guardan sin sumar sus puntos. | `[3, 1, 3]` da `[3, 3]`; `[1]` da `[]`. | Mantener la regla de B06.3 cambiando la respuesta. |
| B07.5 | Reparar un final prematuro al descartar una ronda. | `[1, 2]` conserva el dos; `[2, 1]` oculta el fallo. | Contrastar con B06.4 y con la salida válida de B09. |
| B07.6 | Sin lista ni recorrido preparados, devolver plazas libres por mesa admitida. | `[3, 2, 4]` da `[1, 0]`. El dos se omite y el cuatro sí produce un dato. | Combinar la selección de B06.6 y la transformación de B07.3. |
| B08.1 | Con el descenso dado, anotar cuántas entradas quedan antes de cada venta. | Desde 2, `[2, 1]`; desde 0, `[]`. | Cambiar cuándo se anota, no el tamaño del paso. |
| B08.2 | Corregir el extremo de una subida ya escrita, con origen y destino. | Hasta 2 se marca `[0, 1, 2]`; hasta 0, `[0]`. | Recuperar la igualdad de A07.5 y la parada de B03.3. |
| B08.3 | Solo con la firma, reconstruir la bajada de los pisos. | Desde 2, `[2, 1, 0]`; desde 0, `[0]`. | Combinar la salida de B07.6 con un descenso y un extremo incluido. |
| B08.4 | En una subida, distinguir lo que ocurre después de cada paso. | Dos peldaños dejan `[1, 2]`; sin pasos, `[]`. | Contrastar con B08.2: el origen ya no cuenta. |
| B08.5 | Sin recorrido, registrar la carga tras cada consumo. | Desde 2, `[1, 0]`; desde 0, `[]`. | Contraste con B08.3 tras una tarea intermedia, sin imponer una estrategia. |
| B09.1 | Con dos respuestas lógicas preparadas, decidir cuándo se sabe que no hay coincidencia. | En `[1, 3]` sí aparece el tres; en `[]` no. | Una coincidencia basta, un fallo aislado no. |
| B09.2 | Con la presencia garantizada, devolver el primer índice en lugar del dato. | En `[1, 3, 3]` es 1, no 2 ni 3. | Recuperar los índices de B04 y `range` de B05.1. |
| B09.3 | Cubrir la ausencia al terminar el recorrido, no solo si la lista está vacía. | `[3]` da 0; `[1]` y `[]` dan −1. | Variar el dato buscado sin usar un índice válido como aviso. |
| B09.4 | Sin recorrido, encontrar la primera lectura de helada. | `[2, 0, -1]` da 1, aunque después haga más frío. | Cambiar la igualdad por el criterio de B06.5. |
| B09.5 | Partir de una lectura real para elegir el máximo. | `[-2, -1]` da −1, no cero. | Una lista no vacía permite iniciar con el primer valor. |
| B09.6 | Conservar el índice de la primera máxima en un empate. | En `[1, 3, 3]` gana el índice 1. En `[1, 3, 2]` también. | Comparar valores, guardar la posición. Seguir si aún puede haber una mejora. |
| B09.7 | Sin plantilla de búsqueda, elegir la última mínima. | En `[2, 1, 3, 1]` gana el índice 3; con un solo dato gana el 0. | Invertir el criterio y decidir quién conserva el empate. |

| Decisión | Explicación y apoyo | Construcción propia | Recuperación |
| --- | --- | --- | --- |
| Conservar, transformar u omitir | B07.1–5 | B07.6 | B08.3 registra estados en vez de datos recibidos. |
| Distinguir el origen de un cambio | B08.1–2 y B08.4 | B08.3 y B08.5 | B12 retomará los pisos después de cada orden. |
| Detener la búsqueda o conservar un candidato | B09.1–3 y B09.5–6 | B09.4 y B09.7 | B10 cambiará qué se recuerda: la lectura anterior, no la mejor. |

**Límites.** Se comprueban la forma, el orden y los valores de la respuesta. El juez no acredita el uso de `append`, una parada anticipada ni la explicación del empate. B08.5 contrasta tareas dentro del lote, no la retención a largo plazo. Para repasar se exige el paso y sus antecedentes resueltos; el orden de ruta por sí solo no aporta esa evidencia.

### L4.4 · Estado y cierre de Construye tus bases

Las [16 fichas de B10–B12](../prisma/python-logic-state.ts) mantienen `solve(data)`, identificadores locales, familias en versión 1 y tiempos estimados. Cada hito del ascensor empieza en el piso cero, sin depender de otra llamada. El depósito recupera la búsqueda y los episodios después de practicar otra regla.

| Paso | Decisión y apoyo | Contraste a mano | Repaso o transferencia |
| --- | --- | --- | --- |
| B10.1 | Con dos lecturas preparadas, reconocer un cambio en cualquier dirección. | `[1, 0]` cambia igual que `[0, 1]`; `[1, 1]` no. | Comparar por diferencia en vez de por tamaño. |
| B10.2 | Reparar el orden de comparación y actualización. | Desde cerrada, `[0, 1, 1, 0, 1]` da tres cambios. | Recordar la última lectura, no la mejor de B09.5. |
| B10.3 | Sin recorrido preparado, contar solo aperturas. | La misma lista da dos aperturas; tres unos seguidos dan una. | [Sensor de la puerta](#62-ficha-de-muestra-cuántas-veces-se-abrió-la-puerta). Para contar cierres habría que invertir la transición. |
| B10.4 | Reconocer un episodio aunque varíe la temperatura. | `[0, 0]` da dos mediciones en B06.5 y una helada aquí. | Cambiar el umbral solo si se ha practicado la igualdad. |
| B10.5 | Corregir una cuenta que suma aperturas separadas. | `[1, 1, 0]` termina con la puerta cerrada: cero. | Frente a B05.3, aquí sí hay que reiniciar la cuenta en algunas vueltas. |
| B10.6 | Con la duración actual preparada, conservar la mayor. | `[1, 1, 0]` da dos; `[1, 1, 1]` da tres sin llegar a cerrar. | Recuperar el candidato de B09.5. |
| B10.7 | Construir la mejor serie sin perder puntos. | En `[2, 0, -1, 2]` el empate prolonga la primera serie; gana con dos rondas. | Cambiar qué mantiene la serie sin sumar los puntos. |
| B11.1 | Calcular una propuesta con la decisión ya escrita. | Con tres euros, pagar tres deja cero; intentar pagar cuatro deja tres. | Recuperar el rechazo completo de A11.3. |
| B11.2 | Reparar una función que termina al descartar una compra. | Con `[2, 3]` queda un euro. Con `[2, 3, 1]` se gasta el último. | Contrastar con la parada válida de B09.4. |
| B11.3 | Sin recorrido, contar artículos descartados. | `[2, 3, 1]` da un rechazo aunque no quede dinero. | Distinguir el saldo del contador. |
| B11.4 | Decidir cuándo anotar el saldo en un historial preparado. | `[2, 3, 1]` deja `[1, 1, 0]`. | Frente a B07.4, el rechazo no elimina una posición. |
| B11.5 | Desde dos unidades de carga, aplicar dos límites sin receta. | `[1, 2, -1]` deja dos, no tres: no se admite una carga parcial. | Recuperar los dos extremos de A10.4, ahora ambos incluidos. |
| B12.1 | Resolver el piso final sin recorrido preparado. | `[3, 4, -1]` acaba en el segundo; `[4, 3, -1]`, en el tercero. | Cambiar el inicio, el límite y el orden de los intentos. |
| B12.2 | Reparar la cuenta que confunde rechazo con inmovilidad. | Desde el tercero, subir cuatro se rechaza. Quedarse es válido. | Contrastar una orden cero y una inválida entre dos movimientos. |
| B12.3 | Construir el historial solo con la firma y un retorno provisional. | `[3, 4, -1]` y `[3, 0, -1]` dan `[3, 3, 2]`, pero solo el primero tiene un rechazo. | Cierre de proyecto fuera del sorteo. B12.1 y B12.2 permiten practicar decisiones por separado. |
| B12.4 | Con el formato de respuesta preparado, localizar el primer aviso y contar todos. | En `[2, 1, 0, 3, 1]` el primero llega en el índice 1 y hay dos. Sin lecturas, `[-1, 0]`. | Requiere buscar y contar episodios, no haber resuelto el ascensor. |

**Revisión de los 12 bloques.** La ruta suma **68 pasos**. Las fichas aptas se repasan solo con el paso y sus antecedentes resueltos. Las variantes son propuestas de autoría, no un selector activo.

| Decisión | Explicación y apoyo | Construcción propia | Recuperación |
| --- | --- | --- | --- |
| Elegir cuándo entregar el resultado | B01 cambia de mostrar a devolver. B02–B03 ensayan cero vueltas y la parada. | B05.5 y B06.5 recorren todos los datos; B09.4 puede terminar al hallar el primero. | En B12.4 conocer el primer índice no basta para devolver el total. |
| Recordar un cambio y medir su duración | B04–B06 distinguen dato, posición y unidad de cuenta. B10.1–2 comparan vecinos. | B10.3–4 cuentan comienzos; B10.5–6 separan duración actual y máxima antes de B10.7. | B12.4 recupera el comienzo. C03 lo retomará al reconocer grupos de símbolos. |
| Aceptar una propuesta y registrar el resultado | B07–B08 distinguen omitir de anotar después del cambio. B11.1–2 y B11.4 aíslan rechazo y registro. | B11.3 cuenta rechazos y B11.5 valida dos límites. | B12.1–3 cambian la pregunta manteniendo las reglas. C01 separará la decisión del recorrido. |

**Límites.** El juez observa resultados, no una técnica concreta ni la explicación de la primera diferencia. El historial del ascensor por sí solo no demuestra que se distinga una orden cero de una rechazada; para eso se pide también el recuento. La [auditoría](../tests/python-pilot-audit.test.ts) cubre los dominios pequeños completos. Para la puerta se prueban todas las secuencias de hasta nueve lecturas y dos de cien, no todas las secuencias posibles. Falta observar la retirada de ayudas con principiantes.

### L5.1 · Funciones, pruebas y textos

Las [18 fichas de C01–C03](../prisma/python-logic-functions.ts) conservan `solve(data)` y trabajan en un solo archivo. Los identificadores son locales, las familias están en versión 1 y los tiempos son estimaciones. El primer cambio se hace sobre la compra de B11, sin estrenar a la vez una regla y una forma de llamar a otra función.

| Paso | Decisión y apoyo | Contraste a mano | Repaso o transferencia |
| --- | --- | --- | --- |
| C01.1 | Comparar dos versiones escritas de una misma regla. | Con tres euros, `[2, 1]` deja cero; `[2, 2]` deja uno. | Recuperar B11.2 y preguntar dónde se tendría que modificar el límite. |
| C01.2 | Ordenar los valores que recibe una auxiliar ya escrita. | Con tres se pueden pagar dos. Con dos no se pueden pagar tres. | Primera llamada a una auxiliar, fuera del sorteo. |
| C01.3 | Conservar el valor que devuelve la caja para la siguiente vuelta. | Con `[2, 1]` la segunda llamada recibe uno, no tres. | Frente a B01.2, ahora la respuesta la usa otra función. |
| C01.4 | Completar una auxiliar que da permiso y no descuenta el precio. | Con un euro de reserva, `[2, 1]` deja uno. | Cambiar la reserva sin tocar el recorrido. |
| C01.5 | Con el recorrido preparado, escribir la auxiliar que considera saldo y tope. | `[2, 1]` permite dos compras; `[2, 2]`, una. | Recuperar las dos condiciones de A10.7. |
| C01.6 | Sin recorrido preparado, coordinar plazas y grupos en espera. | En `[3, 2, 1]` queda una plaza y espera un grupo, no tres. | Variar la unidad de la cuenta sin cambiar la admisión. |
| C02.1 | Reparar la segunda llamada cuando cada persona lleva su dinero. | Con `[2, 1]` quedan `[1, 2]`. Con `[4, 1]` la segunda sigue con dos. | Invertir la decisión de C01.3: no se hereda el saldo. |
| C02.2 | Reiniciar al cambiar de presupuesto, no entre artículos. | Con `[1, 2]`, empezar con dos deja uno y empezar con tres deja cero. | Repetir el recorrido con distinto inicio y los mismos datos. |
| C02.3 | Encontrar el primer desacuerdo con una regla sin cambiar la caja. | En `[2, 3, 4]` falla el índice 1. En `[2, 4]` no falla: rechazar cuatro es correcto. | B09.4 con una comparación entre lo esperado y lo obtenido. |
| C02.4 | Con ambas cuentas preparadas, acortar solo por el final hasta el primer fallo. | De `[2, 2, 1]` basta `[2, 2]`. Con `[2]` no falla. | A diferencia de C02.3, aquí importan los pasos anteriores. |
| C02.5 | Corregir la caja, conservar una comprobación con `assert` y proponer otra. | `[2, 2]` revela un cobro indebido; `[2, 1]` detecta el rechazo del pago exacto. | La auditoría contrasta los dos defectos por separado. C10 retomará la regla entre archivos. |
| C02.6 | Sin receta, resolver el mismo recorrido desde dos pisos diferentes. | Con `[2, -1]` terminan en `[1, 4]`: solo el primero puede subir. | Recuperar B12.1 sin compartir el estado de ambos ascensores. |
| C03.1 | Con el recorrido del texto dado, contar solo una letra. | `aba` tiene dos letras a; `bb` y el texto vacío no tienen ninguna. | Estreno del texto como secuencia, fuera del sorteo. |
| C03.2 | Reconocer espacios y guiones, incluidos los consecutivos. | `a- b` contiene dos separadores; `a b`, uno. | Un espacio ocupa un lugar, a diferencia del texto vacío. |
| C03.3 | Reparar la construcción de un texto que pierde letras. | `a- b` da `ab` y `ba-a` da `baa`. | Conservar repeticiones y orden, como en B07.2. |
| C03.4 | Construir la primera palabra sin recorrido preparado. Si hay texto empieza por una letra. | `a- b` da `a`; `aba` da `aba` aunque no haya separador final. | Distinguir omitir de terminar. |
| C03.5 | Con el recuerdo de la vuelta anterior preparado, contar comienzos. | `a- b` da dos palabras, `aba` una y `--` ninguna. | Recuperar B10.3 con separadores repetidos y en los extremos. |
| C03.6 | Sin plantilla de recorrido, medir la palabra más larga. | `a-bbb` y `aba-b` dan tres aunque cambie la posición de la más larga. | Recuperar B10.7 sin confundir longitud y número de palabras. |

| Decisión | Explicación y apoyo | Construcción propia | Recuperación |
| --- | --- | --- | --- |
| Separar una decisión del recorrido | C01.1–4 distinguen una llamada, un saldo y un permiso. | C01.5–6 retiran primero la definición y después el recorrido. | En C04 retomar saldo y precio con el acceso a un campo preparado. |
| Aislar y comprobar una regla | C02.1–2 separan llamadas. C02.3 localiza una diferencia y C02.4 la reproduce. | C02.5 combina corrección y contraste. C02.6 cambia los estados de partida. | C10 volverá a comprobar el resultado tras separar archivos. |
| Reconocer grupos de símbolos | C03.1–3 presentan el carácter, el separador y la unión. | C03.4 construye una palabra; C03.5–6 distinguen inicios y longitudes. | C05 cambiará la pregunta: haber visto una letra antes no exige que sea la anterior. |

**Límites.** El juez comprueba los valores devueltos. Una solución equivalente sin auxiliar o sin `assert` también puede pasar. Para valorar cómo se dividió el problema y por qué se eligieron esas pruebas hace falta revisar el código y la explicación de la persona. C02.4 pide un comienzo de lista concreto, no el menor contraejemplo entre todas las entradas posibles. Las prácticas aptas requieren el paso y sus antecedentes resueltos. No hay selección automática ni publicación de estas fuentes.

### L5.2 · Fichas, presencia y conteos

Las [18 fichas de C04–C06](../prisma/python-logic-records.ts) mantienen `solve(data)`, identificadores locales, familias en versión 1 y tiempos estimados. Se recupera el pago de C01.2 antes de pedir que se elijan campos. La misma secuencia del [ensayo de cantidades](#63-ensayo-l1--de-contar-fichas-a-repartir-cantidades) permite cambiar la pregunta sin cambiar los datos: Azul entrega cuatro cajas, Verde cero y Azul tres.

| Paso | Decisión y apoyo | Contraste a mano | Repaso o transferencia |
| --- | --- | --- | --- |
| C04.1 | Con el saldo ya leído por nombre, decidir qué queda tras pagar dos. | Con tres y con uno queda uno, pero solo se paga en el primer caso. | Estreno del diccionario, fuera del sorteo. La lectura preparada no acredita elegir una clave. |
| C04.2 | Elegir la clave que contiene el precio para la llamada de C01.2. | Con tres se pagan dos. Con dos no se pagan tres aunque el precio aparezca primero. | Cambiar el orden de los campos, no su significado. |
| C04.3 | Reparar el recibo con los cálculos dados. | Al pagar justo, el saldo es cero. Al rechazar, el pago es cero. | Distinguir el nombre de salida del valor calculado. |
| C04.4 | Comprobar si se confirmó una cantidad antes de leerla. | Para Azul, cero cajas da 0 y la falta de confirmación da −1. | Recuperar la ausencia de B09.3 con otra representación. |
| C04.5 | En un recorrido preparado, guardar un valor por ficha. | Las tres entregas dan `[4, 0, 3]`. | Cambiar de campo sin perder posiciones. |
| C04.6 | Sin recorrido, seleccionar por un campo y devolver otro. | Con el cero, Azul, Verde y Azul. Si falta la cantidad de Verde, solo Azul y Azul. | La repetición todavía se conserva. C05 cambiará esa regla. |
| C05.1 | Reparar una comparación que solo mira parejas vecinas. | En `aba` se repite la primera letra. En `abc` no hay repetición. | Contrastar con B10.2: la lectura anterior ya no basta. |
| C05.2 | Consultar el registro antes de añadir la marca actual. | En `aba` la primera repetición llega en el índice 2, no en el 0. | Recuperar la parada de B09.3. |
| C05.3 | Sin recorrido, contar todas las apariciones sobrantes. | En `aaa` sobra la segunda a y también la tercera. | No detenerse en la primera repetición. |
| C05.4 | Construir un texto con la primera aparición de cada letra. | `babc` da `bac`, no `abc`. | Recuperar la construcción de C03.3 sin ordenar la respuesta. |
| C05.5 | Corregir qué identifica una visita anterior. | Las tres entregas dan Azul y Verde. Cambiar las cajas no cambia el nombre. | Dos grupos pueden entregar la misma cantidad. |
| C05.6 | Recordar un nombre y entregar otra información sin plantilla de recorrido. | Quedan `[4, 0]`, no `[3, 0]`. Dos grupos con una caja dan `[1, 1]`. | La lista de resultados ya no basta para recordar a quién se vio. |
| C06.1 | Con dos contadores preparados, decidir cuánto añade una entrega. | Las tres fichas dan `[2, 1]`, no `[7, 0]`. | Recuperar la distinción entre contar y sumar de B06. |
| C06.2 | Leer y escribir en la cuenta que indica el nombre actual. | Con una entrega de Verde, Azul conserva su cero y Verde pasa a uno. | Antes del recorrido ya se conocen las dos claves. |
| C06.3 | Crear una cuenta solo cuando llega el grupo. | Sin fichas se devuelve `{}`. Una entrega de cero cajas de Verde da `{"Verde": 1}`. | Contrastar con C06.2, donde se entregan siempre ambas claves. |
| C06.4 | Reparar un reinicio cuando se intercalan visitas. | Azul vuelve una vez y Verde ninguna, tanto si las visitas de Azul van juntas como si no. | Esta vez la primera visita deja un cero que sí debe conservarse. |
| C06.5 | Construir las cuentas a partir de un texto sin guardar separadores. | `a- ba` da dos apariciones de a y una de b. | Volver a C03.2 con una cuenta por letra. |
| C06.6 | Sin nombres ni recorrido preparados, contar fichas de cualquier grupo. | Azul: 2, Verde: 1. Sol y sol deben tener cuentas independientes. | C07 mantendrá primero el recorrido y cambiará la unidad que se suma. |

| Decisión | Explicación y apoyo | Construcción propia | Recuperación |
| --- | --- | --- | --- |
| Elegir qué consultar y qué devolver | C04.1–3 separan lectura, selección y salida. C04.4–5 introducen ausencia y recorrido por separado. | C04.6 combina presencia, selección y orden. | C05.6 recuerda el nombre pero devuelve la primera cantidad. |
| Saber si un dato ya apareció | C05.1–2 distinguen igualdad, vecindad y aparición anterior. | C05.3–4 cuentan o conservan según la pregunta. | C05.5–6 trasladan la identidad a un campo de la ficha. |
| Recuperar la cuenta adecuada | C06.1–4 pasan de dos cuentas dadas a crear y recuperar claves. | C06.5–6 retiran los contadores y el recorrido. | C07 sumará importes; C09 tendrá que preservar estados ajenos. |

**Límites.** El juez distingue el orden de las listas, no el de las claves de un diccionario. La [auditoría](../tests/python-pilot-audit.test.ts) contrasta los dominios pequeños completos. Para C06.6 recorre todas las combinaciones de cantidades y posiciones de dos conjuntos de tres nombres, no todos los nombres admitidos. Las fichas aptas requieren haber resuelto el paso y sus antecedentes. No se certifica una estructura interna concreta, la complejidad del recorrido ni la comprensión sin ayudas.

### L5.3 · Subtotales, copias y estados

Las [18 fichas de C07–C09](../prisma/python-logic-coordination.ts) siguen en `solve(data)`, con identificadores locales, familias en versión 1 y tiempos provisionales. El [ensayo 6.3](#63-ensayo-l1--de-contar-fichas-a-repartir-cantidades) pasa a ser el primer contraste del lote. Después se cambia qué se puede compartir y, por último, qué cambios se pueden aceptar. En los tres bloques se puede encontrar el primer error sin esperar al resultado de una secuencia larga.

| Ficha | Decisión | Prueba a mano y contraste | Apoyo o retirada |
| --- | --- | --- | --- |
| C07.1 | Cambiar la unidad de ficha a caja. | Azul empieza en 4, Verde aparece con 0 y Azul termina en 7. C06.6 daba 2 y 1. | Se entrega el recorrido de C06.6, incluidas las dos ramas. |
| C07.2 | Recuperar el subtotal al volver un grupo. | Azul, Azul, Verde da también 7 y 0. Reiniciar al cambiar el nombre falla solo en el otro orden. | Retirar el recorrido. Si desaparece una clave, volver a C06.3–4. |
| C07.3 | Mantener la suma general sin duplicar aportes anteriores. | Entran 4, 0 y 3. Sumar el último subtotal de 7 a los 4 ya contados daría 11. | Se prepara la ficha con `grupos` y `total`. |
| C07.4 | Verificar un parte ya escrito. | Con 4 y 2, solo cuadra 6. Tanto 4 como 7 son incorrectos. | Se abre la ficha interior y se conocen las dos claves. |
| C07.5 | Entregar las dos cuentas sin plantilla de informe. | 3 y 3 o 6 y 0 suman 6. El total por sí solo no distingue a Sol de sol. | Construir el parte y contrastarlo a mano. |
| C07.6 | Elegir qué cobros de la feria participan. | Mar pendiente o con cero confirmado no cambia los 5 euros de Sol. Solo en el segundo caso figura Mar. | Transferir la distinción de C04.4 a las dos cuentas. |
| C08.1 | Compartir los cambios entre dos nombres. | Al añadir un cero desde el panel, ambos muestran `[2, 1, 0]`. Incluso sin rondas ambos muestran `[0]`. | La lista se crea dentro de la función. Primer contacto guiado, no apto para repaso. |
| C08.2 | Separar las rondas de prueba antes de añadir una. | Con los mismos puntos, el original se queda en `[2, 1]`. Si empieza vacío sigue vacío. | Se explica la copia de listas y se entrega el retorno de ambas versiones. |
| C08.3 | Elegir la ficha donde se escribe un nuevo precio. | De 2 a 3 cambia el precio provisional, no el original ni el saldo. | La copia está preparada. Corregir el destino de la escritura. |
| C08.4 | Simular una compra sin cobrarla. | Pagar 2 con 2 deja 0 solo en la propuesta. Con 1 se conserva 1 en ambas versiones. | Retirar la preparación. Un rechazo solo no detectaría un cobro real. |
| C08.5 | Separar la lista interior antes de cambiarla. | Sol conserva dos rondas y ensaya una tercera. Mar conserva su lista vacía. | Recuperar C08.2 dentro de una ficha que ya se ha copiado. |
| C08.6 | Preparar otro reparto sin alterar el primero. | De 2 y 0 se propone 3 y 0 o 2 y 1 según el grupo. El reparto de partida no cambia. | Elegir qué cuenta interior separar y actualizar sin receta. |
| C09.1 | Dirigir una orden a una sola taquilla. | Liberar B deja ambas libres. Liberar A deja B ocupada. | Se da el estado inicial y se calcula el destino. Todavía no se pregunta si se acepta. |
| C09.2 | Comprobar la situación anterior. | Liberar una taquilla ocupada es válido y liberar una libre no. | Aislar la decisión con una sola taquilla. |
| C09.3 | Rechazar sin crear una clave. | Ocupar X y liberar A al inicio dan dos rechazos por motivos distintos. No aparece X. | Se entrega la comparación entre estado actual y destino. Contrastar con C06.3. |
| C09.4 | Conservar el estado justo anterior al rechazo. | Ocupar A dos veces deja A ocupada. Liberarla a continuación funciona. | Reparar el reinicio sin perder el aviso ni cortar el recorrido. |
| C09.5 | Consultar la última situación de cada taquilla. | Ocupar A, liberar B y volver a pedir A deja A ocupada y B libre. Después se puede liberar A. | Construir el estado y una respuesta por intento desde la firma. |
| C09.6 | Decidir cada pago con el saldo de ese puesto. | Mar no puede gastar 3 y conserva 2. Dos pagos iguales de 1 sí caben y un tercero no. | Transferir a importes: repetir una petición no basta para rechazarla. |

| Decisión | Primera explicación y apoyo | Construcción propia | Recuperación y repaso |
| --- | --- | --- | --- |
| Acumular importes por clave y contrastarlos | C07.1 recupera B06 y C06.6. C07.3–4 separan producción y comprobación. | C07.2 y C07.5 | C07.6 selecciona cobros. C09.6 descuenta solo los aceptados. |
| Compartir o conservar | C08.1–3 distinguen dos nombres de dos versiones. C08.5 muestra el límite de copiar solo el exterior. | C08.4 y C08.6 | C09.1 recupera la cuenta elegida. En C11 comparar el estado inicial con el recuperado tras reabrir. |
| Aceptar sin afectar a otros identificadores | C09.1–3 aíslan destino, permiso y existencia. C09.4 recupera el rechazo de B11 en secuencia. | C09.5 | C09.6 cambia la regla de aceptación. En C10 trasladar primero una regla ya resuelta de C01–C02, sin estrenar almacenamiento. C12 recuperará las órdenes intercaladas. |

**Repaso y límites.** Salvo C08.1, las fichas son aptas como repaso tras resolverlas y practicar sus requisitos. Cambiar solo nombres o cifras sigue siendo repaso. Para variar el orden hay que recalcular la secuencia de respuestas: en C07 se conservan las sumas, en C09 puede cambiar hasta el estado final. La [auditoría](../tests/python-pilot-audit.test.ts) compara ambas soluciones en los dominios pequeños completos. Para los nombres abiertos de C07 usa dos conjuntos de tres nombres y los casos editoriales adicionales. En C08 observa también la entrada después de cada llamada de las soluciones fijas. El juez habitual solo ve el retorno: no certifica identidad, ausencia de mutaciones ni la comprobación a mano. No hay activación ni observación con principiantes.

### L5.4 · Archivos y cierre de Conecta las ideas

Las [18 fichas de C10–C12](../prisma/python-logic-projects.ts) mantienen `solve(data)`, identificadores locales, familias en versión 1 y tiempos estimados. Cinco se resuelven en un archivo y trece usan [proyectos multarchivo](project-execution.md). Cada paso trae su propio punto de partida. Para distinguir un error en la regla de otro al guardar, primero se resuelve el mismo problema en memoria.

| Paso | Decisión | Contraste a mano | Apoyo o retirada |
| --- | --- | --- | --- |
| C10.1 | Seguir el saldo que recibe la segunda llamada. | Con tres euros, `[2, 1]` deja cero y `[2, 2]` deja uno. Una compra sola oculta el reinicio. | Recuperar C01.3 y C02.5 en un archivo. |
| C10.2 | Seguir la llamada hasta `reglas.py` y ordenar los argumentos. | Con `[4, 2]` se conservan tres euros tras el primer intento y queda uno al final. | La importación está escrita y la regla protegida. |
| C10.3 | Resolver una compra sin recorrer la lista otra vez. | Con `[2, 2]` el segundo pago recibe un euro y lo conserva. | Completar la regla con el recorrido preparado. |
| C10.4 | Usar la misma regla desde dos presupuestos. | El precio tres deja dos y cero. Sin compras quedan dos y tres. | Escribir la importación y pedir ambos resultados, como en C02.2. |
| C10.5 | Distinguir el pago exacto de una deuda. | Con un euro, pagar uno deja cero y pagar dos deja uno. Cada prueba detecta un defecto distinto. | Reparar la regla y ampliar `pruebas.py` sin pasar por `main.py`. |
| C10.6 | Seguir el viaje tras una orden imposible. | Con `[2, -1]` desde cero se llega a uno y desde cinco a cuatro. | Recuperar C02.6, conectar los archivos y probar el segundo viaje. |
| C11.1 | Distinguir ausencia de saldo cero. | Una ficha vacía da dos euros. Una con saldo cero da cero. | Volver a C04.4 antes de abrir archivos. |
| C11.2 | Cobrar con el saldo leído. | Con dos euros, pagar dos deja cero y pagar tres deja dos. | La apertura de `inicial.json` y la lectura están preparadas. |
| C11.3 | Elegir qué escribir. | Al pagar dos se devuelve cero y se guarda `{"saldo": 0}`. Un rechazo oculta que se guardó antes del pago. | Corregir la escritura con la primera respuesta ya resuelta. |
| C11.4 | Conservar el antes y recuperar el después. | El precio uno da dos y uno. El precio tres da dos y dos. | Completar escritura y lectura en la misma llamada. |
| C11.5 | Recuperar el saldo al arrancar otro proceso. | Tras pagar dos o no comprar nada, la segunda llamada recibe `[]` en ambos casos y devuelve cero o dos. | Se entregan `cargar` y `guardar`. Reparar el reinicio. |
| C11.6 | Separar el informe del saldo persistente. | `[1, 2]` y `[1]` dejan un euro. Solo el primer turno incluye un rechazo. | Construir el informe y decidir qué guardar. |
| C12.1 | Cambiar el juego y comunicar si se prestó. | A libre se presta. B prestado sigue prestado y la respuesta es negativa. | Corregir el permiso en una función que comparte el inventario con `solve`. |
| C12.2 | Consultar el estado anterior al devolver. | Devolver B se acepta y devolver A se rechaza. X nunca se incorpora. | Reparar la regla de una orden antes de encadenar varias. |
| C12.3 | Contar rechazos sobre juegos intercalados. | Prestar A dos veces, prestar B y devolver A deja solo B prestado y un rechazo. | Construir el recorrido en memoria con la regla preparada. |
| C12.4 | Probar dos préstamos sobre el mismo inventario. | La segunda llamada devuelve `False` y A sigue prestado. Comprobar solo el aviso permitiría perder el préstamo. | Escribir la regla y ampliar la prueba aislada. |
| C12.5 | Conservar el estado al reabrir. | Tras el turno de C12.3, B sigue prestado y el nuevo informe tiene cero rechazos. | Integrar el almacenamiento y repetir la comprobación de C12.4. |
| C12.6 | Admitir grupos completos por sala. | A rechaza tres y aún admite dos. También caben dos reservas seguidas de una plaza. | Escribir regla y recorrido. Explicar qué cambiaría para cancelar la reserva de una herramienta. |

**Revisión de los 12 bloques.** De las 72 fichas de C, 64 permiten repasar una decisión breve con la ficha y sus requisitos resueltos. Quedan fuera las introducciones C01.2, C03.1, C04.1, C08.1, C10.2 y C11.2 y los proyectos largos C12.5–6. Por ejemplo, saltar C11.5 deja fuera el informe de C11.6 y permite volver a practicar el recibo de C11.4. Cambiar cantidades exige recalcular las respuestas, el archivo y la reapertura. La selección automática sigue pendiente.

| Decisión | Explicación y apoyo | Construcción propia | Recuperación |
| --- | --- | --- | --- |
| Separar y probar una regla | C01–C02 separan el cálculo de las llamadas. C10.1–3 cambian la ubicación del cálculo. | C10.4–6 conectan y prueban dos archivos. | C12.4 comprueba el aviso y el inventario compartido. |
| Elegir qué recordar | C03 delimita grupos, C04 distingue campos ausentes y C05–C07 conservan información por clave. | C08.4–6 separan versiones y C09.5–6 coordinan cambios. | C11.4–6 distinguen el estado recuperable del informe. D01 retomará la búsqueda de repetidos de C05. |
| Rechazar y continuar | C09.1–4 y C12.1–2 aíslan la decisión sobre una clave. | C12.3–5 reúnen recorrido, regla y reapertura. | C12.6 cambia el criterio: repetir una petición puede ser válido. |

**Límites.** La [auditoría de secuencias](../tests/python-pilot-audit.test.ts) recorre todas las entradas de hasta cuatro órdenes para C12.3 y las reglas aisladas de C12.4–6. La [auditoría de proyectos](../tests/python-logic-projects-audit.test.ts) ejecuta los archivos completos en los casos de cada ficha. C11.5–6 y C12.5–6 comprueban el retorno, el archivo final y `solve([])` en otro proceso del mismo caso. Cada caso empieza de nuevo. El juez no acredita cómo se distribuyó el código, si se releyó el archivo en C11.4 ni la cobertura de las pruebas propias. Falta observar la progresión con principiantes.

### L6.1 · Trabajo, orden y búsqueda

Las [21 fichas de D01–D03](../prisma/python-logic-strategies.ts) abren la ruta opcional con `solve(data)`, identificadores locales, familias en versión 1 y tiempos estimados. El primer contraste recupera la búsqueda de B09. Después, al volver a C05, se pregunta cuánto se revisa y cuánto se guarda. Las fichas de grado 4 piden elegir bajo una restricción de espacio o cambiar el criterio de búsqueda.

| Paso | Decisión y apoyo | Contraste a mano | Recuperación o límite |
| --- | --- | --- | --- |
| D01.1 | Reparar el momento de contar una revisión. | `[1, 2, 2]` y `[1, 3]` requieren dos revisiones aunque solo una búsqueda acierte. | Separar cantidad e índice de B09.3. |
| D01.2 | En dos recorridos preparados, elegir qué parejas cuentan. | Dos pulseras con el dos y dos entradas con el dos dan cuatro parejas. Con una sola pulsera del dos quedan dos. | El recorrido interior vuelve a empezar. |
| D01.3 | Construir todas las visitas en orden. | Con `[1, 2]` y `[3, 1]`, el uno visita al tres y al uno antes de pasar al dos. | Invertir los recorridos cambia la segunda pareja. |
| D01.4 | Contar hasta el primer par repetido. | `[1, 2, 1]` requiere dos comparaciones y `[1, 2, 2]` requiere tres. | Una repetición en la misma posición puede costar distinto. |
| D01.5 | Separar las consultas de las marcas que se guardan. | `[1, 2, 1]` hace tres consultas y guarda dos marcas. Con cuatro distintas hay cuatro de cada. | Recuperar C05.2. La marca repetida también se consulta. |
| D01.6 | Elegir según puntos y páginas disponibles. | Para tres distintas hay empate a tres. Con cuatro se pasa de seis comparaciones a cuatro consultas si caben cuatro páginas. | Con tres páginas la libreta queda descartada. Los puntos son un modelo explícito. |
| D01.7 | Resolver cada petición desde el principio. | Pedir `[1, 2, 1]` con permisos `[1, 3]` cuesta `[1, 2, 1]`. | También sirve recordar la primera posición de cada permiso. |
| D02.1 | Detectar el primer descenso con el recorrido preparado. | En `[1, 1, 3, 2]` sirven las tres primeras alturas. En `[2, 1, 2, 3]` solo la primera. | Un empate conserva el orden. |
| D02.2 | Localizar un hueco detrás de los iguales. | Para añadir dos en `[1, 2, 2, 3]` quedan tres personas delante. | Hacer visible el desempate antes de construir la fila. |
| D02.3 | Incorporar una altura una sola vez. | En `[1, 3, 3]` entra un dos antes del primer tres. En la fila vacía queda solo el dos. | Se entrega una señal para recordar si sigue pendiente. |
| D02.4 | Conservar la parte ordenada tras cada inserción. | Al llegar tres, uno y dos quedan `[1, 2, 3]`. Con otro uno quedan cuatro personas. | Recuperar el retorno de C01.3, con la inserción preparada. |
| D02.5 | Elegir la primera fila con los vacíos resueltos. | Ante dos doses sale a. Si b empieza por uno, sale b. | Mirar solo los primeros funciona porque cada fila está ordenada. |
| D02.6 | Completar la mezcla cuando se agota una fila. | Con `[1, 3]` y `[2]` queda el tres tras salir el dos. | Conservar los índices preparados. Ordenar todos los números juntos también sirve. |
| D02.7 | Devolver el origen de los avisos sin recorrido preparado. | Al mismo minuto, dos avisos de a y uno de b exigen `a, a, b`. | Los minutos solos ocultarían un cambio de prioridad. |
| D03.1 | Contar los extremos incluidos. | De dos a dos queda una posición. De tres a dos no queda ninguna. | Recuperar B08.2 y practicar la parada. |
| D03.2 | Localizar el centro de un tramo que ya no empieza en cero. | Tanto de dos a cuatro como de dos a cinco se mira el tres. | Se introduce la división entera y se elige el central izquierdo. |
| D03.3 | Corregir un único descarte. | Al buscar tres en `[1, 2, 4, 5]`, mirar el dos deja los índices dos y tres. | En `[3, 2, 4, 5]` ese descarte perdería la respuesta. |
| D03.4 | Reconstruir las consultas hasta agotar el tramo. | En la fila ordenada, para tres se visitan `[1, 2]` y para cinco `[1, 2, 3]`. | La plantilla registra índices. Invertir el lado elegido cambia el rastro. |
| D03.5 | Encontrar la etiqueta exacta sin plantilla de búsqueda. | En esa fila, uno está en el índice cero, cinco en el tres y tres está ausente. | Una lectura desde el principio acierta antes al buscar uno. |
| D03.6 | Conservar un acierto mientras se busca otro anterior. | En `[1, 2, 2, 2, 4]` se acierta en el índice dos pero también en el uno. | Reparar la solución exacta de D03.5 al admitir empates. |
| D03.7 | Elegir la primera sala suficiente. | En `[1, 2, 4, 5]` el grupo de tres cabe en el índice dos aunque no haya una sala de tres plazas. | Recuperar la admisión completa de A11.3. Sin orden falla el mismo descarte. |

| Decisión | Explicación y apoyo | Construcción propia | Recuperación |
| --- | --- | --- | --- |
| Contar el trabajo y elegir qué guardar | D01.1–2 y D01.4–5 aíslan revisiones, comparaciones y consultas. | D01.3, D01.6–7 | D04.1–4 recuperan el coste de revisar los datos al pedir varias sumas. |
| Aprovechar una parte ya ordenada | D02.1–2 localizan el tramo y el hueco. D02.5–6 separan elegir y avanzar. | D02.3–4 y D02.7 | D03 usa el orden para descartar. D11 lo retomará al comparar elecciones locales. |
| Conservar candidatos | D03.1–4 separan límites, centro, descarte y recorrido. | D03.5 recupera la búsqueda exacta; D03.6 conserva el mejor índice. | D03.7 cambia igualdad por capacidad suficiente. |

**Repaso y límites.** Completar A–C deja D fuera de los repasos. De estas fichas, 19 son aptas tras resolver cada una y sus requisitos. Se reservan para la ruta las primeras prácticas de recorridos anidados y división entera (D01.2 y D03.2). Al variar el orden hay que recalcular visitas y costes; en D02 y D03 se conserva la ordenación exigida. La [auditoría](../tests/python-pilot-audit.test.ts) comprueba los dominios pequeños completos. El juez compara las respuestas, incluidos los índices cuando se piden. La técnica empleada, el tiempo real, el consumo de memoria y la justificación del descarte requieren otra evidencia. Sigue pendiente la observación con principiantes.

### L6.2 · Tramos, turnos y llamadas pendientes

Las [21 fichas de D04–D06](../prisma/python-logic-strategies.ts) mantienen la ruta opcional, `solve(data)`, identificadores locales, familias en versión 1 y tiempos provisionales. D04 recupera los extremos incluidos de D03.1 y la cuenta de revisiones de D01.7. D05 cambia la regla de salida sobre las mismas llegadas. D06 usa ese orden para seguir lo que cada llamada deja sin terminar.

| Ficha | Decisión | Contraste a mano con ejemplos públicos | Apoyo y error que distingue |
| --- | --- | --- | --- |
| D04.1 | Contar cada lectura al volver a sumar. | En `[2, -1, 1]`, los tramos `[0, 1]` y `[1, 2]` suman 1 y 0 con cuatro lecturas. Acortar el primero ahorra una. | Reparar el contador dentro del recorrido preparado. |
| D04.2 | Guardar la suma de los primeros datos. | Las marcas son `[0, 2, 1, 2]`. Sin datos queda `[0]`. | Recuperar B11.4 y distinguir el dato del total. |
| D04.3 | Aislar los dos extremos incluidos. | El índice uno aporta −1. Al incluir también el dos, el cambio es cero. | La tabla viene dada. La marca anterior al último dato aún lo excluye. |
| D04.4 | Reutilizar las marcas en dos consultas. | Invertir las preguntas de D04.1 cambia `[1, 0]` por `[0, 1]`. | Sin tabla preparada. Preparar tres datos y guardar cuatro marcas puede compensar cuando hay muchas consultas. |
| D04.5 | Cambiar el tramo sin cambiar el ancho. | Con ancho dos se pasa de 1 a 0. Sale el 2, permanece el −1 y entra el 1. | Se entrega la primera suma. Quitar el vecino inmediato falla. |
| D04.6 | Mover el inicio solo ante un exceso. | Con límite uno caben los tres gastos de `[0, 1, 0]`. De `[2, 1]` solo cabe el segundo. | Reparar la condición. Añadir gastos de cero o más nunca subsana el exceso. |
| D04.7 | Elegir qué inicios conservar con devoluciones. | En `[2, -1]` cabe el viaje completo. Descartar el 2 pierde la respuesta. | Sin recorrido preparado. Restar marcas y deslizar un tramo de ancho fijo siguen siendo válidos con negativos. |
| D05.1 | Deshacer un trazo. | De `[1, 2]` queda `[1]`. Al invertirlos queda `[2]`. | Se explican las dos retiradas y se protege la lista vacía. |
| D05.2 | Registrar los trazos que se borran. | `[1, 2, 0, 0]` borra 2 y 1. Intercalar cada borrado con un dibujo invierte la salida. | Recuperar el dato que entrega la pila. |
| D05.3 | Atender por llegada. | Las mismas órdenes entregan 1 y 2. En `[2, 1, 0]` sale el 2. | Corregir la pila anterior. Ordenar por número altera la cola. |
| D05.4 | Detectar la primera diferencia observable. | Con 1 y 2 difieren al retirar en el índice dos. Con dos unos coinciden. | Las dos simulaciones vienen dadas. Comparar lo retirado en la misma orden. |
| D05.5 | Conservar la fila en cada paso. | `[1, 2, 0]` deja sucesivamente `[1]`, `[1, 2]` y `[2]`. Con `[0, 1]` también se registra el vacío inicial. | Recuperar la copia de C08.2 para reparar el historial. |
| D05.6 | Separar salidas y pendientes. | En `[1, 2, 0, 2]` se borra un 2 y quedan 1 y 2 en ese orden. | Construir ambos registros sin invertir el dibujo. |
| D05.7 | Elegir el extremo según la orden. | Con 1 y 2, entregar y cancelar da `[1, 2]`. Cancelar y entregar da `[2, 1]`. | Una sola fila cambia con ambas órdenes. Dos copias permitirían retirar dos veces el mismo pedido. |
| D06.1 | Resolver sin otra llamada. | Cero filas tienen cero asientos. Una tiene uno. | Reparar el caso base del recuento ya escrito. |
| D06.2 | Localizar la suma pendiente. | Con tres filas esperan `[3, 2, 1]`. Con cero no espera nadie. | Usar la pila de D05.2 para decidir cuándo anotar la fila. |
| D06.3 | Seguir el valor al volver. | Con tres filas se devuelve primero 0, después 1, 3 y 6. | Completar el registro. La segunda fila aporta dos al total anterior de uno. |
| D06.4 | Construir una reducción de una unidad. | `[2, 1, 3]` cuesta 6 y `[2, 1, 1]` cuesta 4. | Se retira el cuerpo de la función. Separar cantidad de paquetes y precio. |
| D06.5 | Detectar dónde se pierde la reducción. | `[3, 2, 2, 0]` falla en el índice dos. `[3, 1, 0]` avanza en cada paso. | Leer tamaños registrados permite usar C02.3 sin ejecutar una recursión sin fin. |
| D06.6 | Adaptar la parada al quitar dos. | Cuatro paquetes necesitan dos viajes y cinco necesitan tres. | Corregir el caso de uno y conservar el de cero. |
| D06.7 | Combinar la parte que queda y la tarifa pendiente. | Con `[2, 1, 3]` se cobran 3 y 2. Con `[2, 1, 1]` se cobran 1 y 2. | Sin función preparada. Contar viajes o cobrar todos los paquetes falla. |

| Decisión | Primera explicación y práctica con apoyo | Construcción propia | Recuperación |
| --- | --- | --- | --- |
| Reutilizar sumas y justificar descartes | D04.1–3 separan trabajo, marcas y resta. D04.5–6 distinguen ancho y límite. | D04.4 y D04.7 | D06.4 retoma los primeros n datos. D11 volverá a preguntar cuándo se puede descartar una alternativa. |
| Elegir qué sale y qué queda | D05.1–4 aíslan los extremos. D05.5 recupera las copias. | D05.6–7 | D06.2–3 recuperan la pila. D07.6 y D09.3 retoman la cola. |
| Reducir y combinar respuestas | D06.1–3 separan parada, espera y retorno. D06.6 cambia el tamaño del paso. | D06.4–5 y D06.7 | D07.3–5 retoman la respuesta de cada rama antes de pasar al recorrido por niveles. |

**Repaso y límites.** Terminar A–C sigue dejando D fuera del repaso. Hay 19 fichas nuevas aptas tras resolverlas y practicar sus requisitos. D05.1 y D06.1 introducen la retirada y el caso base con apoyo y se reservan para la ruta. Al variar datos hay que conservar los índices válidos, el dominio de signos y la regla de atención. Al variar el tamaño del paso se revisan los casos base. La [auditoría](../tests/python-pilot-audit.test.ts) contrasta ambas soluciones con todos los tramos, órdenes y tamaños admitidos. El juez comprueba los resultados y los registros pedidos. Saber si se reutilizó una suma, se usó recursividad o se entendió el motivo de un descarte requiere revisar el razonamiento. Sigue pendiente la observación con principiantes.

### L6.3 · Jerarquías, cuadrículas y conexiones

Las [21 fichas de D07–D09](../prisma/python-logic-strategies.ts) continúan la ruta opcional con `solve(data)`, identificadores locales, familias en versión 1 y tiempos estimados. D07 recupera las llamadas pendientes de D06 y la cola de D05. D08 vuelve a las parejas de D01 y a las copias de C08. En D09 los vecinos se consultan por clave y una misma estación puede aparecer desde dos puntos distintos.

| Ficha | Decisión | Contraste a mano con ejemplos públicos | Apoyo y error que distingue |
| --- | --- | --- | --- |
| D07.1 | Leer solo los hijos directos. | Una raíz 1 con dos hijos de valor 2 da `[2, 2]` aunque del primero cuelgue otro 1. | Corregir de qué ficha se toma cada valor. Conservar los repetidos. |
| D07.2 | Distinguir ausencia, hoja y rama. | `None` indica ausencia. Una ficha sin hijos es una hoja y con uno ya forma una rama. | Se entrega la comprobación de ausencia antes de consultar campos. |
| D07.3 | Contar descendientes. | Tanto el primer árbol como la cadena de cuatro fichas tienen tres descendientes. | Añadir a cada hijo la cuenta de su rama. La raíz queda fuera. |
| D07.4 | Comparar las alturas de las ramas. | El primer árbol ocupa tres niveles y la cadena cuatro. Una hoja ocupa uno. | Reparar la suma de alturas. Elegir siempre la última también falla. |
| D07.5 | Completar una rama antes de visitar otra. | En el primer árbol se anota `[1, 2, 1, 2]`. El segundo hijo espera mientras se visita el nieto. | Se entrega el registro compartido. Recuperar el orden de entrada de D06.2. |
| D07.6 | Cerrar un nivel antes de atender el siguiente. | El mismo árbol da `[[1], [2, 2], [1]]`. Agrupar de uno en uno separa a los hermanos. | Con la cola preparada, fijar los turnos antes de añadir hijos. |
| D07.7 | Cubrir el mayor consumo simultáneo. | Las cargas son 1, 4 y 1. En la cadena con los mismos valores basta una batería de dos. | Sin recorrido preparado. Sumar dentro del turno y comparar entre turnos. |
| D08.1 | Localizar una celda. | En `[[0, 1, 0], [0, 0, 1]]`, `[0, 1]` contiene un muro y `[1, 0]` está libre. | La fila viene seleccionada. Queda elegir la columna. |
| D08.2 | Comprobar los límites por separado. | `[1, 2]` cabe en dos filas y tres columnas. Al intercambiar las dimensiones queda fuera. | Reparar un límite que en un cuadrado parecería correcto. |
| D08.3 | Visitar todas las celdas por filas. | En el rectángulo los muros están en `[0, 1]` y `[1, 2]`. En el cuadrado del ejemplo el segundo está en `[1, 0]`. | Construir el recorrido. Volver a la primera columna al bajar. |
| D08.4 | Descartar pasos fuera del plano. | En el centro de tres por tres quedan cuatro vecinas, en la esquina del rectángulo dos y en una celda sola ninguna. | Filtrar las cuatro propuestas preparadas. Rechazar los índices negativos. |
| D08.5 | Distinguir posición válida de paso libre. | Desde la esquina `[0, 0]` del rectángulo solo queda libre `[1, 0]`. | Se entregan dos propuestas. Completar las demás y consultar el contenido después de validar los índices. |
| D08.6 | Marcar una visita en una copia. | En `[1, 1]` el cero cambia a 2 solo en la copia. En `[0, 1]` ambos mapas conservan el muro. | Reparar la copia exterior que todavía comparte filas. |
| D08.7 | Iluminar solo las vecinas libres. | En el centro del ejemplo se iluminan tres celdas. En la esquina del rectángulo, una. La baliza conserva su valor. | Sin lista de propuestas. Distinguir los lados de las diagonales y limitar la luz a un paso. |
| D09.1 | Registrar cada vía en sus dos extremos. | Con `ab, bc` la lista de b es `[a, c]`. Invertir las vías da `[c, a]`. | Completar el panel que solo registra la ida. Conservar las estaciones sin vías. |
| D09.2 | Reconocer las novedades del segundo paso. | Con `ac, ab, bd, cd` desde a, tanto c como b proponen d. Solo entra una vez. En un triángulo no hay novedad. | El recorrido interior ya está escrito. Revisar las dos rondas. |
| D09.3 | Marcar al entrar en la cola, incluido el origen. | En la misma red se visita a, c, b y d. Desde una estación aislada solo se visita esa estación. | Reparar el inicio para impedir que un regreso vuelva a apuntarlo. |
| D09.4 | Identificar las estaciones fuera de alcance. | Con `ab, cd`, desde a quedan fuera c y d aunque estén conectadas entre sí. | Sin panel preparado. Contrastar la visita completa con las cuatro estaciones. |
| D09.5 | Decidir cuándo empezar otra exploración. | Dos pares separados necesitan dos brigadas. Un triángulo y una estación aislada también. | Se entrega la exploración desde un inicio. Recordar todo el grupo cubierto. |
| D09.6 | Respetar el sentido de cada vía. | Desde c con `ab, bc` antes se visitaba c, b y a. Con esas flechas solo se visita c. | Reparar el panel de doble sentido sin cambiar la cola. |
| D09.7 | Comprobar la ida y la vuelta. | Desde a con `ab, bc` no se puede regresar. Añadir `ca` permite volver tanto desde b como desde c. | Sin recorrido preparado. Exigir vuelta directa pierde b. |

| Decisión | Primera explicación y práctica con apoyo | Construcción propia | Recuperación |
| --- | --- | --- | --- |
| Terminar una rama o completar un nivel | D07.1–4 separan hijos, ausencia, cantidad y altura. D07.6 recupera los turnos. | D07.5 y D07.7 | D09.2–3 retoman las rondas al admitir varias llegadas a una estación. |
| Delimitar y marcar celdas | D08.1–2 separan índices. D08.4 propone los lados y D08.6 recupera las copias. | D08.3, D08.5 y D08.7 | D09.1 cambia de coordenadas a claves. D13 y D14 volverán a los mapas con obstáculos. |
| Distinguir el alcance desde cada origen | D09.1–3 separan vecinos, propuestas y visitas. D09.5–6 cambian el origen y el sentido. | D09.4 y D09.7 | D10 retomará los niveles para medir pasos y distinguir el origen de un destino inaccesible. |

**Repaso y límites.** Completar A–C mantiene D fuera del repaso. De las nuevas fichas, 19 son aptas tras resolverlas y practicar sus requisitos. D07.1 y D08.1 introducen las representaciones con apoyo y se reservan para la ruta. Al variar árboles se conserva el orden de los hijos. Al cambiar dimensiones se revisan los índices y las vecinas. Con otras vías se recalculan tanto el alcance como el orden de descubrimiento. La [auditoría](../tests/python-pilot-audit.test.ts) contrasta ambas soluciones en todos los dominios declarados y observa el mapa después de cada llamada en D08.6–7. El juez solo compara la respuesta devuelta. La estrategia usada, la conservación efectiva de la entrada del alumno y el motivo por el que termina una visita con ciclos requieren otra evidencia. Sigue pendiente la observación con principiantes.

### L6.4 · Caminos, elecciones y retroceso

Las [21 fichas de D10–D12](../prisma/python-logic-strategies.ts) continúan la ruta opcional con `solve(data)`, identificadores locales, familias en versión 1 y tiempos estimados. D10 vuelve a la red de D09 para medir un viaje. D11 compara dos maneras de elegir reservas y pregunta qué se conserva al cambiar la primera. D12 explora las dos ramas cuando hace falta conocer todas las respuestas.

| Ficha | Al terminar podrá decidir | Prueba a mano y contraste | Apoyo y error observable |
| --- | --- | --- | --- |
| D10.1 | Dónde termina una capa. | Con `ac, ab, bd, cd` se forman `[a]`, `[c, b]` y `[d]`. Desde una estación aislada solo hay una ronda. | La cola marca al entrar. Fijar un turno por ronda separa a c de b. |
| D10.2 | Qué distancia asignar al descubrir una estación. | En la misma red c y b están a un paso y d a dos. | Reparar la cuenta que confunde posición de llegada con distancia. |
| D10.3 | Distinguir origen y destino inaccesible. | Sin vías, de a a a hay cero pasos. De a a d se devuelve −1. | Se entrega el registro. Comprobar la presencia de la clave permite conservar el cero. |
| D10.4 | Qué camino conservar al empatar. | En la primera red se viaja por c. Al intercambiar las dos primeras vías se viaja por b. | Reparar la lista compartida sin cambiar el orden de la cola. |
| D10.5 | Qué vías seguir en un envío dirigido. | `ab, bd` tarda dos minutos. Con `ab, db` no hay envío. Añadir `ad` permite llegar en uno. | Construir el recorrido sin panel preparado. |
| D10.6 | Cuándo comparar minutos. | Un paso de tres minutos pierde ante dos de uno. Con un paso de dos empata. | Sin recorrido preparado. Contar etapas produce el mismo ganador en ambos casos. |
| D10.7 | Cómo refutar la ventaja del viaje directo. | Frente a dos etapas de un minuto, tres minutos directos ya pierden. Frente a cinco en total no hay duración permitida que pierda. | Construir el mínimo estricto y comprobar el tope. |
| D11.1 | Si dos turnos pueden tocarse. | Tras `[0, 2]` se admite `[2, 3]`. Adelantar la entrada a la una crea un conflicto. | Reparar la comparación que rechaza la igualdad. |
| D11.2 | Qué cierre recordar al descartar una propuesta. | Con `[0, 4], [1, 2], [2, 3]` solo entra la primera. Si la primera termina a las dos, cabe la última. | El orden viene dado. Rechazar una solicitud deja intacta la hora libre. |
| D11.3 | Construir una reserva que haga perder dos turnos. | Con las horas 1, 2 y 4, terminar a las dos deja un turno. Terminar a las tres ya impide ambos. | Encontrar el primer cierre que demuestra el fallo de elegir por inicio. |
| D11.4 | Cómo ordenar por salida. | La agenda de D11.2 deja `[0, 4]` al final. Dos salidas a las cuatro conservan su orden de llegada. | Cambiar la clave de la inserción de D02 sin adelantar empates. |
| D11.5 | Cuántos grupos caben como máximo. | En esa misma agenda caben dos al esperar. Dos reservas que terminan a la vez solo admiten un grupo. | La agenda ya está ordenada por cierre. Construir la selección. |
| D11.6 | Qué opciones se ganan con un cierre anterior. | Al pasar de cuatro a dos, se ganan las entradas de las dos y las tres. La de las cuatro ya cabía. | Comparar las dos disponibilidades por separado. |
| D11.7 | Si el intercambio sigue sirviendo con descanso fijo. | Después de `[0, 1]` cabe `[2, 3]` pero no `[1, 2]`. | Sin orden preparado. El descanso se exige solo entre funciones. |
| D12.1 | Dibujar las dos ramas de una elección. | Con el sobre cero elegido, al decidir sobre el dos se obtienen `[0, 2]` y `[0]`. | Se entrega una copia. Dejar el dos mantiene el cero. |
| D12.2 | Cuándo deshacer el último cambio. | Tras `[0, 1]` debe aparecer `[0]`. Sin sobres existe una selección vacía. | La plantilla copia al guardar. Vaciar la lista pierde las decisiones previas. |
| D12.3 | Cuándo separar el registro de la lista de trabajo. | Con dos sobres quedan cuatro resultados distintos aunque la lista termine vacía. | Se entrega el retroceso. Guardar la misma lista borra todas las selecciones al volver. |
| D12.4 | Qué equipos están completos. | De tres personas salen tres parejas. Para cero plazas hay un equipo vacío y para dos plazas con una persona no hay ninguno. | Construir las dos ramas y filtrar por tamaño. |
| D12.5 | Qué selecciones alcanzan el peso pedido. | Con `[1, 1, 2]` se llega a dos kilos con `[0, 1]` o `[2]`. | Mantener separados los índices y el peso. |
| D12.6 | Dónde se supera el límite por primera vez. | Con `[2, 1]` y meta dos se corta en `[0, 1]`. Con meta uno basta `[0]`. | Corregir el corte que confunde igualdad con exceso. |
| D12.7 | Si un exceso puede compensarse. | En `[2, −2]` sirven los dos movimientos juntos. En `[0]` sirve el movimiento solo. | Sin recorrido preparado. Descartar todo saldo positivo pierde la primera respuesta. |

| Decisión | Primera explicación y práctica con apoyo | Construcción propia | Recuperación |
| --- | --- | --- | --- |
| Medir un camino | D10.1–4 recuperan niveles, visitas y copias. | D10.5–7 | D14 retomará la distancia y la distinguirá del número de rutas. |
| Elegir y defender un intercambio | D11.1–2 separan contacto y aceptación. D11.4–5 cambian el orden. | D11.3 y D11.6–7 | D12.1 abre las dos opciones cuando interesa conservar todas las selecciones. |
| Restaurar y descartar | D12.1–3 distinguen rama, regreso y copia. D12.6 repara el límite. | D12.4–5 y D12.7 | D13 preguntará qué parte del estado basta para reutilizar una respuesta. |

**Repaso y límites.** Completar A–C mantiene D fuera del repaso. Veinte fichas son aptas después de resolverlas y practicar sus requisitos. D12.1 se reserva para presentar las dos ramas. Al cambiar una red se recalculan los empates por orden de descubrimiento. Al variar las reservas se conserva la regla de contacto o descanso de la ficha. En selecciones se distingue cada posición aunque se repita el valor. La [auditoría](../tests/python-pilot-audit.test.ts) enumera caminos sin repetir estaciones, contrasta el máximo con cada subconjunto de reservas y reconstruye las selecciones por posiciones. El juez comprueba las respuestas, incluido el primer exceso en D12.6. Justificar un intercambio, explicar qué se restauró o demostrar que se evitó trabajo requiere otra evidencia. Sigue pendiente observar a principiantes.

### L6.5 · Tablas y expedición de rescate

Las [16 fichas de D13 y D14](../prisma/python-logic-strategies.ts) completan la ruta opcional. Conservan `solve(data)`, identificadores locales, familias en versión 1 y tiempos estimados. D13 empieza con las dos ramas de D12 y separa la pregunta pendiente de la historia de cada rama. Antes del rescate se practican por separado las llegadas a una posición bloqueada, las dos entradas de una celda y el orden de cálculo.

| Ficha | Al terminar podrá decidir | Prueba a mano y contraste | Apoyo y error observable |
| --- | --- | --- | --- |
| D13.1 | Cuándo coinciden las opciones que quedan. | Con `[2]` y `[1, 1]` faltan cuatro peldaños en ambos casos. Con `[1]` y `[2]` faltan cinco y cuatro. | Sustituir la comparación de historias por la del estado. |
| D13.2 | Qué cuentan las dos ramas. | Al segundo peldaño se llega de un salto o de dos. Al tercero se llega de tres formas. | Los casos base vienen dados. Contar solo un último salto pierde una rama. |
| D13.3 | Cuándo se reutiliza una respuesta. | Para dos no hay consultas repetidas. Para cuatro se reutilizan las alturas uno y dos, en ese orden. | Se entrega la consulta. Guardar también al cerrar los casos base. |
| D13.4 | En qué orden llenar la tabla. | Para cero se obtiene `[1]`. Para cuatro, `[1, 1, 2, 3, 5]`. | Sin recorrido preparado. Omitir el suelo desplaza las posiciones. |
| D13.5 | Distinguir cantidad de mínimo. | Para cuatro hay cinco secuencias y bastan dos saltos. En el suelo hay una secuencia y cero saltos. | Se entrega el recuento. Calcular el mínimo sin perder el salto suelto. |
| D13.6 | Qué aporta una posición rota. | Con `[1, 0]` se puede llegar al segundo peldaño. Con `[1, 1, 0]` no se llega al tercero. | Sin tabla preparada. Poner cero en la rotura conserva las llegadas anteriores. |
| D13.7 | Invertir el último movimiento. | A `[1, 1]` se entra por arriba y por la izquierda. Si arriba hay un muro solo queda la izquierda. | Los límites vienen dados. Examinar las entradas aunque no se sepa si se llega a ellas. |
| D13.8 | Qué sumar en cada celda. | En dos filas libres de tres celdas, la fila inferior da `[1, 2, 3]`. Una sola celda da `[[1]]`. | Reparar la asignación que borra el aporte de arriba. |
| D13.9 | Combinar la tabla y los muros. | En `[[0, 1, 0], [0, 0, 0]]` hay una ruta a la última esquina. Con las dos salidas cerradas hay cero. | Construir la tabla. No se puede saltar el muro como en la escalera. |
| D14.1 | Qué celdas alcanza la brigada. | En ese mismo mapa se llega a `[0, 2]` subiendo al final. Una diagonal aislada sigue fuera. | Completar las direcciones de la cola. Informar por filas. |
| D14.2 | Qué avisos corresponden a celdas alcanzables. | Un aviso sobre el muro queda fuera. Dos en una misma posición accesible conservan ambos números. | Sin exploración preparada. Distinguir visitas de avisos. |
| D14.3 | Cuándo se puede fijar el primer tiempo. | Hasta `[0, 2]` se tarda dos minutos sin muro y cuatro con el rodeo. | Reparar el extremo de retirada para terminar una capa antes de la siguiente. |
| D14.4 | A qué aviso acudir primero. | Con el muro, `[1, 1]` está más cerca que `[0, 2]`. Con tiempos iguales gana el primer aviso. | Construir la elección. Excluir los destinos inaccesibles antes de comparar. |
| D14.5 | Qué celda consultar para la camilla. | En dos filas libres de tres celdas llegan dos rutas a `[1, 1]` y tres a `[1, 2]`. | Sin tabla preparada. Consultar siempre la última esquina pierde el destino interior. |
| D14.6 | Dónde solo llega la brigada. | En el mapa del rodeo se señala `[0, 2]`. Una celda aislada no se señala. | Se entregan los dos registros. Filtrar por ambos. |
| D14.7 | Qué método responde a cada parte del informe. | Con el muro, `[0, 2]` da `["a pie", 4, 0]` y `[1, 2]` da `["camilla", 3, 1]`. | Sin recorridos preparados. No confundir ausencia de ruta para la camilla con aislamiento. |

| Decisión | Primera explicación y práctica con apoyo | Construcción propia | Recuperación |
| --- | --- | --- | --- |
| Reconocer estados y combinar respuestas | D13.1–3 separan posición, recuento y reutilización. D13.5 entrega solo la cuenta. | D13.4 y D13.6 | D13.8–9 pasan a dos dimensiones. |
| Contar sin atravesar muros | D13.7–8 distinguen entradas y aportes. | D13.9 | D14.5 recupera la tabla con un destino interior. |
| Elegir entre alcance, mínimo y cantidad | D14.1 y D14.3 recuperan las visitas y la cola. D14.6 combina las dos reglas de movimiento. | D14.2 y D14.4–5 | D14.7 exige las tres decisiones en un mismo mapa. |

**Repaso y límites.** Quince fichas nuevas admiten repaso tras resolverlas y practicar sus requisitos. D14.7 se reserva como cierre largo. En total son aptas 92 de las 100 fichas de D. Completar A–C mantiene D fuera del repaso. Al cambiar los saltos hay que revisar el estado y los casos base. Al variar un mapa de rescate se mantiene libre el campamento y se recalculan ambos recorridos. Solo se cuentan rutas que avanzan a la derecha o hacia abajo.

La [auditoría](../tests/python-pilot-audit.test.ts) enumera saltos y caminos sin repetir celdas. Un camino mínimo nunca necesita un ciclo. Desde el campamento, un camino hasta `[f, c]` tiene exactamente `f + c` pasos si y solo si nunca sube ni retrocede a la izquierda. Esta propiedad permite comprobar de forma independiente el tiempo y las rutas de la camilla. El juez observa resultados, incluida la lista de consultas de D13.3. No acredita el uso efectivo de memoria, el coste ni la justificación del método. Falta observar la progresión con principiantes.

#### Revisión de las 14 estrategias

Cada fila recoge un contraste público de la ficha indicada. Las matrices de los lotes detallan los pasos intermedios y la retirada de ayuda.

| Bloque y problema pequeño | Alternativa válida | Contraejemplo a una regla tentadora |
| --- | --- | --- |
| D01.6 · Elegir cómo revisar cuatro marcas. | Comparar la suma de las revisiones previas con las consultas necesarias. | Con espacio para tres, la libreta de cuatro no cabe aunque ahorre consultas. |
| D02.7 · Mezclar avisos de dos filas. | Recorrer los minutos y anotar cada origen por turno. | Al empatar `[2, 2]` con `[2]`, alternar orígenes rompería el orden `a, a, b`. |
| D03.6 · Encontrar el primer dos. | Recorrer desde el inicio hasta la primera coincidencia. | En `[2, 2, 2]` acertar en el centro deja otro dos a la izquierda. |
| D04.7 · Conservar un tramo de gasto admisible. | Restar pares de sumas acumuladas. | En `[2, −1]` quitar el dos al superar uno impide conservar el tramo completo. |
| D05.4 · Detectar cuándo se distinguen pila y cola. | Invertir el orden de inserción de una y retirar por el mismo extremo. | En `[1, 1, 0]` se retiran fichas distintas del mismo valor. No se observa diferencia. |
| D06.7 · Cobrar viajes de hasta dos paquetes. | Recorrer desde el final de dos en dos. | `[2, 1, 3]` y `[2, 1, 1]` requieren los mismos viajes y cuestan cinco y tres. |
| D07.4 · Medir la altura de una jerarquía. | Contar rondas completas por nivel. | Una raíz con dos hojas ocupa dos niveles. Sumar las dos alturas y la raíz daría tres. |
| D08.6 · Marcar una visita sin alterar el plano. | Copiar la lista exterior y solo la fila que va a cambiar. | En `[[0]]` copiar solo la lista exterior también marcaría la única celda original. |
| D09.7 · Comprobar el regreso desde cada estación. | Cruzar el alcance de las flechas originales con el de las invertidas. | En `ab, bc, ca` se vuelve desde b pasando por c. Exigir una vía directa pierde b. |
| D10.4 · Conservar el primer camino mínimo. | Extender las rutas una capa cada vez. | Intercambiar `ac` y `ab` cambia la primera ruta a d. Elegir siempre por alfabeto rompe el empate. |
| D11.5 · Atender al mayor número de grupos. | Buscar de nuevo el menor cierre entre las reservas compatibles. | Aceptar `[0, 4]` al empezar impide atender `[1, 2]` y `[2, 3]`. |
| D12.2 · Explorar dos sobres. | Pasar a cada rama una selección independiente. | Vaciar todo al volver de `[0, 1]` pierde el cero de la siguiente selección. |
| D13.3 · Reutilizar dos subidas ya resueltas. | Construir la tabla por altura y deducir las consultas repetidas del orden fijado. | Si se omiten los casos base de la libreta, al subir tres no se registra la segunda consulta de uno. |
| D14.7 · Informar del acceso a un destino. | Expandir el alcance por minutos y contar hacia atrás las entradas permitidas. | En el rodeo de cuatro minutos la camilla tiene cero rutas. Aun así la brigada llega. |

## 6. Ejemplos de progresión

### 6.1 Cómo se corrige el salto de la cuenta atrás

No hace falta incluir ocho ejercicios idénticos de cuenta atrás. Se distribuyen estas decisiones entre situaciones diferentes:

| Lugar | Lo que ya se da | Decisión que toma el alumno | Contraste |
| --- | --- | --- | --- |
| B02 | Una cantidad inicial y una repetición preparada. | Aplicar un cambio en cada vuelta. | Cero vueltas frente a una. |
| B03, inicio | Una carga inicial y una condición escrita. | Elegir la actualización que la acerca a cero. | Empezar en cero o en dos. |
| B03, salida | Solo el dato y el resultado pedido. | Decidir cuándo dejar de descontar y obtener un resultado escalar. | Terminar al llegar al límite o sobrepasarlo. |
| B04–B05 | Valores en orden, con alguno repetido. | Reconstruir en papel qué valores se leen y en qué orden. | Vacío frente a un solo valor. |
| B07 | Un recorrido conocido. | Guardar cada lectura conservando el orden; después crear la salida sin ayuda. | Dos lecturas iguales deben producir dos resultados. |
| B08, inicio | Descenso correcto ya escrito. | Registrar el valor antes o después de modificarlo. | Desde 2: ¿el primer dato debe ser 2 o 1? |
| B08, práctica | La construcción está resuelta. | Corregir la frontera de un recorrido que omite el último valor. | ¿Qué debe verse al empezar justo en el límite? |
| B08, salida | Solo el contrato técnico conocido. | Desde un piso inicial, registrar todos los pisos visitados al bajar hasta la planta baja, incluyendo origen y destino. | Desde 2 se ve `[2, 1, 0]`; desde 0 se ve `[0]`. |

Transferencia diferida: registrar cuánta energía queda **después** de cada consumo unitario hasta vaciar una batería de carga entera no negativa. Si empieza vacía no hay consumo y la salida es `[]`. Quien reproduzca mecánicamente la solución de los pisos incluirá una lectura de más. Aceptar estrategias correctas equivalentes.

**Ensayo L1 · Del valor final a la secuencia.** Mantener la firma de B01. Retirar primero la condición de parada en una tarea de un solo número. Retirar la construcción de la lista por separado antes de combinar ambas decisiones.

| Paso | Prueba a mano | Error que separa las respuestas |
| --- | --- | --- |
| B03 | Descontar 2 mientras queden al menos 2 unidades. Desde 5: `5 → 3 → 1`, devolver `1`. Desde 2 queda `0`; desde 0 no hay vuelta. | Continuar mientras quede algo deja `-1` desde 5. Detenerse antes de consumir las últimas 2 deja `2` desde 2. |
| B04–B05 | Recibir `[3, 3, 1]`: las posiciones son distintas, aunque los dos primeros valores coincidan. Totales parciales: `3 → 6 → 7`. Con `[]`, total 0 sin acceder a la primera posición. | Saltarse una lectura repetida deja 4. El vacío descarta empezar siempre por el primer dato. |
| B06 | Con esos mismos datos, tomar los mayores que 1. Son 2 lecturas y suman 6. | Añadir siempre 1 sirve para contar, pero no para sumar los importes. |
| B07 | Conservar las lecturas mayores que 1 de `[3, 1, 3]`: `[3] → [3] → [3, 3]`. Con `[]` devolver `[]`. | Cortar al encontrar 1 pierde la última lectura. Repetir sin plantilla de construcción antes de pasar a B08. |
| B08 | Desde 2, pisos visitados `[2, 1, 0]`, cargas tras consumir `[1, 0]`. Desde 0, pisos `[0]`, cargas `[]`. | El origen es una visita, pero no es un consumo. La primera diferencia aparece antes de descontar nada. |

### 6.2 Ficha de muestra: ¿cuántas veces se abrió la puerta?

**Ubicación:** B10, después de comparar dos lecturas seguidas y practicar el recuerdo de la anterior. **Modalidad:** práctica con `solve(data)`. **Decisión:** reconocer el comienzo de un episodio, frente a contar el tiempo que dura.

**Enunciado para el alumno.** Un sensor anota `0` cuando la puerta está cerrada y `1` cuando está abierta. Antes de la primera lectura estaba cerrada. Recibes las lecturas en orden. Devuelve cuántas veces se abrió la puerta. Si permanece abierta durante varias lecturas, cuenta una sola apertura. Si no hay lecturas, devuelve cero.

**Entrada y resultado.** `data` es una lista de 0 a 100 enteros, todos `0` o `1`. Se devuelve un número entero. La plantilla mantiene la firma conocida y un retorno provisional. No hace falta leer ni imprimir.

| Ejemplo público | Resultado | Explicación |
| --- | ---: | --- |
| `[0, 1, 1, 0, 1]` | 2 | Se abre en la segunda lectura, continúa abierta en la tercera y vuelve a abrirse en la quinta. |
| `[1, 1, 1]` | 1 | Estaba cerrada al empezar. Las tres lecturas forman una sola apertura. |
| `[]` | 0 | No hay noticia de ninguna apertura. |

**Traza que ilustra la explicación de la solución:**

| Lectura | Antes | Ahora | ¿Empieza una apertura? | Total |
| --- | --- | --- | --- | ---: |
| 1 | Cerrada | Cerrada | No | 0 |
| 2 | Cerrada | Abierta | Sí | 1 |
| 3 | Abierta | Abierta | No | 1 |
| 4 | Abierta | Cerrada | No | 1 |
| 5 | Cerrada | Abierta | Sí | 2 |

**Tres pistas, abiertas a petición:**

1. «Si ves tres lecturas de puerta abierta seguidas, ¿cuántas veces hizo falta abrirla?».
2. «Compara lo que ocurría justo antes con lo que ocurre ahora. ¿Qué pareja de estados te interesa?».
3. «Anota el estado anterior, el actual y el total. Antes de preparar la siguiente fila, comprueba que aún puedes comparar los dos estados de esta».

**Revisión editorial:** derivar a mano las salidas antes de mirar la referencia. Descartar respuestas que sumen unos, cuenten todos los cambios, pierdan la primera apertura o dejen de buscar después de una. Aceptar comparaciones de vecinos o una señal de estado. Las variantes privadas se escriben y guardan únicamente en las fuentes privadas de evaluación. No se exige un estilo de código concreto.

**Nuevo contexto, más adelante:** contar episodios de ruido por encima de un umbral. **Contraste:** si ahora piden cuántas lecturas superan el umbral, hay que volver a B06; contar episodios daría otra respuesta. Este par permite distinguir comprensión de repetición.

### 6.3 Ensayo L1 · De contar fichas a repartir cantidades

Cada ficha registra un grupo y una cantidad entera no negativa. Usar primero la lectura de campos de C04 y la detección de una primera aparición de C05. En C06 empezar con dos contadores ya preparados; después dar solo el acceso por el nombre del grupo. Antes de C07 pedir que se construyan los contadores desde cero para cualquier grupo, también si aparece intercalado.

| Ficha recibida | C06: número de fichas por grupo | C07: cantidad acumulada por grupo | Total general |
| --- | --- | --- | ---: |
| Ninguna | `{}` | `{}` | 0 |
| Azul, 4 | Azul: 1 | Azul: 4 | 4 |
| Verde, 0 | Azul: 1, Verde: 1 | Azul: 4, Verde: 0 | 4 |
| Azul, 3 | Azul: 2, Verde: 1 | Azul: 7, Verde: 0 | 7 |

**Primera diferencia.** Sumar uno en vez del importe falla ya en la primera ficha. Omitir cantidades de cero borra Verde en la segunda. Reiniciar cada grupo al verlo pierde el 4 de Azul en la tercera. Si todas las cantidades fueran 1, contar y sumar parecerían equivalentes.

**Retirada de ayuda.** En C07 mantener primero el recorrido de C06 y cambiar solo qué se añade. Después retirar el recorrido. Al pedir también el total, proporcionar la forma de devolver ambos resultados y comprobar que `7 + 0 = 7`. Repetir con el orden Azul, Azul, Verde: cambian los pasos intermedios, no los totales. Si se pierde una clave, volver a C06 antes de sumar otra responsabilidad.

## 7. Proyectos que comprueban una idea

Cada hito tiene datos iniciales y plantilla propios para poder retomarlo sin copiar el código anterior. La copia entre hitos compatibles es voluntaria y no arrastra completados. Los primeros proyectos pueden ser programas de un solo archivo.

| Proyecto | Contrato resumido | Ejemplo que revela un fallo | Qué debería poder defender la persona |
| --- | --- | --- | --- |
| A11 · Sala de lectura | 12 plazas. Ocupación inicial de 0 a 12. Grupo de 1 a 12. Se admite completo si cabe. Responder «esperar» si no cabe, «completa» si entra y llena la sala, «disponible» si entra y sobra lugar. | Con 9 ocupadas, comparar grupos de 2, 3 y 4. | Por qué la igualdad admite al grupo y por qué nunca se acepta solo una parte. |
| B12 · Ascensor | Pisos 0 a 5, inicio en 0. Cada orden es un desplazamiento entero. Si el destino quedaría fuera, se rechaza la orden completa y se sigue desde el mismo piso. | Con `[3, 4, -1]` queda la traza `[3, 3, 2]`. Recortar al máximo daría otro recorrido. | Qué estado permanece tras un rechazo y por qué importa el orden. |
| C12 · Ludoteca | Estado por juego: libre o prestado. Prestar solo uno libre; devolver solo uno prestado. Identificador desconocido u orden incompatible se rechaza sin modificar el resto. Guardar el estado aceptado, no los rechazos de llamadas previas. | Prestar A, intentar prestar A de nuevo, prestar B y devolver A. Al reabrir, A está libre y B sigue prestado. | Qué regla controla cada cambio, cómo comprobarla aislada y cómo detectar si solo se guardó en memoria. |
| D14 · Expedición de rescate | Desde una base libre, informar del equipo que puede llegar, los minutos mínimos a pie y el número de rutas con camilla. | Un muro puede obligar a subir en el último paso. La brigada llega en cuatro minutos y la camilla queda sin ruta. | Por qué basta la primera llegada por capas para medir el tiempo y hacen falta todos los aportes para contar rutas. |

Para C12 enseñar primero la regla en memoria. Después usar archivos ya presentados. Si se usa `verifyPersistence`, los eventos deben entrar como lista, la segunda llamada es `solve([])` en otro proceso del mismo caso y cada caso declara el resultado de esa llamada. Nada depende de que se conserven archivos entre envíos. Referencia: `docs/project-execution.md`.

## 8. Contrato de autoría y evaluación

### Ficha obligatoria antes de redactar cada ejercicio

- **Propósito:** «Al terminar, podrá decidir…». Indicar la confusión que se quiere distinguir y la pregunta de salida.
- **Entrada pedagógica:** conocimientos anteriores enlazados, qué viene preparado en la plantilla, qué se enseña aquí, qué debe decidir y qué ayuda se retira. Revisar el ejercicio anterior y el siguiente juntos.
- **Prueba a mano:** un ejemplo normal y un contraste que cambie la decisión. Si dos interpretaciones razonables dan respuestas distintas, corregir la consigna.
- **Problema:** título orientado al objetivo, enunciado directo, dominio, resultado, orden, empates, vacíos y casos inválidos solo cuando correspondan. Evitar narración decorativa, términos nuevos sin explicar y supuestos matemáticos ocultos.
- **Ayuda:** teoría breve con un ejemplo de otro contexto, tres pistas distintas (observar, relacionar, comprobar), error común específico y solución voluntaria explicada por estados y decisiones. Una técnica puede mostrarse si enseñarla es el objetivo; no dar la decisión principal en una práctica autónoma.
- **Prueba editorial:** referencia privada, variante válida cuando la haya, una respuesta incorrecta creíble y el motivo por el que falla. Explicar qué mide el juez y qué solo puede observarse fuera de él.
- **Continuidad:** habilidad recuperada, siguiente variante y punto de repaso. Los requisitos orientan; no bloquean rutas. Tiempo estimado provisional, sin atribuirlo a mediciones reales.

### Información compartida entre rutas y entrenamiento

Desde L1, cada ficha incluye una descripción corta que permita responder **«¿Qué decisión puede volver a practicar esta persona y en qué condiciones?»**. Estos datos se especifican en el contenido editorial; L0.1 no presupone columnas nuevas en la base de datos.

| Campo de diseño | Ejemplo para el sensor de B10 |
| --- | --- |
| Habilidad principal estable | `detectar-inicio-episodio`: distinguir una transición de un estado mantenido. |
| Habilidades y formas de entrada necesarias | Recorrer una lista, recordar el dato anterior, decidir y contar. Recibir una lista de enteros y devolver un entero con la firma ya conocida. |
| Qué se practica y qué viene dado | La firma se entrega. La persona decide cuándo contar y qué recordar. Solo esas decisiones aportan evidencia para retos posteriores. |
| Familia y variante | `cambios-de-estado` · `contar-aperturas`. Dos textos que solo cambian «puerta» por «ventana» son la misma variante lógica. |
| Dificultad y motivo | Combinar dos decisiones conocidas: recordar y contar el comienzo. Más exigente que sumar lecturas, menor que conservar la racha más larga. |
| Modalidad y apoyo | Resolver con plantilla mínima. Una variante de depuración puede proporcionar el recorrido y dejar mal la condición. |
| Aptitud para entrenamiento | Apto cuando se haya practicado la detección de cambios y estén cubiertos los requisitos. Una demostración resuelta o un proyecto largo pueden marcarse como no aptos. |
| Transformaciones permitidas | Cambiar el estado inicial si se declara, contar cierres o cambiar de contexto. Añadir un umbral solo si comparar con un límite ya está cubierto. |
| Evidencia y versión | Identificador de la actividad que ejercita cada decisión, edición, versión de la familia y razones para descartar una combinación. |

El nombre de la habilidad se conserva al cambiar un título, idioma de una etiqueta o ejemplo. Se crea una habilidad distinta si cambia la decisión. Los campos técnicos se traducen a texto natural en la interfaz; no son etiquetas que el alumno deba conocer. Preparar una matriz por lote con las correspondencias y comprobar que cada requisito apunta a una práctica anterior válida.

### Reglas de comprobación

1. Respetar `PROGRAM` y `FUNCTION`. Trabajar primero con números, mensajes y datos pequeños. Cambiar de contrato con un problema ya resuelto. No exponer JSON como requisito inicial de programación.
2. Respetar `src/lib/editorial-tests.ts`: 1–10 casos, al menos uno visible y, con entrada variable, al menos tres entradas diferentes y alguna oculta. Buscar dos ejemplos públicos contrastantes cuando aporte información. Para un programa fijo sin entrada basta la salida correspondiente.
3. El ejemplo público debe enseñar una distinción. Los casos ocultos combinan reglas ya declaradas; nunca introducen condiciones secretas. Ni sus datos ni errores brutos llegan a las ayudas, mensajes o resumen del cliente.
4. Plantilla ejecutable y sin resolver todo el reto, salvo modalidad de observación explícita. Usar ejemplos de predicción como actividad de lectura cuando baste. No otorgar dominio por pulsar ejecutar. Reglas conceptuales existentes solo en programas guiados secuenciales sin entrada compatibles.
5. Aceptar resultados equivalentes de estrategias válidas. No deducir de la salida que se usó un bucle, una función auxiliar, una complejidad determinada o una predicción previa. Si importa un estado intermedio, convertirlo en parte natural del resultado o en pregunta para la reflexión.
6. En cada bloque incluir un error lógico reparable y una transferencia sin receta. En cada cierre verificar que ninguna técnica, formato ni decisión exigida por primera vez sea imprescindible para aprobarlo.

**Matriz de control a completar por lote** (ejemplo de lectura, no datos medidos):

| Decisión | Primera explicación | Práctica con apoyo | Construcción propia | Recuperación con otra consigna |
| --- | --- | --- | --- | --- |
| Incluir la igualdad | A07 | A08 | A09 | A11 y B08 |
| Rechazar sin perder el estado | A08 | A10, en un caso | Final de A10 y, en secuencia, B11 | A11, B12 y C09 |
| Detectar el inicio de un episodio | B10, comparar vecinos | B10, detectar un cambio | B10, sensor | C03, grupos de símbolos |
| Recordar por clave | C04, consulta | C06, contadores | C07, subtotales | C09 y C12 |
| Justificar un descarte | B09, primera coincidencia | D03, intervalo dibujado | D03, búsqueda | D11 y D12 |

Si falta una columna importante, insertar un puente, volver a preparar la parte mecánica o mover el paso. No resolverlo simplemente agregando una pista que dicte el código.

## 9. Un reto más

**La persona entra con un clic.** Itera elige al azar un problema que se puede resolver con lo practicado. Después de intentarlo, la persona puede corregirlo, pedir otro o terminar. El nivel habitual se decide automáticamente. «Más fácil» y «Más difícil» permiten ajustar solo el próximo reto.

La práctica es continua porque siempre se puede volver a entrenar. Las familias y variantes revisadas son finitas. Si se agotan, se vuelve a practicar una decisión anterior y se identifica como repaso. La variedad útil consiste en que cambie algo que obligue a pensar.

### Banco de entrenamiento

«Un reto más» tiene problemas propios. Las 295 actividades de las rutas sirven para aprender y acreditar qué se ha practicado. Las 272 aptas para repaso siguen disponibles en su contexto de ruta y quedan fuera del sorteo. Cada reto exclusivo cuenta una vez, aunque tenga varias versiones, variantes o reintentos.

El [piloto E1](../prisma/python-training.ts) tiene cinco retos por nivel. Cada ficha identifica las actividades de ruta que aportan evidencia, el apoyo inicial, la decisión que cambia y el error que deben descubrir las pruebas.

| Fichas | Decisiones practicadas | Qué revisar antes de ampliar |
| --- | --- | --- |
| T01–T05 · Iniciación | Regresar al origen, contar uniones, detectar un cruce, priorizar una tarifa y repartir una reserva. | Hasta completar A03.3 hay pocas oportunidades de selección. Buscar otra decisión breve sin exigir lectura autónoma. |
| T06–T10 · Principiante | Comparar extremos, cobrar excesos, recordar descensos, desempatar y contar personas rechazadas. | Añadir alternativas para quienes saben repetir pero aún no manejan listas. |
| T11–T15 · Intermedio | Separar palabras, reconocer ausencias, ordenar segundas visitas, acumular máximos y aislar saldos. | Revisar la cobertura de funciones auxiliares y copias independientes. |
| T16–T20 · Avanzado | Intersecar secuencias, acortar un tramo, comprobar anidación, limitar el alcance y comparar planes. | Explorar árboles y selección de estrategias sin repetir los problemas de ruta. |

La [primera ampliación E2.1](../prisma/python-training-expansion.ts) añade 30 retos. Al completar A01 en orden ya se puede entrenar con T21. Al terminar A03 se dispone de tres retos frente a uno en el piloto. Quien completa B01–B03 con sus antecedentes puede practicar cinco retos de Principiante antes de aprender listas.

| Fichas nuevas · total por nivel | Práctica previa y decisión que cambia | Qué falta reforzar |
| --- | --- | --- |
| T21–T27 · 12 de Iniciación | A01–A03: deshacer acciones y combinar una lectura con una cuenta. A04–A06: invertir el sentido del cambio, conservar un código y separar pérdidas por unidad y por lote. A07–A09: comparar con margen y clasificar después de una ventaja. | A10: combinar condiciones sin perder la cantidad anterior al rechazar una operación. |
| T28–T36 · 14 de Principiante | B01–B03: limitar un ascenso, cambiar el coste de cada vuelta, reservar antes de duplicar y decidir cuándo parar. B04–B10: distinguir la última pareja, perder capacidad sobrante, registrar antes de salir y descontar el arranque de una racha. | B09 y B11: elegir entre primera y última coincidencia y reanudar una secuencia tras un rechazo. |
| T37–T44 · 13 de Intermedio | C01–C03: usar retornos independientes, desempatar palabras y detener un prefijo. C05–C09: descartar repetidos completos, desempatar por el momento del voto, separar dos copias y detectar la primera transición imposible. | C07: distinguir subtotales y frecuencias con claves intercaladas. |
| T45–T50 · 11 de Avanzado | D01, D03 y D06–D08: contar inversiones, hallar el último índice válido, dividir cantidades impares, sumar según los hijos y medir lados expuestos. D11: cubrir intervalos con el mínimo de fotos. | D09–D10 y D13: distinguir alcance, distancia mínima y cantidad de caminos. |

La [segunda ampliación E2.2](../prisma/python-training-second.ts) añade 30 retos. Recupera el rechazo de una operación en tres niveles: conservar dos cantidades en T53, decidir con la última lectura válida en T60 y mantener al titular correcto en T74. Las fichas especifican qué ejercicios resueltos permiten proponer cada reto aunque se hayan saltado otros pasos de la ruta.

| Fichas nuevas · total por nivel | Práctica previa y decisión que cambia | Qué revisar antes del siguiente lote |
| --- | --- | --- |
| T51–T54 · 16 de Iniciación | A07–A10: reconocer un turno que cruza medianoche, cancelar solo si fallan ambas opciones, trasladar un lote y aplicar un vale antes de comprobar el saldo. | Con A01 completo sigue habiendo un solo reto. Buscar transferencias de orden y lectura que no exijan condiciones. |
| T55–T63 · 23 de Principiante | B05–B11: localizar una ronda por saldo acumulado, recordar ambos sentidos, elegir un mínimo admisible, detectar reanudaciones y récords. Al rechazar, decidir qué ocurre con la referencia, un beneficio, las existencias o la posición. | B07–B08: producir secuencias en orden con una condición de corte. Evitar más cambios de saldo si repiten una decisión. |
| T64–T74 · 24 de Intermedio | C04–C09: distinguir ausencia y cero, ordenar despedidas, excluir nombres ya conocidos, consumir copias y contar días distintos. Separar cantidades, frecuencias y máximos, revisar diferencias por turno, reconocer el primer subtotal suficiente y conservar precios o titulares. | C01–C03: componer funciones y comprobar resultados intermedios. C08: separar copias cuando solo una propuesta se confirma. |
| T75–T80 · 17 de Avanzado | D09–D10: comparar zonas, distinguir solo ida y retorno, decidir a qué puertos debe llegar el aviso y sumar las esperas. D12–D13: contar secuencias según el último salto y minimizar el coste de un camino. | D04–D06 y D12: justificar un descarte, restaurar una elección y distinguir el orden de atención. |

La [tercera ampliación E2.3](../prisma/python-training-third.ts) cierra el lote previsto con 40 retos. Entre bases y variantes, las habilidades principales distintas pasan de 68 a 88. Al terminar A01 en orden hay dos retos disponibles y al terminar A03 hay seis y una variante. La selección sigue comprobando cada antecedente por separado.

| Fichas nuevas · total por nivel | Práctica previa y decisión que cambia | Qué observar en la práctica |
| --- | --- | --- |
| T81–T84 · 20 de Iniciación | A01–A03 y A05.3: reparar una repetición, distinguir la cuenta de su resultado, omitir un dato al invertir los demás y reutilizar una cantidad en dos sumas. | T81 y T82 tienen salida fija. Pedir que expliquen qué cambia al añadir un golpe o invertir los sumandos. |
| T85–T96 · 35 de Principiante | B02 y B07–B10: alternar, detener una lista, cubrir un cupo, repetir etiquetas e incluir un extremo irregular. Conservar el avance sobrante, las diferencias, cada racha o el último valor válido. T95 guarda incluso los grupos vacíos; T96 conserva solo el grupo abierto. | Observar si distinguen ignorar un dato, cerrar un grupo y terminar el recorrido. La misma señal puede exigir decisiones distintas. |
| T97–T112 · 40 de Intermedio | C01–C02: encadenar operaciones, comparar planes independientes y detectar errores corregidos o nuevos. C03 y C05: conservar fronteras entre palabras y grupos. C08–C09: separar versiones al corregir, rechazar un lote, restaurar o confirmar una sola propuesta. | T97 devuelve el paso intermedio. En T109–T112 revisar qué debe conservarse tras editar. La salida por sí sola no acredita cómo se organizaron las funciones o las copias. |
| T113–T120 · 25 de Avanzado | D04–D06: deslizar una franja, excluir un punto, reincorporar un turno, rehacer y registrar al volver de una llamada. D12–D13: restaurar una elección, detectar cuándo ya es imposible completar un equipo y contar solo las selecciones óptimas. | Contrastar en T119 el exceso con la falta de candidatos. En T120 justificar por qué es seguro abandonar una rama y cuándo hay que reiniciar el recuento. |

**Variantes locales, versión 1.** El servidor construye solo las doce combinaciones previstas, además de sus bases. La sesión guarda la edición, el identificador concreto y la versión. Cada pareja tiene al menos un ejemplo público en el que la misma entrada exige respuestas distintas.

| Base y variante | Decisión y requisitos |
| --- | --- |
| T26 y T26-salida | Pasar de una ventaja estricta de la entrada a una ventaja mínima de dos en la salida. La segunda añade A04.2 para calcular el margen. |
| T36 y T36-actual | Medir el mejor tramo o el que sigue activo. Solo el récord exige B10.7. |
| T39 y T39-ultima | Conservar la primera o la última palabra entre las más largas. Ambas necesitan práctica de desempate en B09.7. |
| T48 y T48-ramas | Sumar las hojas o los medidores con hijos. Ambas recuperan la distinción de D07.2 y el recorrido de D07.3. |
| T51 y T51-relevo | Estar de guardia durante la noche o cambiar de turno en dos horas exactas. Ambas usan A10.2; el intervalo requiere A10.4 y el relevo, A07.1. |
| T55 y T55-ultima | Localizar la primera o la última ronda que termina con la insignia. Para conservar el último índice se añade B09.7. |
| T69 y T69-visitas | Descontar un ejemplar por entrega y sumar los prestables por sala (C07.2 y B06.6), o contar visitas con entrega (C06.6 y B06.5). Una entrega de un solo libro distingue las reglas. |
| T77 y T77-ambas | Aceptar el primer aviso o exigir que llegue a ambos puertos. D09.6 y D10.2–D10.3, junto con D10.5, permiten distinguir dirección, distancia y ausencia. |
| T84 y T84-total | Sumar por recorrido con la sala compartida en ambos o contar una vez a cada visitante. La primera exige seleccionar y reutilizar datos de A03.2–A03.3; para la segunda bastan A03.1 y A03.4. |
| T86 y T86-cierre | Terminar antes del primer cero o incluirlo. B07.5 permite revisar el corte y B08.4 sitúa la anotación. Las dos requieren B07.2, B09.4 y A07.1. |
| T106 y T106-solas | Representar una vez cada grupo repetido o conservar solo los grupos de una letra. Ambas recuperan C03.3, C03.6, B10.2 y B10.5. |
| T113 y T113-todos | Devolver el primer inicio con suma máxima o la lista de todos los empates. Ambas parten de D04.5. La primera requiere el desempate de B09.6 y la segunda combina B09.5 con B07.4. |

La [auditoría](../tests/python-pilot-audit.test.ts) comprueba ambas soluciones en todas las parejas de longitudes de fila permitidas, secuencias binarias de hasta nueve horas, textos de hasta seis caracteres sobre `a`, `b` y `|`, y todas las formas de árbol admitidas con lecturas de prueba. El juez comprueba los resultados. La elección de estrategia y su justificación se trabajan con las preguntas de cierre.

Para E2.2 se contrastan las 24 horas, secuencias de hasta cuatro rondas con cinco cambios posibles, hasta tres visitas con dos salas y tres cantidades posibles, y los 4.096 conjuntos de enlaces dirigidos entre cuatro islas en un orden fijo. Se comprueban además todos los valores admitidos por T52, T53, T54 y T79. Los casos de auditoría se mantienen separados de la evaluación del alumno.

Para E2.3 se verifican las dos soluciones de las 42 fichas con entrada en 37.816 combinaciones de ficha y entrada. Entre ellas están las 1.000 distribuciones posibles del museo para cada regla, las 2.047 filas de bancos de T118 y las 8.184 secuencias de respuestas de T119. Para los dominios mayores se ensayan subconjuntos: por ejemplo, T120 contrasta todas las listas de hasta cuatro paquetes y añade ejemplos más largos en su evaluación.

El banco completo contiene **124 retos** y tres variantes adicionales por nivel.

| Iniciación | Principiante | Intermedio | Avanzado | Total |
| ---: | ---: | ---: | ---: | ---: |
| 22 | 35 | 42 | 25 | 124 |

| Entrega | Retos nuevos | Acumulado |
| --- | ---: | ---: |
| E1 · Piloto | 20 | 20 |
| E2 · Primera ampliación | 30 | 50 |
| E2 · Segunda ampliación | 30 | 80 |
| E2 · Tercera ampliación | 40 | 120 |
| [E4.2 · Contraejemplos en Intermedio](#98-modalidades-y-seguimiento) | 2 | 122 |
| [E4.3 · Predicción en Iniciación](#98-modalidades-y-seguimiento) | 2 | 124 |

**Antes de incorporar un reto**, aplicar el [contrato de autoría y evaluación](#8-contrato-de-autoría-y-evaluación) y dejar evidencia de estas comprobaciones en su ficha.

1. **Propósito y variedad.** Explicar qué decisión debe tomar la persona, dónde la practicó y qué cambia frente al problema más parecido de las rutas o del banco. Cambiar solo nombres o cifras se considera repaso.
2. **Claridad y ayudas.** Revisar que se entienda el enunciado con la teoría cerrada. Comprobar que las tres pistas ayuden de forma progresiva sin revelar la respuesta y que la solución explique el razonamiento paso a paso.
3. **Evaluación.** Derivar a mano los resultados y cubrir los casos límite pertinentes. Validar con Piston real la plantilla, la referencia y las alternativas válidas. Comprobar que las pruebas detectan al menos un error habitual. Aplicar estos controles a cada [variante](#97-cómo-producir-variantes-fiables).

**Después de cada entrega**, revisar por nivel las decisiones cubiertas, las repeticiones y las habilidades sin práctica suficiente. Corregir los problemas de calidad antes de ampliar. Documentar qué carencias justifican el siguiente lote y ajustar su tamaño o cerrar el banco si la cobertura ya es suficiente.

### 9.1 Qué ocurre antes y después de terminar las rutas

| Situación | Respuesta de Itera |
| --- | --- |
| Aún no hay una práctica compatible | Ofrecer el primer paso disponible o el siguiente de la ruta. No presentar un botón que abra un entrenamiento vacío. |
| Hay un único reto compatible | Ofrecer «Un reto más» la primera vez y «Volver a practicar» si ya se completó. |
| Hay un ejercicio de ruta pendiente | Mantener «Continuar» como acción principal. «Un reto más» es una alternativa que no desplaza el pendiente. |
| Se termina un bloque | Mostrar la siguiente parte de la ruta y, como opción, un reto que recupere una idea ya practicada. |
| Se completan A, B y C | Reconocer el final del recorrido principal. Ofrecer entrenamiento y la ruta D como profundización opcional. No introducir temas de D automáticamente. |
| Se completan las cuatro rutas | Inicio destaca «Un reto más». Permanecen accesibles las rutas completadas, el catálogo, el repaso y el historial. La práctica sigue disponible sin reiniciar porcentajes. |
| La persona se fue a mitad de un reto | Al volver al entrenamiento, ofrecer «Retomar reto» con el mismo enunciado, versión, código y ejemplos. La ruta conserva su propio «Continuar». |
| Sin candidatos vigentes | Usar los repasos y el catálogo disponibles. Distinguir una edición sin publicar de haber resuelto todo. |

**Ejemplo al terminar las cuatro rutas:**

> **Has completado las cuatro rutas.**
>
> Pon a prueba lo que aprendiste con un problema diferente.
>
> **Un reto más** · Ver mis soluciones

El alumno no tiene que escoger duración, cantidad, tema ni nivel antes de empezar. No hay actividad obligatoria ligada al calendario, rachas de asistencia, vidas, clasificación ni cronómetro. El diario de actividad existente sigue siendo un registro consultable. La práctica libre del catálogo mantiene sus filtros.

### 9.2 Qué se ve en el taller

1. **Abrir.** Desde Inicio o un cierre de ruta, entrar directamente en el taller. Mostrar «Entrenamiento» y un enunciado limpio. Evitar anunciar el algoritmo si reconocerlo forma parte del reto. Una explicación breve de la elección puede decir «Recuperas una idea que practicaste antes».
2. **Resolver.** Usar el editor, las pistas escalonadas, los ejemplos y la comprobación habituales. En un intento incorrecto se conserva el mismo problema para poder revisar la primera diferencia y volver a probar. Pedir otro voluntariamente sigue siendo posible.
3. **Elegir el siguiente paso.** «Otro reto» mantiene la selección automática. «Más fácil» y «Más difícil» piden directamente otra propuesta en la dirección solicitada. Nunca transforman silenciosamente el reto abierto ni sus pruebas. «Terminar» permite salir sin tener que resolver uno más.
4. **Retomar.** Recargar la página no sortea un ejercicio nuevo. Al salir se conserva el trabajo recuperable. Cambiar de reto conserva el borrador anterior asociado a su propia instancia, sin copiarlo en la plantilla nueva. Un intento en curso sigue vinculado al problema que se evaluó.
5. **Volver a la ruta.** Terminar vuelve al punto de entrada con su contexto. Desde Inicio, «Continuar» recupera el pendiente curricular anterior. Si el entrenamiento constituye la única actividad pendiente, se presenta como tal.

Mantener visibles el enunciado, el código y el resultado. En móvil y teclado deben estar al alcance las mismas decisiones. No sustituir una corrección pendiente con una pantalla de felicitación ni cargar automáticamente el siguiente enunciado.

### 9.3 Cómo seleccionar un reto adecuado

**Tres preguntas distintas:** ¿ha tenido ocasión de practicar esta idea?, ¿qué esfuerzo pide esta variante?, ¿cuándo vio algo parecido por última vez? Resolver un ejercicio es evidencia de práctica, no una certificación de dominio.

1. **Reunir candidatos.** Sortear únicamente retos del banco de entrenamiento validados para Python y compatibles con la edición activa. En E1 se usa el piloto. En E2 se incorporan los lotes y variantes aprobados. El reto puede ser nuevo para la persona aunque ya haya practicado las habilidades necesarias.
2. **Comprobar requisitos uno a uno.** Para cada decisión y representación que el reto exige, buscar una actividad de referencia superada donde el alumno realmente la practicó. Una plantilla que trae el bucle escrito no acredita que ya se haya construido uno. Ver teoría, abrir una pista, ejecutar ejemplos, el nivel declarado o el diagnóstico no sustituyen esa evidencia.
3. **Respetar los saltos voluntarios.** Si alguien ha resuelto una tarea avanzada suelta, no suponer realizadas todas las anteriores. La elegibilidad se calcula por habilidad, no por el índice del último ejercicio. El filtro limita las sugerencias automáticas; las rutas y el catálogo siguen siendo libres.
4. **Elegir un esfuerzo.** Partir de variantes cercanas a las prácticas recientes de esa familia. Con poca información, empezar con una tarea breve y conocida. Evitar saltar dos grados de dificultad en una propuesta. El ajuste manual tiene prioridad para la siguiente elección.
5. **Rotar.** Priorizar familias distintas de las últimas cuando haya alternativas. Elegir primero una familia y después una variante para que una familia grande no monopolice la práctica. Evitar una variante lógica reciente aunque cambien los nombres o las cifras. Permitir que el alumno pida explícitamente repetir un problema.
6. **Resolver la falta de variedad.** Si escasean candidatos, relajar primero la separación temporal entre familias y después las repeticiones. Nunca relajar los requisitos, la validación ni la privacidad. Si no hay otro nivel válido en la dirección pedida, indicarlo y ofrecer uno equivalente o el siguiente aprendizaje de la ruta.
7. **Fijar la propuesta.** Una vez elegida, la identidad, versión y casos no cambian por recarga, reintento, revisión editorial posterior o doble clic. Los resultados se atribuyen a esa misma instancia.

### 9.4 Dificultad automática y ajuste puntual

La dificultad se mide por las decisiones que hacen falta y el apoyo disponible, no por el número de líneas o el tamaño de los números. Una tarea difícil de A puede exigir más razonamiento sobre límites sin pedir un bucle de B.

| Grado editorial | Trabajo que exige | Ejemplo, si hay antecedentes suficientes |
| --- | --- | --- |
| 1 · Reconocer | Localizar una decisión en una estructura preparada. | Corregir una comparación que deja fuera la igualdad. |
| 2 · Aplicar | Formular por cuenta propia una regla conocida. | Contar cuántas mediciones alcanzan un umbral. |
| 3 · Combinar | Coordinar dos decisiones ya practicadas. | Distinguir una medición alta del comienzo de un episodio. |
| 4 · Elegir estrategia | Decidir qué estado conservar, contrastar alternativas y justificar un límite. | Elegir el episodio más largo y conservar el primero en caso de empate. |

**Ajuste manual.** Intentar subir o bajar un grado respecto del reto mostrado, dentro de la misma habilidad si es posible. Si no existe una opción en ese grado, ofrecer una alternativa compatible y decir qué cambia. No modificar el nivel declarado, el diagnóstico, la ruta recomendada ni una preferencia permanente. El siguiente «Otro reto» vuelve a la selección automática.

**Adaptación por práctica reciente, E3.** El [selector](../src/lib/training.ts) parte del menor grado disponible. Después considera las últimas 16 instancias de la cuenta y edición, siempre que sigan siendo compatibles y con la misma versión. Evita los tres contextos recientes cuando hay alternativas dentro de la finalidad elegida. Sortea primero la familia y después la ficha. El grado editorial, no el orden de las rutas, limita el cambio a un paso. Si se agota un grado, puede recuperar una idea del anterior antes de repetir. Si no hay otro reto cercano, ofrece repaso.

Cada contexto (base y variantes) aporta como máximo un resultado. Solo cuentan comprobaciones completas. Corregir un fallo en la misma instancia cuenta como acierto. En una predicción de salida fija, la corrección tras ver el resultado y el acierto en un repaso se tratan como práctica con ayuda, no como una nueva predicción autónoma. Los ejemplos, saltos, pistas e incidencias no son fallos. Si se abrió la solución antes de acertar, se busca otra aplicación de la misma habilidad y grado sin contar un acierto autónomo. Las sesiones previas a la [migración de E3](../prisma/migrations/20261220140000_training_solution/migration.sql) sirven para rotar, no para inferir resultados sin ayuda.

Dos fallos en contextos distintos de grado 1 o 2 permiten reforzar la misma habilidad, preferiblemente con más apoyo. Un acierto posterior interrumpe esa serie. Los fallos en los grados 3 y 4 no identifican una decisión concreta. Dos aciertos en contextos distintos del grado actual permiten probar el siguiente. Para combinar en grado 3 se buscan dos antecedentes distintos recuperados entre ambas prácticas.

Los pesos de selección son una hipótesis de diseño, no porcentajes de rendimiento de una persona:

| Finalidad | Peso inicial | Condición |
| --- | ---: | --- |
| Reforzar | 40 % | Hay evidencia repetida de una dificultad concreta. Sin ella, repartir el peso entre las otras opciones. |
| Consolidar | 30 % | Recuperar una idea practicada hace tiempo o en pocos contextos. |
| Combinar | 20 % | Las decisiones ya se practicaron por separado y su combinación tiene un puente previo. |
| Desafiar | 10 % | Un grado más de razonamiento dentro de lo aprendido. |

Si una categoría queda vacía, redistribuir solo entre las que tengan candidatos. Con poca evidencia, priorizar consolidación y diversidad. No imponer la mezcla a una persona que ha pedido explícitamente otra dificultad.

### 9.5 Ejemplo de una experiencia completa

Lucía ha llegado a B06. Sabe recorrer, comparar, sumar y contar. Tiene abierto un ejercicio de ruta sobre importes. Todavía no ha practicado recordar la lectura anterior.

| Acción | Propuesta o resultado | Por qué encaja |
| --- | --- | --- |
| Abre «Un reto más» | «De estas mediciones, ¿cuántas alcanzan 20 grados?» | Recorrido con una condición conocida. |
| Pide «Más difícil» | «Suma solo los importes de 10 a 30, ambos incluidos». | Si ya practicó ambas fronteras y la suma condicionada, cambia la decisión sin introducir memoria de la vuelta anterior. |
| Pide «Más fácil» | «La plantilla excluye los 10 exactos. Corrige esa frontera». | Aísla una decisión y deja preparada la mecánica. |
| Elige «Otro reto» | Se sortea una familia compatible, por ejemplo, un cálculo de plazas. | El ajuste fue puntual. Se evita repetir tres veces el mismo patrón si existen alternativas. |
| Termina | En Inicio vuelve a encontrar el ejercicio de importes con su código. | El entrenamiento no completa ni desplaza el pendiente. |
| Regresa después de practicar B10 | Ahora puede aparecer «¿En cuántas ocasiones empezó un episodio de calor?». | Acaba de practicar la decisión que faltaba. |

### 9.6 Familias y generación local

Una familia agrupa problemas que comparten una forma de razonar. Cada variante declara qué cambia, qué conocimientos necesita y cómo distinguir una respuesta correcta de una equivocación razonable. Las variantes se diseñan en español por adelantado. El motor local selecciona y combina únicamente opciones compatibles.

| Familia | Primera oportunidad de práctica | Variación que exige pensar | Error que debe descubrir la evaluación |
| --- | --- | --- | --- |
| Orden de instrucciones | A01 | Corregir un paso que ocurre antes de su requisito. | Mensajes correctos en orden imposible. |
| Estado y asignación | A03–A04 | Informar del valor inicial, final o cambio neto. | Perder el valor inicial antes de consultarlo. |
| Fronteras y decisiones | A07–A10 | Cambiar «más de» por «al menos», o introducir una excepción ya practicada. | Aceptar el caso de igualdad cuando no corresponde. |
| Repetición y extremos | B02–B08 | Registrar antes o después de consumir. | Una lectura de más al empezar en cero. |
| Resúmenes | B05–B06 | Preguntar por cantidad de elementos o suma de importes. | Sumar cuando había que contar. |
| Búsqueda y selección | B09 | Pedir primero, último o mejor con empate. | Detenerse demasiado pronto. |
| Cambios de estado | B10–B11 | Contar aperturas, cierres o episodios y variar el estado inicial. | Confundir duración y cantidad de episodios. |
| Agrupación | C04–C07 | Contar, sumar o comparar por grupo. | Reiniciar una categoría cuando reaparece. |
| Transiciones por identificador | C08–C09 | Intercalar órdenes válidas e inválidas de entidades distintas. | Modificar otra entidad cuando se rechaza una orden. |
| Descarte y exploración | D01–D14 | Elegir entre existencia, mínimo de pasos o número de rutas bajo reglas acotadas. | Usar la misma estrategia para objetivos incompatibles. |

Los bloques indican dónde buscar antecedentes, no desbloqueos automáticos. Una familia avanzada se divide en decisiones más pequeñas antes de implementarla. Cambiar solo cifras o personajes permite practicar con otros datos, pero no se cuenta como diversidad de razonamiento.

**Ejemplo de familia: episodios.** Para las lecturas públicas `[0, 1, 1, 0, 1]`:

| Pregunta | Resultado | Qué debe haberse practicado |
| --- | ---: | --- |
| ¿Cuántas lecturas muestran la puerta abierta? | 3 | Contar coincidencias. |
| Si empieza cerrada, ¿cuántas veces se abre? | 2 | Recordar la lectura anterior y detectar comienzos. |
| Si empieza cerrada, ¿cuántas veces se cierra? | 1 | Reconocer la transición inversa. |
| ¿Cuántas lecturas consecutivas dura la apertura más larga? | 2 | Reiniciar una racha y conservar el máximo. |

Estos ejemplos ilustran la progresión editorial. En el entrenamiento se mezclan otras familias entre propuestas para evitar que la persona deduzca mecánicamente qué técnica usar.

### 9.7 Cómo producir variantes fiables

1. Redactar un contrato por variante: dominio, regla, estado inicial, límites, empate, ausencia, forma de entrada y salida. Establecer combinaciones permitidas y prohibidas; no mezclar fragmentos de texto arbitrariamente.
2. Diseñar ejemplos públicos, plantilla, pistas, solución explicada y errores plausibles específicos. Derivar primero resultados a mano y contrastarlos con una referencia privada. Revisar la gramática de las combinaciones en español.
3. Empezar en E2 con un conjunto acotado de variantes preparadas y verificadas antes de servirlas. Generar localmente a partir de parámetros versionados; seleccionar solo instancias validadas. No ejecutar código del alumno en el proceso de la aplicación ni depender de IA o de servicios externos.
4. Comprobar las reglas del apartado 8. Para cada variante, descartar al menos un error plausible, aceptar estrategias equivalentes y validar la plantilla. Rechazar combinaciones ambiguas, imposibles, triviales por accidente o con salidas fuera de los límites. Contrastar con un cálculo independiente en dominios pequeños.
5. Guardar en el servidor una identidad de instancia que permita reproducir versión, parámetros y pruebas durante reintentos e historial. Evitar enviar al navegador información que permita reconstruir los casos ocultos. No crear una nueva fila pública del catálogo por cada pulsación.
6. Si falla una validación, retirar esa variante del sorteo y usar otra verificada. Si no hay alternativas, ofrecer un repaso compatible. Una incidencia de generación o ejecución no es un fallo del estudiante.

### 9.8 Modalidades y seguimiento

| Modalidad | Qué hace la persona | Qué se puede verificar |
| --- | --- | --- |
| Resolver | Construir una solución. | Resultados para el contrato publicado. |
| Completar | Tomar una decisión que falta en una plantilla. | Casos que distinguen esa decisión de la inicial. |
| Depurar | Reproducir un fallo, localizarlo y corregirlo. | Corrección del resultado, incluida una regresión. |
| Predecir | Anticipar una salida o estado antes de ejecutar. | En T123 y T124, comparar la respuesta enviada antes de ejecutar con la salida del programa de la ficha. En las demás, reflexión voluntaria. |
| Buscar contraejemplos | Encontrar una entrada válida que revele un defecto. | Comprobar dominio y diferencia entre la referencia y la versión defectuosa, sin exigir una entrada exacta ni revelar datos ocultos. |
| Comparar soluciones | Contrastar dos maneras de calcular el mismo resultado y programar una. | Comprobar el resultado. La persona explica por qué coinciden y cuál le resulta más clara. |
| Descomponer | Separar una decisión sobre un elemento del trabajo sobre el conjunto. | Comprobar los valores devueltos. El reparto de responsabilidades se revisa leyendo el código. |

La variedad se ofrece automáticamente, sin menú de configuración previo. En E4.1 la modalidad y una breve consigna acompañan al enunciado de 13 fichas ya existentes. E4.2 añade dos fichas con una comparación propia y E4.3 dos programas de lectura. E4.4 recupera dos fichas existentes. Las demás siguen sin etiqueta. No se deduce una modalidad del grado ni del código que quede en el borrador.

**E4.1 · Decisiones y contrastes públicos.** En cada nivel se recuperan tres formas de trabajar. No son pasos obligatorios ni se ofrecen en un orden fijo.

| Nivel | Completar · qué falta | Depurar · qué falla y qué conservar | Resolver · qué construir |
| --- | --- | --- | --- |
| Iniciación | T22 · Tras A02.2–3 y A03.1, añadir la segunda foto sin cambiar la primera. | T24 · A05.3 y A05.5: la puerta `004` pierde los ceros, `400` ya se conserva. | T23 · A04.2–3 y A04.5: seguir los asientos libres, no los pasajeros. |
| Principiante | T29 · B02.5–6: preparar la fila siguiente sin aumentar la primera. | T28 · B01.4–5 y A07.5: desde 8 la boya debe llegar a 10; desde 3 debe seguir llegando a 6. | T30 · B02.4 y B02.6: ordenar la reserva y el canje en cada ronda. |
| Intermedio | T37 · C01.3 y C01.5: aprovechar lo que entrega cada llamada. | T64 · C04.2–3 y C04.6: una oferta de cero se aplica; sin oferta se mantiene el precio normal. | T69 y T69-visitas · C07.2 o C06.6: un único libro suma una visita, pero no se presta. |
| Avanzado | T114 · D04.2–3: comparar ambos lados sin incluir el punto examinado. | T49 · D08.2–3 y D08.5: dos parcelas contiguas necesitan 6 metros; en diagonal siguen necesitando 8. | T118 · D12.2–4: formar las parejas permitidas una sola vez y en orden. |

La matriz resume los antecedentes; se exige cada `requires` de la ficha. La [auditoría](../tests/python-pilot-audit.test.ts) exige un fallo visible en toda plantilla editable y también un acierto visible en las de depuración. Contrasta dos soluciones en 6.345 combinaciones de esos cuatro retos. El juez comprueba el resultado, no si la persona localizó la causa, conservó el código inicial o razonó sin ayuda. En estas fichas, las predicciones y las explicaciones siguen siendo voluntarias.

**E4.2 · Buscar un contraejemplo.** En C02.4 se acorta una compra ya dada hasta reproducir un error. En [T121 y T122](../prisma/python-training-counterexamples.ts) se inventa el caso. Ambas recuperan la escritura de un mensaje de A01.2 y el contraste de C02.4. La plantilla prepara `print` con un ejemplo donde las reglas coinciden. No hay que reparar el algoritmo ni encontrar el caso más corto.

| Ficha · antecedente específico | Decisión y contraste | Dominio completo · versión 1 |
| --- | --- | --- |
| T121 · C03.5, grado 2 | Reconocer qué empieza una palabra. Un guion entre letras separa palabras; otro guion junto al primero no crea una nueva. | De 1 a 6 caracteres `a`, `b` o `-`, con letras en los extremos. 108 propuestas distinguen las cuentas y 378 no. |
| T122 · B10.2 y C05.3, grado 3 | Combinar la comparación entre vecinos con el recuerdo de visitas anteriores. Una repetición inmediata cuenta para ambas reglas; una vuelta tras otra sala, solo para la correcta. | De 1 a 5 visitas con `a`, `b` o `c`. 228 propuestas distinguen las cuentas y 135 no. |

Un `PROGRAM` sin entrada imprime una propuesta. Tras la normalización habitual, el [juez](../src/server/execution/judge.ts) descarta las que incumplen el dominio y compara las dos cuentas sobre el mismo texto. El criterio visible sustituye a la salida única. Solo se muestran resultados de la propia propuesta, no una respuesta modelo. «Probar propuesta» no resuelve el reto. «Comprobar solución» acepta cualquier diferencia válida. La [auditoría independiente](../tests/python-pilot-audit.test.ts) enumera ambos dominios y comprueba también longitudes y símbolos inválidos. No se acredita que la persona sepa explicar el fallo o corregirlo. Antes de ampliar a otros niveles, observar si puede quitar un carácter y anticipar cómo cambia cada cuenta.

**E4.3 · Predecir antes de ejecutar.** En [dos fichas de Iniciación](../prisma/python-training-predictions.ts) se lee un programa completo, sin entrada y de solo lectura. «Mi predicción» empieza vacía. La persona escribe la salida, un número por línea. No hay ejemplo con la respuesta ni ejecución de prueba. «Comprobar predicción» guarda la respuesta antes de ejecutar el programa de esa versión en Piston y muestra la comparación. Consultar la solución es voluntario y se registra como ayuda si aún no se acertó.

| Ficha · antecedentes | Decisión | Cómo distinguir el error y volver a practicar |
| --- | --- | --- |
| T123 · A04.2–4, grado 1 | Localizar el valor que se copia entre dos cambios y seguir el orden de los avisos. | Restar también en la copia iguala las dos líneas. Mover la copia al principio cambia solo la primera. |
| T124 · A04.2, A07.5 y A08.5, grado 2 | Determinar si el primer premio permite alcanzar el segundo límite. | Volver a la cantidad inicial omite el segundo premio. Invertir el orden de las preguntas cambia el total. |

El [juez](../src/server/execution/judge.ts) comprueba primero que la ejecución coincide con la referencia editorial. Si falla esa comprobación no califica a la persona. Si funciona, compara la salida real con la predicción guardada, no con el borrador actual. Se permite corregir y se distingue el acierto tras ver la salida. No se demuestra que la persona haya recorrido mentalmente el programa, que sepa escribirlo ni que no haya usado otras ayudas. Antes de ampliar, pedirle que explique la primera diferencia y resuelva el contraste de la última columna.

**E4.4 · Comparar soluciones y descomponer problemas.** En ambos retos se envía un solo programa. La consigna invita a razonar antes de escribirlo. «Ver solución explicada» permite contrastar el resultado y plantea un cambio de regla. La respuesta a esa pregunta es voluntaria y queda fuera de la calificación. Como en E4.1, se conservan los requisitos, el sorteo de E3, las plantillas, las pruebas y la versión.

| Reto y apoyo | Qué distingue el juez | Qué revisar con la persona |
| --- | --- | --- |
| [T02 · Los nudos de la cuerda](../prisma/python-training.ts) · A04.3, A06.2 y A06.5, grado 2. Se dan las lecturas y dos ideas de cálculo. | Un rollo de cinco metros conserva los cinco. Con tres, descontar dos uniones del total o sumar dos tramos de cuatro al primero da trece. Descontar por cada rollo falla incluso con uno. | Pedir que señale dónde cuenta cada unión en las dos cuentas. Si una unión consume dos metros, los tres rollos dejan once. ¿En qué cuenta se ve mejor el cambio y por qué? |
| [T99 · La bandeja de piezas](../prisma/python-training-third.ts) · C01.5–6, B07.4 y A10.1, grado 3. Se dan las firmas y quedan por escribir la decisión y el recorrido. | Para `[1, 2, 5, 6]` se esperan siete gramos y los rechazos `[1, 6]` en orden. Contar piezas daría dos. También sirve restar los gramos rechazados del peso total. | Pedir que explique qué recibe y devuelve cada parte. Si se acepta también el seis, el resultado pasa a `[13, [1]]`. ¿Dónde cambia el límite? ¿Qué trabajo sigue igual? |

La [auditoría](../tests/python-pilot-audit.test.ts) contrasta dos programas por ficha con cálculos independientes. Cubre las 190 combinaciones de T02. En T99 cubre todas las listas de hasta tres pesos y una de doce, 1.112 entradas en total. En T99 se acepta también una solución sin auxiliar. Exigir el nombre `sirve` descartaría alternativas válidas y tampoco demostraría que esa función toma la decisión. Antes de ampliar el lote, observar si la persona anticipa el cambio, lo justifica y conserva el comportamiento que sigue vigente.

**E5 · Continuidad.** El [historial de entrenamiento](../src/app/%28platform%29/progreso/entrenamiento/page.tsx) se abre desde Progreso, el taller y el cierre del recorrido en Inicio. Cada página muestra hasta diez prácticas de la cuenta y edición actuales por fecha de creación, de más nueva a más antigua. Al entrar desde el taller se guarda el borrador. La estrella guarda una práctica concreta en Favoritos, incluso si hay varios intentos del mismo reto.

| Acción | Qué se conserva y qué cambia |
| --- | --- |
| Ver mi trabajo | Carga bajo demanda la última respuesta correcta y el borrador si es diferente. Una versión retirada permite recuperar el texto guardado. |
| Retomar o abrir práctica | Recupera la sesión con su versión, borrador, ayudas registradas y último resultado. El ajuste de dificultad parte de esa sesión aunque sea antigua. |
| Volver a intentar | Abre una sesión de repaso con la plantilla original o una predicción vacía. La sesión anterior conserva su trabajo y su estrella. |
| Practicar variante | Ofrece la otra ficha de una de las doce parejas editoriales cuando se cumplen sus propios requisitos. Un reto con la misma habilidad en otro contexto sigue disponible para el sorteo normal. |
| Terminar | Si la práctica se abrió desde el historial, vuelve a la vista y página de origen. |

El servidor comprueba la cuenta, la edición, la versión y los requisitos al abrir una práctica. El historial y el selector comparten el bloqueo por cuenta. Una segunda pestaña que intente reemplazar un reto que ya cambió recibe un aviso. El [resumen por habilidad](../src/server/training-history.ts) agrupa las prácticas por decisión y título y muestra la última comprobación de cada reto. Solo cuentan las sesiones con algún envío completo correcto o incorrecto. Varias correcciones cuentan una vez. Se excluyen los ejemplos, las interrupciones y las versiones sin ficha vigente. Las cifras describen actividad y se mantienen fuera del porcentaje de ruta.

### 9.9 Compatibilidad con Itera

| Situación actual comprobada | Decisión para el entrenamiento |
| --- | --- |
| `src/lib/skill-map.ts` resume módulos y `src/lib/exercise-skills.ts` produce textos descriptivos. | Usar identificadores editoriales estables de decisiones. No deducir aptitud de palabras en el título ni del porcentaje global de una ruta. |
| `src/lib/reviews.ts` prioriza repasos de ejercicios resueltos según actividad. | Mantener ese repaso como opción reconocible. Entrenar puede recuperar una idea distinta en otro contexto sin desplazar la recomendación de ruta. |
| `prisma/schema.prisma` asocia el borrador a usuario y variante; el avance, a usuario, ejercicio y lenguaje. | Distinguir borrador de ruta, borrador de reto y versión concreta. No reutilizar la misma clave para dos instancias. Separar ejemplos, ayudas, intentos y estadísticas de entrenamiento. |
| `src/server/execution/service.ts` incrementa el progreso de comprobaciones ordinarias fuera del diagnóstico. | Dar al entrenamiento una finalidad propia comprobada por el servidor. Un envío de entrenamiento no debe actualizar `Progress`, `PracticeContext`, el diagnóstico ni el número de intentos curriculares. No basta con ocultar un contador en pantalla. |
| La evaluación actual toma los casos de la variante asociada al envío. | Vincular cada intento al contrato exacto de la instancia emitida para esa cuenta. Rechazar instancias ajenas o alteradas. Mantener idempotencia, límites y comparación privada de casos. |
| El registro y los diagnósticos tienen reglas propias de continuidad. | Para la selección basada en historial se usa la cuenta local. Respetar la exploración como invitado. Aislar datos por cuenta, lenguaje, edición y finalidad. No simular un diagnóstico para ejecutar entrenamiento. |

La [migración de E1](../prisma/migrations/20261220130000_training/migration.sql) añade dos tablas sin convertir datos de ruta. La [migración de E5](../prisma/migrations/20261220150000_training_favorite/migration.sql) añade `favorite` con valor inicial falso a las sesiones existentes. Aplicar las migraciones antes de usar esta versión. `TrainingSession` conserva por cuenta la edición, reto, versión y borrador con revisión. Solo hay una instancia actual. «Otro reto» conserva la anterior en el historial. `TrainingAttempt` fija la respuesta y el resultado de cada envío. En Predecir, `code` en sesión e intento guarda el texto de la predicción. Solo se ejecuta el programa editorial de esa versión. En los demás retos guarda el código del alumno. Al recargar se recupera el último intento, incluso en curso. Las referencias y pruebas privadas se resuelven en el servidor. Al revisar una ficha publicada, conservar su versión anterior para los intentos existentes.

## 10. Sustitución y archivo sin pérdida de trabajo

### Ensayo L2 con datos ficticios

El [ensayo de instalación](../tests/python-install.test.ts) usa un reto ficticio por ruta. Puede repetirse desde la raíz con `node --import tsx --test tests/python-install.test.ts tests/settings-progress.test.ts`. Solo el doble en memoria aplica el cambio de edición. En L2, el instalador habitual seguía trabajando con las 224 actividades publicadas.

- El [plan de transición](../prisma/python-transition.ts) contrasta las fuentes con un manifiesto independiente. La huella incluye edición, orden, módulos, categorías, habilidades y contenido. Un requisito debe apuntar a un paso anterior del mismo lote. Se preparan solo los borradores que faltan.
- Antes de retirar el recorrido se comprueban las 224 identidades, la huella histórica de Python y las revisiones compartidas presentes. Una instalación sin esas identidades puede empezar directamente con la nueva edición. Un conjunto parcial, un cambio local incompatible o un borrador distinto impiden calcular el cambio.
- En la simulación, dos lecturas coincidentes permiten archivar por identificador y publicar las versiones verificadas en una transacción. El archivo usa `Exercise.published = false`, que retira el ejercicio de la práctica en todos los lenguajes y conserva sus versiones y variantes. El [acceso al archivo](../tests/settings-progress.test.ts) exige la cuenta titular.
- La [proyección de la edición](../src/lib/python-edition.ts) recibe solo ejercicios publicados con versión Python publicada. Conserva los personalizados y excluye referencias retiradas de las rutas nuevas. Para ofrecer una variante de entrenamiento, cada antecedente debe corresponder a la habilidad indicada y a un ejercicio de la edición activa que esa cuenta haya resuelto en Python. El acceso a las rutas sigue siendo libre.

### Ensayo L7 con la edición completa

La [edición de lógica](../prisma/python-logic-edition.ts) fija la huella de 295 fichas y deja fuera las muestras de entrenamiento. La [estructura pública](../src/lib/python-logic-curriculum.ts) reparte los pasos en 49 módulos y cuatro rutas de 55, 68, 72 y 100 ejercicios. Los enlaces conservan las cuatro rutas. El catálogo y la navegación proyectan el orden desde las versiones publicadas, conservan las actividades personalizadas y descartan referencias retiradas. El diagnóstico v3 usa retos de esta edición. Las sesiones históricas conservan sus reglas originales.

- `npm run content:python -- --logic` valida las fuentes sin conectar a PostgreSQL. En L7, sin `--logic` se mantenía la selección histórica. Desde L8, se selecciona con `--legacy`. El [instalador](../prisma/python-logic-install.ts) prepara borradores con `--logic --prepare`. La opción `--logic --apply` prepara, valida las referencias y plantillas de la instantánea con Piston y vuelve a leerla bajo bloqueo en una transacción serializable antes de archivar y publicar. **Ambas opciones con escritura se ensayaron solo con datos ficticios.**
- En PostgreSQL 18 temporal, la instalación limpia superó los 1.870 casos en Piston con referencia y plantilla. En otra base, la [prueba de actualización](../tests/logic-edition.spec.ts) parte de 224 ejercicios, repite la preparación, rechaza una instantánea alterada y repite la activación. Una pestaña conserva la edición local. Un envío aceptado antes del cambio termina después y se atribuye al ejercicio original. La segunda cuenta recibe 404 al pedir el borrador o intento archivado. La prueba también revisa el contenido inicial de C12.6 y resuelve A01.1.
- Para repetir la actualización, usar una base temporal nueva `itera_l7_*` en `127.0.0.1:55434`. Con `DATABASE_URL` apuntando solo a esa base, ejecutar `npx prisma migrate deploy` y `npx playwright test -c tests/playwright.logic.config.ts` desde la raíz con Piston disponible. La prueba exige una base sin ejercicios ni cuentas, crea ambas ediciones y deja los datos para inspección. Simula la validación previa al intercambio. La comprobación íntegra en Piston se hace por separado en la instalación limpia.
- La [prueba en memoria](../tests/python-install.test.ts) contrasta también las 176 revisiones compartidas y las 48 propias. Las [simulaciones de repaso](../tests/python-logic-edition.test.ts) comparan una cuenta nueva, una con historial retirado, saltos de nivel, requisitos repartidos entre cuentas y el recorrido completo. Al completar las cuatro rutas hay 272 actividades aptas para repaso. El selector de E1 usará el [banco de entrenamiento](#banco-de-entrenamiento).

En la fase 10 se ensayó el regreso desde un repaso al borrador de ruta y la transición de A01 a A02. Se simularon aprobados previos para cerrar C12.6 y D14.7 con Piston. Al completar A–C, Inicio ofrece repasar o profundizar en D. Al completar las cuatro rutas, permite volver a practicar sin reiniciar el avance.

### L8 y L9 · Instalación y dependencias históricas

En L8 se eligió empezar de cero en Docker y en modo nativo. Se restauró cada respaldo en una base temporal y se compararon los recuentos y las huellas de 22 tablas por instalación. Se prepararon bases independientes y se validaron los 1.870 casos de cada una antes del cambio. Tras un tiempo de espera se repitió la validación nativa completa. Se comprobaron la portada, A01.1 y las cuatro rutas. Las bases anteriores quedaron desconectadas. Este cambio local no forma parte de la preparación habitual.

En L9 se retiró el instalador compartido de 176 actividades: solo lo invocaba una prueba de integración. La [prueba del instalador](../tests/logic-install.integration.ts) conserva las comprobaciones de idempotencia, estado protegido e instantánea obsoleta sobre la edición de lógica. La auditoría y `content:revisions` usan ahora las 295 actividades. El instalador histórico no añade las 224 si ya hay fichas de lógica, incluso en borrador.

Se conservan las fuentes anteriores para verificar identidades y versiones en la transición, reproducir auditorías y consultar el archivo. Las [pruebas de aceptación](verification.md#edición-de-lógica) usan la edición actual. Los perfiles ficticios, algunas mediciones y los recorridos específicos de proyectos con copia de un hito anterior todavía necesitan el catálogo histórico. No son requisitos de instalación ni de entrenamiento.

### Conflictos reales encontrados en el repositorio

Este inventario recoge el punto de partida anterior a los ensayos L2 y L7.

| Zona | Implicación para la implementación posterior |
| --- | --- |
| `src/lib/python-curriculum.ts`, `src/lib/language-curriculum.ts`, `src/lib/learning-modules.ts` | Hoy `python-constante` señala el recorrido específico. La proyección conserva elementos ajenos al conjunto y el ordenamiento no retira los sobrantes. Diseñar una selección inequívoca por edición publicada, coherente en todos los lectores. No basta con quitar entradas del arreglo. |
| `prisma/python-content.ts`, `prisma/python-install.ts`, `prisma/python-releases.ts` | El instalador publica los elementos nuevos pero no archiva automáticamente los 224. Distinguir manifiestos y huellas de cada edición; conservar todas las huellas históricas. Validar una instantánea completa y releerla antes de activar. |
| Instalador compartido (retirado en L9) y `prisma/schema.prisma` | Existe un antecedente de retirada por identidad conocida. `Exercise.published` es global. Revisar las 176 identidades compartidas y 48 propias de Python; preservar variantes JS/TS, versiones y datos. No reutilizar el reemplazo histórico ni retirar por prefijo. |
| `src/server/learning.ts`, `src/server/actions.ts`, `src/lib/learning-profile.ts` | Hay consultas al marcador y diagnósticos con identificadores anteriores. Ajustar puntos de entrada, recomendaciones, validación de visitas y versión del diagnóstico. Conservar diagnósticos históricos sin reinterpretarlos como nuevas respuestas. |
| `src/lib/python-route-copy.ts`, `src/lib/consolidation.ts`, ayudas y mapa de habilidades | Alinear objetivos, teoría, cierres, glosario, ejemplos, repasos y denominadores con la edición activa. Revisar rutas, portada, Inicio, filtros, taller, Progreso y enlaces directos antiguos. |
| `src/app/(platform)/progreso/page.tsx`, `src/app/api/progreso/archivo/[id]/route.ts` | El archivo actual consulta ejercicios con `published: false` y comprueba titularidad. Reutilizarlo si la retirada es compatible. Ocultar solo en el índice dejaría el archivo incompleto. |
| `tests/`, guías, preparación local y Docker | Existen expectativas de 224 pasos y ejemplos fijados a `logica-saludo`, `logica-merienda` o `python-constante`. Mantener escenarios del recorrido antiguo para la actualización y crear equivalentes del nuevo. Revisar también instalaciones nuevas y mediciones de navegador. |

### Reglas de transición

1. Identidades nuevas y estables para todos los retos y módulos nuevos. Mantener los cuatro identificadores de ruta. No copiar aprobados, intentos ni código del catálogo anterior al nuevo. Conservar el contenido personalizado y los borradores editoriales.
2. Preparar por separado sin que una importación, un despliegue del código o un borrador cambien el primer ejercicio, la teoría ni la continuación del usuario. En instalaciones nuevas, permitir activar el recorrido nuevo sin publicar antes el antiguo.
3. Mantener una lista explícita de identidades editoriales anteriores y comprobar su procedencia y revisiones. Si hay una colisión, contenido local incompatible, borrador distinto o una edición incompleta, parar y conservar lo publicado. No asumir que todo lo que empiece por `logica-` o `python-` es descartable.
4. Verificar primero si la arquitectura actual permite la transición sin migración. Si hicieran falta cambios de esquema, reestructuración o dependencias nuevas, plantearlos aparte antes de implementarlos.
5. Validar referencias, plantillas, proyectos y reglas en Piston antes de activar. Revalidar la instantánea bajo el bloqueo y la transacción de activación. Publicar lo nuevo, retirar de la práctica solo las identidades aprobadas, resolver la proyección de rutas y asegurar que los borradores no cuentan como publicación. Si algo falla, mantener íntegra la edición previa.
6. Probar la carrera con una pestaña antigua que guarda un borrador o tiene un envío en curso. Preservar el trabajo recuperable, sin mezclarlo con un reto nuevo. Para enlaces retirados dar una salida al archivo propio o al recorrido vigente. Tratar las copias locales de invitado como locales; no presuponer que estén en el servidor.
7. Para cualquier actualización real, confirmar antes la instalación de destino, la copia de seguridad y cómo recuperar el estado. Las bases nativa y Docker son independientes. No usar reset, borrado de volúmenes, `db:seed` ni `content:replace` como atajo. Probar la recuperación con datos ficticios antes de la publicación. Tras una activación, cualquier reversión debe preservar también el trabajo nuevo.

### Escenarios mínimos de aceptación

- **Cuenta nueva:** la portada abre A01.1, el orden coincide en rutas y catálogo; puede saltar y volver. La profundización sigue siendo opcional.
- **Cuenta con historial:** un aprobado anterior aparece en el archivo y no completa ningún reto nuevo. Un borrador e intento antiguos se recuperan únicamente con la cuenta propietaria. No hay recomendaciones hacia retirados.
- **Cuenta a mitad de un módulo nuevo:** tras repasar una práctica resuelta, «Continuar» vuelve al pendiente con su borrador. Los ejemplos, pruebas propias y pistas no otorgan progreso.
- **Cierre del recorrido principal:** el alumno distingue haber terminado C, practicar de nuevo y explorar D. El avance numérico sigue reflejando exactamente la ruta o conjunto indicado.
- **Catálogo local modificado:** una actividad personalizada ajena al lote se conserva. Una colisión sobre una identidad a retirar no se sobrescribe en silencio.
- **Preparación interrumpida o validación fallida:** sigue accesible la edición anterior completa. Una segunda preparación idéntica no duplica contenido y repetir la activación autorizada no duplica progreso.
- **Acceso antiguo y datos privados:** un enlace viejo no abre otro enunciado con código ajeno. Otra cuenta no accede al archivo; ni los casos ocultos ni las soluciones privadas se incluyen en el taller inicial.
- **Edición y entrenamiento:** al cambiar el catálogo, solo se proponen variantes de la edición activa. Un reto antiguo se puede consultar con su versión histórica sin reasignarlo a otra familia. Las selecciones nuevas excluyen variantes retiradas o incompletas.

## 11. Verificación y límites

**Alcance de L0.1:** revisión documental del catálogo compuesto, la selección de repasos y la relación entre ejercicios, envíos y progreso. Los ejercicios nuevos y el entrenamiento no están implementados ni evaluados. La cifra final se deriva de las fichas revisadas. Los hitos y ejemplos son propuestas editoriales, no resultados observados.

### Escenarios de aceptación para «Un reto más»

| Escenario | Resultado esperado |
| --- | --- |
| Persona nueva, un único candidato, varios candidatos o catálogo vacío | Siempre hay una salida útil. No presentar una repetición exacta como contenido nuevo. |
| Cuenta con las cuatro rutas completas | El sorteo solo ofrece retos exclusivos verificados. Las 272 actividades aptas para repaso no entran en el sorteo aunque se agote el banco. |
| Persona que ha practicado hasta B06 | Puede contar y sumar según condiciones. Aunque pida más dificultad, no aparecen episodios de B10, fichas de C ni grafos de D sin evidencia previa. |
| Alguien salta a un reto de C | No adquiere automáticamente todas las habilidades anteriores. Los controles de práctica libre siguen disponibles. |
| Ajuste puntual | El siguiente reto se mueve en la dirección pedida si existe. Si no existe, se explica el límite. La próxima elección vuelve a ser automática. |
| Variedad con un banco pequeño | No hay repeticiones inmediatas si existen opciones compatibles. Si toda una familia está agotada, la selección termina sin bucles y se identifica el repaso. |
| Una ayuda, un error técnico o un único fallo | No modifica automáticamente el nivel. Varias comprobaciones del mismo reto no se cuentan como varias oportunidades independientes. |
| Recarga, doble clic o edición publicada durante un intento | Se recuperan la misma instancia y su código. La respuesta se evalúa con los casos de esa instancia. Ningún envío se duplica. |
| Salir del reto con una ruta pendiente | «Continuar» vuelve al ejercicio, archivo y borrador de ruta previos. Ni los aciertos ni los fallos de entrenamiento cambian su avance, sus intentos ni su posición. |
| Dos cuentas en el mismo equipo | Una cuenta no puede acceder al reto, resultados privados, borradores o favoritos de la otra. |
| C completada y D pendiente; después las cuatro completadas | Se distingue profundizar de seguir practicando. Al completar D, el porcentaje permanece completo y existe una acción útil en Inicio. |
| Variante defectuosa o retirada | Se deja de ofrecer. Se conserva el trabajo recuperable. No se atribuye el defecto al alumno. |

Para revisar el azar, usar escenarios reproducibles con bancos pequeños y distintos historiales. Comprobar requisitos, diversidad, distribución, límites y salidas sin candidatos. No exigir una secuencia aleatoria exacta al alumno. Las proporciones de E3 se revisan sobre muchas selecciones simuladas y solo donde las cuatro finalidades sean posibles.

### Comprobaciones por entrega

- Solo documentación del repositorio: `npm.cmd run check:docs`. Para desarrollo: `npm.cmd run check:quick`; para entrega de código: `npm.cmd run check`, según la [guía de verificación](verification.md). Registrar aprobaciones, fallos y omisiones.
- Progresión: `node --import tsx --test tests/python-curriculum.test.ts tests/python-progression.test.ts tests/python-module-theory.test.ts tests/python-prerequisite-vocabulary.test.ts`. Actualizar las expectativas con justificación y conservar cobertura del catálogo histórico donde corresponda.
- Evaluación: `npm.cmd run content:audit -- --python` y `node --import tsx --test tests/python-*audit.test.ts tests/concept-validation.test.ts`. Asegurar que las comprobaciones apuntan a la nueva edición además de preservar la compatibilidad. Comprobar contratos, variantes correctas, errores plausibles y relaciones de orden.
- Instalación y publicación: comprobar la validación de fuentes sin conexión a datos, las pruebas de instalación y la selección de edición. Preparación que escriba borradores, Piston real, servidores, Docker, E2E y publicación solo con los permisos pertinentes. La suite local no sustituye una validación real completa.
- Interfaz: ambos editores, temas, teclado, foco, móvil, [zoom real al 200 %](browser-interaction.md) y movimiento reducido. Mantener la identidad Atlas y el código como prioridad en el taller.
- Aprendizaje: respetar el aplazamiento de la [validación con principiantes](beginner-validation.md). Cuando se coordine, observar a principiantes en el inicio real y, al llegar a cada transición, pedir predicción, explicación del primer fallo y una variante diferente. Registrar qué ayuda necesitaron; no saltar con principiantes desde el piloto a temas sin antecedentes. Una dificultad repetida obliga a revisar el paso anterior y la ayuda retirada.

**Condición de cierre:** toda decisión importante tiene antecedentes comprobables, aplicación autónoma y recuperación posterior; cada proyecto integra conocimientos previos; cada evaluación distingue al menos un error plausible; el recorrido nuevo se puede activar y el trabajo anterior se puede consultar sin contaminar el avance. La persona puede practicar a mitad de una ruta o después de terminarlas todas, ajustar el siguiente reto y regresar a su trabajo. Solo tras observaciones reales se podrá valorar si el aprendizaje resulta más fluido.

## 12. Entregas completadas

Registro histórico de la experiencia de práctica y del recorrido. Las cifras se refieren a la entrega indicada, no a una medición del entrenamiento futuro. Las guías de referencia se encuentran en `docs/`.

| Fase | Resultado comprobado y límites | Evidencia |
| --- | --- | --- |
| [0 · Preparar la verificación](https://github.com/nshh1dev/itera/pull/28) | Protección de `main`, comprobaciones unificadas y guía de revisión. Rechazo de cuatro acciones editoriales sin sesión y con rol de estudiante. Playwright reconoce cuatro recorridos de aceptación y una prueba de rendimiento. | [Verificación](verification.md) y [revisión](code-review.md) |
| [1 · Auditoría y mediciones](https://github.com/nshh1dev/itera/pull/29) | 20 repeticiones por modo de Docker. Pasaron aceptación, movimiento y arrastre. El taller cumplía tiempos en compilado; la navegación superaba la meta y Progreso solicitaba código histórico antes de abrirlo. | [Mediciones iniciales](optimization.md#resultados-de-la-fase-1--17-de-diciembre-de-2026) |
| [2 · Servidor](https://github.com/nshh1dev/itera/pull/30) | Rutas y Progreso leen las rutas una vez por petición. El taller usa un índice reducido y valida visitas sin cargar toda la actividad. Inicio y Progreso solapan las lecturas. Se verificaron orden, recomendación y aislamiento entre cuentas. | [Resultados de la fase 2](optimization.md#resultados-de-la-fase-2) |
| [3 · Navegador](https://github.com/nshh1dev/itera/pull/31) | Medianas de Rutas, Ejercicios y Progreso de 66, 51 y 85 ms en compilado. Los enlaces y títulos evitan cargar todo el currículo; se evita la descarga de Nunito cursiva y las ayudas se montan al abrirlas. La entrada directa al taller descarga menos, pero tarda más en aceptar texto. | [Resultados de la fase 3](optimization.md#resultados-de-la-fase-3) |
| [4 · Portada e Inicio](https://github.com/nshh1dev/itera/pull/32) | Primer paso de Desde cero en un clic. Inicio distingue práctica libre, ruta y ejercicio pendiente. Pasaron 659 pruebas locales, compilación y 10 recorridos por modo Docker, incluido el retorno tras el registro. | [Inicio y contexto](learning-experience.md#inicio-y-contexto) y [resultados de la fase 4](optimization.md#resultados-de-la-fase-4) |
| [5 · Rutas, Ejercicios y Progreso](https://github.com/nshh1dev/itera/pull/33) | Módulo actual señalado, filtros y página conservados. Código histórico bajo demanda. Pasaron 662 pruebas y 12 recorridos por modo Docker, incluidos zoom y separación entre cuentas. | [Resultados de la fase 5](optimization.md#resultados-de-la-fase-5) |
| [6 · Taller](https://github.com/nshh1dev/itera/pull/34) | Ayudas separadas de herramientas, opciones agrupadas y secciones accesibles en móvil. Pasaron 662 pruebas y 31 recorridos por modo Docker, incluidos proyectos multarchivo, conflictos de borradores y recuperación al salir del repaso. | [Taller de la fase 6](browser-interaction.md#taller-de-la-fase-6) |
| [7 · Mantenimiento](https://github.com/nshh1dev/itera/pull/35) | Se retiraron `@fontsource/geist`, Nunito cursiva y código sin uso; se conservó Geist Mono. Guías actualizadas. La mediana del recorrido local de archivos pasó de 140,4 a 42,7 ms. Pasaron 663 pruebas y compilación. Quedó fuera la sincronización con un contenedor activo. | [Seguimiento de archivos](optimization.md#seguimiento-de-archivos-en-la-fase-7) |
| [L0 · Alinear la planificación](https://github.com/nshh1dev/itera/pull/37) | Se incorporaron las cuatro rutas, 49 bloques, diez propuestas piloto, evaluación y estrategia de archivo. Pasaron `check:docs`, la revisión de dependencias y los cinco controles de la PR. Sigue pendiente la observación con principiantes. | [Mapa de aprendizaje](#4-mapa-de-aprendizaje) y [piloto](#5-primer-lote-piloto-los-primeros-diez-retos) |
| [L0.1 · Unificar la planificación](https://github.com/nshh1dev/itera/pull/38) | Se integraron el recorrido y «Un reto más» en un único plan. Pasaron las diez comprobaciones documentales y se verificaron los 49 bloques, los diez retos piloto y los enlaces históricos. La selección automática se ensayará en L1 con ejemplos en papel. | [Criterios de autoría](#8-contrato-de-autoría-y-evaluación) y [entrenamiento](#9-un-reto-más) |
| [L1 · Piloto editorial](https://github.com/nshh1dev/itera/pull/39) | Diez retos y tres muestras de práctica con 24 casos. Se ensayaron los saltos de bloque, la cuenta atrás y los subtotales. Pasaron 666 pruebas locales y la compilación. Quedan la revisión en el taller, Piston y la observación con principiantes. | [Fichas](#5-primer-lote-piloto-los-primeros-diez-retos), [ensayo de selección](#ensayo-de-selección-que-acompaña-a-l1) y [auditoría](../tests/python-pilot-audit.test.ts) |
| [L2 · Compatibilidad y transición](https://github.com/nshh1dev/itera/pull/40) | Se ensayaron la preparación parcial, el archivo de 224 actividades, la interrupción, el reintento y la instalación limpia. Una colisión detiene el cambio y los aprobados históricos no habilitan prácticas nuevas. Pasaron 670 pruebas locales y la compilación. La transición solo se aplicó en memoria. | [Ensayo y límites](#ensayo-l2-con-datos-ficticios) |
| [8 · Entender el resultado](https://github.com/nshh1dev/itera/pull/41) | El taller identifica el envío y los cambios del editor. Los diez errores del piloto produjeron siete diferencias de salida y tres avisos de concepto pendiente. Pasaron 676 pruebas locales, la compilación, 25 recorridos con doble HTTP, 12 con Piston real y 12 pruebas del adaptador real. La selección no cubre todo el catálogo. | [Lectura del resultado](learning-experience.md#leer-el-resultado-en-el-taller) y [casos de prueba](../tests/text-diff.test.ts) |
| [9 · Corregir y volver a probar](https://github.com/nshh1dev/itera/pull/42) | En ambos editores se pudo consultar una pista, ejecutar, volver al archivo activo y corregir la selección con una tecla. Se contrastaron las dos copias enviadas. Pasaron 676 pruebas locales, la compilación, 31 recorridos E2E, 7 con Piston real y 12 pruebas del adaptador. El tacto se simuló en Chromium. | [Ayuda del editor](editor-help.md) y [recorridos multarchivo](../tests/real/projects.spec.ts) |
| [L3.1 · Desde cero: A04–A06](https://github.com/nshh1dev/itera/pull/43) | 16 retos con 35 ejemplos y 44 casos ocultos. Piston ejecutó los 79 casos con la referencia, la alternativa, la plantilla y el error previsto, además de comprobar `update` en A05.1. Pasaron las 12 pruebas del adaptador y cuatro recorridos de navegador, tres con Piston. Los recorridos cubren el taller existente, no la edición nueva. Sin instalación ni observación con principiantes. | [Matriz](#l31--antes-y-después-entradas-y-cálculos) y [auditoría](../tests/python-pilot-audit.test.ts) |
| [L3.2 · Desde cero: A07–A10](https://github.com/nshh1dev/itera/pull/44) | 24 retos con 80 ejemplos y 86 casos ocultos. Se contrastaron ambas soluciones con un cálculo independiente en las 847.440 combinaciones válidas de los dominios enteros. Piston ejecutó los 166 casos con los cuatro programas de cada ficha. Pasaron 12 pruebas del adaptador y cuatro recorridos del taller existente. Sin activación ni observación con principiantes. | [Matriz](#l32--decisiones-y-límites) y [auditoría](../tests/python-pilot-audit.test.ts) |
| [L3.3 · Desde cero: A11 y revisión](https://github.com/nshh1dev/itera/pull/45) | Cinco retos cierran los 11 bloques. Se comprobaron ambas soluciones de cada hito de A11 en todo su dominio. En la ruta completa, 55 retos y 305 casos (145 visibles, 160 ocultos) dieron 1.220 ejecuciones y 20 comprobaciones de concepto en Piston. Pasaron las 12 pruebas del adaptador y cuatro recorridos del taller existente. Sin activación ni validación con principiantes. | [Proyecto y revisión de la ruta](#l33--sala-de-lectura-y-cierre-de-desde-cero) y [auditoría](../tests/python-pilot-audit.test.ts) |
| [L4.1 · Construye tus bases: B01–B03](https://github.com/nshh1dev/itera/pull/46) | 17 funciones con 59 ejemplos y 55 casos ocultos. Ambas soluciones se contrastaron localmente en las 329 entradas de sus dominios. Piston ejecutó los 114 casos con cuatro programas por ficha. Pasaron 12 pruebas del adaptador y seis recorridos del taller existente, tres con Piston. Sin activación ni observación con principiantes. | [Matriz de retorno y repetición](#l41--devolver-y-repetir) y [auditoría](../tests/python-pilot-audit.test.ts) |
| [L4.2 · Construye tus bases: B04–B06](https://github.com/nshh1dev/itera/pull/47) | 17 funciones, 61 ejemplos y 54 casos ocultos. Se contrastaron ambas soluciones en las 16.984 combinaciones de ficha y entrada. Piston ejecutó los 115 casos con cuatro programas por ficha. Pasaron 12 pruebas del adaptador y 14 recorridos del taller existente, tres con Piston. Sin activación ni observación con principiantes. | [Matriz de listas, totales y conteos](#l42--listas-totales-y-conteos) y [auditoría](../tests/python-pilot-audit.test.ts) |
| [L4.3 · Construye tus bases: B07–B09](https://github.com/nshh1dev/itera/pull/48) | 18 funciones, 64 ejemplos y 54 casos ocultos. Ambas soluciones se contrastaron en las 12.544 combinaciones de ficha y entrada. Piston ejecutó los 118 casos con cuatro programas por ficha. Pasaron 12 pruebas del adaptador y 14 recorridos del taller existente, tres con Piston. Sin activación ni observación con principiantes. | [Matriz de secuencias y elección](#l43--construir-secuencias-y-elegir) y [auditoría](../tests/python-pilot-audit.test.ts) |
| [L4.4 · Construye tus bases: B10–B12](https://github.com/nshh1dev/itera/pull/49) | 16 funciones, 66 ejemplos y 54 casos ocultos. Se contrastaron ambas soluciones en 63.416 combinaciones de ficha y entrada. En los 12 bloques de B, Piston ejecutó los 467 casos de las 68 fichas con cuatro programas por ficha. Pasaron las 12 pruebas del adaptador al repetir la suite por separado y 17 recorridos del taller existente, seis con Piston. Sin activación ni observación con principiantes. | [Matriz de estado y revisión de la ruta](#l44--estado-y-cierre-de-construye-tus-bases) y [auditoría](../tests/python-pilot-audit.test.ts) |
| [L5.1 · Conecta las ideas: C01–C03](https://github.com/nshh1dev/itera/pull/50) | 18 funciones, 74 ejemplos y 56 casos ocultos. Se contrastaron ambas soluciones en las 9.763 combinaciones de ficha y entrada. Piston ejecutó los 130 casos con cuatro programas por ficha. Pasaron 12 pruebas del adaptador y 17 recorridos del taller existente, seis con Piston. Sin activación ni observación con principiantes. | [Matriz de funciones, pruebas y textos](#l51--funciones-pruebas-y-textos) y [auditoría](../tests/python-pilot-audit.test.ts) |
| [L5.2 · Conecta las ideas: C04–C06](https://github.com/nshh1dev/itera/pull/51) | 18 funciones, 65 ejemplos y 50 casos ocultos. Se contrastaron ambas soluciones en 29.445 combinaciones de ficha y entrada. Piston ejecutó los 115 casos con cuatro programas por ficha. Pasaron 12 pruebas del adaptador y 17 recorridos del taller existente, seis con Piston. Sin activación ni observación con principiantes. | [Matriz de fichas, presencia y conteos](#l52--fichas-presencia-y-conteos) y [auditoría](../tests/python-pilot-audit.test.ts) |
| [L5.3 · Conecta las ideas: C07–C09](https://github.com/nshh1dev/itera/pull/52) | 18 funciones, 59 ejemplos y 45 casos ocultos. Ambas soluciones se contrastaron en 42.676 combinaciones de ficha y entrada. Piston ejecutó 104 casos con cuatro programas por ficha y 54 comprobaciones adicionales de conservación en C08. Pasaron 12 pruebas del adaptador y 20 recorridos del taller existente, nueve con Piston. Sin activación ni observación con principiantes. | [Matriz de subtotales, copias y estados](#l53--subtotales-copias-y-estados) y [auditoría](../tests/python-pilot-audit.test.ts) |
| [L5.4 · Conecta las ideas: C10–C12](https://github.com/nshh1dev/itera/pull/53) | 18 fichas, 61 ejemplos y 48 casos ocultos. Ambas soluciones se contrastaron en 12.046 combinaciones de ficha y secuencia de C12. En los 12 bloques de C, Piston ejecutó los 458 casos con cuatro programas por ficha, incluidas 108 reaperturas. Pasaron 12 pruebas del adaptador y 27 recorridos del taller existente, 16 con Piston. Sin activación ni observación con principiantes. | [Matriz de archivos y ludoteca](#l54--archivos-y-cierre-de-conecta-las-ideas) y [auditoría de proyectos](../tests/python-logic-projects-audit.test.ts) |
| [L6.1 · Ve un paso más allá: D01–D03](https://github.com/nshh1dev/itera/pull/54) | 21 fichas, 78 ejemplos y 55 casos ocultos. Ambas soluciones se contrastaron en las 21.208 combinaciones de ficha y entrada. Piston ejecutó los 133 casos con cuatro programas por ficha. Pasaron 12 pruebas del adaptador y 20 recorridos del taller existente, nueve con Piston. Sin activación ni observación con principiantes. | [Matriz de trabajo, orden y búsqueda](#l61--trabajo-orden-y-búsqueda) y [auditoría](../tests/python-pilot-audit.test.ts) |
| [L6.2 · Ve un paso más allá: D04–D06](https://github.com/nshh1dev/itera/pull/55) | 21 fichas, 78 ejemplos y 55 casos ocultos. Se contrastaron ambas soluciones en 16.541 combinaciones de ficha y entrada. Piston ejecutó los 133 casos con cuatro programas por ficha. Pasaron 12 pruebas del adaptador y 25 recorridos del taller vigente, nueve con Piston. Sin instalación, activación ni observación con principiantes. | [Matriz de tramos, turnos y llamadas pendientes](#l62--tramos-turnos-y-llamadas-pendientes) y [auditoría](../tests/python-pilot-audit.test.ts) |
| [L6.3 · Ve un paso más allá: D07–D09](https://github.com/nshh1dev/itera/pull/56) | 21 fichas, 82 ejemplos y 52 casos ocultos. Se contrastaron ambas soluciones en 44.549 combinaciones de ficha y entrada. Piston ejecutó los 134 casos con cuatro programas por ficha. Pasaron 12 pruebas del adaptador y 25 recorridos del taller vigente, nueve con Piston. Sin instalación, activación ni observación con principiantes. | [Matriz de jerarquías, cuadrículas y conexiones](#l63--jerarquías-cuadrículas-y-conexiones) y [auditoría](../tests/python-pilot-audit.test.ts) |
| [L6.4 · Ve un paso más allá · D10–D12](https://github.com/nshh1dev/itera/pull/57) | 21 fichas, 70 ejemplos y 57 casos ocultos. Ambas soluciones se contrastaron en 63.825 combinaciones de ficha y entrada. Piston ejecutó los 127 casos con cuatro programas por ficha. Pasaron 12 pruebas del adaptador y 30 recorridos del taller vigente. Fallaron dos de bienvenida por un selector anterior y seis por faltar el proyecto de inventario en la base local. Sin instalación, activación ni observación con principiantes. | [Matriz de caminos, elecciones y retroceso](#l64--caminos-elecciones-y-retroceso) y [auditoría](../tests/python-pilot-audit.test.ts) |
| [L6.5 · Ve un paso más allá · D13–D14](https://github.com/nshh1dev/itera/pull/58) | 16 fichas, 63 ejemplos y 50 casos ocultos. Se contrastaron ambas soluciones en 62.036 combinaciones nuevas, 208.159 en toda D. Piston ejecutó los 640 casos de los 14 bloques con cuatro programas por ficha. Pasaron 12 pruebas del adaptador y 25 recorridos del taller vigente, nueve con Piston. Sin instalación, activación ni observación con principiantes. | [Matriz de tablas y rescate](#l65--tablas-y-expedición-de-rescate), [revisión de estrategias](#revisión-de-las-14-estrategias) y [auditoría](../tests/python-pilot-audit.test.ts) |
| [L7 · Integración de lógica](https://github.com/nshh1dev/itera/pull/59) | 295 fichas, 49 módulos y 272 candidatas a repaso. Instalación limpia y actualización con archivo en PostgreSQL temporal. Pasaron 1.870 casos con referencia y plantilla, 12 pruebas del ejecutor y 26 recorridos de navegador, diez con Piston. Sin cambios en la instalación del usuario ni observación con principiantes. | [Ensayo de integración](#ensayo-l7-con-la-edición-completa) y [simulaciones](../tests/python-logic-edition.test.ts) |
| [10 · Continuar o repasar](https://github.com/nshh1dev/itera/pull/60) | Resultados distingue el siguiente pendiente del repaso temporal. Se comprobaron el borrador, el salto de resueltos, el cambio de módulo y los cierres de C y D en PostgreSQL temporal. Pasaron 727 pruebas locales, 12 del ejecutor y 71 recorridos de navegador. Falló una prueba anterior de preferencias que espera un encabezado en Progreso. Sin activación en la instalación del usuario ni entrenamiento automático. | [Continuidad](learning-experience.md#repasos-práctica-y-diario) y [recorridos con Piston](../tests/logic-edition.spec.ts) |
| [L8 · Activación limpia](https://github.com/nshh1dev/itera/pull/61) | Ambas instalaciones usan 295 actividades en 49 módulos sin cuentas ni progreso heredados. Pasaron 728 pruebas, 12 del ejecutor y cuatro recorridos de navegador. | [Activación y límites](#l8-y-l9--instalación-y-dependencias-históricas) |
| [L9 · Dependencias históricas](https://github.com/nshh1dev/itera/pull/62) | Retirado el instalador compartido. Auditoría, preparación y aceptación sobre la edición de lógica. Pasaron 28 recorridos del catálogo nuevo, cuatro de transición y continuidad y uno del proyecto histórico. Se conservan versiones, archivo y auditorías anteriores. | [Dependencias](#l8-y-l9--instalación-y-dependencias-históricas) |
| [E1 · Un reto más](https://github.com/nshh1dev/itera/pull/64) | Piloto de 20 retos independientes, selección según la práctica, ajuste puntual, reanudación y comprobación. 117 casos y 468 ejecuciones con Piston. Pendiente observar la experiencia con alumnos. | [Banco y revisión](#banco-de-entrenamiento) y [pruebas](verification.md#edición-de-lógica) |
| [E2.1 · Primera ampliación](https://github.com/nshh1dev/itera/pull/65) | 50 retos y cuatro variantes. Piston ejecutó 330 casos con cuatro programas por ficha. Se contrastaron 6.520 combinaciones de ficha y entrada en las cuatro parejas. Pendiente la observación con alumnos. | [Cobertura por nivel](#banco-de-entrenamiento) y [selección](../tests/training.test.ts) |
| [E2.2 · Segunda ampliación](https://github.com/nshh1dev/itera/pull/66) | 80 retos y ocho variantes. Piston ejecutó 536 casos con cuatro programas por ficha. Se contrastaron 10.320 combinaciones nuevas en las cuatro parejas y 1.169 en otros cuatro retos. Pendiente la observación con alumnos. | [Cobertura por nivel](#banco-de-entrenamiento) y [auditoría](../tests/python-pilot-audit.test.ts) |
| [E2.3 · Tercera ampliación](https://github.com/nshh1dev/itera/pull/67) | 120 retos y doce variantes. Piston ejecutó 794 casos con cuatro programas por ficha. Se contrastaron 12.906 combinaciones nuevas en las cuatro parejas y 24.910 en los otros 34 retos con entrada. Pendiente la observación con alumnos. | [Cobertura por nivel](#banco-de-entrenamiento) y [auditoría](../tests/python-pilot-audit.test.ts) |
| [E3 · Ajuste por práctica reciente](https://github.com/nshh1dev/itera/pull/68) | Selección por resultados, transferencia tras consultar la solución y ajuste puntual. Se simularon 12.000 elecciones en dos escenarios y se probó T01 → T83 en navegador. Pendiente contrastar los pesos con alumnos. | [Criterios](#94-dificultad-automática-y-ajuste-puntual) y [simulaciones](../tests/training.test.ts) |
| [E4.1 · Resolver, completar y depurar](https://github.com/nshh1dev/itera/pull/69) | 12 retos y una variante con consigna propia. Se conserva el contrato de resultados. Pendiente observar el razonamiento con alumnos. | [Matriz y límites](#98-modalidades-y-seguimiento) y [recorrido](../tests/logic-edition.spec.ts) |
| [E4.2 · Buscar un contraejemplo](https://github.com/nshh1dev/itera/pull/70) | Dos retos de Intermedio. De 849 propuestas válidas, 336 revelan el defecto. No se mide la explicación. | [Matriz y límites](#98-modalidades-y-seguimiento) y [verificación](verification.md#edición-de-lógica) |
| [E4.3 · Predicción explícita](https://github.com/nshh1dev/itera/pull/71) | Dos programas de Iniciación. Se contrasta la respuesta previa con la salida de la misma propuesta, sin certificar cómo se obtuvo. | [Matriz y límites](#98-modalidades-y-seguimiento) y [recorrido](../tests/logic-edition.spec.ts) |
| [E4.4 · Comparar y descomponer](https://github.com/nshh1dev/itera/pull/72) | Dos estrategias válidas por reto en 1.302 entradas de T02 y T99. La claridad y la elección de responsabilidades requieren revisión humana. | [Matriz y límites](#98-modalidades-y-seguimiento) y [verificación](verification.md#edición-de-lógica) |
| E5 · Continuidad a largo plazo | Historial, favoritos por sesión, reintentos y práctica por habilidad. Tras las cuatro rutas se puede volver a practicar sin reiniciar los porcentajes. La actividad registrada no certifica dominio. | [Decisiones](#98-modalidades-y-seguimiento) y [verificación](verification.md#edición-de-lógica) |

### Guías de apoyo

- [Producto](PRODUCT.md), [diseño Atlas](DESIGN.md), [continuidad](learning-experience.md), [diagnóstico](learning-personalization.md) y [accesibilidad](browser-interaction.md).
- [Contrato de ejercicios](exercise-contract.md), [validación educativa](educational-validation.md) y [proyectos multarchivo](project-execution.md).
- [Instalación](local-setup.md), [Docker](docker.md), [respaldos](data-and-git.md), [revisión](code-review.md) y [activación del catálogo](recorrido-python.md).
- La [medición de Piston](runner-timing.md) cubre el ejecutor, no la navegación, PostgreSQL ni el comportamiento bajo saturación.
