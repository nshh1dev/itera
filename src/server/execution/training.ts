import "server-only";
import { after, NextResponse } from "next/server";
import type { z } from "zod";
import type { executionSchema } from "@/lib/validation";
import type { ExecutionResult, TestResult } from "@/lib/types";
import { minimumSubmissionBudgetMs } from "@/lib/execution-limits";
import { db } from "../db";
import { trainingContent } from "@/server/training/content";
import { reportOperationalFailure } from "../operational-failure";
import { availableRuntime, runCode } from "./piston";
import { judge, judgePrediction, judgeProgram } from "./judge";
import { expireInterruptedSubmissions, interrupted, executionBusy } from "./service";

export async function trainingResult(userId: string, sessionId?: string, attemptId?: string): Promise<ExecutionResult | null> {
  const attempt = await db.trainingAttempt.findFirst({
    where: { id: attemptId, sessionId, session: { userId } }, orderBy: { createdAt: "desc" },
    select: { id: true, createdAt: true, status: true, results: true, mode: true },
  });
  if (!attempt) return null;
  if (attempt.status === "RUNNING" && Date.now() - attempt.createdAt.getTime() >= minimumSubmissionBudgetMs) {
    await db.trainingAttempt.updateMany({ where: { id: attempt.id, status: "RUNNING" }, data: { status: "ERROR" } });
    return trainingResult(userId, sessionId, attempt.id);
  }
  const results = (attempt.results ?? []) as TestResult[];
  return {
    id: "training-" + attempt.id, status: attempt.status, mode: attempt.mode,
    results, totalCount: results.length, passedCount: results.filter(item => item.passed).length,
    message: attempt.status === "ERROR" ? interrupted.message : null,
  };
}

export async function startTrainingAttempt(userId: string, input: z.infer<typeof executionSchema>) {
  const { mode, idempotencyKey, prediction } = input;
  // En Predecir, code conserva la respuesta textual, nunca el programa que se ejecuta.
  const code = prediction ?? input.code;
  if (!code || input.diagnosticItemId || (mode !== "submit" && mode !== "examples")) {
    return NextResponse.json({ error: "El reto admite ejemplos y comprobaciones de Python." }, { status: 400 });
  }
  const sessionId = input.variantId.slice("training-".length);
  await expireInterruptedSubmissions();
  const result = await db.$transaction(async tx => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(742901)`;
    const session = await tx.trainingSession.findFirst({ where: { userId, id: sessionId } });
    const item = session && trainingContent(session);
    if (!session || !item) return { error: "Reto no disponible.", status: 404 };
    if ((item.approach?.mode === "Predecir") !== (prediction !== undefined)) {
      return { error: "Envía la respuesta que pide este reto.", status: 400 };
    }
    const existing = await tx.trainingAttempt.findFirst({ where: { sessionId, idempotencyKey } });
    if (existing) return existing.code === code && existing.mode === mode
      ? { id: existing.id, created: false } : { error: "Ese intento contiene otro envío.", status: 409 };
    if (!session.current) return { error: "Reto no disponible.", status: 404 };
    if (await executionBusy(tx, userId)) return { error: "Hay una evaluación en curso. Espera a que termine.", status: 429 };
    const attempt = await tx.trainingAttempt.create({ data: { sessionId, idempotencyKey, code, mode } });
    return { id: attempt.id, created: true };
  });
  if ("error" in result) return NextResponse.json({ error: result.error }, { status: result.status });
  if (result.created) after(() => evaluateTraining(result.id));
  return NextResponse.json({ id: "training-" + result.id }, { status: 202 });
}

async function evaluateTraining(id: string) {
  try {
    const attempt = await db.trainingAttempt.findUniqueOrThrow({ where: { id }, include: { session: true } });
    const item = trainingContent(attempt.session);
    if (!item) throw new Error("Versión de entrenamiento retirada.");
    const runtime = await availableRuntime("python");
    const predicting = item.approach?.mode === "Predecir";
    const source = predicting ? item.starter : attempt.code;
    const evaluate = item.runtimeMode === "PROGRAM" ? judgeProgram : judge;
    const results: TestResult[] = [];
    for (const [order, test] of item.tests.entries()) {
      if (attempt.mode === "examples" && !test.visible) continue;
      if (Date.now() - attempt.createdAt.getTime() >= minimumSubmissionBudgetMs) throw new Error("Intento caducado.");
      const output = await runCode("python", runtime, source, test.input, item.runtimeMode);
      results.push(predicting ? judgePrediction(output, { ...test, order }, attempt.code) : evaluate(output, { ...test, order }));
    }
    const passed = results.length > 0 && results.every(test => test.passed);
    await db.$transaction(async tx => {
      const saved = await tx.trainingAttempt.updateMany({
        where: { id, status: "RUNNING", createdAt: { gt: new Date(Date.now() - minimumSubmissionBudgetMs) } },
        data: { results, status: passed ? "PASSED" : "FAILED" },
      });
      if (saved.count && passed && attempt.mode === "submit") {
        await tx.trainingSession.updateMany({ where: { id: attempt.sessionId, solvedAt: null }, data: { solvedAt: new Date() } });
      }
    });
  } catch {
    reportOperationalFailure("execution.case", id);
    await db.trainingAttempt.updateMany({ where: { id, status: "RUNNING" }, data: { status: "ERROR" } });
  }
}
