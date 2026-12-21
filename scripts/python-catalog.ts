import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { pythonCatalog, validatePythonCatalog } from "../content/legacy/python/python-content";
import { preparePythonCatalog, pythonSnapshot, activatePythonCatalog } from "../prisma/python-install";
import { logicRelease, logicSources } from "../content/python/exercises/python-logic-edition";
import { inspectPythonTransition } from "../prisma/python-transition";
import { activateLogicEdition, logicSnapshot, prepareLogicEdition } from "../prisma/python-logic-install";
import { availableRuntime, runCode } from "../src/server/execution/piston";
import { checkConcept } from "../src/server/execution/concepts";
import { judge, judgeProgram, judgeProject } from "../src/server/execution/judge";
import { validateProjectDefinition, validateProjectSolution, validateExpectedProjectFiles, validateProjectPersistence } from "../src/lib/project";
import type { Json } from "../src/lib/types";

async function main() {
  const args = process.argv.slice(2);
  const editionFlag = args[0] === "--logic" || args[0] === "--legacy" ? args.shift() : undefined;
  const logic = editionFlag !== "--legacy";
  if (args.length > 1 || args.some(arg => !["--prepare", "--apply"].includes(arg))) throw new Error("Uso: npm run content:python -- [--logic | --legacy] [--prepare | --apply]");
  if (logic) {
    inspectPythonTransition(logicRelease, logicSources, []);
    console.log(`${logicRelease.id}: ${logicSources.length} actividades en ${logicRelease.modules.length} módulos.`);
  } else {
    validatePythonCatalog();
    console.log(`Python: ${pythonCatalog.length} actividades; ${pythonCatalog.filter(entry => !entry.baseline).length} nuevas.`);
  }
  if (!args.length) { console.log("Vista previa sin conexión a base de datos ni escrituras. --prepare crea borradores; --apply valida en Piston y activa el lote Python."); return; }
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
  try {
    const runtime = args[0] === "--apply" ? await availableRuntime("python") : undefined;
    const created = logic ? await prepareLogicEdition(db) : await preparePythonCatalog(db);
    console.log(`${created} borradores creados.`);
    if (!runtime) return;
    const edition = logic ? await logicSnapshot(db) : { snapshot: await pythonSnapshot(db) };
    if ("checked" in edition && edition.checked.legacy?.published && editionFlag !== "--logic") {
      throw new Error("El recorrido anterior sigue publicado. Para archivarlo, revisa el respaldo y usa --logic --apply explícitamente.");
    }
    for (const entry of edition.snapshot) {
      const version = entry.version;
      const variant = version.variants[0];
      const project = variant.project ? validateProjectDefinition(variant.project) : undefined;
      const files = project ? validateProjectSolution(project, variant.solutionFiles) : undefined;
      let solved = true;
      if (await checkConcept("python", variant.solution, version.conceptRule)) throw new Error(`${entry.slug}: concepto de referencia inválido.`);
      for (const test of variant.tests) {
        const expectedPersistence = project?.verifyPersistence ? test.expectedPersistence as Json : undefined;
        if (project) validateProjectPersistence(project, version.runtimeMode, test.input, expectedPersistence);
        const fixture = { ...test, visible: true, input: test.input as Json, expected: test.expected as Json, expectedPersistence,
          expectedFiles: project && test.expectedFiles ? validateExpectedProjectFiles(project, test.expectedFiles) : undefined };
        const evaluate = project ? (result: Awaited<ReturnType<typeof runCode>>) => judgeProject(result, fixture, version.runtimeMode)
          : version.runtimeMode === "PROGRAM" ? (result: Awaited<ReturnType<typeof runCode>>) => judgeProgram(result, fixture) : (result: Awaited<ReturnType<typeof runCode>>) => judge(result, fixture);
        const output = evaluate(await runCode("python", runtime, variant.solution, fixture.input, version.runtimeMode, "", project ? { definition: project, files: files! } : undefined));
        if (!output.passed) throw new Error(`${entry.slug}: referencia inválida en caso ${test.order + 1} (${output.status}).`);
        const initial = evaluate(await runCode("python", runtime, variant.starter, fixture.input, version.runtimeMode, "", project ? { definition: project, files: project.files } : undefined));
        if (["runtime", "timeout", "assertion"].includes(initial.status) || (!project && initial.error)) throw new Error(`${entry.slug}: plantilla no ejecutable en caso ${test.order + 1}.`);
        solved &&= initial.passed;
      }
      if (solved && version.conceptRule) solved = !(await checkConcept("python", variant.starter, version.conceptRule));
      if (solved) throw new Error(`${entry.slug}: la plantilla ya resuelve todos los casos.`);
      console.log(`Validado en Piston Python: ${entry.slug}`);
    }
    if ("checked" in edition) await activateLogicEdition(db, edition.checked);
    else await activatePythonCatalog(db, edition.snapshot);
    console.log("Recorrido Python activado atómicamente. Se conservan el historial y las rutas existentes.");
  } finally { await db.$disconnect(); }
}
main().catch(error => { console.error(error instanceof Error ? error.message : "No se pudo completar el catálogo Python."); process.exitCode = 1; });
