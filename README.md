# Itera

**Un intento más cerca.**

Aprende a programar en español con **Python, JavaScript o TypeScript**. Escribe
código en el navegador, comprueba qué resultado produce y usa las pistas para
decidir qué cambiar en tu próximo intento.

[Cómo probar Itera](#cómo-probar-itera) · [Rutas de aprendizaje](#rutas-de-aprendizaje) · [Documentación](docs/README.md)

> **Proyecto en desarrollo.** Por ahora, Itera se ejecuta en tu equipo. Para
> probarla necesitas preparar el entorno local desde una terminal.

## Cómo se practica

1. **Elige un punto de partida.** Sigue una ruta a tu ritmo o busca un ejercicio
   en el catálogo. Puedes saltar entre temas y volver a ellos cuando quieras.
2. **Escribe tu solución.** Consulta la teoría y los ejemplos junto al editor.
   Si te atascas, abre las pistas una a una.
3. **Comprueba tu código.** Ejecuta los ejemplos y compara tu resultado con el
   esperado. Cuando estés listo, comprueba la solución con pruebas adicionales.
4. **Retoma tu trabajo.** Con una cuenta local puedes recuperar borradores,
   revisar intentos anteriores y seguir tu progreso por separado en cada lenguaje.

## Rutas de aprendizaje

| Ruta | Qué vas a practicar |
| --- | --- |
| **Desde cero** | Guardar valores en variables, leer datos y escribir tus primeras funciones. |
| **Construye tus bases** | Tomar decisiones, recorrer listas y combinar funciones en un gestor de gastos. |
| **Conecta las ideas** | Organizar un programa en varios archivos, buscar datos y construir una agenda. |
| **Ve un paso más allá** | Recorrer árboles y grafos, comparar algoritmos y elegir una estrategia para resolver un problema. |

Los tres lenguajes comparten [176 actividades](docs/curriculum.md). El
[recorrido ampliado de Python](docs/recorrido-python.md) añade 48 y llega a
**224 pasos**. Puedes activarlo después de la primera instalación.

## Cómo probar Itera

Recomendamos usar **Docker** con Compose y contenedores Linux. También necesitas
**Git** y **Node.js**. En Windows puedes usar Docker Desktop con WSL2.
La primera preparación requiere conexión a internet y puede tardar varios minutos
mientras se descargan los lenguajes y se comprueba el catálogo.

**[Seguir la guía de instalación con Docker](docs/local-setup.md#docker-completo)**

Una vez preparada la aplicación, abre una terminal en la carpeta `itera`.

| Acción | Comando o enlace |
| --- | --- |
| Iniciar Itera | `npm run docker:up` |
| Abrir la aplicación | [http://127.0.0.1:3000](http://127.0.0.1:3000) |
| Detener Itera y conservar tus datos | `npm run docker:stop` |

Tu cuenta, tus borradores y tu progreso se guardan en tu equipo, sin copia en la
nube. Antes de cambiar de equipo o de instalación, consulta la
[guía de respaldos](docs/local-setup.md#respaldos). El modo nativo y Docker
usan bases de datos independientes.

## Para quienes desarrollan Itera

La interfaz usa Next.js, React y TypeScript. Monaco proporciona el editor,
Piston ejecuta el código y PostgreSQL almacena los datos mediante Prisma.

- [Instalación en modo nativo](docs/local-setup.md#modo-nativo) · [Arquitectura](docs/architecture.md) · [Sistema visual](docs/DESIGN.md)
- [Ejecución de código](docs/execution-sandbox.md) · [Cómo se definen los ejercicios](docs/exercise-contract.md)
- [Pruebas y verificación](docs/verification.md) · [Datos y Git](docs/data-and-git.md) · [Prioridades](docs/roadmap.md)

Las comprobaciones habituales son `npm run lint`, `npm run typecheck`, `npm test`
y `npm run build`. Las pruebas editoriales requieren Python local. Las pruebas
de navegador y las que usan Piston se ejecutan por separado.
