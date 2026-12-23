# Sandbox de ejecución

Todo programa enviado se ejecuta en **Piston**, dentro de un contenedor aislado. El
código de quien aprende nunca se ejecuta en el proceso principal de Next.js ni en el
Node o Python del servidor web. Si el catálogo ya está activado, la aplicación funciona
sin Piston, pero el botón de ejecución informa de que el sandbox está detenido.

## Preparación

La [primera instalación](local-setup.md#primera-instalación) prepara Python
3.12.0 en el volumen `piston-packages`. Para iniciar solo el ejecutor de
una instalación preparada, desde la [terminal del motor](local-setup.md#terminal-y-motor):

```sh
docker compose up -d piston
```

Si falta Python, consulta `runner:setup` en [mantenimiento](docker.md#mantenimiento-en-docker).
Los ejercicios se ejecutan localmente. No se llama a la API pública de
Piston ni se necesita una clave de terceros.

Las instalaciones anteriores pueden conservar Node y TypeScript en el volumen de runtimes. El
programa del alumno sigue limitado a 3 segundos.

En ambos modos, la aplicación y Piston comparten la red interna de Compose:
`app` usa `http://piston:2000`. Las pruebas del adaptador desde el equipo
acceden al ejecutor habitual por `http://127.0.0.1:2000`.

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

Comprueba por separado el [adaptador con el Piston habitual](verification.md#piston-habitual)
y los [proyectos en navegador](verification.md#edición-de-lógica). Estos últimos
requieren preparar una vez el [volumen independiente de pruebas](verification.md#navegador-en-docker).

Para detener solo el sandbox:

```sh
docker compose stop piston
```

Para detener todo el proyecto sigue el [cierre de Itera](docker.md#apagar-itera).
