import "server-only";
import { savedPracticeCase } from "@/lib/practice-case";
import { db } from "@/server/db";
import type { Prisma } from "@/generated/prisma/client";
import { judge, judgeOwnTests, judgeProgram, judgeProject } from "./judge";
import { availableRuntime, runCode, RunnerUnavailable } from "./piston";
import type { Json, Language, RuntimeMode, TestResult } from "@/lib/types";
import { checkConcept } from "./concepts";
import { minimumSubmissionBudgetMs, submissionBudgetMs } from "@/lib/execution-limits";
import { reportOperationalFailure, type OperationalPhase } from "@/server/operational-failure";
import { validateExpectedProjectFiles, validateProjectDefinition, validateProjectPersistence, validateProjectSnapshot } from "@/lib/project";

export const interrupted = { status: "ERROR" as const, message: "La evaluación se interrumpió. No cuenta como un resultado incorrecto; puedes volver a intentarlo." };

// Ambas modalidades reservan bajo el mismo bloqueo, antes de llamar a Piston.
export async function executionBusy(tx: Prisma.TransactionClient, userId: string) {
  const active = await tx.submission.count({ where: { status: "RUNNING" } });
  const training = await tx.trainingAttempt.findMany({
    where: { status: "RUNNING", createdAt: { gt: new Date(Date.now() - minimumSubmissionBudgetMs) } },
    select: { session: { select: { userId: true } } },
  });
  return active + training.length >= 4 || training.some(row => row.session.userId === userId) ||
    await tx.submission.count({ where: { userId, status: "RUNNING" } }) > 0;
}

export async function evaluateSubmission(id: string) {
  const submission = await db.submission.findUnique({ where: { id }, include: { variant: { include: { tests: { orderBy: { order: "asc" } }, version: { select: { exerciseId: true, runtimeMode: true, conceptRule: true } } } } } }).catch(error => {
    reportOperationalFailure("execution.load", id);
    throw error;
  });
  if (!submission || submission.status !== "RUNNING") return;
  const { variant } = submission;
  const mode = variant.version.runtimeMode as RuntimeMode;
  const verifyPersistence = !!(variant.project && typeof variant.project === "object" && !Array.isArray(variant.project) && (variant.project as { verifyPersistence?: unknown }).verifyPersistence === true);
  let project: ReturnType<typeof validateProjectDefinition> | undefined;
  let projectFiles: ReturnType<typeof validateProjectSnapshot> | undefined;
  const budget = submissionBudgetMs({ language: variant.language, totalCount: submission.totalCount, mode: submission.mode, conceptRule: variant.version.conceptRule, verifyPersistence });
  const deadline = submission.createdAt.getTime() + budget;
  let phase: OperationalPhase = "execution.state";
  async function expireOwn() {
    phase = "execution.state";
    await db.submission.updateMany({ where: { id, status: "RUNNING", createdAt: { lte: new Date(Date.now() - budget) } }, data: { ...interrupted, finishedAt: new Date() } });
  }
  async function canContinue() {
    phase = "execution.state";
    if (Date.now() >= deadline) { await expireOwn(); return false; }
    const running = await db.submission.findFirst({ where: { id, status: "RUNNING" }, select: { id: true } });
    if (!running) return false;
    if (Date.now() >= deadline) { await expireOwn(); return false; }
    return true;
  }
  try {
    if (!await canContinue()) return;
    project = variant.project ? validateProjectDefinition(variant.project) : undefined;
    projectFiles = project && submission.files ? validateProjectSnapshot(project, submission.files) : undefined;
    if ((project && !projectFiles) || (!project && submission.files)) throw new Error("La instantánea del proyecto no es válida.");
    phase = "execution.runtime";
    const runtime = await availableRuntime(variant.language as Language);
    const custom = submission.mode === "custom" ? savedPracticeCase(submission.results) : null;
    if (submission.mode === "custom" && (!custom || project || submission.diagnosticItemId)) throw new Error("Caso personal inválido.");
    const tests = custom ? [{ ...custom, visible: true, order: 0 }] : submission.mode === "tests"
      ? [{ order: 0, input: "" as Json, expected: "El archivo de pruebas termina correctamente" as Json, visible: true }]
      : variant.tests.filter(test => submission.mode === "submit" || test.visible);
    if (!tests.length) throw new RunnerUnavailable("Este ejercicio todavía no tiene pruebas configuradas.");
    if (submission.mode === "tests" && (!project || !project.testEntrypoint)) throw new RunnerUnavailable("Este proyecto no tiene pruebas propias disponibles.");
    const results: TestResult[] = [];
    for (const test of tests) {
      // Un trabajo en vuelo conserva su límite de Piston; no lanzar el siguiente
      // caso si la reconciliación ya finalizó o caducó este intento.
      if (!await canContinue()) return;
      phase = "execution.case";
      const storedPersistence = "expectedPersistence" in test ? test.expectedPersistence : undefined;
      const expectedPersistence = project?.verifyPersistence ? storedPersistence as unknown as Json : undefined;
      if (project && submission.mode !== "tests") validateProjectPersistence(project, mode, test.input, expectedPersistence);
      const expectedFiles = project && "expectedFiles" in test && test.expectedFiles ? validateExpectedProjectFiles(project, test.expectedFiles) : undefined;
      const output = await runCode(variant.language as Language, runtime, submission.code, test.input as Json, mode, variant.typeContract, project ? { definition: project, files: projectFiles!, ...(submission.mode === "tests" ? { purpose: "tests" as const } : {}) } : undefined);
      const entry = { ...test, input: test.input as Json, expected: test.expected as Json, expectedFiles, expectedPersistence };
      results.push(submission.mode === "tests" ? judgeOwnTests(output) : project ? judgeProject(output, entry, mode) : mode === "PROGRAM" ? judgeProgram(output, entry) : judge(output, entry));
    }
    const passedCount = results.filter(r => r.passed).length;
    if (!await canContinue()) return;
    phase = "execution.concept";
    const conceptMessage = passedCount === tests.length && submission.mode === "submit" && !project ? await checkConcept(variant.language as Language, submission.code, variant.version.conceptRule) : null;
    const passed = passedCount === tests.length && !conceptMessage;
    if (!await canContinue()) return;
    phase = "execution.finalize";
    const completed = await db.$transaction(async tx => {
      const finalized = await tx.submission.updateMany({ where: { id, status: "RUNNING", createdAt: { gt: new Date(Date.now() - budget) } }, data: { status: passed ? "PASSED" : "FAILED", passedCount, totalCount: tests.length, results, message: submission.mode === "tests" ? "El resultado solo describe el cierre del archivo de pruebas; no certifica su cobertura ni concede progreso." : conceptMessage, finishedAt: new Date() } });
      if (!finalized.count) return false;
      if (submission.mode !== "submit" || submission.diagnosticItemId) return true;
      const key = { userId: submission.userId, exerciseId: variant.version.exerciseId, language: variant.language };
      await tx.progress.upsert({ where: { userId_exerciseId_language: key },
        create: { ...key, attempts: 1, firstPassedAt: passed ? new Date() : null },
        update: { attempts: { increment: 1 }, lastAttemptAt: new Date() },
      });
      if (passed) await tx.progress.updateMany({ where: { ...key, firstPassedAt: null }, data: { firstPassedAt: new Date() } });
      return true;
    });
    if (!completed) await expireOwn();
  } catch {
    reportOperationalFailure(phase, id);
    await db.submission.updateMany({ where: { id, status: "RUNNING" }, data: { ...interrupted, finishedAt: new Date() } }).catch(persistenceError => {
      reportOperationalFailure("execution.error.persist", id);
      throw persistenceError;
    });
  }
}

export async function expireInterruptedSubmissions() {
  try {
    const now = Date.now();
    const candidates = await db.submission.findMany({ where: { status: "RUNNING", createdAt: { lte: new Date(now - minimumSubmissionBudgetMs) } }, select: { id: true, createdAt: true, totalCount: true, mode: true, variant: { select: { language: true, project: true, version: { select: { conceptRule: true } } } } } });
    const expired = candidates.filter(candidate => {
      const project = candidate.variant.project;
      const verifyPersistence = !!(project && typeof project === "object" && !Array.isArray(project) && (project as { verifyPersistence?: unknown }).verifyPersistence === true);
      return now >= candidate.createdAt.getTime() + submissionBudgetMs({ language: candidate.variant.language, totalCount: candidate.totalCount, mode: candidate.mode, conceptRule: candidate.variant.version.conceptRule, verifyPersistence });
    });
    if (expired.length) await db.submission.updateMany({ where: { id: { in: expired.map(candidate => candidate.id) }, status: "RUNNING" }, data: { ...interrupted, finishedAt: new Date() } });
  } catch (error) {
    reportOperationalFailure("execution.reconcile");
    throw error;
  }
}
