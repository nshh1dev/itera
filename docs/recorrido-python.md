# Recorrido específico de Python

Las instalaciones nuevas publican 224 pasos de Python (32/74/82/36). Las 176 identidades anteriores conservan su progreso. Las 48 nuevas tienen identificadores propios. Los datos históricos de otros lenguajes se conservan sin ofrecerlos en la práctica.

- La secuencia vive en `src/lib/python-curriculum.ts`; el contenido en
  `prisma/python-content.ts`, `prisma/python-lessons.ts` y `prisma/python-help.ts`.
- La activación crea las rutas que falten y conserva las existentes. Se usa la última versión publicada que contenga Python.
- La proyección se activa solo cuando el catálogo publicado contiene
  `python-constante`. Preparar borradores no cambia la experiencia; la activación
  es atómica y conserva datos de estudiantes y contenido personalizado.
- Rutas, módulos, navegación, reanudación, recomendaciones y denominadores usan
  la misma proyección. Las categorías visibles se proyectan sin escribir
  `Exercise.category`.
- Se conservan versiones, variantes, borradores, envíos y progreso. Las versiones
  exclusivas no se guardan desde el formulario de tres lenguajes.
- Las soluciones siguen privadas; el espacio de trabajo solo recibe casos
  visibles. Las reglas conceptuales se limitan a doce prácticas guiadas sin
  entrada, incluida la multiplicación con una equivalencia constante.
- [Auditoría de lógica](auditoria-logica-python.md): criterios de revisión, casos
  de contraste y fichas de los 224 ejercicios, de Iniciación a Avanzado.
- La [revisión de la progresión](progresion-python.md) recorre los 57 módulos,
  sus requisitos de entrada y las decisiones que conviene practicar sin pistas.
- La revisión editorial y las mediciones históricas están en el historial de Git,
  no en documentos duplicados.

## Preparación y activación

Sin opciones, `npm run content:python` valida las fuentes sin conectarse a la base.
`npm run content:python -- --prepare` crea o reutiliza borradores. `--apply`
requiere Piston con Python, valida las referencias y plantillas y publica el lote
de forma atómica; un fallo conserva la publicación anterior. Ningún código de
estudiantes se ejecuta en el host.

En Docker, seguir [docker.md](docker.md#publicar-revisiones-python): respaldar,
ejecutar `--prepare` y `--apply` dentro del contenedor. No usar `content:replace`,
seed ni reset para esta ampliación.
