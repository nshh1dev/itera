# Histórico · Currículo común de 176 actividades

Esta guía permite interpretar los ejercicios compartidos por Python, JavaScript y
TypeScript. Para preparar una instalación o actualizarla, sigue el
[recorrido de Python](recorrido-python.md). El instalador común se retiró.

El currículo enseña programación y resolución de problemas, no desarrollo web,
frameworks ni todas las bibliotecas de cada lenguaje. `src/lib/curriculum-v2.ts`
compone 176 ejercicios en 36 bloques; `src/lib/fundamentals-curriculum.ts` define
los bloques añadidos; `learning-modules.ts` y `learning-paths.ts` derivan las
cuatro secuencias. Las identidades comunes tienen tres variantes con los mismos
casos; el progreso es independiente por persona, ejercicio y lenguaje.

La edición histórica de Python sumó 48 identidades a las 176 compartidas. La
edición de lógica tiene identidades propias y no requiere instalar las anteriores.

## Etapas

| Nivel y ruta | Ejercicios | Al terminar |
| --- | --- | --- |
| Iniciación · Desde cero | 30: instrucciones, variables, operaciones, entrada, tipos, funciones, seguimiento e integración. | Escribir un programa pequeño, predecir estados y distinguir imprimir de devolver. |
| Principiante · Construye tus bases | 57: decisiones, repetición, listas, textos, funciones y registros, alcance, referencias, validación, pruebas e integración con gastos. | Comprender estado local, efectos y copias; recuperar errores y construir un gestor pequeño con pruebas. |
| Intermedio · Conecta las ideas | 53: conjuntos y mapas, módulos, archivos, inventario persistente, búsqueda, recorridos, matrices, copias anidadas, pilas/colas/recursión, integración y agenda. | Organizar programas en archivos, conservar datos durante la ejecución y justificar corrección y costes. |
| Avanzado · Ve un paso más allá | 36: árboles, prioridades y estrategias voraces, exploración, programación dinámica, grafos e integración. | Modelar estados y conexiones, comparar alternativas y defender una estrategia con argumentos y contraejemplos. |

Los cierres son `logica-merienda`, `logica-gastos-validacion`,
`logica-agenda-regresion` y `logica-planifica-tareas`. Las etapas tienen acceso
libre; las casillas de preparación son una autoevaluación no persistida que no
concede progreso ni bloquea.

## Conservación del catálogo

- Guardado, preparación/activación y publicación comparten las reglas de
  `editorial-tests.ts`: de uno a diez casos, algún ejemplo visible y, con entrada,
  al menos tres entradas distintas y alguna prueba oculta. Los programas sin
  entrada no necesitan tres casos ni casos ocultos. Los duplicados históricos
  compatibles se conservan, pero no cuentan como diversidad.
- Las identidades de esta edición usan el prefijo `logica-`. No heredan completados,
  borradores ni intentos anteriores. Los registros históricos conservan sus
  variantes originales.
- `content/legacy/shared/logic-lessons.ts` contiene los contratos de la edición; `logic-content.ts`
  compone el catálogo. Los slugs existentes mantienen identidad y completados; los
  nuevos empiezan pendientes y pueden bajar el porcentaje sin perder progreso.
- Las pruebas verifican valores y tipos. Las prácticas guiadas sin entrada pueden
  añadir una regla conceptual versionada; el análisis AST se ejecuta en Piston y
  solo admite las construcciones documentadas. Los desafíos independientes aceptan
  implementaciones equivalentes y no certifican complejidad.
- La sustitución retira solo identidades editoriales históricas conocidas. No
  elimina ejercicios, versiones, borradores, envíos, progreso ni contenido
  personalizado. Progreso muestra el conteo anterior y los últimos 20 borradores e
  intentos propios, sin datos de otras personas ni casos ocultos.

## TypeScript

Las referencias comparten el algoritmo con JavaScript, pero tienen contratos
explícitos: tipos de entrada y salida, anotaciones locales, estructuras recursivas
y comprobaciones de ausencia. No se usa `any`, `@ts-ignore` ni `@ts-nocheck` en
referencias o plantillas.

Piston compila un conductor fijo con `tsc --strict --noEmitOnError`; el código
enviado se codifica como literal JSON, no se interpola como instrucciones. El
`typeContract` de la variante comprueba la firma. Si falla la compilación, se
devuelven diagnósticos y no se ejecuta el archivo emitido. Next.js nunca compila
ni ejecuta código enviado.

## Consultar las fuentes

`npm run content:audit -- --shared` revisa estas 176 actividades. Para examinar
la ampliación consulta [Fundamentos y miniproyectos](fundamentos.md).
