# Documentación de Itera

Si es tu primera visita, empieza por [cómo se practica en Itera](../README.md#cómo-se-practica).

| Quiero… | Dónde empezar |
| --- | --- |
| Instalar Itera | [Requisitos y primera instalación](local-setup.md). |
| Iniciar o apagar Itera | [Terminal y motor](local-setup.md#terminal-y-motor), [uso diario](docker.md#uso-diario) y [cierre](docker.md#apagar-itera). |
| Editar con recarga automática | [Compose Watch](docker-development.md), [cliente de Windows con WSL2](docker-development.md#edición-desde-windows-con-wsl2) y [vuelta a la versión compilada](docker-development.md#volver-a-la-versión-compilada). |
| Entender el código | [Mapa del proyecto](architecture.md): [pantalla](architecture.md#cambiar-la-pantalla-de-rutas), [evaluación](architecture.md#revisar-una-regla-de-evaluación) o [ejercicio](architecture.md#localizar-un-ejercicio-de-python). |
| Identificar el catálogo actual | [Recorrido de Python](recorrido-python.md) y [transición desde una edición anterior](recorrido-python.md#instalaciones-anteriores). |
| Probar un cambio | [Verificación local](verification.md) y [pruebas con servicios](verification.md#suites-con-servicios). |
| Proteger mis datos | [Datos, respaldos y Git](data-and-git.md) y [operaciones sensibles](code-review.md#operaciones-sensibles). |

## Producto e interfaz

- [Objetivos de Itera](PRODUCT.md), [funciones disponibles](features.md) y [prioridades pendientes](roadmap.md).
- [Atlas y sistema visual](DESIGN.md), [movimiento](motion.md) y [teclado, foco y zoom real](browser-interaction.md).
- [Gestión de cuenta](account-management.md) y [bienvenida y diagnóstico](learning-personalization.md).
- [Continuar o repasar](learning-experience.md) y [ayudas del editor](editor-help.md).

## Desarrollo y verificación

- [Organización del código](architecture.md#organización-del-código) y [recorrido de un envío](architecture.md#qué-ocurre-al-comprobar-una-solución).
- [Planes de trabajo](data-and-git.md#planes-de-trabajo), [flujo de Git](data-and-git.md#flujo-de-git) y [revisión de cambios](code-review.md).
- [Pruebas de interfaz](verification.md#interfaz-y-accesibilidad), [rendimiento](optimization.md) y [medición con Piston real](runner-timing.md).
- [Instrucciones para agentes](../AGENTS.md) y comprobaciones de [instrucciones](../tests/tooling/agent-instructions.test.ts) y [enlaces](../tests/tooling/docs-links.test.ts).

## Instalación y operación

- [Operación con Docker](docker.md), [mantenimiento](docker.md#mantenimiento-en-docker) y [actualizaciones](docker.md#actualización-y-verificación).
- [Importar desde Windows](docker.md#copiar-una-instalación-windows-existente), [respaldar y restaurar](docker.md#respaldo-y-restauración) y [recuperar una contraseña](docker.md#recuperación-de-contraseña).
- [Administración y permisos](administration.md) y [pruebas de autorización editorial](../tests/accounts/admin-authorization.test.ts).
- [Seguridad local](security.md) y [registro seguro de fallos](operational-logging.md).
- [Aislamiento de la ejecución](execution-sandbox.md) y [sondas optativas de seguridad de Piston](runner-security.md).
- [Respaldos](data-and-git.md#respaldos), [prueba del catálogo sin publicarlo](verification.md#probar-el-catálogo-en-piston-sin-publicarlo) y [preparación y activación](recorrido-python.md#preparación-y-activación). Preparar borradores no publica ejercicios.

## Contenido y aprendizaje

- [Mapa de aprendizaje](recorrido-python.md#mapa-de-aprendizaje): 295 actividades en 49 módulos. [Un reto más](entrenamiento.md) tiene un banco y un historial independientes.
- [Autoría de ejercicios](autoria-python.md): [los diez primeros retos](autoria-python.md#los-diez-primeros-retos), progresión, ayudas y [revisión de ejemplos](autoria-python.md#cómo-revisar-un-ejemplo-visible).
- [Contrato de los ejercicios](exercise-contract.md), [proyectos multarchivo](project-execution.md) y [validación educativa](educational-validation.md).
- [Protocolo con principiantes](beginner-validation.md). Las sesiones siguen aplazadas.

## Ediciones anteriores

Para interpretar pruebas y datos antiguos, identifica primero la edición.
El [archivo personal](recorrido-python.md#archivo-y-conservación-del-trabajo)
conserva el trabajo de cada cuenta al cambiar de catálogo.

- **Python, 224 actividades:** [auditoría por ficha](auditoria-logica-python.md) y [progresión de sus 57 módulos](progresion-python.md).
- **Currículo común, 176 actividades:** [etapas y variantes](curriculum.md) y [fundamentos y miniproyectos](fundamentos.md).
- **Primeros catálogos, 63 y 120 actividades:** [lotes editoriales](exercise-batches.md).
