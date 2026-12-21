# Histórico · Fundamentos y miniproyectos del currículo común

La ampliación del [currículo común](curriculum.md) añadió 40 identidades con tres variantes: 176 actividades en
cuatro rutas. Los slugs, niveles, contratos, prerrequisitos y su orden viven en
`content/legacy/shared/logic-content.ts`, `src/lib/curriculum-v2.ts` y
`src/lib/fundamentals-curriculum.ts`; `tests/legacy/fundamentals-content.test.ts` y
`tests/legacy/curriculum.test.ts` fijan la lista y la secuencia. La edición posterior
de [224 actividades de Python](auditoria-logica-python.md) añadió otras 48.
El [recorrido actual](recorrido-python.md) tiene sus propios proyectos.

## Decisiones de lenguaje

- Python crea ámbito por función; `let`/`const` de JS/TS, por bloque. No se
  requieren closures ni globales mutables.
- `const` no congela objetos y los textos son inmutables. `list`/`slice` copia el
  contenedor plano; en matrices se copia cada fila. JSON no es una copia universal.
- Python puede lanzar `ValueError` al convertir; `Number` de JS puede producir
  `NaN`. Se rechaza el texto vacío y se comprueba integralidad. TypeScript captura
  `unknown` y comprueba `instanceof Error`, sin `any` ni supresión de diagnósticos.
- Las aserciones son `assert` en Python y `node:assert/strict` en Node; `equal`
  compara escalares y `deepEqual` estructuras. Una aserción fallida no es un fallo
  de infraestructura.
- Python usa módulos locales; JS, CommonJS en Node; los TS emitidos usan
  imports/exports reales y se compilan a CommonJS en modo estricto.
- Se enseñan `open`/`with`/`json.load`/`json.dump` y
  `fs.readFileSync`/`JSON.parse`, validando desde `unknown` antes de usar un
  documento leído.

## Proyectos

Los 18 proyectos usan `FUNCTION` y un manifiesto público versionado con
`entrypoint`, `files` y, cuando corresponde, `testEntrypoint`, `previousStep` y
`verifyPersistence`. Las soluciones completas viven solo en `projectSolutions`.
Seis actividades declaran `expectedFiles` y comparan UTF-8 exacto, con un JSON
determinista (sin espacios ni salto final) y recursos iniciales de solo lectura;
las pruebas abren los archivos reales y comprueban que un archivo ausente o
alterado se rechaza. Contrato y límites en
[project-execution.md](project-execution.md).
