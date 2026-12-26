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

## Qué comprueba Itera

- **Programa.** Lee la entrada estándar y muestra texto. El [juez](../src/server/execution/judge.ts)
  normaliza finales de línea y espacios finales.
- **Función.** `solve(data)` devuelve un valor JSON. Importan los tipos y el
  orden de los arreglos. Las claves de un objeto pueden cambiar de orden.
  Imprimir para depurar deja el retorno intacto.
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

### Proyectos multarchivo

Cada hito debe poder retomarse con su propia plantilla. Copiar archivos
compatibles requiere comparar y elegir, sin transferir el aprobado. Respeta
el [manifiesto y los archivos protegidos](../src/lib/project.ts). El juez
compara salida, archivos esperados y, si se declara `verifyPersistence`,
una segunda llamada a `solve([])` en otro proceso del mismo caso. Los archivos
creados al ejecutar se descartan entre casos. Las pruebas propias no conceden progreso.

## Un reto más

El [banco](../content/python/training/python-training-expansion.ts) tiene 124
retos base y doce variantes independientes de las rutas. El [selector](../src/lib/training.ts)
exige la edición activa y los pasos requeridos resueltos. Ajustar la dificultad
conserva los requisitos. Tras consultar una solución se busca recuperar la
habilidad en otro contexto. Terminar permite volver al pendiente sin cambiar
su borrador, progreso ni diagnóstico.

Una variante debe cambiar una decisión y mostrar una entrada pública que
distinga ambas respuestas. Verifica en Piston dos soluciones, la plantilla y
un error previsto. En «Predecir» guarda la predicción como texto antes de
ejecutar exclusivamente el programa fijo. Probar un contraejemplo deja el
reto pendiente. Conserva el trabajo de versiones retiradas aunque ya no
se puedan ofrecer.

## Preparación y activación

Para una base nueva sigue la [instalación](docker.md#primera-instalación).
En una existente confirma edición, destino y [respaldo](docker.md#respaldo-y-restauración).
Las escrituras usan las fuentes de `app` activa. Actualiza la imagen o comprueba
la sincronización antes de escribir.

| Intención | Orden y efecto |
|---|---|
| Revisar fuentes | `npm run content:audit` y `npm run content:python` con [herramientas locales](verification.md). La vista previa no escribe en PostgreSQL. |
| Probar referencias y plantillas | [Comprobación en Piston sin publicar](verification.md#catálogo-y-entrenamiento). |
| Preparar borradores | `npm run content:python -- --prepare` reutiliza los idénticos y se detiene ante diferencias. `db:seed` y el antiguo `content:revisions -- --apply` solo preparan. |
| Publicar con autorización explícita | `npm run content:python -- --apply` prepara lo pendiente, valida en Piston y vuelve a comprobar la instantánea bajo bloqueo antes de activar en una transacción. |

Un fallo conserva la publicación anterior, aunque pueden quedar borradores.
Investiga discrepancias antes de reintentar. Comprueba el inicio en A01.1
para una cuenta nueva y los recuentos por ruta. Evita el alias `content:replace`,
que llama al mismo instalador.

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
