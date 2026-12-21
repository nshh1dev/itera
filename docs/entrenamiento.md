# Un reto más

El entrenamiento ofrece problemas de Python basados en lo que cada cuenta ya
practicó. Se puede entrar desde Inicio o al cerrar una ruta, sin elegir antes
tema, nivel o duración. La práctica libre y el repaso de ruta siguen disponibles.

## Banco de entrenamiento

El servidor usa `trainingBank` de la [edición de lógica](../content/python/training/python-training-expansion.ts).
Cada identificador base cuenta una vez. Las variantes tienen sus propios
requisitos. Las 295 actividades de ruta, incluidas las 272 marcadas como aptas
para repaso, quedan fuera del sorteo incluso cuando se agota la variedad.

| Nivel | Retos base | Variantes | Ejemplo de decisión |
| --- | ---: | ---: | --- |
| Iniciación | 22 | 3 | Conservar los ceros iniciales de un código. |
| Principiante | 35 | 3 | Medir la mejor racha o la que sigue activa. |
| Intermedio | 42 | 3 | Distinguir una oferta de cero de la ausencia de oferta. |
| Avanzado | 25 | 3 | Conservar el primer máximo o todos los empates. |
| Total | 124 | 12 | |

## Selección y dificultad

1. **Requisitos.** El [servidor](../src/server/training/content.ts) obtiene el catálogo
   de Python de la cuenta. `eligibleChallenges` exige edición activa y todos los
   pasos de `requires` resueltos. Saltar a C, leer teoría o completar el diagnóstico
   no acredita los pasos omitidos. Con solo A01 completo se pueden ofrecer
   T21 y T81. Sin candidatos se conserva el acceso a la ruta.
2. **Punto de partida.** El [selector](../src/lib/training.ts) comienza por el
   menor grado disponible. Recibe hasta 16 sesiones de la edición, primero la
   actual y luego las más recientes. Solo utiliza las fichas compatibles cuya
   versión coincide. Así, al retomar una sesión antigua, el ajuste parte de ella.
3. **Ajuste puntual.** «Más fácil» y «Más difícil» buscan exactamente un grado
   menos o más. Se prefiere la misma habilidad y después el mismo nivel. Si no
   hay opción, se informa del límite. «Otro reto» vuelve al modo automático.
   El ajuste conserva la ruta recomendada y el diagnóstico.
4. **Rotación.** En automático se buscan otros retos a un grado de distancia
   como máximo. Dentro del grupo elegido se evitan, si hay alternativas, las
   fichas y contextos de las tres últimas sesiones compatibles, las fichas ya
   vistas y las familias recientes. Se sortea primero la familia y luego la
   ficha. Sin otra opción cercana se puede repetir como repaso.

El **grado** describe el esfuerzo de la variante: 1, reconocer una decisión
con apoyo; 2, aplicar una regla; 3, combinar decisiones; 4, elegir estrategia.
Por ejemplo, quien ha practicado contar y sumar hasta B06 puede distinguir
cuántas mediciones alcanzan un umbral de cuánto suman. Para contar episodios
necesita además recordar la lectura anterior. Pedir más dificultad no elimina
ese requisito.

### Cómo influye la práctica reciente

La base y sus variantes forman un contexto (`baseId` o `id`). Para ajustar
el grado se usa como máximo un resultado sin ayuda por contexto. Los ejemplos,
saltos e incidencias no cuentan como fallos. Una corrección ordinaria puede
contar como acierto. Las sesiones antiguas con ayuda desconocida solo aportan
información para la rotación.

Si se consultó la solución antes de acertar, se intenta recuperar la misma
habilidad en otro contexto del mismo grado. En una predicción fija, el acierto
tras ver el resultado o al repetirla también cuenta como práctica con ayuda.

| Finalidad | Peso | Criterio |
| --- | ---: | --- |
| Reforzar | 40 | Dos fallos en contextos distintos de grado 1 o 2 para la misma habilidad. Un acierto posterior interrumpe la serie. |
| Consolidar | 30 | Recuperar una idea, preferiblemente poco reciente. Agotado el grado, se puede recuperar otra del anterior. |
| Combinar | 20 | Pasar al grado 3 con dos antecedentes distintos recuperados en aciertos de contextos diferentes. |
| Desafiar | 10 | Tras dos aciertos en contextos distintos del grado actual, probar otro reto del siguiente grado. |

Los pesos se reparten entre los grupos disponibles. Son decisiones de diseño,
sin valor como medición de aprendizaje. Si todos quedan vacíos, el selector
busca alternativas cercanas. Las [pruebas de selección](../tests/learning/training.test.ts)
usan historiales controlados y muchas elecciones para contrastar la distribución.

## Familias y variantes

Una familia reúne problemas con una forma de razonar común. Para añadir una
ficha, aplica la [guía de autoría](autoria-python.md#ficha-de-autoría). Indica
el antecedente de cada decisión y forma de entrada, la versión y la diferencia
respecto al reto más parecido. Cambiar únicamente nombres o cifras cuenta como
repaso. Cada pareja debe incluir una entrada pública que dé resultados distintos.

| Pareja | Qué cambia |
| --- | --- |
| T26 / T26-salida | Ventaja estricta de entrada o margen mínimo de dos a la salida. |
| T36 / T36-actual | Récord o racha al cierre. Solo el récord exige B10.7. |
| T39 / T39-ultima | Primera o última palabra entre las más largas. |
| T48 / T48-ramas | Sumar hojas o medidores con hijos. |
| T51 / T51-relevo | Guardia que cruza medianoche o relevo a horas exactas. |
| T55 / T55-ultima | Primera o última ronda con la insignia. |
| T69 / T69-visitas | Libros prestables o visitas con entrega. Una entrega de un libro distingue las reglas. |
| T77 / T77-ambas | Aviso al primer puerto o a ambos. |
| T84 / T84-total | Reutilizar una sala en dos recorridos o contar cada visitante una vez. |
| T86 / T86-cierre | Cortar antes del primer cero o incluirlo. |
| T106 / T106-solas | Representar grupos repetidos o conservar solo los de una letra. |
| T113 / T113-todos | Primer inicio con suma máxima o todos los empates. |

Prepara combinaciones acotadas en español. Deriva las respuestas a mano y
contrasta los dominios pequeños con un cálculo independiente. Antes de ofrecer
una variante, verifica con Piston la plantilla, dos soluciones válidas y un
error plausible. Revisa por nivel qué habilidad falta antes de ampliar el banco.
Si una versión falla, retírala de la selección y conserva el trabajo recuperable.

## Modalidades y evaluación

La ficha puede incluir una consigna de trabajo. El grado y el borrador no
determinan la modalidad. El [juez](../src/server/execution/judge.ts) comprueba
resultados; explicar por qué funciona una estrategia requiere revisión humana.

| Modalidad | Contraste público y límite de la comprobación |
| --- | --- |
| Resolver | T23: seguir asientos libres en vez de pasajeros. Se acepta cualquier estrategia correcta. |
| Completar | T22: añadir la segunda foto conservando la primera. La plantilla deja una decisión pendiente. |
| Depurar | T24: recuperar los ceros de `004` y conservar `400`. Debe haber un fallo y un acierto visibles al empezar. |
| Buscar un contraejemplo | [T121 y T122](../content/python/training/python-training-counterexamples.ts): se acepta cualquier propuesta del dominio que haga discrepar las dos reglas. «Probar propuesta» no resuelve el reto. |
| Predecir | [T123 y T124](../content/python/training/python-training-predictions.ts): se guarda la respuesta antes de ejecutar el programa fijo. Si este difiere de la referencia, se interrumpe la evaluación. |
| Comparar soluciones | [T02](../content/python/training/python-training.ts): descontar las uniones del total o sumar lo que aporta cada rollo. Se envía una solución y se puede explicar dónde se descuenta la unión. |
| Descomponer | [T99](../content/python/training/python-training-third.ts): separar la decisión sobre cada pieza del recorrido. La corrección del resultado no exige una auxiliar con un nombre concreto. |

## Historial y continuidad

El [taller](../src/server/training/actions.ts) conserva una sesión actual por
cuenta. `TrainingSession` identifica edición, reto, versión, borrador y revisión.
`TrainingAttempt` fija la respuesta y el resultado de cada envío. En Predecir,
`code` guarda texto: [solo se ejecuta el programa editorial](../src/server/execution/training.ts).
Los casos privados y las referencias permanecen en el servidor.

- Recargar o corregir conserva la misma propuesta. Cambiar de reto guarda la
  sesión anterior. Al repetir un envío con la misma clave y contenido se
  recupera el intento. El selector y el historial comparten un bloqueo por
  cuenta para detectar cambios desde otra pestaña.
- El [historial](../src/server/training/history.ts) muestra diez sesiones por
  página, de nuevas a antiguas. Favoritos marca una sesión concreta. «Ver mi
  trabajo» recupera bajo demanda el último acierto y el borrador, incluso si
  la ficha se retiró. Reabrir exige una versión disponible y sus requisitos.
- «Volver a intentar» crea una sesión con la plantilla inicial o la predicción
  vacía. «Practicar variante» busca la pareja apta. «Terminar» devuelve al
  origen, incluida la página del historial si se entró desde allí.
- «Por habilidad» cuenta una vez cada sesión con alguna comprobación completa
  correcta o incorrecta y una ficha vigente. Varias correcciones siguen siendo
  una práctica. Se excluyen ejemplos e interrupciones.

El entrenamiento deja intactos el borrador curricular, `Progress`, los intentos
de ruta, `PracticeContext` y el diagnóstico. Al terminar A–C, D sigue siendo
opcional; tras completar las cuatro rutas se puede practicar sin reiniciarlas.

Para probar cambios, incluye cuentas separadas, saltos de nivel, banco vacío
o agotado, una sola opción, doble clic, recarga con envío en curso y versiones
retiradas. Comprueba el regreso al pendiente de ruta y el acceso con teclado y
móvil. Véanse la [verificación con servicios](verification.md#edición-de-lógica)
y la [revisión histórica del banco por nivel](https://github.com/nshh1dev/itera/blob/767348b9f29327b2b12ebd4e4c3708ec111310bf/docs/roadmap.md#banco-de-entrenamiento).
