# Hoja de ruta de Itera

## Estado actual

El [recorrido de Python](recorrido-python.md#mapa-de-aprendizaje) reúne 295
actividades en 49 módulos. Las tres primeras rutas enseñan a construir programas
pequeños y la cuarta ofrece profundización opcional. [Un reto más](entrenamiento.md)
permite practicar con 124 retos y doce variantes sin alterar el avance de ruta.

## Prioridades

1. **Ampliar la verificación de instalaciones nuevas.** La [selección de lógica](verification.md#edición-de-lógica)
   cubre borradores, zoom, rendimiento y proyectos. Quedan recorridos generales
   de [navegación](../tests/e2e/ux-polish.spec.ts), [interfaz](../tests/e2e/interface.spec.ts)
   y [flujos de cuenta](../tests/e2e/flows.spec.ts) que usan ejercicios antiguos.
   Los [perfiles de desarrollo](administration.md#crear-diez-perfiles-de-prueba) también requieren una instalación anterior. Separar los casos que necesitan esos datos de
   los que deben funcionar con la edición actual. Conservar las pruebas de
   archivo, transición y [medición histórica](verification.md#línea-base-con-docker).
2. **Revisar la claridad de los ejemplos.** Usar los
   [diez primeros retos](autoria-python.md#los-diez-primeros-retos) como referencia.
   Seguir por los cambios de contrato, estado y estrategia en B01, B10, C07 y D14.
   Comparar lo que se entiende con la teoría plegada y al abrirla. Registrar
   por paso si basta el ejemplo, falta una regla o conviene explicar la salida. El
   [aviso de auditoría](educational-validation.md#revisión-del-catálogo) por sí
   solo no justifica reescribir una ficha.

## Decisiones pendientes

- **Dónde explicar un resultado.** Decidir en qué casos basta la teoría,
  cuándo precisar el enunciado y qué ejemplos necesitan una nota junto a la
  salida. Probar primero con el rodeo de D14.7 siguiendo los
  [criterios de autoría](autoria-python.md#cómo-revisar-un-ejemplo-visible).
- **Qué práctica ampliar.** Antes de añadir más variantes, identificar decisiones
  sin suficiente práctica o propuestas demasiado parecidas. Contrastar si la
  persona puede explicar un fallo y aplicar la idea en otro contexto.

## Trabajo aplazado

La [validación con principiantes](beginner-validation.md) tiene protocolo y
sigue pendiente de coordinar sesiones. Queda por observar si las personas
pueden empezar, recuperarse de un fallo, trabajar con menos ayuda y volver
a su ruta tras entrenar. Las pruebas automáticas no acreditan ese aprendizaje.

## Mantenimiento

- Comprobar la [copia de DOMPurify incluida en Monaco](verification.md#dependencias-y-editor)
  al actualizar el editor. Con Monaco 0.58.0 sigue en 3.4.17. Para cubrir los
  dos avisos de `SAFE_FOR_TEMPLATES` se necesita al menos la 3.5.0.
- Migrar ESLint 9, [ya sin soporte](https://eslint.org/version-support/), cuando
  los complementos de importaciones, JSX accesible y React admitan ESLint 10.
  Conservar las reglas de Next y la restricción de importaciones de Prisma.
- Al actualizar Prisma, revisar las excepciones de `overrides` con el [archivo de bloqueo](../package-lock.json)
  vigente. Identificar qué paquetes afectan a la aplicación y cuáles solo a las herramientas de desarrollo.
- Actualizar `actions/checkout` y `actions/setup-node` en las [comprobaciones de GitHub](../.github/workflows/checks.yml)
  por la retirada de Node 20 en las acciones. El proyecto ya usa Node 24.
- Revisar las [reglas de confirmación](code-review.md#operaciones-sensibles) del catálogo:
  aún nombran dos comandos retirados y falta cubrir `--logic` antes de `--apply` o `--prepare`.

Al cerrar una prioridad, lleva sus decisiones a la [guía correspondiente](README.md)
y deja los resultados en la PR. Mantén los pasos de ejecución en el
[plan de trabajo local](data-and-git.md#planes-de-trabajo).
El [registro de entregas anteriores](https://github.com/nshh1dev/itera/blob/767348b9f29327b2b12ebd4e4c3708ec111310bf/docs/roadmap.md#12-entregas-completadas)
conserva las mediciones, las revisiones del recorrido y el desarrollo del banco.
