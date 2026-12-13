# Currículo común

Esta guía describe las fuentes históricas de los 176 ejercicios compartidos. El
[recorrido activo de Python](recorrido-python.md) usa 224 actividades.

El currículo enseña programación y resolución de problemas, no desarrollo web,
frameworks ni todas las bibliotecas de cada lenguaje. `src/lib/curriculum-v2.ts`
compone 176 ejercicios en 36 bloques; `src/lib/fundamentals-curriculum.ts` define
los bloques añadidos; `learning-modules.ts` y `learning-paths.ts` derivan las
cuatro secuencias. Las identidades comunes tienen tres variantes con los mismos
casos; el progreso es independiente por persona, ejercicio y lenguaje.

**Excepción Python:** [recorrido específico](recorrido-python.md), con 48
identidades adicionales y orden propio. Se activa con `content:python` y no
modifica las rutas persistidas ni las variantes de JavaScript/TypeScript.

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
- Las identidades nuevas usan el prefijo `logica-`. No heredan completados,
  borradores ni intentos anteriores. Los registros históricos conservan sus
  variantes originales.
- `prisma/logic-lessons.ts` contiene los contratos nuevos; `logic-content.ts`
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

## Actualizar una instalación

Con PostgreSQL preparado, sin iniciar Next:

```sh
npm run db:migrate
npx prisma generate
npm run db:seed
npm run content:python
```

`db:seed` prepara borradores: no publica ni modifica las rutas activas.
`content:python` sin argumentos es una vista previa; `-- --prepare` prepara el
catálogo de forma idempotente. Un borrador distinto impide importar el lote y se
conserva. La activación requiere Piston y sus runtimes preparados; detalles en
[local-setup.md](local-setup.md) y [docker.md](docker.md).
