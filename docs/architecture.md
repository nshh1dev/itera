# Arquitectura

## Organización del código

```text
src/app/                 Rutas, layouts, Server Components y endpoints
src/components/ui/       Primitivas shadcn/ui sobre Radix
src/components/practice/ Editor, ayudas y resultados
src/server/              Autenticación, datos y acciones autorizadas
src/server/execution/    Adaptador Piston, evaluación y progreso
src/lib/                 Tipos, validaciones y utilidades
prisma/                  Esquema, migraciones y contenido original
scripts/                 Preparación, diagnóstico y administración local
docker/                  Dockerfile y configuraciones de Compose
tests/                   Pruebas editoriales, de dominio y de navegador
docs/                    Guías y decisiones de producto y diseño
```

## Stack

Next.js (App Router), React, TypeScript, PostgreSQL, Prisma, Tailwind CSS, shadcn/ui,
Better Auth, Monaco, Docker y Playwright. Sin IA, Redis, servicios de pago ni analítica
externa. La aplicación es local: GitHub guarda el código, no un despliegue, y la base de
datos no se versiona.

## Diseño

La paleta se centraliza en `src/app/globals.css`. Los componentes consumen tokens
semánticos; el editor deriva su tema de esos mismos tokens. Las fuentes se empaquetan
con la aplicación. Monaco exige hexadecimales de seis dígitos y su tema se sincroniza
con la clase raíz para evitar parpadeos al cambiar entre claro y oscuro.

Las decisiones de [producto](PRODUCT.md) y [diseño](DESIGN.md) orientan las
[pruebas de interfaz](verification.md#interfaz-y-accesibilidad). Los límites del ejecutor
están en [execution-sandbox.md](execution-sandbox.md).
