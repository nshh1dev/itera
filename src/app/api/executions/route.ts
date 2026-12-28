import { after, NextResponse } from "next/server";
import { isDeepStrictEqual } from "node:util";
import { savedPracticeCase } from "@/lib/practice-case";
import { currentUser } from "@/server/auth";
import { db } from "@/server/db";
import { executionSchema } from "@/lib/validation";
import { reportOperationalFailure } from "@/server/operational-failure";
import { availableRuntime } from "@/server/execution/piston";
import { evaluateSubmission, expireInterruptedSubmissions, executionBusy } from "@/server/execution/service";
import { startTrainingAttempt } from "@/server/execution/training";
import { readLimitedJson, RequestBodyTooLarge } from "@/lib/request-body";
import { maximumExecutionBodyBytes } from "@/lib/execution-limits";
import { sameSubmissionFiles } from "@/lib/project-request";
import { validateProjectDefinition, validateProjectSnapshot } from "@/lib/project";
import { Prisma } from "@/generated/prisma/client";

export const runtime = "nodejs";

export async function POST(request: Request) {
  // Las cookies no bastan: los endpoints de mutación también comprueban el origen.
  const origin = request.headers.get("origin");
  if (!origin || !["http://localhost:3000", "http://127.0.0.1:3000"].includes(origin)) return NextResponse.json({ error: "Origen no permitido." }, { status: 403 });
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Inicia sesión para ejecutar y guardar tu progreso." }, { status: 401 });
  const expectedUserId = request.headers.get("X-Itera-Account");
  if (expectedUserId !== null && expectedUserId !== user.id) {
    return NextResponse.json({ error: "Tu sesión cambió. Vuelve a entrar en tu cuenta." }, { status: 401 });
  }
  let body;
  try { body = await readLimitedJson(request, maximumExecutionBodyBytes); }
  catch (error) {
    if (error instanceof RequestBodyTooLarge) return NextResponse.json({ error: "El cuerpo de la solicitud es demasiado grande." }, { status: 413 });
    return NextResponse.json({ error: "Solicitud inválida." }, { status: 400 });
  }
  const parsed = executionSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Revisa el código o los archivos del proyecto y vuelve a intentarlo." }, { status: 400 });
  const input = parsed.data;
  if (input.variantId.startsWith("training-")) return startTrainingAttempt(user.id, input);
  const existing = await db.submission.findUnique({ where: { userId_idempotencyKey: { userId: user.id, idempotencyKey: input.idempotencyKey } }, select: { id: true, variantId: true, results: true, code: true, files: true, mode: true, diagnosticItemId: true } });
  if (existing) {
    if ((input.custom && !isDeepStrictEqual(savedPracticeCase(existing.results), input.custom)) || existing.variantId !== input.variantId || existing.code !== (input.code ?? "") || !sameSubmissionFiles(existing.files, input.files) || existing.mode !== input.mode || existing.diagnosticItemId !== (input.diagnosticItemId ?? null)) return NextResponse.json({ error: "No pudimos registrar este intento. Vuelve a enviar tu código." }, { status: 409 });
    return NextResponse.json({ id: existing.id }, { status: 202 });
  }
  const diagnosticWhere = { id: input.diagnosticItemId, variantId: input.variantId, diagnostic: { userId: user.id, finishedAt: null } };
  if (input.diagnosticItemId && !await db.diagnosticItem.findFirst({ where: diagnosticWhere })) return NextResponse.json({ error: "Diagnóstico no disponible." }, { status: 404 });
  const variant = await db.exerciseVariant.findFirst({ where: { id: input.variantId, version: { published: true, exercise: { published: true } } }, select: { id: true, language: true, project: true, version: { select: { runtimeMode: true } }, tests: { select: { visible: true } } } });
  if (variant?.language !== "python") return NextResponse.json({ error: "Ejercicio no disponible." }, { status: 404 });
  if (input.custom && (variant.project || (variant.version.runtimeMode === "PROGRAM" &&
    (typeof input.custom.input !== "string" || typeof input.custom.expected !== "string")))) {
    return NextResponse.json({ error: "Revisa el formato del caso personal." }, { status: 400 });
  }
  let projectFiles: ReturnType<typeof validateProjectSnapshot> | undefined;
  try {
    if (input.mode === "tests" && (input.diagnosticItemId || !variant.project)) return NextResponse.json({ error: "Las pruebas propias solo están disponibles en proyectos publicados." }, { status: 400 });
    if (variant.project) {
      if (!input.files) return NextResponse.json({ error: "Este ejercicio requiere el proyecto completo." }, { status: 400 });
      projectFiles = validateProjectSnapshot(validateProjectDefinition(variant.project), input.files);
      if (input.mode === "tests" && !validateProjectDefinition(variant.project).testEntrypoint) return NextResponse.json({ error: "Este proyecto no tiene un archivo de pruebas propias." }, { status: 400 });
    } else if (input.files || !input.code) return NextResponse.json({ error: "Este ejercicio requiere código de un archivo." }, { status: 400 });
  } catch { return NextResponse.json({ error: "Los archivos no coinciden con la versión actual del proyecto. Revisa los archivos antes de volver a intentarlo." }, { status: 400 }); }
  try { await availableRuntime(variant.language); }
  catch {
    reportOperationalFailure("execution.runtime");
    return NextResponse.json({ error: "No pudimos iniciar la evaluación. Inténtalo de nuevo en unos momentos." }, { status: 503 });
  }
  await expireInterruptedSubmissions();
  const result = await db.$transaction(async tx => {
    // Un bloqueo corto serializa las reservas. Nunca se mantiene durante la ejecución.
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(742901)`;
    const duplicate = await tx.submission.findUnique({ where: { userId_idempotencyKey: { userId: user.id, idempotencyKey: input.idempotencyKey } } });
     if (duplicate) return (!input.custom || isDeepStrictEqual(savedPracticeCase(duplicate.results), input.custom)) && duplicate.code === (input.code ?? "") && sameSubmissionFiles(duplicate.files, input.files) && duplicate.variantId === input.variantId && duplicate.mode === input.mode && duplicate.diagnosticItemId === (input.diagnosticItemId ?? null) ? { id: duplicate.id, created: false } : { error: "No pudimos registrar este intento. Vuelve a enviar tu código." };
    if (input.diagnosticItemId && !await tx.diagnosticItem.findFirst({ where: diagnosticWhere })) return { error: "El diagnóstico ya terminó. Vuelve a Aprendizaje." };
    if (await executionBusy(tx, user.id)) return { error: "Ya hay una evaluación en curso. Espera a que termine antes de iniciar otra." };
    const submission = await tx.submission.create({ data: { variantId: input.variantId, code: input.code ?? "", ...(projectFiles ? { files: projectFiles as Prisma.InputJsonValue } : {}), mode: input.mode, idempotencyKey: input.idempotencyKey, ...(input.diagnosticItemId ? { diagnosticItemId: input.diagnosticItemId } : {}), userId: user.id, ...(input.custom ? { results: [input.custom] } : {}), totalCount: input.mode === "tests" || input.custom ? 1 : variant.tests.filter(t => input.mode === "submit" || t.visible).length } });
    return { id: submission.id, created: true };
  });
  if ("error" in result) return NextResponse.json({ error: result.error }, { status: 429 });
  if (result.created) after(() => evaluateSubmission(result.id));
  return NextResponse.json({ id: result.id }, { status: 202 });
}
