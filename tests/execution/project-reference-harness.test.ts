import test from "node:test";
import assert from "node:assert/strict";
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import ts from "typescript";
import { projects as runnerProjects } from "../support/runner-projects";
import { projectExecutionFiles } from "../../src/server/execution/harness";
import { judgeProject } from "../../src/server/execution/judge";
import { validateProjectDefinition, validateProjectSolution } from "../../src/lib/project";
import { runProcess } from "../support/processes";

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

// Los proyectos de Python se ejecutan en la auditoría C10–C12. Para los otros
// lenguajes solo usamos referencias sintéticas, nunca código de alumnos.
for (const language of ["javascript", "typescript"] as const) {
  test(`el conductor de proyectos ${language} evalúa referencias y artefactos`, async () => {
    const reference = runnerProjects[language];
    const project = validateProjectDefinition({ ...reference.definition, files: reference.files });
    const solution = validateProjectSolution(project, reference.files);
    const files = projectExecutionFiles(language, solution, project, "FUNCTION", reference.contract);
    const root = mkdtempSync(path.join(tmpdir(), "itera-references-"));
    try {
      writeFileSync(path.join(root, "package.json"), '{"type":"commonjs"}');
      const typeRoots = path.join(root, "types");
      mkdirSync(typeRoots);
      for (const [order, value] of [0, 3, -2].entries()) {
        const cwd = path.join(root, String(order));
        mkdirSync(cwd);
        for (const file of files) writeFileSync(path.join(cwd, file.name), file.content);
        let entrypoint = files[0].name;
        if (language === "typescript") {
          entrypoint = "__itera_runner.js";
          if (order > 0) cpSync(path.join(root, "0", "__itera_build"), path.join(cwd, "__itera_build"), { recursive: true });
          writeFileSync(path.join(cwd, entrypoint), typescriptDriver(files[0].content, typeRoots, order === 0));
        }
        const run = await runProcess(process.execPath, [entrypoint], {
          cwd, input: JSON.stringify({ value }), timeout: 20000, maxBuffer: 512 * 1024,
        });
        assert.ifError(run.error);
        const expected = value * 2 + 1;
        const result = judgeProject({ stdout: run.stdout, stderr: run.stderr, signal: run.signal, code: run.status }, {
          input: { value }, expected, visible: true, order,
          expectedFiles: [{ path: "result.json", content: JSON.stringify({ result: expected }) }],
        }, "FUNCTION");
        assert.equal(result.passed, true, `${language}, caso ${order + 1}: ${JSON.stringify(result)}`);
      }
    } finally { rmSync(root, { recursive: true, force: true, maxRetries: 3 }); }
  });
}
