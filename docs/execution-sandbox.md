# Sandbox de ejecución

Todo programa enviado se ejecuta en **Piston**, dentro de un contenedor aislado. El
código de quien aprende nunca se ejecuta en el proceso principal de Next.js ni en el
Node o Python del servidor web. Si el catálogo ya está activado, la aplicación funciona
sin Piston, pero el botón de ejecución informa de que el sandbox está detenido.

## Preparación

Con Docker y Compose funcionando, desde la raíz del proyecto:

```sh
docker compose --project-directory . -f docker/compose.yaml up -d
npm run runner:setup
npm run doctor
```

La primera preparación descarga la imagen de Piston y los runtimes gratuitos de Python,
Node y TypeScript. Después, los ejercicios se ejecutan localmente. No se llama a la API
pública de Piston ni se necesita una clave de terceros.

Si ya tenías Piston instalado antes de incorporar TypeScript, repite la preparación: se
actualiza el presupuesto de compilación y se conserva el volumen de runtimes. El
programa del alumno sigue limitado a 3 segundos.

En el modo Docker completo, la aplicación y Piston comparten la red interna de Compose:
la app usa `http://piston:2000` y Piston se publica solo en `127.0.0.1:2000`. En el modo
nativo, `PISTON_URL` apunta a `http://127.0.0.1:2000`.

## Aislamiento y límites

- Piston está expuesto únicamente en **127.0.0.1:2000**.
- Usa Isolate y necesita el contenedor privilegiado definido por su instalación oficial,
  cgroup v2 y soporte de namespaces. No se monta la carpeta de Itera ni la base de datos
  dentro del ejecutor.
- Los programas tienen límite de 3 segundos, 256 MiB, 64 procesos y 64 KiB por salida.
- TypeScript dispone además de una compilación estricta dentro del sandbox (hasta 8
  segundos); el conductor tiene un presupuesto de 12 segundos.
- La red está deshabilitada explícitamente en el sandbox.
- Las salidas esperadas se comparan en Itera; no forman parte del programa evaluado.
- Las pruebas ocultas devuelven solo su estado, nunca entradas, salidas ni errores
  brutos.
- Se permiten como máximo una evaluación activa por usuario y cuatro globales.
- Si se interrumpe Next.js, los intentos pendientes se reconcilian al consultarlos o al
  iniciar otra ejecución, una vez agotado su presupuesto (mínimo dos minutos; depende
  del lenguaje, de los casos y de la comprobación conceptual). No se reanudan como un
  trabajador persistente ni conceden progreso tardío.

El contrato de los ejercicios y la diferencia entre ejemplos y comprobación completa
están en [exercise-contract.md](exercise-contract.md). La validación educativa y sus
límites, en [educational-validation.md](educational-validation.md).

## Verificación real

Con Docker y Piston activos:

```sh
npm run test:runner
npm run test:e2e:real
```

`test:runner` ejecuta las soluciones de referencia dentro de Piston. `test:e2e:real`
recorre la aplicación completa con el ejecutor real. Las pruebas se omiten cuando el
ejecutor no está disponible: eso no acredita su funcionamiento. Consulta el estado de
cada entrega en [verification.md](verification.md).

Para detener solo el sandbox:

```sh
docker compose --project-directory . -f docker/compose.yaml stop
```

El modo Docker completo se detiene con `npm run docker:stop`; si usas lanzadores
opcionales, con el comando de apagado correspondiente. No elimines volúmenes ni la base
para apagar Docker.
