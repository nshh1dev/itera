# Producto

Itera es una aplicación web local para aprender lógica de programación en
español. Está pensada para personas sin experiencia previa ni conocimientos de
inglés técnico, que practican en sesiones cortas en su propia computadora.

## Qué debería poder hacer quien aprende

1. **Empezar y retomar.** Encontrar el siguiente paso, recuperar el código y
   distinguir el avance en una ruta de la práctica en «Un reto más».
2. **Entender el resultado.** Ejecutar un programa de Python, comparar el
   resultado con un ejemplo y reconocer dónde aparece la primera diferencia.
3. **Ganar autonomía.** Consultar pistas, errores comunes y soluciones explicadas
   cuando hagan falta. Las ayudas disminuyen con la práctica y su consulta
   nunca bloquea el avance ni concede progreso.

El objetivo es que una persona principiante complete un recorrido, entienda por
qué falló un intento y pueda explicar su solución. La
[validación con principiantes](beginner-validation.md) sigue pendiente.
Las pruebas técnicas permiten comprobar el funcionamiento de la aplicación;
todavía faltan observaciones de aprendizaje con personas reales.

## Decisiones de producto

- **Contenido original en español.** El [recorrido de Python](recorrido-python.md)
  enseña fundamentos, programas pequeños y algoritmos en cuatro rutas. La última
  es opcional. Quien mantiene Itera prepara y revisa el contenido antes de
  publicarlo. La activación de una edición requiere validación con Piston.
- **Práctica local.** Cuentas, borradores, historial y progreso permanecen en la
  instalación. La recuperación de cuenta usa una bandeja local. Itera funciona
  sin cuentas de terceros, nube, IA, telemetría ni servicios de pago.
- **Evaluación y privacidad.** El código se ejecuta en un
  [entorno aislado](execution-sandbox.md#aislamiento-y-límites), fuera del
  proceso de la aplicación. El juez compara el resultado fuera del ejecutor.
  Los casos ocultos mantienen privadas las entradas, salidas y trazas.
  El [contrato de evaluación](exercise-contract.md) distingue los ejemplos
  de las comprobaciones que otorgan progreso.
- **Interfaz accesible.** [Atlas](DESIGN.md) toma `/rutas` como referencia.
  En el taller tienen prioridad la lectura y el espacio para programar.
  Se revisan teclado, foco, contraste, movimiento reducido, zoom y uso en móvil
  con los [límites de cobertura documentados](verification.md#interfaz-y-accesibilidad).

## Dónde consultar los detalles

- [Funciones disponibles](features.md) y [continuidad de la práctica](learning-experience.md).
- [Instalación](local-setup.md), [cuentas y permisos](administration.md) y
  [conservación de los datos](data-and-git.md).
- [Verificación de la edición de lógica](verification.md#edición-de-lógica)
  y [ensayo de integración con Piston](https://github.com/nshh1dev/itera/pull/59).
