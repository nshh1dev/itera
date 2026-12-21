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
El [enlace anterior al recorrido propuesto](plan-logica-programacion.md) remite al mismo plan.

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

- [Currículo y actualización](curriculum.md), [recorrido específico de Python](recorrido-python.md),
  [fundamentos y miniproyectos](fundamentos.md) y
  [contrato de proyectos multarchivo](project-execution.md).
- [Validación educativa](educational-validation.md), [continuidad de práctica](learning-experience.md),
  [personalización](learning-personalization.md) y [ayuda del editor](editor-help.md).
- [Auditoría de lógica en Python: 224 fichas y casos de contraste](auditoria-logica-python.md).
- [Progresión de los 57 módulos de Python y retirada de ayudas](progresion-python.md).
- [Protocolo con principiantes](beginner-validation.md), todavía aplazado.
- [Lotes editoriales anteriores](exercise-batches.md): contexto histórico del
  contenido, no el procedimiento actual de activación.

## Interfaz y verificación

- [Revisión de cambios y operaciones sensibles](code-review.md).
- [Producto](PRODUCT.md), [sistema visual](DESIGN.md),
  [decisiones de interfaz](ui-redesign.md) y [movimiento](motion.md).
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
