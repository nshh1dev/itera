# Hoja de ruta de Itera

## Estado actual

El [recorrido de Python](recorrido-python.md#mapa-de-aprendizaje) reúne 295
actividades en 49 módulos. Las tres primeras rutas enseñan a construir programas
pequeños y la cuarta ofrece profundización opcional. [Un reto más](entrenamiento.md)
permite practicar con 124 retos y doce variantes sin alterar el avance de ruta.

## Prioridades

1. **Verificar las funciones actuales sin instalar el catálogo anterior.**
   El [zoom](../tests/e2e/browser-zoom.spec.ts) y el [rendimiento](../tests/e2e/performance.spec.ts)
   aún dependen de `logica-dos-parametros`. La [recuperación de borradores](../tests/e2e/workspace-optimization.spec.ts)
   y los [proyectos](../tests/real/projects.spec.ts) incluyen ejercicios del inventario antiguo.
   Comprobar esas funciones con la [edición de lógica](verification.md#edición-de-lógica),
   conservar las pruebas de archivo y transición y separar las
   [mediciones de cada edición](verification.md#línea-base-con-docker).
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

Al cerrar una prioridad, lleva sus decisiones a la [guía correspondiente](README.md)
y deja los resultados en la PR. Mantén los pasos de ejecución en el
[plan de trabajo local](data-and-git.md#planes-de-trabajo).
El [registro de entregas anteriores](https://github.com/nshh1dev/itera/blob/767348b9f29327b2b12ebd4e4c3708ec111310bf/docs/roadmap.md#12-entregas-completadas)
conserva las mediciones, las revisiones del recorrido y el desarrollo del banco.
