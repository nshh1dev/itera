# Ayuda del editor

En el editor avanzado de práctica de Python, escribe `pri` y acepta `print` con
**Tab** o **Enter** para colocar el cursor dentro de `print()`. **Ctrl + Espacio**
solicita sugerencias y **Esc** las descarta. Usa las flechas para elegir y Tab
para recorrer los campos de una plantilla como `def` o `for`. Las funciones
incluyen una firma y una breve ayuda en español en los detalles de la sugerencia.

El autocompletado se activa por defecto y se puede desmarcar en **Opciones del
editor → Autocompletado**. La preferencia se guarda en este navegador. Las
sugerencias se calculan localmente a partir de una lista de Python y del texto
anterior al cursor en el archivo actual. Reconocen definiciones y asignaciones
sencillas, sin inferir tipos ni consultar soluciones. El editor sencillo y el
diagnóstico no usan estas sugerencias.

Para corregir algo tras leer una pista o revisar Resultados, pulsa **Volver al código** en escritorio o la pestaña **Código** en móvil. Con el foco en Pistas o Resultados también puedes pulsar **Esc**. Si tienes abierto «Ver código enviado», Esc cierra primero ese diálogo.

El editor conserva el archivo activo, el cursor o la selección y el borrador. Al volver a ejecutar, «Ver código enviado» muestra la nueva copia. El resultado no te quita el foco si sigues escribiendo.

La barra del editor permite cambiar entre el editor sencillo y el avanzado sin perder el texto. En proyectos también muestra el archivo activo. **Opciones del editor** reúne el tamaño del código, el autocompletado cuando está disponible, los atajos, la copia del código y el restablecimiento de la plantilla con confirmación. En hitos compatibles, **Copiar hito anterior** abre una comparación antes de sustituir archivos.

La columna de enunciado muestra directamente las instrucciones, las condiciones y los ejemplos del ejercicio. Debajo se abre **Ayudas** de forma predeterminada:

- **Teoría y objetivos:** habilidades concretas (o el objetivo general si no hay habilidades), teoría y ejemplo del módulo y coste orientativo. «Antes de empezar» permite repasar los requisitos por separado. Se omiten campos vacíos, relleno conocido y duplicados literales.
- **Mostrar una pista:** revela y registra una pista cada vez, sin tener que abrir antes otro panel. Los errores comunes se consultan mediante «Revisar errores comunes». Se eliminan los errores que ya repiten una pista.
- **Ver solución explicada:** carga la solución al desplegar la fila y muestra la explicación y el código en el enunciado. La misma fila permite plegarla y volver a consultarla sin repetir la carga. Consultar ayuda no concede progreso.

En **Herramientas** están **Python paso a paso** y **Glosario de Python**. Con sesión también aparecen **Mi cuaderno** y, salvo en proyectos, **Probar mis datos**. Cambiar de pestaña en el mismo ejercicio conserva la búsqueda, el paso, la predicción, las notas y las pistas abiertas. En móvil, las secciones **Enunciado**, **Código** y **Resultados** quedan al alcance al desplazarse por el ejercicio.

La teoría ya no repite el objetivo general del módulo ni instrucciones de cierre genéricas. Los conocimientos previos son recomendaciones con enlaces, no bloqueos. La deduplicación es conservadora: no se eliminan conceptos distintos mediante similitud de palabras.

Las condiciones necesarias se leen junto al enunciado, también sin JavaScript. El historial de hasta cinco intentos del ejercicio y lenguaje actuales se consulta con **Historial**, junto a las opciones del editor, en un diálogo independiente. No se mezcla con los resultados del código actual. Se conserva el componente compartido de actividad y el filtrado del servidor.

En iniciación (salvo proyectos) solo aparece **Comprobar solución**. Ctrl / ⌘ + Enter y su variante con Shift hacen esa misma comprobación. En ejercicios posteriores se conserva **Ejecutar ejemplos** como acción secundaria; los proyectos mantienen sus pruebas propias sin progreso. En el diagnóstico ambos atajos corresponden a **Comprobar respuesta**, sin completar ejercicios de práctica.

Los ejemplos de programas muestran texto real con sus saltos de línea y omiten la entrada si no existe. Cuando hay un solo caso visible de programa sin artefactos, Resultados muestra primero su salida y después la evaluación; un acierto no añade otra tarjeta con la misma salida. Los fallos conservan la comparación y la primera diferencia visible. Las funciones conservan su representación de datos JSON y los casos ocultos nunca llegan a la comparación del navegador.

`src/lib/lesson-language.ts` contiene explicaciones explícitas por lenguaje para los bloques con diferencias sintácticas. Los bloques neutrales conservan su teoría común; no se filtran frases en el navegador. Los enunciados, pistas y explicaciones persistidos requieren nuevas versiones mediante el flujo editorial: cambiar estas fuentes no actualiza lo ya publicado.

Las fuentes de fundamentos y proyectos generan explicaciones específicas por lenguaje. `content/legacy/shared/learning-revisions.ts` aplica las correcciones editoriales y conserva sus variantes. Cuando una corrección sustituye un texto común, actualiza también el texto de las variantes para evitar que la importación recupere la explicación anterior.

`tests/practice/practice-clarity.test.ts` revisa las 176 actividades y los 36 bloques del
[currículo compartido histórico](curriculum.md). La práctica actual ofrece
[295 actividades de Python en 49 módulos](recorrido-python.md). Las pruebas
automáticas cubren aspectos concretos del contenido. La claridad pedagógica
requiere también la [validación con principiantes](beginner-validation.md).

La revisión del catálogo, los contratos aclarados y la verificación de su instalación
se conservan en el historial de Git. Los fundamentos
describen los datos en español; solo TypeScript añade su firma anotada. Los hitos de
proyectos conservan un contrato autocontenido aunque permitan copiar trabajo anterior.

La interfaz utiliza Nunito con archivos y licencia locales en `src/app/fonts/`, mediante `next/font/local`; el código conserva Geist Mono.

## Comprobaciones

Las regresiones cubren deduplicación conservadora, operadores distintos, campos
vacíos, escape de HTML y estructura sin desplegables anidados. Los
[recorridos del taller de Python](browser-interaction.md#taller-de-la-fase-6)
comprueban en el navegador las ayudas, las herramientas y la recuperación
de borradores, también en la vista móvil.

Las E2E con doble HTTP no verifican ejecución real ni aislamiento. No desactivar
el limitador de autenticación para ocultar un 429 al crear cuentas temporales.
Procedimientos y resultados generales: [verification.md](verification.md).
