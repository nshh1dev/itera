# Interacción y zoom real

`tests/e2e/browser-zoom.spec.ts` verifica zoom real al 200 % con Chromium completo
(`channel: "chromium"`) y una extensión local en perfiles desechables. No
sustituirlo por `font-size`, CSS `zoom` o pinch zoom, ni instalar la extensión en
el perfil habitual.

Cubre páginas públicas, taller, cierre/repaso con sesión, Configuración y vistas
administrativas de una cuenta temporal. `npm run test:workspace` incluye los
seis recorridos de zoom, también la consulta de archivos históricos con datos
de prueba. Consulta la [selección histórica](verification.md#edición-histórica-de-224-actividades)
antes de probar con un catálogo anterior.

Límites: no certifica WCAG, lectores de pantalla, dispositivos físicos ni
ejecución real de Piston. Las capturas y resultados son temporales y no se
versionan.

## Taller de la fase 6

El 18 de diciembre de 2026 pasaron 31 recorridos en Chromium con Docker
compilado y los mismos 31 en desarrollo. Se usó la configuración de Docker
con una selección local de los siguientes casos, un solo proceso de pruebas y
el puerto de PostgreSQL abierto en loopback solo durante la verificación.
El [lanzador actual](verification.md#navegador-en-docker) usa una base temporal
sin publicar puertos. La selección de entonces fue:

- 10 de `workspace-optimization.spec.ts`: lectura sin JavaScript, herramientas,
  navegación a 320 px, foco, atajos, paneles y comparación entre hitos con
  el editor sencillo y Monaco.
- 7 de `help-motion.spec.ts` y `learning-help.spec.ts`: pistas, solución,
  historial, tacto y conservación del editor, también con movimiento reducido.
- 6 de `interface.spec.ts` y `redesign.spec.ts`: teclado, opciones, confirmación,
  reflujo y ventanas bajas. Otros 2 de `browser-zoom.spec.ts` comprobaron los
  encabezados y las ayudas al 200 % en ambos temas.
- 1 de `dashboard-catalog.spec.ts` para el cuaderno, la predicción y la
  comparación; 2 de `draft-sync.spec.ts` para conflictos y copias antiguas;
  1 de `execution-recovery.spec.ts` para el repaso. Al interrumpir las consultas
  del resultado y volver al borrador, se recuperó el intento sin otro POST.
- 2 de `real/projects.spec.ts`: dos pestañas de invitado y un proyecto Python
  con pruebas propias, ejemplos y comprobación completa en Piston real. Esto
  no certifica el aislamiento del ejecutor ni cubre el catálogo entero.

Una primera ejecución se interrumpió al suspenderse WSL. Con la distribución
activa, la primera tanda completa pasó 30 de 31: el selector de «Mi predicción»
no encontraba el campo después de editarlo, aunque la captura de accesibilidad
mostraba el valor correcto. Tras localizarlo por rol y nombre accesible, pasó
dos veces en compilado antes de las dos tandas finales.
