# Itera

**Un intento más cerca.**

Aprende a programar en **Python** con ejercicios y explicaciones en español. Escribe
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
3. **Comprueba tu código.** Compara el resultado con el esperado. En los primeros
   retos usa «Comprobar solución». Más adelante también podrás ejecutar solo los
   ejemplos, sin marcar el ejercicio como resuelto.
4. **Retoma tu trabajo.** Con una cuenta local puedes recuperar borradores,
   revisar intentos anteriores y seguir tu progreso en cada ruta.

## Rutas de aprendizaje

| Ruta | Qué vas a practicar |
| --- | --- |
| **Desde cero** | Leer datos, calcular y tomar decisiones para organizar una sala de lectura. |
| **Construye tus bases** | Combinar funciones, bucles y listas para controlar un ascensor. |
| **Conecta las ideas** | Coordinar datos, funciones y archivos para gestionar una ludoteca. |
| **Ve un paso más allá** | Comparar estrategias y recorrer grafos para planificar un rescate. |

El [recorrido de Python](docs/recorrido-python.md) de las instalaciones nuevas incluye **295 actividades en 49 módulos**. La cuarta ruta es opcional.

## Cómo probar Itera

Necesitas **Git** y **Docker** con Compose y contenedores Linux. En Windows puedes
usar Docker Desktop o el motor dentro de WSL2. La aplicación compilada no requiere
instalar Node.js ni PostgreSQL en el equipo.
La primera preparación requiere conexión a internet y puede tardar varios minutos
mientras se prepara el entorno de ejecución y se comprueba el catálogo.

**[Seguir la guía de instalación con Docker](docs/local-setup.md)**

En las siguientes sesiones, abre la [terminal del motor](docs/local-setup.md#terminal-y-motor)
en la carpeta `itera` y sigue la guía de [uso diario](docs/docker.md#uso-diario).

| Acción | Comando o enlace |
| --- | --- |
| Iniciar Itera | `docker compose up -d` |
| Abrir la aplicación | [http://127.0.0.1:3000](http://127.0.0.1:3000) |
| Detener Itera y conservar tus datos | `docker compose down` |

Tu cuenta, tus borradores y tu progreso se guardan en tu equipo, sin copia en la
nube. Antes de cambiar de equipo o de instalación, consulta la
[guía de respaldos](docs/docker.md#respaldo-y-restauración).

## Para quienes desarrollan Itera

El [mapa del proyecto](docs/architecture.md) explica cómo se conectan la interfaz,
el servidor y los datos. Incluye tres ejemplos: cambiar la pantalla de rutas,
revisar la evaluación de una respuesta y localizar un ejercicio de Python.

- [Desarrollo en Docker](docs/docker-development.md) · [Sistema visual](docs/DESIGN.md)
- [Ejecución de código](docs/execution-sandbox.md) · [Cómo se definen los ejercicios](docs/exercise-contract.md)
- [Pruebas y verificación](docs/verification.md) · [Datos y Git](docs/data-and-git.md) · [Prioridades](docs/roadmap.md)

Con las [herramientas locales](docs/verification.md#verificación-local) preparadas,
`npm run check` verifica el proyecto sin iniciar servicios. Las pruebas de
navegador y las que usan Piston se ejecutan por separado.
