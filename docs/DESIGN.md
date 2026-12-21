# Atlas · Sistema visual de Itera

La referencia es `/rutas`: una guía de campo ilustrada. Aplicar esta dirección
a todas las vistas, incluidos acceso, configuración, administración y estados
vacíos. La jerarquía debe seguir funcionando sin ilustraciones.

## Materiales

- [Tokens](../src/app/globals.css): en claro, papel crema, tinta de pino y
  terracota; en oscuro, fondo petróleo, texto marfil y acento albaricoque.
  Reservar el acento para acciones, foco, progreso y destinos activos.
  Identificar éxito, aviso y error con texto además del color.
- Fraunces local para marca, portadas, títulos y cifras destacadas. Nunito
  para enunciados, acciones, filtros y tablas. Geist Mono para código y salida.
  Mantener prosa en líneas de unas 65 letras y permitir títulos de varias líneas.
- Usar el paisaje como ilustración editorial junto a la lectura. El mapa tiene
  enlaces equivalentes en el índice. Ninguna acción depende del dibujo.

## Composición

La portada y el acceso presentan el paisaje. Inicio destaca el siguiente paso.
Rutas combina índice y mapa; cada ruta agrupa sus ejercicios por módulos.
En Ejercicios se filtra el catálogo y en Progreso se consultan resultados e historial.

Mostrar las secciones en la cabecera cuando el ancho alcance tanto 768 px como
38 rem. Si al ampliar el texto dejan de caber, usar la barra inferior, igual
que en móvil. Por debajo de 15 rem, repartir los cuatro enlaces en dos filas.
Enlaces en tinta con cambio de color al interactuar y foco explícito.
Preferir índices abiertos, separadores finos y espacios entre grupos.
Usar sombras para elementos flotantes; evitar tarjetas dentro de tarjetas.
Mostrar búsqueda y filtros antes de la lista y paginar al pie.
Escribir en español, sin lemas repetidos ni subtítulos que expliquen la interfaz.

## Programar

El taller ocupa todo el ancho. La cabecera reúne retorno, posición y navegación
entre ejercicios. No introducir ilustraciones en el editor. Desde 1200 px,
enunciado ajustable a la izquierda y código, acciones y resultados a la derecha.
Permitir ampliar el código sin desmontar el editor ni perder cambios.
En anchos menores, usar pestañas y mantener las acciones al alcance.
Respetar tamaño de letra, editor y paneles elegidos por la persona.

## Revisión

Verificar claro y oscuro, contraste de texto de al menos 4,5:1, teclado,
foco visible, movimiento reducido y reflujo desde 320 px y con zoom.
Probar también código largo, proyectos de varios archivos, errores y recuperación
de borradores. Consultar las [pruebas de interfaz](verification.md#interfaz-y-accesibilidad).
