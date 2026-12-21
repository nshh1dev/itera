# Hoja de ruta de Itera

## Estado actual

El [recorrido de Python](recorrido-python.md#mapa-de-aprendizaje) reúne 295
actividades en 49 módulos. Las tres primeras rutas enseñan a construir programas
pequeños y la cuarta ofrece profundización opcional. [Un reto más](entrenamiento.md)
permite practicar con 124 retos y doce variantes sin alterar el avance de ruta.

## Prioridades

1. **Ampliar la verificación de instalaciones nuevas.** La [selección de lógica](verification.md#edición-de-lógica)
   cubre borradores, zoom, rendimiento y proyectos. Quedan recorridos generales
   de [navegación](../tests/e2e/ux-polish.spec.ts) e [interfaz](../tests/e2e/interface.spec.ts)
   que usan ejercicios antiguos. Separar los casos que necesitan esos datos de
   los que deben funcionar con la edición actual. Conservar las pruebas de
   archivo, transición y [medición histórica](verification.md#línea-base-con-docker).
2. **Revisar la claridad de los ejemplos.** Usar los
   [diez primeros retos](autoria-python.md#los-diez-primeros-retos) como referencia.
   Seguir por los cambios de contrato, estado y estrategia en B01, B10, C07 y D14.
   Comparar lo que se entiende con la teoría plegada y al abrirla. Registrar
   por paso si basta el ejemplo, falta una regla o conviene explicar la salida. El
   [aviso de auditoría](educational-validation.md#revisión-del-catálogo) por sí
   solo no justifica reescribir una ficha.
3. **Corregir el reflujo al 200 % en móvil y tableta.** La prueba de
   [reflujo](../tests/e2e/redesign.spec.ts) detecta un desbordamiento horizontal
   de la barra superior y la navegación inferior a 320 y 768 px, en ambos temas,
   al ampliar el texto raíz al 200 %. Es previo a la edición actual del catálogo.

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
