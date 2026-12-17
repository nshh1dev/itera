# Rendimiento y decisiones de implementación

## Lecturas y aislamiento por usuario

Inicio usa `getPracticeNavigation`, que solicita el catálogo de Python mediante
`getCatalog`. La función interna `getCatalogs` lee los ejercicios y sus versiones
publicadas, selecciona la última versión que incluya el lenguaje solicitado y
combina los datos con el progreso propio. Las consultas de actividad se separan
por lenguaje y usuario y se solapan con la lectura común.

No hay caché global ni entre peticiones. Se conserva el orden curricular, el
contenido personalizado, la actividad de versiones históricas y la exclusión de
envíos de diagnóstico. Completar en un lenguaje no completa otro.

Las pruebas de catálogo comprueban una llamada a `exercise.findMany` para la
lectura compartida y el aislamiento de la actividad entre cuentas. El número
de llamadas a Prisma por sí solo no indica cuántas consultas SQL se ejecutan
ni cuánto tarda la página.

La práctica solapa ejercicio, catálogo y ruta; el historial empieza cuando se
conoce el ejercicio. Se descartó separar la lectura de una variante de sus
metadatos: la medición local añadió latencia por una consulta adicional sin
reducir el payload que recibía el cliente. Se conserva la lectura original de
variantes, con selección de versión publicada y filtrado de casos visibles.

## Editor e interacción

- El HTML inicial contiene marco, enunciado y ejemplos. El editor recupera código
  local, transferencia de invitado y preferencias después de hidratar.
- Enunciado/ejemplos y resultados tienen límites de memoización específicos;
  no se introduce memoización generalizada.
- El arrastre agrupa actualizaciones por frame y persiste al soltar, cancelar o
  perder captura. El teclado confirma cada paso.
- El editor sencillo conserva Ctrl/⌘+Enter y Ctrl/⌘+Shift+Enter. «Ir al código»
  enfoca el editor o su panel si Monaco aún no está preparado.
- Movimiento reducido comparte suscripción; expandir la navegación no interpola
  el ancho de Monaco. Evidencia acotada en [motion.md](motion.md).

## Mediciones de la etapa de consolidación

La [fase 1 del plan](roadmap.md#orden-de-entrega) establecerá la línea base.
Los siguientes objetivos son provisionales y se aplican al modo compilado local.
Registrar el modo de desarrollo por separado para distinguir la compilación
inicial de las esperas que también afectan a la versión compilada.

| Escenario | Inicio y fin de la medición | Objetivo inicial |
| --- | --- | --- |
| Arranque de cada modo Docker | Desde la orden de arranque hasta que la aplicación está disponible. Separar el tiempo de construcción de la imagen cuando corresponda. | Establecer línea base por modo |
| Navegación interna | Desde el clic hasta que el contenido de destino permite la acción principal. Excluir el indicador de carga como señal de finalización. | Mediana inferior a 300 ms |
| Primera apertura del taller | Desde la navegación con caché del navegador vacía hasta que el editor acepta texto y muestra el código inicial. | Mediana inferior a 2,5 s |
| Reapertura del taller | Mismo recorrido con los recursos del editor ya descargados. | Mediana inferior a 1 s |
| Rutas y Progreso | Contar las lecturas de la lista de rutas dentro de cada petición. | Una lectura por petición que la necesite |
| Progreso con archivos cerrados | Inspeccionar las consultas y las respuestas antes de abrir el archivo o los borradores históricos. | Ningún código histórico descargado |
| Edición y ajuste de paneles | Escribir con resultados visibles, arrastrar los separadores y cambiar de panel. | Sin bloqueos perceptibles, pérdida de texto ni saltos de foco |

### Cómo comparar antes y después

1. Usar la misma máquina, navegador, tamaño de ventana, catálogo y datos de
   prueba. Anotar fecha, revisión de Git, versiones y modo. Ejecutar un modo
   Docker a la vez. Los dos comparten datos, como explica la
   [guía de desarrollo](docker-development.md).
2. Recorrer Portada → Desde cero → taller como invitado e Inicio → taller
   con una cuenta que tenga trabajo pendiente. Medir también Rutas, Ejercicios
   con filtros y Progreso con historial. Cuando cambie la portada, comparar
   el tiempo total desde «Empezar» hasta poder escribir y registrar los pasos.
3. Realizar al menos 20 repeticiones por escenario medido y modo. Separar
   la primera compilación de desarrollo, la carga con caché vacía y las
   navegaciones posteriores. Distinguir Monaco del editor sencillo.
4. Registrar mediana y percentil 95 de los tiempos, bytes transferidos por
   recurso, llamadas a Prisma y consultas SQL. Indicar cualquier métrica
   que no se haya podido obtener. Comparar el mismo escenario antes y después
   de cada cambio y explicar las regresiones.
5. Resumir los resultados en la PR de la fase y enlazarla desde el plan.
   Mantener las trazas locales fuera de Git y excluir código personal,
   credenciales y datos de sesión de los informes.

### Evidencia inicial del 17 de diciembre de 2026

- En la compilación local disponible, anterior a la revisión de la rama, un
  archivo JavaScript de 98 931 bytes incluía teoría del currículo y figuraba
  en los manifiestos del taller, Progreso, Bienvenida y Configuración. Medir
  de nuevo tras compilar y comprobar qué descarga realmente el navegador.
- Los dos archivos locales de Nunito suman 558 764 bytes y ambos figuraban
  en la precarga del taller. Comprobar el efecto de retirar la precarga
  de la cursiva sin cambiar la tipografía de Atlas.
- Seis lecturas de `sourceSnapshot` con Node 24.16.0 en Windows recorrieron
  510 archivos y 4 443 012 bytes por ronda. Duraron 402, 268, 263, 272, 276
  y 268 ms. La prueba aislada mide el seguimiento de archivos en desarrollo.
  Quedan pendientes el arranque completo y los tiempos de navegación.

### Regresiones que se deben evitar

Perfilar escritura con resultados visibles y arrastres antes de añadir cachés,
índices o modificar la reconciliación del seguimiento. Conservar el presupuesto
de caducidad, reserva idempotente y progreso atómico. Las pruebas relevantes
incluyen `tests/e2e/workspace-optimization.spec.ts`,
`tests/e2e/performance.spec.ts` y las regresiones de catálogo.

Las comparaciones antiguas de desarrollo no son un benchmark actual. Las pruebas
de navegador requieren autorización de arranque; los recorridos con doble HTTP
no validan Piston real. Resultados y límites: [verification.md](verification.md).
