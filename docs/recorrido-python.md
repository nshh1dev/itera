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

## Preparación y activación

Sin opciones, `npm run content:python` valida las fuentes sin conectarse a la base.
`npm run content:python -- --prepare` crea o reutiliza borradores. `--apply`
requiere Piston con Python, valida las referencias y plantillas y publica el lote
de forma atómica; un fallo conserva la publicación anterior. Ningún código de
estudiantes se ejecuta en el host.

En Docker, seguir [docker.md](docker.md#publicar-revisiones-python): respaldar,
ejecutar `--prepare` y `--apply` dentro del contenedor. No usar `content:replace`,
seed ni reset para esta ampliación.
