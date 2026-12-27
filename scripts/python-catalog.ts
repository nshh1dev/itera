import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { editions } from "../content/python/exercises/python-logic-edition";
import { validateMaterials } from "../prisma/python-material";
import { inspectPythonTransition, requireReviewed } from "../prisma/python-transition";
import { activateLogicEdition, logicSnapshot, prepareLogicEdition, previewLogicEdition } from "../prisma/python-logic-install";
import { availableRuntime, runCode } from "../src/server/execution/piston";
import { checkConcept } from "../src/server/execution/concepts";
import { judge, judgeProgram, judgeProject } from "../src/server/execution/judge";
import { validateProjectDefinition, validateProjectSolution, validateExpectedProjectFiles, validateProjectPersistence } from "../src/lib/project";
import type { Json } from "../src/lib/types";

async function main() {
  const args = process.argv.slice(2);
  const allowArchive = args[0] === "--logic";
  if (allowArchive) args.shift();
  if (args.length > 1 || args.some(arg => !["--preview", "--prepare", "--apply"].includes(arg))) throw new Error("Uso: npm run content:python -- [--logic] [--preview | --prepare | --apply]");
  const { release: logicRelease, sources: logicSources } = editions.at(-1)!;
  validateMaterials(editions);
  const sourceCheck = inspectPythonTransition(logicRelease, logicSources, [], editions.slice(0, -1));
  if (args[0] !== "--preview") requireReviewed(sourceCheck);
  console.log(`${logicRelease.id}: ${logicSources.length} actividades en ${logicRelease.modules.length} módulos.`);
  if (!args.length) { console.log("Vista previa sin conexión a base de datos ni escrituras. --prepare crea borradores; --apply valida en Piston y activa el lote Python."); return; }
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
  try {
    if (args[0] === "--preview") {
      const { checked } = await db.$transaction(async tx => {
        await tx.$executeRaw`SET TRANSACTION READ ONLY`;
        return previewLogicEdition(tx);
      }, { isolationLevel: "RepeatableRead", timeout: 30000 });
      const { changes, legacy } = checked;
      console.log(`Origen: ${checked.editionId ?? (legacy?.published ? "histórica de 224" : "sin edición")}. Destino: ${logicRelease.id}.`);
      console.table(changes.paths.map(row => ({ ruta: row.path, antes: row.before, después: row.after, mantienenAprobado: row.retained })));
      for (const [label, slugs] of [
        ["Altas pendientes", changes.added], ["Revisiones", changes.revised], ["Cambios de orden o módulo", changes.moved],
        ["Módulos nuevos o modificados", changes.modules],
        ["Módulos retirados", changes.retiredModules], ["Retiradas al archivo", changes.retired],
        ["Conservan las soluciones aprobadas", changes.retained], ["Dependencias", changes.dependencies],
        ["Borradores por preparar", checked.missing], ["Conflictos", changes.conflicts],
      ] as const) console.log(`${label} (${slugs.length}): ${slugs.join(", ")}`);
      if (changes.conflicts.length) process.exitCode = 1;
      return;
    }
    const runtime = args[0] === "--apply" ? await availableRuntime("python") : undefined;
    const created = await prepareLogicEdition(db);
    console.log(`${created} borradores creados.`);
    if (!runtime) return;
    const edition = await logicSnapshot(db);
    if (edition.checked.legacy?.published && !allowArchive) {
      throw new Error("El recorrido anterior sigue publicado. Para archivarlo, revisa el respaldo y usa --logic --apply explícitamente.");
    }
    for (const entry of edition.snapshot) {
      const version = entry.version;
      const variant = version.variants[0];
      const project = variant.project ? validateProjectDefinition(variant.project) : undefined;
      const files = project ? validateProjectSolution(project, variant.solutionFiles) : undefined;
      const alternative = project && variant.alternative ? validateProjectSolution(project, variant.alternativeFiles) : undefined;
      let solved = true;
      if (await checkConcept("python", variant.solution, version.conceptRule)) throw new Error(`${entry.slug}: concepto de referencia inválido.`);
      if (variant.alternative && await checkConcept("python", variant.alternative, version.conceptRule)) throw new Error(`${entry.slug}: concepto de alternativa inválido.`);
      for (const test of variant.tests) {
        const expectedPersistence = project?.verifyPersistence ? test.expectedPersistence as Json : undefined;
        if (project) validateProjectPersistence(project, version.runtimeMode, test.input, expectedPersistence);
        const fixture = { ...test, visible: true, input: test.input as Json, expected: test.expected as Json, expectedPersistence,
          expectedFiles: project && test.expectedFiles ? validateExpectedProjectFiles(project, test.expectedFiles) : undefined };
        const evaluate = project ? (result: Awaited<ReturnType<typeof runCode>>) => judgeProject(result, fixture, version.runtimeMode)
          : version.runtimeMode === "PROGRAM" ? (result: Awaited<ReturnType<typeof runCode>>) => judgeProgram(result, fixture) : (result: Awaited<ReturnType<typeof runCode>>) => judge(result, fixture);
        const output = evaluate(await runCode("python", runtime, variant.solution, fixture.input, version.runtimeMode, "", project ? { definition: project, files: files! } : undefined));
        if (!output.passed) throw new Error(`${entry.slug}: referencia inválida en caso ${test.order + 1} (${output.status}).`);
        if (variant.alternative) {
          const other = evaluate(await runCode("python", runtime, variant.alternative, fixture.input, version.runtimeMode, "", project ? { definition: project, files: alternative! } : undefined));
          if (!other.passed) throw new Error(`${entry.slug}: estrategia alternativa inválida.`);
        }
        const initial = evaluate(await runCode("python", runtime, variant.starter, fixture.input, version.runtimeMode, "", project ? { definition: project, files: project.files } : undefined));
        if (["runtime", "timeout", "assertion"].includes(initial.status) || (!project && initial.error)) throw new Error(`${entry.slug}: plantilla no ejecutable en caso ${test.order + 1}.`);
        solved &&= initial.passed;
      }
      if (solved && version.conceptRule) solved = !(await checkConcept("python", variant.starter, version.conceptRule));
      if (solved) throw new Error(`${entry.slug}: la plantilla ya resuelve todos los casos.`);
      console.log(`Validado en Piston Python: ${entry.slug}`);
    }
    await activateLogicEdition(db, edition.checked);
    console.log("Recorrido Python activado atómicamente. Se conservan el historial y las rutas existentes.");
  } finally { await db.$disconnect(); }
}
main().catch(error => { console.error(error instanceof Error ? error.message : "No se pudo completar el catálogo Python."); process.exitCode = 1; });
