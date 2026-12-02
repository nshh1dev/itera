# Itera

**Un intento más cerca.** Aplicación local para aprender lógica de programación con
ejercicios originales, rutas guiadas y corrección automática.

Itera reúne un catálogo en español para Python, JavaScript y TypeScript, con teoría
breve, pistas progresivas, proyectos y progreso independiente por lenguaje. Todo se
ejecuta en tu equipo: no usa servicios cloud, analítica externa ni una API de IA.

## Stack

Next.js (App Router) · React · TypeScript · PostgreSQL · Prisma · Tailwind CSS ·
shadcn/ui · Better Auth · Monaco · Docker · Playwright

## Cómo ejecutarlo

El camino recomendado es Docker: no necesitas Node ni PostgreSQL en el host, salvo Node
para los scripts de preparación.

```sh
git clone https://github.com/nshh1dev/itera.git
cd itera
npm run docker:configure
npm run docker:build
node scripts/docker.mjs up -d --wait database piston
npm run docker:prepare
node scripts/docker.mjs run --rm --no-deps app npm run content:replace -- --apply
npm run docker:up
```

Abre **http://127.0.0.1:3000**. La primera vez tarda varios minutos: descarga los
runtimes de Piston y valida el catálogo. Después basta `npm run docker:up` para iniciar
y `npm run docker:stop` para detener.

Para el recorrido completo de Python (224 pasos), ejecuta después
`node scripts/docker.mjs exec -T app npm run content:python -- --apply`.

Modo nativo, requisitos, apagado y diagnóstico: [instalación y comandos](docs/local-setup.md).

## Qué incluye

- Cuatro rutas con teoría breve, pistas progresivas, ejemplos y autoevaluación sin
  bloqueos.
- 176 actividades comunes para JavaScript y TypeScript; Python conserva esas identidades
  y añade 48 propias hasta 224.
- Ejecución asíncrona en un sandbox Piston, casos visibles y ocultos, resumen de la
  primera diferencia y progreso por lenguaje.
- Monaco servido localmente, editor sencillo alternativo, paneles ajustables y
  preferencias recordadas en el navegador.
- Borradores con detección de conflictos, historial de intentos, búsqueda sin acentos y
  proyectos con archivos reales dentro del ejecutor.
- Administración editorial, temas claro/oscuro, navegación por teclado y adaptación
  móvil.

## Estado del catálogo

- El currículo común tiene 176 actividades (30/57/53/36). El recorrido Python tiene 224
  (32/74/82/36) tras validar y activar la ampliación en Piston.
- La base nativa y la base Docker son independientes; cambiar de modo no transfiere
  cuentas, progreso ni borradores. No resetees datos para actualizar contenido.
- La IA sigue aplazada. El repositorio guarda el código, no un despliegue ni la base.

## Documentación

- [Índice de documentación](docs/README.md)
- [Instalación y comandos](docs/local-setup.md)
- [Sandbox de ejecución](docs/execution-sandbox.md) y
  [contrato de los ejercicios](docs/exercise-contract.md)
- [Funciones](docs/features.md), [arquitectura](docs/architecture.md) y
  [datos, respaldos y Git](docs/data-and-git.md)
- [Currículo](docs/curriculum.md) y [recorrido Python](docs/recorrido-python.md)
- [Verificación](docs/verification.md), [interacción y zoom](docs/browser-interaction.md)
  y [prioridades](docs/roadmap.md)
- [Producto](docs/PRODUCT.md) y [sistema visual](docs/DESIGN.md)

## Desarrollo

`main` conserva el estado entregado. Los cambios nuevos se preparan en ramas cortas
`feat/...`, `fix/...` o `docs/...` y se integran tras las comprobaciones. No se reescribe
el historial publicado.

```sh
npm run lint
npm run typecheck
npm test
npm run build
```

Las pruebas editoriales ejecutan solo las referencias fijas del repositorio y requieren
Python local. Los recorridos E2E y el runner real necesitan sus servicios y están
descritos en [verificación](docs/verification.md). `.env`, `.local`, dependencias y
builds están excluidos de Git; los detalles están en
[datos y Git](docs/data-and-git.md).
