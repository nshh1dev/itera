# Autoría de ejercicios de lógica en Python

Para crear o revisar una actividad, empieza por la decisión que deberá tomar
quien aprende. «Conserva en orden los pedidos aceptados» deja abierta la forma
de hacerlo. «Usa `append`» solo sirve si se está enseñando esa instrucción.

## Localizar una ficha

1. Identifica la [edición](recorrido-python.md), el módulo y el paso. El
   [mapa de los 49 módulos](../content/python/curriculum/python-logic-curriculum.ts) recoge
   objetivos, secuencia y pregunta de cierre. A–C forman el recorrido principal;
   D ofrece profundización opcional. El acceso a las rutas es libre.
2. Sigue `logicRoute` en el [manifiesto](../content/python/exercises/python-logic-edition.ts)
   hasta el lote. Revisa también `logicSources`: es la composición que recibe
   el instalador. Para una variante usa el [banco de entrenamiento](entrenamiento.md).
3. Contrasta el paso anterior, el actual y el siguiente. Para cada requisito
   de `requires`, señala dónde se practicó esa decisión. Si la plantilla
   proporcionaba el bucle, el acierto solo aporta evidencia sobre la parte
   que quedaba por resolver.

## Ficha de autoría

Antes de redactar, concreta estos puntos en el formato del lote:

- **Propósito.** «Al terminar, podrá decidir…». Escribe una confusión plausible
  y la pregunta de salida que permite distinguirla.
- **Antecedentes.** Indica qué se explicó, qué se practicó, qué trae la plantilla,
  qué se enseña ahora y qué apoyo se retira. Incluye el formato de los datos.
- **Consigna.** Explica en español qué entra, qué se pide y qué puede cambiar.
  Precisa unidades, límites, orden, empates, ausencias y vacíos cuando importen.
  Presenta el vocabulario y las reglas matemáticas antes de exigirlos.
- **Ejemplos.** Resuelve a mano un caso pequeño y cambia un dato que altere
  la decisión. Si hay dos interpretaciones razonables, aclara la consigna.
- **Ayudas.** Prepara teoría breve con otro ejemplo, tres pistas para observar,
  relacionar y comprobar, un error común concreto y una solución explicada
  a petición. Evita revelar la decisión central en una práctica autónoma.
- **Evaluación.** Deriva las salidas antes de mirar la referencia privada.
  Prueba una alternativa correcta y una respuesta incorrecta creíble.
  Identifica la primera diferencia y explica qué queda fuera del juez.
- **Continuidad.** Identifica habilidad, familia, variante, grado y motivo,
  modalidad, aptitud para repaso y próxima aplicación. Mantén la habilidad
  estable al cambiar el título. Incluye la versión y las transformaciones
  permitidas en el banco. Los minutos son estimaciones.

## Progresión y retirada de ayudas

Usa cinco preguntas: ¿qué me piden?, ¿qué ocurre en un ejemplo pequeño?,
¿qué necesito recordar?, ¿en qué orden lo hago?, ¿cómo detectaría un error?
Al principio basta una por actividad. Después pueden servir de repaso voluntario.

Alterna entender un caso resuelto, completar, corregir, construir y aplicar
la idea en otro contexto. Adapta el número de pasos a las decisiones distintas.
Al estrenar una estrategia, incluso en D, empieza con un caso pequeño a mano.
Al introducir una forma de entrada o respuesta, conserva un problema conocido.
Al introducir una decisión, prepara la mecánica y retira una ayuda cada vez.

Por lote, registra dónde se explica cada idea, dónde se practica con apoyo,
dónde se construye por primera vez y dónde reaparece con otra consigna.
Incluye un error reparable y una aplicación sin receta. Si falta práctica
antes de combinar dos ideas, intercala un paso o prepara la parte secundaria.
Una pista que dicta el código deja sin practicar la decisión.

### Los diez primeros retos

Lee las [fichas del piloto](../content/python/exercises/python-logic-pilot.ts) con la teoría
plegada. Predice la salida a partir de `task`, `starter` y los casos visibles.
Estos diez pasos pertenecen a la ruta. Las muestras V01–V03 sirven para
revisar la progresión y quedan fuera del banco de entrenamiento.

| Paso | Decisión que se practica | Contraste para la revisión |
| --- | --- | --- |
| A01.1 | Localizar el mensaje equivocado en dos avisos. | Conservar `listo` y corregir solo el segundo. |
| A01.2 | Ordenar dos instrucciones dadas. | Las palabras sirven; pasar antes de abrir falla. |
| A01.3 | Escribir ambas instrucciones. | Esperar antes de cruzar. ¿Qué cambiaría si el puente ya estuviera abajo? |
| A02.1 | Mostrar una cuenta como texto. | El cartel pide `2 + 3`; calcularla borra la pregunta. |
| A02.2 | Calcular el total. | Reunir los grupos da `5`; imprimir los signos deja la cuenta pendiente. |
| A02.3 | Combinar orden y cálculo. | Cambiar el orden de los sumandos conserva el total; invertir las líneas cambia el aviso. |
| A03.1 | Consultar un dato ya leído. | La palabra `plazas` permanece igual al cambiar 7 por 0. |
| A03.2 | Guardar un valor y reutilizarlo. | Al cambiar el origen, ambos paneles deben cambiar juntos. |
| A03.3 | Elegir el dato pertinente entre dos lecturas dadas. | Con 2 cajas y 9 botellas, elegir el menor acierta por casualidad. Con 5 y 1, falla. |
| A03.4 | Sumar dos cantidades guardadas. | Cambiar cualquiera de las gradas cambia el total. |

En A03.2 la regla `variable` puede aceptar una sola salida ligada a la variable.
Comprueba ambas a mano. A03.3 tampoco demuestra que se sepa escribir la lectura.
La [validación educativa](educational-validation.md#política-versionada) detalla
qué prácticas tienen reglas conceptuales.

### Ejemplos de progresión

- **A11 → B01.** Mantén el cálculo de plazas libres de una sala de 12 plazas.
  Con 9 ocupadas quedan 3. Cambia solo cómo se entrega el resultado: primero
  se muestra y luego se devuelve a quien llamó a `solve`.
- **B02–B08.** Practica por separado repetir, avanzar hacia la parada, recorrer
  datos y construir la lista. En B08.3, desde el piso 2 se visitan `[2, 1, 0]`;
  en B08.5, tras cada uso de la batería quedan `[1, 0]`. Desde cero se visita
  la planta baja una vez, pero la batería vacía produce `[]`.
- **C04–C07.** Tras leer campos e identificar grupos, pasa de dos contadores
  conocidos a uno por clave y luego a subtotales. Con Azul 4, Verde 0 y Azul 3,
  Azul tiene dos fichas y siete cajas. Verde tiene una ficha y cero cajas.
  Omitir Verde pierde información; reiniciar Azul al reaparecer pierde cuatro.
- **D03 → D11.** Pide una alternativa y un caso que invalide un descarte.
  Al buscar el primer 2 en `[2, 2, 2]`, acertar en el centro deja una posición
  anterior. Para reservas `[0, 4]`, `[1, 2]`, `[2, 3]`, elegir la primera por
  hora de inicio impide aceptar las otras dos.

### Cómo revisar un ejemplo visible

Lee primero la consigna, la plantilla y el ejemplo sin abrir las ayudas. Luego
comprueba si la teoría enseña la idea en otro contexto. Distingue tres casos:

1. **La regla se entiende.** En A03.3 ya se indica qué dato llega primero.
   Los dos ejemplos permiten descartar la regla de elegir el menor. Conservarlos.
2. **Falta una regla para decidir.** Corrige el enunciado. Una condición
   necesaria para resolver debe poder leerse con la teoría plegada.
3. **La regla está pero cuesta reconstruir el resultado.** Prueba una nota
   breve junto al ejemplo público que explique el paso decisivo. Evita repetir
   todas las salidas o anticipar el algoritmo. En D14.7, ante el muro superior:
   «El rodeo exige cuatro pasos. El último es hacia arriba, un movimiento que
   la camilla no puede hacer». Es una propuesta de revisión.

**Ejemplo trabajado: B10.2 y B10.3.** La puerta empieza cerrada. En
`[0, 1, 1, 0, 1]` cambia de estado tres veces: se abre, se cierra y se abre.
Si se cuentan solo las aperturas, el resultado es dos. La alarma de la teoría
de B10.3 ilustra por qué una apertura puede durar varias lecturas.

| Lectura | Antes → ahora | Aperturas acumuladas |
| --- | --- | ---: |
| 1 | Cerrada → cerrada | 0 |
| 2 | Cerrada → abierta | 1 |
| 3 | Abierta → abierta | 1 |
| 4 | Abierta → cerrada | 1 |
| 5 | Cerrada → abierta | 2 |

Contrasta con `[1, 1, 1]` (una apertura) y `[]` (ninguna). Pistas posibles:
¿cuántas veces hubo que abrir?, ¿qué pareja de estados importa?, ¿en qué
momento se pierde el dato anterior? En B10.4, comprueba si se identifica
el inicio de una helada aunque cambie la temperatura dentro del episodio.

## Proyectos y comprobación

Cada hito debe poder retomarse con datos y plantilla propios. Antes del cierre,
ensaya cada responsabilidad y la primera combinación difícil. Copiar un paso
compatible es voluntario y nunca transfiere el aprobado.

| Proyecto | Qué comprobar |
| --- | --- |
| A11 · Sala de lectura | Con 9 de 12 plazas ocupadas, los grupos de 2, 3 y 4 distinguen disponibilidad, sala completa y espera. El grupo entra entero. |
| B12 · Ascensor | Desde 0, `[3, 4, -1]` y `[3, 0, -1]` producen `[3, 3, 2]`. Solo la primera secuencia incluye una orden rechazada. |
| C12 · Ludoteca | Prestar A dos veces, prestar B y devolver A. Al reabrir, A queda libre y B prestado. Verifica primero la regla en memoria y después la [persistencia](project-execution.md#contrato-y-límites). |
| D14 · Expedición | Distinguir alcance, minutos mínimos y número de rutas permitidas. Poder llegar a pie no garantiza que exista un trayecto con camilla. |

Respeta el [contrato de los ejercicios](exercise-contract.md) y las
[reglas editoriales](../src/lib/editorial-tests.ts): de 1 a 10 casos, al menos
uno visible; con entrada variable, tres entradas distintas como mínimo y algún
caso oculto. En un programa fijo basta el ejemplo visible. Las pruebas ocultas
solo combinan condiciones declaradas y sus datos se mantienen privados.
La plantilla editable debe ejecutarse y dejar trabajo pendiente.

Acepta estrategias equivalentes. Si importa un estado intermedio, pídelo como
parte natural del resultado o usa una pregunta de reflexión. Una salida correcta
por sí sola no acredita una técnica, una complejidad ni una explicación.
Contrasta las [pruebas del piloto y los lotes](../tests/learning/python-pilot-audit.test.ts),
la [auditoría del catálogo](educational-validation.md#revisión-del-catálogo)
y la [verificación de la edición](verification.md#edición-de-lógica).

El [registro de los lotes](https://github.com/nshh1dev/itera/blob/767348b9f29327b2b12ebd4e4c3708ec111310bf/docs/roadmap.md#5-primer-lote-piloto-los-primeros-diez-retos)
conserva las matrices originales por actividad, los apoyos retirados y los
contrastes de las 14 estrategias avanzadas. Para cambios nuevos consulta
siempre las fichas de la edición correspondiente.
