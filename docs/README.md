# Documentación de Itera

La [guía principal](../README.md) explica instalación, uso y comandos. Este índice
agrupa los contratos y procedimientos vigentes.

Para organizar una tarea por fases, consulta [Planes de trabajo](data-and-git.md#planes-de-trabajo).
Incluye una plantilla y explica cómo retomar y cerrar un plan local.

La [hoja de ruta de Itera](roadmap.md) reúne el [orden de entrega](roadmap.md#orden-de-entrega),
las [cuatro rutas de lógica de programación](roadmap.md#4-mapa-de-aprendizaje),
los [diez retos piloto de las rutas](roadmap.md#5-primer-lote-piloto-los-primeros-diez-retos)
y el entrenamiento [«Un reto más»](roadmap.md#9-un-reto-más).
El [banco de entrenamiento](roadmap.md#banco-de-entrenamiento) contiene
124 retos exclusivos y doce variantes. La revisión por nivel recoge las decisiones que se practican en cada lote.

## Instalación y operación

- [Instalación y comandos](local-setup.md), [Docker completo](docker.md) y
  [desarrollo en Docker](docker-development.md).
- [Sandbox de ejecución](execution-sandbox.md) y
  [contrato de los ejercicios](exercise-contract.md).
- [Funciones](features.md), [arquitectura](architecture.md) y
  [datos, respaldos y Git](data-and-git.md).
- [Administración](administration.md) y [gestión de cuenta](account-management.md).
- [Seguridad local](security.md) y [registro seguro de fallos](operational-logging.md).

## Contenido y aprendizaje

- [Recorrido de Python](recorrido-python.md): 295 actividades en 49 módulos.
  Consulta aquí cómo [preparar y activar la edición](recorrido-python.md#preparación-y-activación)
  o [actualizar una instalación anterior](recorrido-python.md#instalaciones-anteriores).
- [Proyectos multarchivo](project-execution.md): archivos, pruebas propias y persistencia.
- [Validación educativa](educational-validation.md), [continuidad de práctica](learning-experience.md),
  [personalización](learning-personalization.md) y [ayuda del editor](editor-help.md).
- [Protocolo con principiantes](beginner-validation.md), todavía aplazado.

### Ediciones anteriores

Estas referencias ayudan a interpretar versiones, pruebas y datos antiguos.
La [estrategia de archivo](roadmap.md#10-sustitución-y-archivo-sin-pérdida-de-trabajo)
explica cómo conservar el trabajo de cada cuenta.

- **Python, 224 actividades:** [auditoría por ficha](auditoria-logica-python.md)
  y [progresión de sus 57 módulos](progresion-python.md).
- **Currículo común, 176 actividades:** [etapas y variantes](curriculum.md)
  y [fundamentos y miniproyectos](fundamentos.md).
- **Primeros catálogos, 63 y 120 actividades:** [lotes editoriales](exercise-batches.md).

## Interfaz y verificación

- [Revisión de cambios y operaciones sensibles](code-review.md).
- [Producto](PRODUCT.md), [sistema visual](DESIGN.md), [movimiento](motion.md)
  y [pruebas de interfaz](verification.md#interfaz-y-accesibilidad).
- [Rendimiento](optimization.md), [comprobaciones y límites](verification.md) y
  [teclado, foco y zoom real](browser-interaction.md).
- [Sondas de seguridad de Piston](runner-security.md) y
  [medición de duración real](runner-timing.md).

Las herramientas locales de agentes no son parte de la aplicación. Retirarlas
no elimina estas decisiones ni las pruebas funcionales, aunque algunas conserven
nombres de iniciativas anteriores. Las capturas y registros temporales pueden
regenerarse al ejecutar pruebas; no se versionan ni sustituyen una guía vigente.

## Contexto para agentes

Las reglas operativas viven en [`AGENTS.md`](../AGENTS.md).
`tests/agent-instructions.test.ts` comprueba su brevedad, las exclusiones de Git,
el descubrimiento de pruebas y la configuración de las suites.
`tests/docs-links.test.ts` valida el índice y los enlaces, incluidos los de `AGENTS.md`.
Las acciones editoriales se prueban con sesiones simuladas en `tests/admin-authorization.test.ts`.
