# Rendimiento y decisiones de implementación

## Lecturas y aislamiento por usuario

`getPracticeNavigation` obtiene el catálogo de Python, las rutas y el contexto
de la cuenta. En [el catálogo](../src/server/catalog.ts), `getCatalogs` combina
la última versión publicada para cada lenguaje con la actividad de esa persona.
Las lecturas de actividad se solapan con la lectura común. Se conservan el orden
curricular, el contenido personalizado y la actividad de versiones anteriores.
Se excluyen los envíos de diagnóstico.

- Mantener el aislamiento entre cuentas y lenguajes. Evitar cachés compartidas
  entre peticiones. Las [pruebas de catálogo](../tests/learning/catalog-loading.test.ts)
  comprueban la lectura común y la separación de la actividad.
- Rutas y Progreso reutilizan la proyección de rutas de la petición. Inicio y
  Progreso consultan los repasos en paralelo con la navegación.
- El taller solapa ejercicio, índice y ruta. El índice solo necesita identificador,
  slug y título de la versión publicada. Se recuperan el historial y el borrador
  del ejercicio abierto y, cuando procede, el borrador del paso anterior.
  Al guardar una visita se comprueban la variante y la ruta activa.
- Mantener juntos la variante y sus metadatos, filtrando los casos visibles.
  Separarlos añadió una consulta y latencia sin reducir la respuesta al cliente.
- En Progreso, paginar los metadatos y [pedir el código al abrir un registro](project-execution.md#consulta-de-instantáneas-históricas-python).
  Aplazar el montaje de un componente por sí solo no evita transferir sus datos.

## Editor e interacción

El HTML inicial incluye el marco, el enunciado y los ejemplos. Tras la hidratación,
el editor recupera el código local, la transferencia de invitado y las preferencias.
La memoización se limita a partes concretas como el enunciado y los resultados.

- Agrupar las actualizaciones del arrastre por fotograma. Guardar al soltar,
  cancelar o perder la captura del puntero. Con teclado, confirmar cada paso.
- Conservar Ctrl/⌘+Enter y Ctrl/⌘+Shift+Enter en el editor sencillo. «Ir al
  código» enfoca el editor o su panel mientras se prepara Monaco.
- Compartir la suscripción de [movimiento reducido](motion.md) y evitar animar
  el ancho de Monaco al desplegar la navegación.
- Mantener visible la página mientras se prepara el destino. La navegación
  principal indica el enlace pendiente con `useLinkStatus`.

## Mediciones de la etapa de consolidación

Estos objetivos iniciales corresponden al modo compilado local. Medir desarrollo
por separado, incluida la primera compilación.

| Escenario | Qué observar | Objetivo inicial |
| --- | --- | --- |
| Arranque de Docker | Desde el arranque hasta recibir la portada completa, incluida la espera de PostgreSQL. Separar la construcción de la imagen. | Establecer una referencia por modo |
| Navegación interna | Del clic hasta poder usar la acción principal del destino. | Mediana inferior a 300 ms |
| Primera apertura del taller | Con caché vacía, hasta escribir sobre el código inicial. | Mediana inferior a 2,5 s |
| Reapertura | Mismo recorrido con los recursos del editor descargados. | Mediana inferior a 1 s |
| Rutas y Progreso | Lecturas de la lista de rutas por petición. | Una cuando se necesite |
| Archivo de Progreso cerrado | Consultas y respuestas al entrar y paginar. | Sin descargar código histórico |
| Escritura y paneles | Editar con resultados visibles y mover separadores. | Sin bloqueos perceptibles, pérdida de texto ni saltos de foco |

### Cómo comparar antes y después

1. Fijar máquina, navegador, ventana, datos de prueba y edición publicada.
   Anotar fecha, revisión, versiones y modo. Ejecutar un modo Docker a la vez:
   [comparten datos](docker-development.md). Usar una cuenta de prueba con
   actividad pendiente, un borrador antiguo y un envío archivado.
2. Comparar Portada → taller como invitado e Inicio → taller con sesión.
   Probar Monaco y el editor sencillo, apertura y reapertura. Medir hasta
   ver el texto insertado y comprobar que deshacer recupera el código.
   Recorrer también Inicio → Rutas → Ejercicios → filtro → Progreso.
3. Revisar qué [pruebas con Docker](verification.md#línea-base-con-docker) admite
   la edición. La serie automática de tiempos aún usa el catálogo anterior.
   Separar el calentamiento y realizar al menos 20 rondas por escenario y modo.
   Con 20 valores ordenados, la mediana promedia las posiciones 10 y 11;
   el percentil 95 corresponde a la posición 19.
4. Registrar tiempos y bytes por recurso. `transferSize` solo estima las
   transferencias observadas en el intervalo. Las precargas anteriores al clic
   y los recursos aún pendientes pueden quedar fuera. Medir por separado las
   operaciones de Prisma y las sentencias SQL.
5. Resumir en la PR resultados, regresiones y métricas que faltan. Enlazarla
   desde el plan activo. Mantener las trazas locales fuera de Git y excluir
   código personal, credenciales y datos de sesión.

Antes de añadir cachés o índices, perfilar la escritura y los arrastres.
Conservar la caducidad de las ejecuciones, la reserva idempotente y la actualización
atómica del progreso. Consultar las pruebas de [taller](../tests/e2e/workspace-optimization.spec.ts)
y [rendimiento](../tests/e2e/performance.spec.ts).

## Mediciones históricas

Las series de navegador del 17 y 18 de diciembre de 2026 usaron Chromium,
Docker y la edición anterior de **224 actividades**. Las cifras siguientes
son medianas en compilado tras el calentamiento, salvo donde se indica.
Para evaluar otra revisión o edición hay que volver a medir. Se conservan las
[tablas completas, condiciones y límites](https://github.com/nshh1dev/itera/blob/1c7f193565c1a2735d5b44db66a3bd9b7e94fce2/docs/optimization.md)
en Git.

### Resultados de la fase 1 · 17 de diciembre de 2026

En la [primera serie](https://github.com/nshh1dev/itera/pull/29), desde «Empezar»
hasta escribir en Monaco transcurrieron 1.206 ms en dos clics. Reabrir desde
la ruta llevó 305 ms. Rutas, Ejercicios y Progreso superaron los 300 ms.

### Resultados de la fase 2

La [revisión del servidor](https://github.com/nshh1dev/itera/pull/30) redujo
las lecturas de rutas de dos a una por petición. En Progreso se pasó de 43 a
41 sentencias SQL, pero la navegación seguía por encima del objetivo.

### Resultados de la fase 3

Los [cambios de navegación y carga](https://github.com/nshh1dev/itera/pull/31)
redujeron los tiempos de Rutas de 333 a 66 ms, Ejercicios de 334 a 51 ms y
Progreso de 351 a 85 ms. La entrada directa a Monaco transfirió menos datos
y tardó 75 ms más en aceptar texto.

### Resultados de la fase 4

Con el [acceso directo desde la portada](https://github.com/nshh1dev/itera/pull/32),
«Empezar» pasó de dos clics a uno. El tiempo hasta escribir bajó de 1.106 a
897 ms con Monaco y de 313 a 158 ms con el editor sencillo. En desarrollo
subieron las medianas de carga de la portada e Inicio.

### Resultados de la fase 5

Tras [cargar el archivo bajo demanda](https://github.com/nshh1dev/itera/pull/33),
los marcadores de código histórico pasaron de aparecer en 20 de 20 respuestas
iniciales a 0 de 20 por modo. Progreso mantuvo la mediana de 76 ms en compilado;
el p95 subió de 81 a 88 ms.

### Seguimiento de archivos en la fase 7

En Windows, [leer hasta ocho archivos a la vez](../scripts/docker-watch.mjs)
redujo la mediana de 140,4 a 42,7 ms y el p95 de 147,3 a 45,4 ms. En 20 rondas
alternadas coincidieron las rutas, el orden y las huellas de los 514 archivos.
El sondeo lee el contenido completo. La [comparación](https://github.com/nshh1dev/itera/pull/35)
excluye el intervalo de espera, Docker, la copia y la recarga de Next.
Las [pruebas del seguimiento](../tests/tooling/docker-watch.test.ts) cubren cambios
con el mismo tamaño y fecha, altas, renombrados, borrados y exclusiones.
