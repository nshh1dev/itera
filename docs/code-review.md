# Revisión de cambios en Itera

Antes de implementar, definir una acción de la persona usuaria, el resultado
que debería observar y el fallo que la prueba debe detectar. Por ejemplo,
al cambiar de cuenta, Inicio debe ofrecer el primer ejercicio a una cuenta
nueva y conservar el borrador de la anterior solo para su titular.

## Qué revisar según el riesgo

Elegir la fila de mayor riesgo que afecte al cambio. Revisar también las pruebas
y la configuración que deciden si ese cambio puede llegar a `main`.

| Riesgo | Áreas | Evidencia que buscar |
| --- | --- | --- |
| Crítico | Autenticación, permisos, ejecución, migraciones, respaldos y controles de entrega | Rechazo de acceso sin sesión o con otra cuenta antes de escribir. Ausencia de secretos y casos ocultos en respuestas o registros. Recuperación prevista si cambia el almacenamiento. |
| Alto | Evaluación, catálogo, borradores y progreso | Una respuesta incorrecta sigue fallando. El repaso conserva el borrador. Repetir un envío conserva un único resultado y el progreso del titular. |
| Medio | Navegación, taller, componentes y rendimiento | Recorrer la interfaz con teclado y móvil. Comprobar foco, estado y ambos temas. En optimizaciones, contrastar el [mismo escenario](optimization.md#cómo-comparar-antes-y-después). |
| Bajo | Redacción y documentación | Contrastar instrucciones con el comportamiento actual, comprobar enlaces y revisar el diff. |

## Operaciones sensibles

- **Datos y cuentas.** Antes de migrar, importar, restaurar o conceder privilegios,
  confirmar el destino y el efecto solicitado. Los dos modos Docker comparten
  datos. Para cambios que puedan sobrescribirlos, comprobar el
  [respaldo y la recuperación](data-and-git.md#respaldos). Evitar reinicializar
  la base o eliminar volúmenes para resolver fallos.
- **Contenido.** `npm run content:python` valida fuentes, `-- --prepare` escribe
  borradores y `-- --apply` valida en Piston y activa el catálogo. Publicar
  requiere una petición explícita. Consultar el [procedimiento](recorrido-python.md).
- **Datos privados.** Excluir de commits, trazas compartidas y PR los archivos
  de entorno, la carpeta `.local`, credenciales, enlaces de recuperación,
  respaldos, código personal y pruebas ocultas. Usar datos ficticios en CI.
- **Servicios y Git.** Las [pruebas locales con servicios](verification.md#suites-con-servicios)
  están autorizadas. Respetar los servidores y cambios ajenos. Exigir petición
  explícita para fusionar o para descartar trabajo y reescribir historial publicado.

Las [reglas locales](../.codex/rules/itera.rules) piden confirmación para
prefijos concretos de comandos sensibles. [Codex](https://developers.openai.com/codex/rules/)
las carga al inicio si confía en la configuración del proyecto. Su efecto
depende del modo de ejecución y de las aprobaciones disponibles. No cubren
todos los alias, envoltorios o accesos a archivos. Para probar qué regla
coincide sin ejecutar la operación, usar `codex execpolicy check --rules .codex/rules/itera.rules -- npm.cmd run content:python -- --apply`.

## Antes de fusionar

1. Revisar el diff frente a la base, incluida cualquier expectativa modificada.
   Explicar qué comportamiento se conserva y qué cambió. Cuando haya otra
   persona disponible, priorizar una revisión independiente de las áreas críticas.
2. Documentar hallazgos con archivo, línea, impacto y forma de reproducirlos.
   Resolverlos o justificar su cierre. Distinguir problemas previos de regresiones
   y [comprobaciones ejecutadas](verification.md) de las omitidas.
3. Comprobar el último commit de la PR. La [regla de GitHub](https://github.com/nshh1dev/itera/rules/29856070)
   exige rama actualizada, conversaciones resueltas y cinco resultados de
   GitHub Actions (`lint`, `types`, `tests`, `build`, `pr-body`). Bloquea borrar
   o forzar cambios en `main`. Se permite trabajar con un único mantenedor
   sin exigir otra aprobación. La fusión sigue siendo explícita.
