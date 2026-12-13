# Atlas en Itera

La dirección elegida es [Atlas](DESIGN.md). La portada y el acceso presentan
el paisaje; Inicio destaca el siguiente ejercicio. Rutas combina índice y mapa,
el detalle organiza módulos, Ejercicios filtra el catálogo y Progreso reúne
los resultados y el historial. El taller reserva el ancho para el trabajo.

## Verificación y límites

`tests/design-tokens.test.ts` calcula contraste sRGB de los tokens de texto sobre
las superficies principales y de las etiquetas de las acciones primarias en ambos
temas. No sustituye una auditoría de cada píxel renderizado, del tema de sintaxis
de Monaco ni de todos los estados de interacción.

`tests/redesign.test.ts` comprueba numeración contextual, estados textuales y que
la nueva comparación no renderiza datos de casos ocultos, en modos función y
programa.

`tests/e2e/redesign.spec.ts` recorre portada, inicio, catálogo, rutas, progreso y
cuenta a 320, 390, 768, 1024 y 1440 px en claro y oscuro, con movimiento reducido.
Comprueba reflujo al ampliar el texto raíz al 200 %, interacción de la demo y
retorno de foco en ayudas. La ampliación del texto raíz **no equivale** a probar
zoom nativo del navegador ni un lector de pantalla real.

La suite E2E existente cubre además guardado, concurrencia de borradores, registro,
recuperación, progreso, Monaco, navegación móvil y publicación editorial con un
doble HTTP de Piston. No verifica aislamiento ni ejecución real.

El zoom nativo de Chromium se verifica por separado; preparación y límites en
[browser-interaction.md](browser-interaction.md). Los resultados se resumen en
[verification.md](verification.md). No se declara conformidad WCAG completa ni
evaluación con lectores de pantalla, dispositivos físicos o todos los navegadores.
