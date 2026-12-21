"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/server/auth";
import { db } from "@/server/db";
import { Prisma } from "@/generated/prisma/client";
import type { Json, Language, RuntimeMode } from "@/lib/types";
import { availableRuntime, runCode } from "@/server/execution/piston";
import { judge, judgeProgram, judgeProject } from "@/server/execution/judge";
import { catalogRevision, catalogRevisionDecision, seedVersionContent } from "../../../prisma/editorial-revision";
import { editorialSchema as schema, publicationMetadataSchema } from "@/lib/editorial";
import { prerequisiteIssue } from "@/lib/curriculum";
import { availableLanguages as languages } from "@/lib/types";
import { checkConcept } from "@/server/execution/concepts";
import { editorialTestsIssue } from "@/lib/editorial-tests";
import { validateExpectedProjectFiles, validateProjectDefinition, validateProjectPersistence, validateProjectSolution } from "@/lib/project";
import { reportOperationalFailure } from "@/server/operational-failure";
import { editorialPayloadBytes, maximumEditorialPayloadBytes } from "@/lib/editorial-payload";
import { logicSlugs, logicMarker } from "../../../content/python/curriculum/python-logic-curriculum";
import { managedPythonSlug } from "@/lib/python-curriculum";

async function checkPrerequisites(slug: string, slugs: string[]) {
  if (!slugs.length) return;
  const entries = await db.exercise.findMany({
    where: { published: true, versions: { some: { published: true } } }, select: { slug: true, order: true },
  });
  return prerequisiteIssue(slug, slugs, entries);
}

export async function saveExercise(input: unknown) {
  const user = await requireAdmin();
  if (editorialPayloadBytes(input) > maximumEditorialPayloadBytes) return { error: "El contenido editorial supera el límite de 11 MiB." };
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues.map(issue=>`${issue.path.join(".")}: ${issue.message}`).slice(0,3).join(" · ") };
  const data = parsed.data;
  if (logicSlugs.includes(data.slug)) return { error: "Esta identidad pertenece a la edición de lógica." };
  try {
    const issue = await checkPrerequisites(data.slug, data.prerequisiteSlugs);
    if (issue) return { error: issue };
    await db.$transaction(async tx => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(742902)`;
      let exercise = await tx.exercise.findUnique({ where: { slug: data.slug }, include: { versions: { orderBy: { number:"desc" }, take:1 } } });
      if (!exercise) {
        const order = await tx.exercise.aggregate({ _max: { order:true } });
        exercise = await tx.exercise.create({ data: { slug:data.slug, category:data.category, order:(order._max.order ?? -1)+1, published:false }, include:{versions:true} });
      }
      const currentVariants = exercise.versions[0] ? await tx.exerciseVariant.findMany({ where: { versionId: exercise.versions[0].id }, select: { language: true } }) : [];
      if (managedPythonSlug(data.slug) && currentVariants.length === 1 && currentVariants[0].language === "python") throw new Error("La revisión exclusiva de Python requiere el flujo content:python.");
      const version = await tx.exerciseVersion.create({ data: {
        exerciseId:exercise.id, number:(exercise.versions[0]?.number ?? 0)+1, title:data.title, description:data.description,
        statement:data.statement, level:data.level, minutes:data.minutes, hints:data.hints, constraints:data.constraints,
        objective:data.objective, prerequisites:data.prerequisites,
        practiceGoals:data.practiceGoals, prerequisiteSlugs:data.prerequisiteSlugs, activityType:data.activityType,
        runtimeMode:data.runtimeMode, conceptRule:data.conceptRule,
        complexity:data.complexity, commonErrors:data.commonErrors,
         variants:{create:languages.map(language=>({language,...data[language],...(data.projects?.[language] ? {project:data.projects[language] as Prisma.InputJsonValue,solutionFiles:data.projectSolutions?.[language] as Prisma.InputJsonValue} : {}),tests:{create:data.tests.map((test,order)=>({input:test.input===null?Prisma.JsonNull:test.input,expected:test.expected===null?Prisma.JsonNull:test.expected,expectedFiles:test.expectedFiles as Prisma.InputJsonValue|undefined,expectedPersistence:test.expectedPersistence===undefined?undefined:test.expectedPersistence===null?Prisma.JsonNull:test.expectedPersistence as Prisma.InputJsonValue,visible:test.visible,explanation:test.explanation,order}))}}))},
      } });
      // La categoría pertenece a la identidad editorial; el contenido publicado sigue inmutable.
      if (!exercise.published) await tx.exercise.update({where:{id:exercise.id},data:{category:data.category}});
      await tx.auditLog.create({data:{userId:user.id,action:"exercise.version.created",resource:version.id}});
    });
    revalidatePath("/admin"); revalidatePath(`/admin/ejercicios/${data.slug}`);
    return {slug:data.slug};
  } catch { reportOperationalFailure("editorial.save"); return {error:"No pudimos guardar esta versión. Comprueba la conexión e inténtalo de nuevo."}; }
}

export async function publishExerciseVersion(versionId: string) {
  const user = await requireAdmin();
  if (!z.string().min(1).max(100).safeParse(versionId).success) return {error:"Versión inválida."};
  const version = await db.exerciseVersion.findUnique({where:{id:versionId},include:{exercise:true,variants:{include:{tests:{orderBy:{order:"asc"}}}}}});
  if (!version || version.variants.length !== languages.length || !languages.every(language => version.variants.some(variant => variant.language === language))) return {error:"Guarda una nueva versión de Python antes de publicar."};
  if (logicSlugs.includes(version.exercise.slug)) {
    return { error: "La edición de lógica requiere el flujo content:python." };
  }
  const metadata = publicationMetadataSchema.safeParse(version);
  if (!metadata.success || version.hints.length !== 3) return {error:"Completa el objetivo, los conceptos de práctica y las tres pistas, y revisa los conocimientos previos. Guarda una nueva versión antes de publicar."};
  try {
    const issue = await checkPrerequisites(version.exercise.slug, version.prerequisiteSlugs);
    if (issue) return { error: issue };
    for (const variant of version.variants) {
      const issue = editorialTestsIssue(variant.tests.map(test => ({ ...test, input: test.input as Json, expected: test.expected as Json })), version.runtimeMode);
      if (issue) return { error: `${variant.language}: ${issue}` };
      const fixed = version.runtimeMode === "PROGRAM" && variant.tests.every(test => test.input === "");
      if (version.conceptRule && (!fixed || version.activityType !== "GUIDED")) return {error:"La comprobación conceptual requiere una práctica guiada sin entrada."};
    }
    for (const variant of version.variants) {
      let project: ReturnType<typeof validateProjectDefinition> | undefined;
      let projectSolution: ReturnType<typeof validateProjectSolution> | undefined;
      try {
        if (variant.project) {
          project = validateProjectDefinition(variant.project);
          projectSolution = validateProjectSolution(project, variant.solutionFiles);
        } else if (variant.solutionFiles) return { error: `La solución de proyecto de ${variant.language} no tiene manifiesto.` };
      } catch (error) { return { error: `El proyecto de ${variant.language} no es válido: ${error instanceof Error ? error.message : "revisa sus archivos."}` }; }
      if (project && version.conceptRule) return { error: `Los proyectos ${variant.language} todavía no admiten reglas conceptuales basadas en un solo archivo.` };
      const runtime = await availableRuntime(variant.language as Language);
      const mode = version.runtimeMode as RuntimeMode;
      const evaluate = mode === "PROGRAM" ? judgeProgram : judge;
      let starterSolved = true;
      if (await checkConcept(variant.language as Language, variant.solution, version.conceptRule)) return {error:`La referencia de ${variant.language} no aplica el concepto solicitado.`};
      for (const test of variant.tests) {
        const expectedPersistence = project?.verifyPersistence ? test.expectedPersistence as unknown as Json : undefined;
        if (project) validateProjectPersistence(project, mode, test.input, expectedPersistence);
        const expectedFiles = project && test.expectedFiles ? validateExpectedProjectFiles(project, test.expectedFiles) : undefined;
        const entry = { ...test, input: test.input as Json, expected: test.expected as Json, expectedFiles, expectedPersistence };
        const output = await runCode(variant.language as Language,runtime,variant.solution,test.input as Json,mode,variant.typeContract,project ? { definition: project, files: projectSolution! } : undefined);
        const verdict = project ? judgeProject(output, entry, mode) : evaluate(output, entry);
        if (!verdict.passed) return {error:`La solución de referencia de ${variant.language} no supera el caso ${test.order+1}. Revisa el contenido y guarda una nueva versión.`};
        const starterOutput = await runCode(variant.language as Language, runtime, variant.starter, test.input as Json, mode, variant.typeContract, project ? { definition: project, files: project.files } : undefined);
        const initial = project ? judgeProject(starterOutput, { ...entry, visible: true }, mode) : evaluate(starterOutput, { ...entry, visible: true });
        if (initial.status === "runtime" || initial.status === "timeout" || (!project && initial.error)) return {error:`La plantilla de ${variant.language} falla en el caso ${test.order+1}. Debe ejecutarse ${mode === "PROGRAM" ? "sin errores" : "y devolver un valor JSON aunque aún no resuelva el problema"}.`};
        starterSolved &&= initial.passed;
      }
      if (starterSolved && version.conceptRule) starterSolved = !(await checkConcept(variant.language as Language, variant.starter, version.conceptRule));
      if (starterSolved !== (version.activityType === "OBSERVATION")) return {error: version.activityType === "OBSERVATION" ? `La plantilla de observación de ${variant.language} debe estar completa.` : `La plantilla de ${variant.language} ya resuelve todos los casos. Retira parte de la solución.`};
    }
    const published = await db.$transaction(async tx => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(742902)`;
      if (managedPythonSlug(version.exercise.slug) &&
          await tx.exercise.findFirst({ where: { slug: logicMarker, published: true }, select: { id: true } })) return false;
      await tx.exerciseVersion.update({where:{id:version.id},data:{published:true}});
      await tx.exercise.update({where:{id:version.exerciseId},data:{published:true}});
      await tx.auditLog.create({data:{userId:user.id,action:"exercise.version.published",resource:version.id}});
      return true;
    });
    if (!published) return { error: "Este ejercicio pertenece al catálogo anterior." };
    revalidatePath("/", "layout"); return {success:true};
  } catch { reportOperationalFailure("editorial.publish"); return {error:"No se pudo completar la validación. La versión sigue guardada."}; }
}

export async function hideExercise(id: string) {
  const user = await requireAdmin();
  if (!z.string().min(1).max(100).safeParse(id).success) return {error:"Ejercicio inválido."};
  const exercise = await db.exercise.findUnique({ where: { id }, select: { slug: true } });
  if (exercise && logicSlugs.includes(exercise.slug)) return { error: "La edición de lógica se retira como un conjunto." };
  await db.$transaction([db.exercise.update({where:{id},data:{published:false}}),db.auditLog.create({data:{userId:user.id,action:"exercise.hidden",resource:id}})]);
  revalidatePath("/", "layout"); return {success:true};
}

export async function prepareCatalogRevision(input: unknown) {
  const user = await requireAdmin();
  const parsed = z.object({ slug: z.string().min(1).max(100), versionId: z.string().min(1).max(100) }).safeParse(input);
  if (!parsed.success) return { error: "La solicitud de actualización no es válida." };
  const source = catalogRevision(parsed.data.slug);
  if (!source) return { error: "Este ejercicio no tiene una revisión didáctica del catálogo." };
  const content = seedVersionContent(source);
  const variant = (language: string) => content.variants.find(item => item.language === language)!;
  const validated = schema.safeParse({ ...source, python: variant("python"), tests: content.variants[0].tests.map(test => ({ ...test, ...(test.expectedPersistence === Prisma.JsonNull ? { expectedPersistence: null } : {}) })) });
  if (!validated.success) return { error: "La revisión del catálogo no supera la validación editorial. No se ha guardado nada." };
  const data = validated.data;
  try {
    const issue = await checkPrerequisites(data.slug, data.prerequisiteSlugs);
    if (issue) return { error: issue };
    const result = await db.$transaction(async tx => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(742902)`;
      const exercise = await tx.exercise.findUnique({ where: { slug: data.slug }, include: {
        versions: { orderBy: { number: "desc" }, take: 1, include: { variants: { include: { tests: true } } } },
      } });
      const current = exercise?.versions[0];
      if (!exercise || !current) return { error: "El ejercicio ya no está disponible." };
      if (current.variants.length === 1 && current.variants[0].language === "python") return { error: "Esta revisión exclusiva de Python se prepara con content:python, no con el importador compartido." };
      const decision = catalogRevisionDecision(current, content, parsed.data.versionId);
      if (decision === "unchanged") return { created: false, number: current.number };
      if (decision === "stale") return { error: "La versión cambió en otra pestaña. Recarga antes de preparar la actualización." };
      if (decision === "draft") return { error: "Ya existe un borrador editorial distinto. Revísalo antes de importar otra versión; no hemos modificado nada." };
      const version = await tx.exerciseVersion.create({ data: {
        exerciseId: exercise.id, number: current.number + 1, published: false,
        title: data.title, description: data.description, statement: data.statement, constraints: data.constraints,
        hints: data.hints, level: data.level, minutes: data.minutes,
        objective: data.objective, prerequisites: data.prerequisites,
        practiceGoals: data.practiceGoals, prerequisiteSlugs: data.prerequisiteSlugs, activityType: data.activityType,
        runtimeMode: data.runtimeMode, conceptRule: data.conceptRule,
        complexity: data.complexity, commonErrors: data.commonErrors,
        variants: { create: languages.map(language => ({
          language, ...data[language], ...(data.projects?.[language] ? { project: data.projects[language] as Prisma.InputJsonValue, solutionFiles: data.projectSolutions?.[language] as Prisma.InputJsonValue } : {}), tests: { create: data.tests.map((test, order) => ({
            order, visible: test.visible, explanation: test.explanation, input: test.input === null ? Prisma.JsonNull : test.input, expected: test.expected === null ? Prisma.JsonNull : test.expected, expectedFiles: test.expectedFiles as Prisma.InputJsonValue|undefined, expectedPersistence: test.expectedPersistence === undefined ? undefined : test.expectedPersistence === null ? Prisma.JsonNull : test.expectedPersistence as Prisma.InputJsonValue,
          })) },
        })) },
      } });
      await tx.auditLog.create({ data: { userId: user.id, action: "exercise.version.imported", resource: version.id } });
      return { created: true, number: version.number };
    });
    if ("error" in result) return result;
    if (result.created) {
      revalidatePath("/admin");
      revalidatePath(`/admin/ejercicios/${data.slug}`);
    }
    return result;
  } catch {
    reportOperationalFailure("editorial.prepare");
    return { error: "No pudimos preparar el borrador. Las versiones anteriores no se han modificado." };
  }
}
