# Contrato de los ejercicios

Cada versión declara cómo se evalúa. La práctica pública de
[Python](recorrido-python.md) admite dos modelos:

- **Programa:** se escribe el archivo completo, se lee la entrada estándar preparada en
  la plantilla y se muestra la respuesta. Se compara el texto impreso, normalizando
  finales de línea y espacios finales.
- **Función:** se implementa `solve(data)` y se devuelve un valor JSON. La aplicación
  proporciona los datos; no necesitas leer la entrada ni imprimir el resultado. Puedes
  imprimir para depurar: el panel de salida muestra esas líneas solo en ejemplos
  visibles.

Los ejemplos no aprueban el ejercicio. **Comprobar solución** ejecuta todos los casos y
registra el resultado. En funciones, la comparación ignora el orden de claves de los
objetos, pero respeta tipos y orden de arreglos. Solo las evaluaciones completas
actualizan el progreso; los ejemplos, las consultas de solución y los errores de
infraestructura no lo conceden.

El navegador recibe los casos visibles y calcula con ellos la primera diferencia.
La solución se pide por separado. Los casos ocultos conservan privados los datos
de entrada, las respuestas y los errores de ejecución. Consulta los límites del
[ejecutor](execution-sandbox.md) y de la [validación educativa](educational-validation.md).

Las variantes antiguas de TypeScript conservan su
[contrato de tipos](curriculum.md#typescript) para comprobar la firma antes de ejecutar.
