# Itera · Aprender a resolver problemas

**Plan de renovación del recorrido de lógica de programación · 18 de diciembre de 2026**

Estado: diseño del recorrido futuro. El [plan de Itera](roadmap.md#orden-de-entrega) registra el avance de las entregas. El [catálogo actual](recorrido-python.md) sigue disponible durante la preparación. Las rutas de archivos de este documento son relativas a la raíz de `itera`.

## 1. Decisión y criterio de éxito

**Itera enseña lógica de programación. Python permite expresar y comprobar las soluciones.** El alumno empieza sin experiencia y debería acabar pudiendo enfrentarse a un problema que nunca vio, elegir qué datos necesita, proponer una secuencia de pasos, detectar un fallo y defender su solución con ejemplos.

Decisiones acordadas:

- Rediseñar desde una hoja en blanco todos los ejercicios, su orden, teoría, ejemplos, plantillas, pistas y evaluación. Sustituir los 224 anteriores en la práctica y archivarlos con sus versiones e historial. Cada reto nuevo empieza pendiente.
- Mantener las cuatro rutas y el acceso libre. Las tres primeras llevan a construir programas pequeños con autonomía. La cuarta, de profundización opcional, enseña a comparar estrategias algorítmicas.
- Diseñar para personas que aún no conocen vocabulario técnico ni inglés. Usar situaciones concretas, sesiones cortas y explicaciones en español.
- Integrar las fases 8, 9 y 10 con los ajustes del apartado 9.

**Prueba de diseño:** si quitamos el nombre de la instrucción de Python del título, ¿sigue quedando una decisión interesante para el alumno? «Usa `append`» se convierte en «Conserva en orden los pedidos aceptados». «Usa un diccionario» se convierte en «¿Qué necesitas recordar cuando vuelve a aparecer un equipo?».

**Prueba de aprendizaje propuesta:** ante una situación nueva, la persona puede contar qué entra y qué debe salir, resolver un caso a mano, explicar qué recuerda en cada paso, implementar la regla y encontrar un caso que contradiga un error plausible. La aplicación puede comprobar resultados. La explicación, la predicción previa y la independencia requieren observación. No hay todavía sesiones con principiantes que demuestren el efecto de este diseño.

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

Fuentes de contraste: `docs/progresion-python.md`, `docs/auditoria-logica-python.md`, `prisma/python-content.ts` (resultado final de `pythonCatalog`), `src/lib/python-curriculum.ts` y `src/lib/python-module-theory.ts`. Son observaciones editoriales, no una medición del alumnado.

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

Objetivo: que la primera sesión permita **predecir, modificar y construir**. No exigir leer teoría larga antes de probar, ni hacer pasar una docena de plantillas resueltas como aprendizaje. Los números son locales al piloto.

| Paso | Título provisional y decisión | Ayuda que se deja | Qué observar |
| --- | --- | --- | --- |
| A01.1 | **Señales en el muelle.** Primero se enciende «listo» y después «salir». ¿Qué mensaje verás primero? Repara el segundo mensaje equivocado. | Dos instrucciones visibles; se explica que `print` muestra lo que hay entre comillas. | Puede distinguir una instrucción del texto que produce. |
| A01.2 | **Primero abre la puerta.** La secuencia dice «pasar» antes de «abrir». Corrige el orden. | Las dos líneas ya existen. | Comprueba la primera diferencia y vuelve a ejecutar. |
| A01.3 | **Cruzar el puente.** Escribe las señales «esperar» y «cruzar» en ese orden. | Un ejemplo previo distinto y una plantilla mínima ejecutable. | Escribe la secuencia por sí mismo. |
| A02.1 | **La cuenta en el cartel.** Un cartel debe mostrar literalmente `2 + 3`. | Se contrastan una palabra y una expresión. | Entiende qué hacen las comillas. |
| A02.2 | **Reunir dos grupos.** Llegan dos personas y después tres. Muestra cuántas hay. | Mismas cantidades, cambia lo que se pregunta. | Distingue representar una cuenta de calcularla. |
| A02.3 | **Dos líneas para el recuento.** Muestra «personas» y debajo el resultado de reunir dos grupos de otro tamaño. | Sin instrucciones de salida preparadas; ejemplo distinto en teoría. | Combina orden y cálculo sin introducir conversión de tipos. |
| A03.1 | **Una cifra que puede cambiar.** La cantidad está guardada con el nombre `plazas`. Muestra su valor. | Asignación preparada; se explica cómo leerla. | Distingue escribir «plazas» de usar su valor. |
| A03.2 | **El mismo dato en dos paneles.** Guarda el número de salidas disponibles para que se muestre dos veces. | Los dos usos están escritos; completa la asignación inicial a partir del ejemplo de A03.1. | Localiza qué dato habría que modificar para cambiar ambos. |
| A03.3 | **Cajas o botellas.** Hay dos cantidades con nombre. Informa solo de las cajas. | Se suministran los dos datos; elige cuál se necesita. | No opera con todos los números por obligación. |
| A03.4 | **Público de dos gradas.** Identifica las cantidades, guárdalas y muestra el total. | Solo la consigna y la mecánica de ejecución. | Transfiere la idea de un dato con nombre y distingue qué debe sumar. |

En A03, si el valor necesita variar antes de explicar la lectura, se entrega la línea de entrada ya resuelta y se aclara qué nombre deja disponible. No se retira esa ayuda al mismo tiempo que otra. Si el objetivo es crear nombres en un programa fijo, usar una regla conceptual compatible solo cuando el contrato lo permita. Con una salida fija no afirmar que se comprobó la generalización. A04–A05 recuperan las mismas ideas con cambios reales de estado y entradas variables.

**Criterio del piloto:** revisar el recorrido completo desde el editor, con teoría plegada. Comprobar que cada enunciado permite identificar la acción, que las palabras nuevas se explican al aparecer, que existe una oportunidad de resolver sin copiar y que las pistas ayudan a revisar una decisión. Si la consigna se reduce a transcribir la salida, acortarla a ejemplo o diseñar un contraste que sí obligue a decidir.

## 6. Dos ejemplos de profundidad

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

## 7. Proyectos que comprueban una idea

Cada hito tiene datos iniciales y plantilla propios para poder retomarlo sin copiar el código anterior. La copia entre hitos compatibles es voluntaria y no arrastra completados. Los primeros proyectos pueden ser programas de un solo archivo.

| Proyecto | Contrato resumido | Ejemplo que revela un fallo | Qué debería poder defender la persona |
| --- | --- | --- | --- |
| A11 · Sala de lectura | 12 plazas. Ocupación inicial de 0 a 12. Grupo de 1 a 12. Se admite completo si cabe. Responder «esperar» si no cabe, «completa» si entra y llena la sala, «disponible» si entra y sobra lugar. | Con 9 ocupadas, comparar grupos de 2, 3 y 4. | Por qué la igualdad admite al grupo y por qué nunca se acepta solo una parte. |
| B12 · Ascensor | Pisos 0 a 5, inicio en 0. Cada orden es un desplazamiento entero. Si el destino quedaría fuera, se rechaza la orden completa y se sigue desde el mismo piso. | Con `[3, 4, -1]` queda la traza `[3, 3, 2]`. Recortar al máximo daría otro recorrido. | Qué estado permanece tras un rechazo y por qué importa el orden. |
| C12 · Ludoteca | Estado por juego: libre o prestado. Prestar solo uno libre; devolver solo uno prestado. Identificador desconocido u orden incompatible se rechaza sin modificar el resto. Guardar el estado aceptado, no los rechazos de llamadas previas. | Prestar A, intentar prestar A de nuevo, prestar B y devolver A. Al reabrir, A está libre y B sigue prestado. | Qué regla controla cada cambio, cómo comprobarla aislada y cómo detectar si solo se guardó en memoria. |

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

## 9. Orden de entrega y relación con las fases 8–10

### Decisiones incorporadas al plan de Itera

**Objetivo:** que una persona sin experiencia aprenda a resolver problemas con lógica de programación: entender la consigna, seguir los datos, decidir, repetir, descomponer y comprobar su solución usando Python. Debe poder entender un resultado inesperado y retomar el trabajo sin perderse. Quien ya sepa qué quiere practicar podrá usar el catálogo directamente.

**Preparación (L0–L1):** definir las habilidades y contrastar el inicio del nuevo recorrido y dos transiciones difíciles antes de extender el catálogo. Mantener disponibles los ejercicios publicados durante la preparación.

**Decisión que sustituye la cuota anterior:** renovar por completo el contenido de las cuatro rutas. Preparar ejercicios nuevos con identidad propia y publicar el conjunto validado en una operación explícita que archive el catálogo anterior. La cantidad de módulos, actividades y proyectos responde a las habilidades necesarias. Conservar versiones, intentos, borradores, progreso histórico, variantes anteriores de otros lenguajes y contenido personalizado.

Conservar el registro de las fases 0–7 como trabajo terminado, sus mediciones y sus enlaces. Mantener diseño Atlas, ejecución local, restricciones de datos, acceso libre, revisión por PR y validación editorial. No reescribir documentación histórica como si el nuevo plan ya se hubiera publicado.

### Orden de ejecución recomendado

| Orden | Entrega | Criterio para cerrar |
| --- | --- | --- |
| 1 | **L0 · Alineación documental.** Integrar la decisión y el mapa en la documentación del proyecto. | El roadmap prioriza lógica, no exige recuentos antiguos, distingue fuente de publicación y enlaza un único plan vigente. |
| 2 | **L1 · Piloto editorial.** Redactar A01–A03 completos y simular en papel los puentes B03–B08 y C06–C07 con sus antecedentes. | Se revisan 10 fichas, los contrastes de fronteras y acumulación, tres pistas por reto y la matriz de ayudas. Sin exponer contenido parcial. |
| 3 | **L2 · Compatibilidad antes de ampliar.** Diseñar y probar la selección entre catálogo anterior y nuevo, identidades, preparación aislada y archivo con datos ficticios. | El catálogo publicado sigue utilizable incluso con borradores parciales. Se detecta una identidad local en conflicto. La futura activación parcial falla sin mezclar recorridos. |
| 4 | **8 · Entender el resultado.** Conservar el objetivo de la fase y usar fallos representativos del piloto. | Se reconoce qué código se evaluó, la primera diferencia visible, un fallo solo oculto, concepto pendiente, error de Python e interrupción. Una salida larga no oculta el estado. |
| 5 | **9 · Corregir y volver a probar.** Practicar el ciclo «predecir → probar → localizar → corregir → contrastar». | En ambos editores, teclado y móvil, consultar una pista y volver conserva archivo, cursor y borrador; la nueva comprobación corresponde al código corregido. |
| 6 | **L3 · Ruta A.** Completar decisiones, límites y sala de lectura, incorporando el piloto revisado. | Resolver un caso en otro contexto sin cambiar a la vez la representación. |
| 7 | **L4 · Ruta B.** Repetición, secuencias, estado y ascensor. | Quedan cubiertos cero vueltas, último elemento, repetidos, rechazo seguido de orden válida y transferencia de la cuenta atrás. |
| 8 | **L5 · Ruta C.** Descomposición, varios estados y ludoteca. | Antes del proyecto hay prácticas de actualización por clave, copias, rechazo, separación de reglas y recuperación del estado. |
| 9 | **L6 · Ruta D.** Estrategias opcionales y cierre de rescate. | Cada familia empieza con un problema pequeño, una alternativa comprensible y un caso que distingue las estrategias. |
| 10 | **L7 · Integración del catálogo completo.** Revisar referencias cruzadas, instalación, activación y archivo en pruebas. | Instalación limpia y actualización simulada coherentes. Sin referencias activas al lote retirado, pruebas debilitadas, datos privados filtrados ni mezcla de versiones. |
| 11 | **10 · Continuar o repasar.** Validar con el orden nuevo antes de publicarlo en la instalación del usuario. | Cierre de A–D, siguiente pendiente frente a repaso, fin del tramo principal frente a profundización opcional, archivo y borradores correctos. Repetir la aceptación de 8–9 con contenido definitivo. |
| 12 | **L8 · Activación solicitada y comprobación.** Solo con autorización para el entorno concreto y validación real completa. | Publicación íntegra, recuentos comprobados, recuperación prevista y registro de resultados y límites en el roadmap. |

Una rama corta y una PR en español por entrega acotada. Si una ruta es grande, subdividir por capacidades consecutivas y revisar el enlace con el lote anterior antes de seguir. No mezclar en una misma PR masiva las cuatro rutas, la interfaz y la instalación. Ningún lote editorial parcial cambia por sí solo la práctica publicada.

**Por qué este orden:** las fases 8 y 9 se pueden desarrollar con situaciones reales del piloto sin esperar a que se redacte todo. La fase 10 depende del orden, cierres y recomendaciones definitivos. Las fases 0–7 siguen sirviendo como base; hay que actualizar los ejemplos fijados a identidades antiguas en las pruebas que las protegen.

## 10. Sustitución y archivo sin pérdida de trabajo

### Conflictos reales encontrados en el repositorio

| Zona | Implicación para la implementación posterior |
| --- | --- |
| `src/lib/python-curriculum.ts`, `src/lib/language-curriculum.ts`, `src/lib/learning-modules.ts` | Hoy `python-constante` señala el recorrido específico. La proyección conserva elementos ajenos al conjunto y el ordenamiento no retira los sobrantes. Diseñar una selección inequívoca por edición publicada, coherente en todos los lectores. No basta con quitar entradas del arreglo. |
| `prisma/python-content.ts`, `prisma/python-install.ts`, `prisma/python-releases.ts` | El instalador publica los elementos nuevos pero no archiva automáticamente los 224. Distinguir manifiestos y huellas de cada edición; conservar todas las huellas históricas. Validar una instantánea completa y releerla antes de activar. |
| `prisma/logic-install.ts` y `prisma/schema.prisma` | Existe un antecedente de retirada por identidad conocida. `Exercise.published` es global. Revisar las 176 identidades compartidas y 48 propias de Python; preservar variantes JS/TS, versiones y datos. No reutilizar el reemplazo histórico ni retirar por prefijo. |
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

## 11. Verificación y límites

**Ahora:** revisión de planificación y consulta de solo lectura del catálogo compuesto. Ningún ejercicio nuevo está implementado ni evaluado. La cifra final se deriva de las fichas revisadas. Los hitos y ejemplos son propuestas editoriales, no resultados observados.

**En cada entrega futura:**

- Solo documentación del repositorio: `npm.cmd run check:docs`. Para desarrollo: `npm.cmd run check:quick`; para entrega de código: `npm.cmd run check`, según `docs/verification.md`.
- Progresión: `node --import tsx --test tests/python-curriculum.test.ts tests/python-progression.test.ts tests/python-module-theory.test.ts tests/python-prerequisite-vocabulary.test.ts`. Actualizar las expectativas con justificación y conservar cobertura del catálogo histórico donde corresponda.
- Evaluación: `npm.cmd run content:audit -- --python` y `node --import tsx --test tests/python-*audit.test.ts tests/concept-validation.test.ts`. Asegurar que las comprobaciones apuntan a la nueva edición además de preservar la compatibilidad. Comprobar contratos, variantes correctas, errores plausibles y relaciones de orden.
- Instalación y publicación: comprobar la validación de fuentes sin conexión a datos, las pruebas de instalación y la selección de edición. Preparación que escriba borradores, Piston real, servidores, Docker, E2E y publicación solo con los permisos pertinentes. La suite local no sustituye una validación real completa.
- Interfaz: ambas clases de editor, temas, teclado, foco, móvil, zoom real al 200 % y movimiento reducido. Mantener la identidad Atlas y el código como prioridad en el taller.
- Aprendizaje: respetar el aplazamiento de `docs/beginner-validation.md`. Cuando se coordine, observar a principiantes en el inicio real y, al llegar a cada puente, pedir predicción, explicación del primer fallo y una variante diferente. Registrar qué ayuda necesitaron; no saltar con principiantes desde el piloto a temas sin antecedentes. Una dificultad repetida obliga a revisar el paso anterior y la ayuda retirada.

**Condición de cierre:** toda decisión importante tiene antecedentes comprobables, aplicación autónoma y recuperación posterior; cada proyecto integra conocimientos previos; cada evaluación distingue al menos un error plausible; el recorrido nuevo se puede activar y el trabajo anterior se puede consultar sin contaminar el avance. Solo tras observaciones reales se podrá valorar si el aprendizaje resulta más fluido.
