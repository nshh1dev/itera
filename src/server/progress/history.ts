import "server-only";
import { db } from "@/server/db";
import type { ExerciseCard, Language } from "@/lib/types";
import { historyWindow, timelinePage } from "@/lib/timeline";
import { trainingOverview, trainingTimeline, trainingTitle } from "@/server/training/history";
import { trainingEdition } from "@/server/training/content";
import { checkedSql, completed } from "./checks";

// El navegador escoge las cuatro semanas según su calendario local.
export async function getJournalActivity(userId: string, language: Language) {
  const createdAt = { gte: new Date(Date.now() - 30 * 86400000) };
  const [activity, training] = await Promise.all([db.submission.findMany({
    where: {
      userId, diagnosticItemId: null, ...completed, createdAt,
      variant: { language, version: { exercise: { published: true } } },
    },
    select: { createdAt: true, mode: true, status: true, variant: { select: { version: { select: { exercise: { select: { slug: true } } } } } } },
    orderBy: { createdAt: "desc" },
  }), db.trainingAttempt.findMany({
    where: { session: { userId, edition: trainingEdition }, ...completed, createdAt },
    select: { createdAt: true, mode: true, status: true, sessionId: true, session: {
      select: { challengeId: true, version: true, edition: true, challengeTitle: true },
    } },
    orderBy: { createdAt: "desc" },
  })]);
  const routes = activity.map(item => ({
    at: item.createdAt.toISOString(), slug: item.variant.version.exercise.slug,
    passed: item.mode === "submit" && item.status === "PASSED",
  }));
  const practices = training.map(item => ({
    at: item.createdAt.toISOString(), slug: item.sessionId, title: trainingTitle(item.session),
    passed: item.mode === "submit" && item.status === "PASSED",
  }));
  return { routes, practices };
}

type Latest = {
  exerciseId: string; mode: string; status: string; createdAt: Date;
  count: number; passed: number; failed: number;
};

function lastResult({ mode, status }: Latest) {
  const label = mode === "submit" ? "Comprobación" : mode === "custom" ? "Caso personal" : mode === "tests" ? "Pruebas propias" : "Ejemplos";
  const result = status === "PASSED" ? "pruebas superadas" : status === "FAILED" ? "pruebas no superadas" : status === "RUNNING" ? "en evaluación" : "evaluación interrumpida";
  return `${label}: ${result}`;
}

type Visit = { exerciseId: string; visitedAt: Date; pathSlug: string | null };

export async function getHistoryGroups(userId: string, language: Language, catalog: ExerciseCard[], contexts: Visit[], requested: number) {
  // Contar todas las versiones de una misma identidad. El código y el
  // contenido de las pruebas no intervienen en el resumen.
  const [latest, training] = await Promise.all([db.$queryRaw<Latest[]>`
    SELECT DISTINCT ON (v."exerciseId") v."exerciseId", a.mode, a.status, a."createdAt",
      (COUNT(*) OVER exercise)::int AS count,
      (COUNT(*) FILTER (WHERE ${checkedSql} AND a.status = 'PASSED') OVER exercise)::int AS passed,
      (COUNT(*) FILTER (WHERE ${checkedSql} AND a.status = 'FAILED') OVER exercise)::int AS failed
    FROM "Submission" a JOIN "ExerciseVariant" x ON x.id = a."variantId"
    JOIN "ExerciseVersion" v ON v.id = x."versionId"
    JOIN "Exercise" e ON e.id = v."exerciseId"
    WHERE a."userId" = ${userId} AND a."diagnosticItemId" IS NULL AND x.language = ${language} AND e.published
    WINDOW exercise AS (PARTITION BY v."exerciseId")
    ORDER BY v."exerciseId", a."createdAt" DESC, a.id DESC`, trainingOverview(userId)]);
  const checks = new Map(latest.map(row => [row.exerciseId, row]));
  const visits = new Map(contexts.map(visit => [visit.exerciseId, visit]));
  const routes = catalog.flatMap(exercise => {
    const attempt = checks.get(exercise.id);
    const visit = visits.get(exercise.id);
    const date = visit?.visitedAt.toISOString() ?? exercise.lastActivityAt ?? attempt?.createdAt.toISOString();
    if (!date) return [];
    return [{
      mode: "route" as const, exercise, date, pathSlug: visit?.pathSlug ?? undefined,
      summary: attempt && { count: attempt.count, date: attempt.createdAt.toISOString(), lastResult: lastResult(attempt) },
    }];
  });
  const total = training.solved + training.pending + training.skipped;
  const window = historyWindow(routes.length, total, requested);
  const practices = total ? await trainingTimeline(userId, window.offset, window.limit) : [];
  return { entries: timelinePage([...routes, ...practices], window), page: window.page, pages: window.pages, training, checks };
}
