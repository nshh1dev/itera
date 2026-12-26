# Atlas · Sistema visual de Itera

Usa `/rutas` como referencia para toda la aplicación, incluidos acceso,
configuración, administración y estados vacíos. La idea es una guía de campo
ilustrada. La lectura y las acciones deben seguir siendo claras al ocultar el paisaje.

## Color y tipografía

- Usa los [tokens](../src/app/globals.css) en ambos temas. En claro, papel
  crema, tinta de pino y terracota. En oscuro, fondo petróleo, texto marfil y
  albaricoque. Reserva el acento para acciones, foco, progreso y destinos activos.
  Acompaña los estados de éxito, aviso y error con texto.
- Usa [Fraunces, Nunito y Geist Mono locales](../src/app/fonts/README.md)
  para títulos, lectura e interacción, y código y salida, respectivamente.
  Deja que los títulos ocupen varias líneas y limita la prosa a unas 65 letras por línea.

## Composición e interacción

La portada invita a probar la demo. Inicio destaca el siguiente paso. Rutas
combina mapa e índice con enlaces equivalentes. Usa paisajes locales junto al
texto, índices abiertos, separadores finos y enlaces neutros que respondan al
foco y al puntero. Evita tarjetas anidadas y explicaciones redundantes.

Cuando la navegación deje de caber arriba, usa la barra inferior. Los
desplegables emplean `appearance: base-select` dentro de `@supports`.
Conserva etiquetas, teclado y envío nativo de formularios. El movimiento
responde a la interacción sin retrasar acciones, perder foco ni desmontar
contenido en uso. Respeta los cambios de preferencia de movimiento reducido.

## Taller

Dedica todo el ancho al trabajo, sin ilustraciones ni barras laterales globales.
En escritorio coloca el enunciado ajustable a la izquierda y código, acciones
y resultados a la derecha. En pantallas estrechas usa pestañas y mantén
accesibles las acciones. La teoría y las ayudas se abren a petición.
El enunciado, sus condiciones y ejemplos se leen también sin JavaScript.

Respeta las preferencias del editor. Al ampliar el código o cambiar de editor
conserva el borrador. Al regresar desde Pistas o Resultados con Escape,
recupera el foco en el código. Un resultado no debe interrumpir la escritura.

## Revisión

Prueba ambos temas, contraste de texto de al menos 4,5 a 1, teclado, foco
visible, movimiento reducido, reflujo a 320 px y [zoom real](verification.md#interfaz-y-rendimiento).
Incluye código largo, proyectos multarchivo, errores y recuperación de borradores.
