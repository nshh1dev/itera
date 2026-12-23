# Proyectos multarchivo

El soporte usa campos JSON aditivos en `ExerciseVariant`, `Draft`, `Submission` y
`TestCase`. Las filas antiguas conservan `project`, `solutionFiles`, `files` y
`expectedFiles` en `NULL`; el conductor y el guardado de un solo archivo siguen
su camino histórico.

Las migraciones aditivas son `20261026120000_project_files` y
`20261026130000_project_persistence`. Generar Prisma o compilar no las aplica.
Antes de usar esta revisión con una base existente hay que respaldarla y aplicar
las migraciones según la [actualización en Docker](docker.md#actualización-y-verificación),
sin resetear datos. La activación
del currículo es otra operación explícita y requiere validar primero con Piston.

## Contrato y límites

`ProjectDefinition` versión 1 publica un `entrypoint`, archivos planos (incluidos
recursos preparados), un `testEntrypoint` opcional y `previousStep` orientativo.
Opcionalmente `verifyPersistence: true` activa una segunda invocación `solve([])`
en un proceso hijo limpio dentro del mismo sandbox y directorio de archivos. Se
admite solo en FUNCTION y para casos cuya entrada oficial sea un array; cada caso
debe definir `expectedPersistence` (incluido JSON null si ese es el resultado).
El juez compara por separado el retorno principal, el retorno del segundo proceso
y los archivos finales. Esta convención es explícita, no se supone para los demás
proyectos; no conserva estado entre casos/envíos.
Los nombres admiten letras ASCII, dígitos, punto, guion y guion bajo; se reservan
`submission.*` y `__itera*`. El máximo es 20 archivos, 64 KiB por archivo y
256 KiB por manifiesto/instantánea. Los archivos `readOnly` se comparan con la
plantilla. `projectSolutions` y `solutionFiles` son privados; solo la acción de
solución autorizada los devuelve.

Una evaluación conserva una instantánea completa en `Submission.files`. FUNCTION
importa `solve(data)` desde `main.*`; PROGRAM ejecuta el archivo completo. El
conductor fijo vive en `__itera_runner.*`. Para las variantes históricas de
TypeScript, Piston compila los módulos con `--strict --noEmitOnError` y CommonJS.
El código enviado nunca se
compila ni ejecuta en Next.

Los archivos nuevos y los recursos de datos editables cambiados respecto a la
instantánea se recogen dentro del sandbox. Código, recursos `readOnly`, symlinks y
archivos internos quedan fuera. Se limitan a 20 archivos, 32 KiB por archivo y
32 KiB totales tanto en validación editorial como en captura; las entradas de
archivo conservan sus límites independientes de hasta 64 KiB. El
conductor emite un marcador estructurado y `judgeProject` compara el valor/salida
y los artefactos en el servidor web. `expectedFiles` es editorial por caso y no
puede referirse a código ni a recursos de solo lectura; puede describir un recurso
editable existente o un archivo de datos nuevo. Los casos ocultos no persisten ni devuelven
entrada, expectativa, archivos reales, logs o errores.

La acción «Ejecutar mis pruebas» ejecuta solamente el `testEntrypoint` público,
reutiliza el ciclo asíncrono de envíos y distingue aserción, error y timeout. Su
resultado no certifica cobertura ni actualiza progreso. El validador editorial,
la publicación y `content:python -- --apply` comprueban por separado las referencias y
plantillas de cada proyecto, sin agruparlos en `functionBatch`.

El editor conserva un archivo por modelo, ofrece navegación compacta y mantiene
los borradores completos con revisión optimista. La recuperación local está
versionada, migra el código antiguo a `entrypoint`, conserva copias incompatibles
sin aplicarlas y permite copiar explícitamente archivos coincidentes de
`previousStep` después de comparar las alternativas.

## Administración y comprobaciones locales

- La administración conserva manifiestos y soluciones privadas por lenguaje como
  JSON, junto a `expectedFiles` y `expectedPersistence` de los casos. Guardar crea
  otra versión, no degrada un proyecto a código de un archivo. El cuerpo editorial
  tiene un máximo de 11 MiB y el transporte de acciones admite 12 MiB con margen
  para la codificación. Las copias locales dependen de la cuota del navegador;
  si falla su escritura, se ofrece descargar los cambios antes de salir.
- Las referencias fijas del repositorio se comprueban localmente contra los
  conductores y el juez, además de verificar archivos y procesos distintos.
  Esta simulación no verifica Piston ni aislamiento. Solo el código fijo de esas
  pruebas puede ejecutarse así; nunca los programas enviados por estudiantes.
- La plantilla puede acertar un caso trivial. Se comprueba que no resuelva el
  conjunto completo. Una diferencia de persistencia se distingue de un fallo
  operativo del ejecutor.

### Compatibilidad con el currículo común

La [validación histórica en Docker](https://github.com/nshh1dev/itera/blob/1c7f193565c1a2735d5b44db66a3bd9b7e94fce2/docs/project-execution.md#validación-operativa-de-la-ampliación)
corresponde a las 176 actividades y 528 variantes del [currículo común](curriculum.md).
Piston detectó dos límites que la simulación local no reprodujo: el entorno de
TypeScript añadía extensiones a los archivos y la prueba de persistencia pedía
más tiempo del permitido. El adaptador enviaba solo el conductor de TypeScript
y creaba los archivos validados dentro del entorno antes de compilar. El
presupuesto exterior se ajustó a los 12 segundos del ejecutor.

## Consulta de instantáneas históricas Python

Los borradores multarchivo se guardan en `Draft.files` con `code` vacío. Progreso
solo obtiene metadatos al paginar. Al abrir un registro, `GET /api/progreso/archivo/[id]`
consulta el borrador o intento de la cuenta actual sin caché compartida, **solo para Python**:
los muestra como texto escapado con nombre de archivo y marca de lectura,
manteniendo orden y contenido de la instantánea. Conserva el bloque de código
simple cuando no hay archivos válidos. JavaScript/TypeScript no cambian su
presentación ni consultan esos campos adicionales en esta página.

La consulta cubre borradores de versiones anteriores de ejercicios activos y
borradores/envíos de ejercicios retirados. No lee la solución editorial privada,
no convierte archivos al manifiesto actual ni los copia automáticamente al editor.
El texto con nombres de archivo es una vista de consulta, no un programa combinado
para ejecutar. Se mantienen aislamiento por cuenta/lenguaje y páginas de 20.

`tests/e2e/python-version-preservation.spec.ts` crea dos ejercicios/cuentas
temporales: cambio FUNCTION → PROGRAM y revisión multarchivo con otro punto de
entrada y recursos. Antes y después compara la versión antigua completa con
variantes/casos, borradores de tres lenguajes, envío con resultados/archivos y
filas de progreso. La revisión Python publicada se selecciona; un borrador
posterior no publicado se ignora; JS/TS siguen en la versión anterior. Editar la
revisión nueva no cambia las filas antiguas ni su copia local. Historial y API
conservan el envío anterior. Progreso permite consultar su borrador antiguo y,
tras retirar solo el ejercicio temporal, sus borradores/envío archivados.

Comprueba que un borrador con `files` y `code` vacío muestre todos sus archivos,
también con [zoom real](browser-interaction.md). Estas pruebas usan datos
temporales y no ejecutan programas ni activan el catálogo. Para actualizar
una instalación, consulta la [transición de edición](recorrido-python.md#instalaciones-anteriores).

## Alcance y límites

- [Pruebas del ejecutor](../tests/integration/real-runner.integration.ts): módulos, recursos,
  reapertura, artefactos, aserciones y segundo proceso de persistencia con Piston
  real. Comprueba qué casos se omiten según los lenguajes instalados.
- [Proyectos en navegador](../tests/real/projects.spec.ts): C12.5 comprueba
  guardado y recarga, `archivo.py` protegido, pruebas propias sin progreso y
  persistencia oficial. C12.6 permite editar `reglas.py` para probar el foco,
  la corrección tras un fallo y las copias entre pestañas. La [selección histórica](verification.md#edición-histórica-de-224-actividades)
  usa `logica-inventario-persistente`. El caso editorial comprueba la conservación de
  campos privados al guardar/publicar desde administración. Crea cuentas y
  contenido temporales y los elimina al finalizar cada prueba. La
  [selección de lógica](verification.md#edición-de-lógica) excluye esa publicación.
  Solo con autorización explícita para incluirla, usa
  `npm run docker:test:e2e -- tests/real/projects.spec.ts` sobre la
  [base temporal del navegador](verification.md#navegador-en-docker).
- Los dos modos de Docker comparten la base habitual, independiente de las
  pruebas y de una posible [base anterior de Windows](docker.md#copiar-una-instalación-windows-existente).
  No reinicialices datos ni repitas la activación al cambiar de modo.
- `verifyPersistence` cubre solo la convención declarada de dos llamadas FUNCTION
  `solve(entrada)` y `solve([])` dentro de un mismo caso. No modela pipelines
  generales ni promete persistencia entre casos o envíos.
- Estas comprobaciones corresponden a la instalación Docker local y sus runtimes
  fijados; no certifican otros despliegues ni sustituyen una revisión pedagógica.
