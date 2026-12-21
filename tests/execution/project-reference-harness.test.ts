import test from "node:test";
import assert from "node:assert/strict";
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import ts from "typescript";
import { logicSources } from "../../content/python/exercises/python-logic-edition";
import { projects as runnerProjects } from "../support/runner-projects";
import type { Json, RuntimeMode } from "../../src/lib/types";
import { projectExecutionFiles } from "../../src/server/execution/harness";
import { judgeProject } from "../../src/server/execution/judge";
import { validateExpectedProjectFiles, validateProjectDefinition, validateProjectSolution } from "../../src/lib/project";
import { mapLimit, processConcurrency, runProcess } from "../support/processes";

// El compilador real de TypeScript se invoca una vez por proyecto fijo. Los
// casos de un mismo proyecto solo cambian la entrada estándar, así que
// reutilizan ese build en directorios nuevos: cada caso sigue ejecutándose en
// su propio proceso aislado, pero no se repite una compilación idéntica.
const compiler = path.join(process.cwd(), "node_modules", "typescript", "bin", "tsc");

function typescriptDriver(driver: string, typeRoots: string, compile: boolean) {
  let source = driver.replace(
    "child.spawnSync('tsc', [...sources,",
    `child.spawnSync(${JSON.stringify(process.execPath)}, [${JSON.stringify(compiler)}, ...sources, '--typeRoots', ${JSON.stringify(typeRoots)},`,
  );
  if (!compile) {
    const start = source.indexOf("const compiled = child.spawnSync(");
    const marker = ", { encoding: 'utf8', timeout: 8000 });";
    const end = source.indexOf(marker, start);
    assert.ok(start >= 0 && end > start, "El conductor TypeScript cambió: no se pudo reutilizar la compilación");
    source = `${source.slice(0, start)}const compiled = { status: 0 };${source.slice(end + marker.length)}`;
  }
  return ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS } }).outputText;
}

// Solo referencias fijas del repositorio: ejercita el conductor real y su
// comparador, pero no Piston ni aislamiento. Nunca ejecuta código de alumnos.
for (const language of ["python", "javascript", "typescript"] as const) {
  test(`el conductor de proyectos ${language} evalúa referencias y artefactos`, async () => {
    const local = path.join(process.cwd(), ".local");
    mkdirSync(local, { recursive: true });
    const root = mkdtempSync(path.join(local, "harness-references-"));
    // El paquete de Itera es ESM, pero el runtime Node de los proyectos es
    // CommonJS. El límite de paquete queda fuera del directorio de cada caso.
    writeFileSync(path.join(root, "package.json"), '{"type":"commonjs"}');
    const typeRoots = path.join(root, "types");
    mkdirSync(typeRoots);
    let checked = 0;
    try {
      const synthetic = runnerProjects[language];
      const projects = language === "python" ? logicSources.flatMap(({ slug, content }) => {
        const [variant] = content.variants;
        return variant.project ? [{ slug, manifest: variant.project, solutionFiles: variant.solutionFiles,
          tests: variant.tests, runtimeMode: content.runtimeMode, contract: "" }] : [];
      }) : [{
        slug: language, manifest: { ...synthetic.definition, files: synthetic.files },
        solutionFiles: synthetic.files, runtimeMode: "FUNCTION" as RuntimeMode, contract: synthetic.contract,
        tests: [0, 3, -2].map((value, order) => ({ order, visible: true, input: { value }, expected: value * 2 + 1,
          expectedFiles: [{ path: "result.json", content: JSON.stringify({ result: value * 2 + 1 }) }], expectedPersistence: undefined })),
      }];
      await mapLimit(projects, processConcurrency, async exercise => {
        const project = validateProjectDefinition(exercise.manifest);
        const solution = validateProjectSolution(project, exercise.solutionFiles);
        const projectRoot = mkdtempSync(path.join(root, `${language}-project-`));
        const cache = path.join(projectRoot, "__itera_build");
        let compiled = false;
        const runCase = async ([order, fixture]: [number, (typeof exercise.tests)[number]]) => {
          const directory = mkdtempSync(path.join(projectRoot, `${language}-`));
          try {
            const files = projectExecutionFiles(language, solution, project, exercise.runtimeMode, exercise.contract);
            for (const file of files) writeFileSync(path.join(directory, file.name), file.content);
            let entrypoint = files[0].name;
            if (language === "typescript") {
              // El runtime de Piston transpila el conductor externo. Aquí se
              // reproduce ese paso SOLO para código fijo del repositorio. Node
              // invoca directamente tsc.js para evitar el wrapper .cmd de Windows.
              entrypoint = "__itera_runner.js";
              if (compiled) cpSync(cache, path.join(directory, "__itera_build"), { recursive: true });
              writeFileSync(path.join(directory, entrypoint), typescriptDriver(files[0].content, typeRoots, !compiled));
            }
            const processResult = await runProcess(language === "python" ? process.env.PYTHON_BIN ?? "python" : process.execPath, [entrypoint], {
              cwd: directory, input: JSON.stringify(fixture.input), timeout: 20000, maxBuffer: 512 * 1024,
            });
            assert.ifError(processResult.error);
            const result = judgeProject({ stdout: processResult.stdout, stderr: processResult.stderr, code: processResult.status, signal: processResult.signal }, {
              input: fixture.input as Json, expected: fixture.expected as Json, visible: true, order,
              expectedFiles: fixture.expectedFiles ? validateExpectedProjectFiles(project, fixture.expectedFiles) : undefined,
              expectedPersistence: project.verifyPersistence ? fixture.expectedPersistence as Json : undefined,
            }, exercise.runtimeMode);
            assert.equal(result.passed, true, `${exercise.slug}, caso ${order + 1}: ${JSON.stringify(result)}`);
            if (language === "typescript" && !compiled) {
              cpSync(path.join(directory, "__itera_build"), cache, { recursive: true });
              compiled = true;
            }
            checked++;
          } finally { rmSync(directory, { recursive: true, force: true }); }
        };
        try {
          const cases = [...exercise.tests.entries()];
          if (cases.length === 0) return;
          // El primer caso compila (TypeScript) y valida el conductor completo;
          // el resto reutiliza ese build en paralelo con otros proyectos.
          await runCase(cases[0]);
          await mapLimit(cases.slice(1), 2, runCase);
        } finally {
          rmSync(projectRoot, { recursive: true, force: true });
        }
      });
      assert.equal(checked, language === "python" ? 80 : 3);
    } finally { rmSync(root, { recursive: true, force: true }); }
  });
}
