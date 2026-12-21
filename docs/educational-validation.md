# Enunciados y comprobación educativa

## Alcance

Esta guía explica cómo se presenta una práctica y qué comprueban las
evaluaciones de Python. La [edición publicada](recorrido-python.md) determina
qué actividades aparecen. La comprensión requiere además
[observación con principiantes](beginner-validation.md).

## Panel izquierdo

- Título y modalidad: práctica guiada o desafío independiente, nivel y duración.
- Reto: qué hacer, datos y excepciones imprescindibles, sin recetas ni detalles
  del ejecutor.
- Sin entrada: una sola salida esperada. Los ejemplos públicos idénticos de
  versiones antiguas también se deduplican en la presentación, sin cambiar sus tests.
- Con entrada: ejemplos diferentes y formato exacto. Un JSON null sigue siendo
  una entrada; no se interpreta como ausencia de entrada de un programa.
- En Python, «Teoría y objetivos» empieza cerrado; el reto, las condiciones y
  los ejemplos siguen visibles. «Antes de empezar» ofrece un repaso independiente.
- Pistas progresivas y errores comunes se consultan bajo demanda. La solución
  completa mantiene una petición autenticada independiente y un botón explícito.

## Política versionada

`ExerciseVersion.conceptRule` es opcional (cadena vacía). La migración aditiva
`20261023170000_concept_validation` deja vacía la regla de las versiones anteriores,
que conservan su contrato. No se infiere una regla a partir del slug del envío.

En la [edición de lógica](../content/python/exercises/python-logic-edition.ts), cinco programas
guiados sin entrada comprueban además cómo se obtiene la salida:

| Pasos | Regla |
| --- | --- |
| A02.2 y A02.3 | `expression`: expresión numérica con suma. |
| A03.2 | `variable`: uso del valor de una variable. |
| A03.4 | `addition`: suma en la que intervienen dos cantidades. |
| A05.1 | `update`: actualización a partir del valor anterior. |

La [validación de conceptos](../src/lib/concept-validation.ts) conserva también
las reglas de las versiones anteriores.

### Prácticas de las ediciones anteriores

| Regla | Prácticas |
| --- | --- |
| Expresión numérica | Texto y cálculo |
| Valor de una variable | Nombre y cantidad |
| Actualización con valor anterior | Puntuación |
| Intercambio con auxiliar | Intercambio de valores |
| Operación entre variables | Suma, cambio, precio por unidades y equivalencia constante de Python |
| Suma utilizada en multiplicación | Paréntesis |
| Suma numérica y concatenación | Número y texto |
| Booleano almacenado | Verdadero o falso |

El currículo común incluye once prácticas con comprobación conceptual y
la edición de 224 actividades añade una exclusiva de Python.
La equivalencia constante utiliza la regla de multiplicación: exige que
intervengan las dos cantidades guardadas, sin imponer nombres ni mayúsculas.
Los nombres de variables, comentarios,
espaciado, asignaciones intermedias, `+=` y anotaciones TypeScript pueden variar.
La regla de intercambio pide una auxiliar de forma explícita; no pretende aceptar
desestructuración o asignación múltiple, conceptos que ese paso no ha presentado.

### Aislamiento

El código se ejecuta exclusivamente a través de `piston.ts`. Para inspeccionarlo,
dos programas fijos analizan su AST dentro de Piston: `ast` de Python y la API del
compilador del runtime TypeScript (también para analizar JavaScript). No hay
dependencias nuevas ni compilación/evaluación del código del alumno en Next.js.
JavaScript con regla conceptual necesita también el runtime TypeScript preparado.

El código a analizar se transporta como un dato por stdin, nunca interpolado en
el programa del analizador. Este emite una representación reducida: literales,
referencias, asignaciones, operaciones y salida. El servidor recorre esos datos
con presupuesto de nodos y profundidad; no usa eval ni ejecuta las expresiones.

El análisis sigue los valores hasta la salida y descarta operaciones sin usar.
Para las tres operaciones entre variables también comprueba sensibilidad local:
una resta anulada por multiplicar por cero o una cancelación `a-a` no acredita
que dos cantidades influyan en la salida. Esto es una ayuda pedagógica acotada,
no un sistema de prueba formal ni una protección contra evasiones deliberadas.

Las funciones, ramas, bucles, llamadas generales, interpolación de textos y otras
formas no incluidas en esta gramática no satisfacen esas reglas. No se aplican
estas restricciones a desafíos independientes o programas de etapas posteriores.
Si el analizador no puede ejecutarse, el intento es ERROR, no un fallo del alumno.

## Dos acciones distintas

En Iniciación, salvo en proyectos, el [taller](../src/components/practice/workspace.tsx)
muestra «Comprobar solución» sin el botón «Ejecutar ejemplos». Los ejemplos
públicos siguen visibles en el enunciado.

- **Ejecutar ejemplos**: solo casos visibles; no exige la regla conceptual ni
  concede progreso. Permite observar que imprimir una constante coincide con ese
  ejemplo, sin anunciar que se ha resuelto la actividad.
- **Comprobar solución**: todos los casos más la regla conceptual, si la versión
  la tiene. Una salida correcta con concepto pendiente es FAILED con orientación
  específica. El contador cuenta casos de salida, no la comprobación conceptual.
- Solo un submit aprobado y no diagnóstico concede finalización. Una práctica
  antes completada no pierde su progreso cuando se publican nuevas revisiones.

La publicación administrativa y `content:python -- --apply` usan la misma
comprobación conceptual que los envíos. Comprueban referencias y plantillas;
las versiones no se publican si falla la referencia. Los errores de infraestructura
y el filtrado de datos de casos ocultos mantienen sus reglas anteriores.

## Revisión del catálogo

`npm run content:audit` y `npm run content:audit -- --python` revisan las 295 actividades de lógica, sin conectarse a PostgreSQL ni iniciar servicios. Se verifica el manifiesto y se señalan casos duplicados, salidas todas iguales en problemas variables, ausencia de ocultos, exceso de casos y algunas modalidades inconsistentes.

El [auditor](../scripts/audit-learning-content.ts) exige teoría en cada ficha
de lógica. Cuenta una ficha una sola vez si algún ejemplo visible carece de
`explanation`. Ese campo es la [nota junto al resultado](../src/components/practice/examples.tsx),
no la teoría de la ficha ni la explicación de la solución. La claridad del ejemplo
y su relación con la teoría requieren [revisión editorial](autoria-python.md#cómo-revisar-un-ejemplo-visible).
Registra por paso qué regla se entiende, qué duda queda y si conviene conservar
el ejemplo, precisar la consigna o añadir una nota. No uses la reducción de
avisos como medida de calidad.

`--legacy` reproduce la [auditoría de 224 actividades](auditoria-logica-python.md),
donde cada ejemplo visible sí requiere explicación individual. `--shared`
revisa las 176 fuentes comunes.

Hallazgos resueltos en el catálogo histórico:

- Catorce programas sin entrada repetían tres veces un único caso. Ahora tienen
  un ejemplo; no se fabrica una prueba oculta indistinguible. La regla editorial
  admite esta excepción. Los problemas con entrada siguen necesitando al menos
  tres casos, ejemplos públicos y alguna prueba oculta.
- Se añaden casos ocultos escritos a mano para lectura, operaciones, retornos,
  presupuestos, listas, texto, registros, matrices, historial, árboles y prioridades.
  Las referencias no calculan los resultados que deben verificarlas.
- «Suma del uno al N» heredaba una lección que devolvía N. Su nueva versión acumula
  del 1 al N y tiene pruebas como 3 → 6 y 100 → 5050; no se cambia la identidad ni
  se atribuye retroactivamente el nuevo contrato a los intentos antiguos.
- «Lee un número y duplícalo» reconoce que la conversión ya está preparada.
- Se reclasifican como guiadas las actividades que piden completar o corregir una
  plantilla: condiciones, recorridos, índices, máximos, textos, frecuencias y búsqueda.
- Se eliminan recetas completas y referencias a títulos antiguos de los enunciados
  de búsqueda binaria, anagramas y otros pasos heredados. Las ayudas siguen disponibles.
- Potencias documenta límites, representación numérica segura y la convención de
  exponente cero; incluye pruebas adicionales de bases cero y valores distintos.

En desafíos, se evalúan los resultados, no que se copie la técnica de referencia.
Los textos de coste describen una estrategia orientativa; las pruebas no garantizan
que una solución use recursión, un montículo o una complejidad concreta.

Los límites declarados de las seis referencias de árboles Python se contrastaron
en Piston real, incluidos 100/500 nodos y profundidad 50 simultáneos, serialización
y sondas de memoria. No se elevaron presupuestos ni se certifica cualquier
implementación o no mutación. El procedimiento, las cifras y los límites de la
medición se conservan en el historial de Git.

### Qué significa conservar la entrada en Python

«No modificar la entrada» es una condición de la actividad y de la referencia,
no una propiedad que el juez FUNCTION pueda deducir comparando solo el retorno.
Su conductor entrega a `solve` una entrada JSON nueva por caso y serializa el
resultado; no devuelve al servidor el estado final de esa entrada. No hay una
regla AST de no mutación ni se aplican las reglas secuenciales a estas prácticas.

En las actividades centradas en copia, los campos `original`, `copia`,
`ajustados` u `ordenados` hacen observable la conservación del **contenido
devuelto**. Detectan, por ejemplo, que un alias cambió también `original`.
No prueban identidad ni impiden guardar una instantánea para devolverla mientras
se modifica la entrada real. En `python-crea-grupo`, una copia solo exterior
puede producir todo el retorno correcto y aun compartir/mutar la lista interior.
Es un requisito para razonar y revisar el código, no una garantía del veredicto.

La comprobación editorial compatible observa antes/después dentro de Piston con
referencias fijas. Incluye también `logica-dos-nombres-lista` y
`logica-registro-compartido`: allí se pide mutar intencionalmente, por lo que una
prohibición global sería incorrecta. En `python-identidad` se muta una lista
construida dentro de la función, sin alterar `data`; los booleanos serializados
tampoco prueban por sí solos identidad.

Las nueve pruebas reales de `python-mutation-contract.integration.ts` aprobaron
29 casos con observación de referencia y contraejemplos que el juez acepta o
rechaza por su retorno. La sonda pertenece solo a la verificación editorial: no
se inserta en envíos de alumnos ni modifica contratos históricos. El procedimiento
y la matriz se conservan en el historial de Git.

## Actualización y conservación

Respaldar antes de migrar. La generación de Prisma no aplica migraciones.
Seguir el [procedimiento de Python](recorrido-python.md#preparación-y-activación)
en la base del modo elegido.

Los borradores de práctica existentes siguen vinculados a su variante histórica;
no se transfieren automáticamente a una variante con un contrato cambiado. No se
eliminan cuentas, borradores, intentos ni avances para actualizar contenido.

Pruebas: `tests/execution/concept-validation.test.ts`, `tests/legacy/learning-revisions.test.ts`,
`tests/legacy/logic-content.test.ts` y `tests/real/educational-validation.spec.ts`.

## Evaluación de Python con doble HTTP

La [suite de evaluación](../tests/e2e/python-evaluation.spec.ts) usa un ejercicio
temporal de función, dos casos y una cuenta por escenario. El doble HTTP del
puerto 2001 devuelve respuestas fijas sin ejecutar código. Comprueba estos límites:

- Los casos personales, los ejemplos y el diagnóstico no conceden progreso de práctica.
- Los fallos ocultos conservan privados entrada, resultado esperado, salida real,
  depuración y errores en la interfaz, la API y `Submission.results`.
- Dos envíos concurrentes con la misma clave comparten identificador y cuentan
  como un intento. Cambiar el código con la misma clave devuelve 409.
- Solo Python permite crear progreso. La API responde 404 al intentar ejecutar
  las variantes históricas de JavaScript y TypeScript.
- Si el proveedor falta antes de reservar, se recibe 503 sin crear un envío.
  Un fallo posterior deja el estado `ERROR` sin penalizar a la persona.
  Repetir la clave conserva ese estado; una clave nueva permite reintentar.

La ejecución y la publicación requieren [comprobaciones con Piston real](verification.md#edición-de-lógica).
