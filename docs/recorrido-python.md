# Recorrido específico de Python

Python conserva las 176 identidades comunes y añade 48 propias: 224 pasos
(32/74/82/36 por nivel) en las cuatro rutas. Las identidades nuevas usan slugs
`python-*` y no heredan completados. JavaScript y TypeScript conservan sus
fuentes, orden, niveles, versiones publicadas y casos.

- La secuencia vive en `src/lib/python-curriculum.ts`; el contenido en
  `prisma/python-content.ts`, `prisma/python-lessons.ts` y `prisma/python-help.ts`.
- No hay migración: una versión puede contener solo Python. Cada lenguaje elige
  su última versión publicada que contenga ese lenguaje.
- La proyección se activa solo cuando el catálogo publicado contiene
  `python-constante`. Preparar borradores no cambia la experiencia; la activación
  es atómica y conserva datos de estudiantes y contenido personalizado.
- Rutas, módulos, navegación, reanudación, recomendaciones y denominadores usan
  la misma proyección. Las categorías visibles se proyectan sin escribir
  `Exercise.category`.
- Se conservan versiones, variantes, borradores, envíos y progreso. Las versiones
  exclusivas no se guardan desde el formulario de tres lenguajes.
- Las soluciones siguen privadas; el espacio de trabajo solo recibe casos
  visibles. Las reglas conceptuales se limitan a las prácticas guiadas existentes.
- La revisión editorial y las mediciones históricas están en el historial de Git,
  no en documentos duplicados.
