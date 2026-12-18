# Documentación de Itera

La [guía principal](../README.md) explica instalación, uso y comandos. Este índice
agrupa los contratos y procedimientos vigentes.

El [plan de Itera](roadmap.md) organiza las entregas y sus criterios de aceptación.
La [renovación del recorrido de lógica de programación](plan-logica-programacion.md)
detalla las cuatro rutas propuestas, los diez retos piloto y la transición desde
el catálogo actual.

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

Las reglas operativas viven en [`AGENTS.md`](../AGENTS.md) y se limitan a lo que
no puede comprobarse mecánicamente. La brevedad y los enlaces del archivo, la
higiene de archivos generados y los contratos de las suites se comprueban en
`tests/agent-instructions.test.ts`. Los enlaces se validan en `tests/docs-links.test.ts`. Las acciones
editoriales se prueban con sesiones simuladas en `tests/admin-authorization.test.ts`.
