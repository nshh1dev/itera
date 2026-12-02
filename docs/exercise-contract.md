# Contrato de los ejercicios

Cada versión declara cómo se evalúa. Conviven dos modelos:

- **Programa:** se escribe el archivo completo, se lee la entrada estándar preparada en
  la plantilla y se muestra la respuesta. Se compara el texto impreso, normalizando
  finales de línea y espacios finales.
- **Función:** se implementa `solve(data)` y se devuelve un valor JSON. La aplicación
  proporciona los datos; no necesitas leer la entrada ni imprimir el resultado. Puedes
  imprimir para depurar: el panel de salida muestra esas líneas solo en ejemplos
  visibles.

El **contrato de tipos** de TypeScript comprueba la firma de la función antes de
ejecutar. TypeScript puede elegirse sin conocer JavaScript: se aprende inferencia y
anotaciones desde las variables, después firmas, objetos, uniones, opcionales y
genéricos. La evaluación exige compilar sin errores de tipos antes de ejecutar, y las
funciones tienen un contrato editorial independiente de la firma que escriba el alumno.

Los ejemplos no aprueban el ejercicio. **Comprobar solución** ejecuta todos los casos y
registra el resultado. La comparación es estructural: ignora el orden de claves de los
objetos, pero respeta tipos y orden de arreglos. Solo las evaluaciones completas
actualizan el progreso; los ejemplos, las consultas de solución y los errores de
infraestructura no lo conceden.

Los casos visibles llegan al cliente; los ocultos y la solución se piden aparte. El
resumen de la primera diferencia se calcula en el navegador con datos visibles. Los
límites del sandbox y de las pruebas están en [execution-sandbox.md](execution-sandbox.md)
y [educational-validation.md](educational-validation.md).
