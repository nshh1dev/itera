# Recorrido específico de Python

Las instalaciones nuevas usan `logica-python-v1`: 295 actividades, 49 módulos y cuatro rutas. No hace falta instalar primero las 224 actividades de la edición anterior.

| Ruta | Actividades | Módulos | Proyecto |
| --- | ---: | ---: | --- |
| Desde cero | 55 | 11 | Sala de lectura |
| Construye tus bases | 68 | 12 | Ascensor |
| Conecta las ideas | 72 | 12 | Ludoteca |
| Ve un paso más allá (opcional) | 100 | 14 | Expedición de rescate |

El [orden de los módulos](../src/lib/python-logic-curriculum.ts) y el [manifiesto de la edición](../prisma/python-logic-edition.ts) determinan el recorrido. No se incluyen muestras de entrenamiento. Las rutas, la navegación y el progreso usan la edición publicada, no los borradores.

## Preparación y activación

1. **Comprobar las fuentes.** `npm run content:python` valida la edición sin
   conectarse a PostgreSQL.
2. **Preparar borradores.** En una base nueva, `npm run setup` o
   `npm run docker:prepare` aplica las migraciones y prepara el catálogo.
   Con la base ya migrada, `npm run db:seed` y `npm run content:python -- --prepare`
   **solo preparan borradores**. Reutilizan los que coinciden y se detienen si
   encuentran uno distinto. Las rutas activas se mantienen.
3. **Publicar con autorización explícita.** Confirma el destino. Si existe una
   edición anterior, revisa primero la [transición](#instalaciones-anteriores).
   `npm run content:python -- --apply` prepara lo que falte, valida referencias
   y plantillas con Piston y vuelve a comprobar la instantánea bajo bloqueo
   antes de publicar en una transacción. Un fallo conserva la publicación
   anterior. En Docker ejecuta los comandos de catálogo dentro del contenedor
   según la [instalación paso a paso](local-setup.md).
4. **Verificar el recorrido.** Con una cuenta nueva, comprueba que la portada
   e Inicio conducen a A01.1 y que las cuatro rutas tienen los recuentos de la tabla.

## Instalaciones anteriores

Las bases nativa y Docker son independientes. Los dos modos de Docker comparten datos. Antes de cambiar una instalación, identifica el destino y comprueba el [respaldo](data-and-git.md#respaldos) y la recuperación. Ningún comando de catálogo borra cuentas ni reinicia la base.

- Si las 224 actividades están publicadas, `--apply` puede preparar borradores, pero no retira la edición existente. Para **archivar** el recorrido anterior tras confirmar el cambio, usa `npm run content:python -- --logic --apply`. Las actividades nuevas empiezan pendientes. Se conservan las versiones, el contenido personalizado y el historial de cada cuenta. Una edición parcial o modificada impide el cambio.
- Para una instalación sin contenido histórico, utiliza una base nueva. No uses `content:replace` ni borres volúmenes para cambiar de edición.
- `--legacy` selecciona explícitamente las fuentes históricas para reproducir la [auditoría de 224 ejercicios](auditoria-logica-python.md) y la [revisión de sus 57 módulos](progresion-python.md). No es un mecanismo de reversión: el instalador histórico se detiene si detecta la edición de lógica, incluso en borrador.
