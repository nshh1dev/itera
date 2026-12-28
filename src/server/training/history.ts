import "server-only";
import { trainingSkills } from "@/lib/training-skills";
import { trainingVariant } from "@/lib/training";
import { db } from "@/server/db";
import { checked, checkedSql, completedSql } from "@/server/progress/checks";
import { reviewPriority } from "@/lib/reviews";
import { executionFeedback } from "@/lib/execution-feedback";
import type { TestResult } from "@/lib/types";
import { currentTraining, trainingContent, trainingEdition } from "./content";
import { trainingArchive, trainingBank } from "../../../content/python/training/python-training-expansion";

const pageSize = 10;

function historicalMetadata(session: { challengeId: string; version: number }) {
  return trainingArchive.find(item => item.id === session.challengeId && item.version === session.version);
}

type Reference = { challengeId: string; version: number; edition: string; challengeTitle: string | null };

export function trainingTitle(session: Reference) {
  return session.challengeTitle ?? historicalMetadata(session)?.title ?? trainingContent(session)?.title ?? "Reto retirado";
}

export async function trainingOverview(userId: string) {
  type Totals = { solved: number; skipped: number; pending: number; current: string | null; challengeId: string | null; version: number | null };
  const [[totals], review] = await Promise.all([db.$queryRaw<Totals[]>`
    SELECT COUNT(*) FILTER (WHERE "solvedAt" IS NOT NULL)::int AS solved,
      COUNT(*) FILTER (WHERE "solvedAt" IS NULL AND "current" IS NOT TRUE)::int AS skipped,
      COUNT(*) FILTER (WHERE "solvedAt" IS NULL AND "current")::int AS pending,
      MAX(id) FILTER (WHERE "current") AS "current",
      MAX("challengeId") FILTER (WHERE "current") AS "challengeId",
      MAX(version) FILTER (WHERE "current") AS version
    FROM "TrainingSession" WHERE "userId" = ${userId} AND edition = ${trainingEdition}`, trainingReview(userId)]);
  const { challengeId, version, ...counts } = totals;
  const resumable = counts.pending && challengeId && version
    ? trainingContent({ challengeId, version, edition: trainingEdition })?.title : undefined;
  return { ...counts, review, resumable };
}

async function trainingReview(userId: string) {
  // Primero elegir la práctica más reciente de cada variante, incluso si
  // está pendiente. Así no se propone repetir un reto que ya se retomó.
  type Candidate = Reference & { id: string; solutionUsed: boolean | null; checks: number; last: Date };
  const rows = await db.$queryRaw<Candidate[]>`
    WITH recent AS (
      SELECT DISTINCT ON ("challengeId", version) id, "challengeId", version, edition, "challengeTitle", "solvedAt", "solutionUsed"
      FROM "TrainingSession" WHERE "userId" = ${userId} AND edition = ${trainingEdition}
      ORDER BY "challengeId", version, COALESCE("openedAt", "createdAt") DESC, id DESC
    )
    SELECT s.*, x.checks, GREATEST(s."solvedAt", x.last) AS last
    FROM recent s CROSS JOIN LATERAL (
      SELECT COUNT(*) FILTER (WHERE ${checkedSql})::int AS checks, MAX(a."createdAt") AS last
      FROM "TrainingAttempt" a WHERE a."sessionId" = s.id AND ${completedSql}
    ) x WHERE s."solvedAt" IS NOT NULL`;
  const now = Date.now();
  return rows.flatMap(row => {
    const item = trainingContent(row);
    const proposal = reviewPriority(Math.floor((now - row.last.getTime()) / 86400000), !!row.solutionUsed, row.checks >= 3);
    return item && proposal ? [{ ...proposal, id: row.id, title: item.title }] : [];
  }).sort((a, b) => b.priority - a.priority)[0];
}

export async function trainingTimeline(userId: string, offset: number, limit: number) {
  type Row = Reference & { id: string; date: Date; solvedAt: Date | null; review: boolean; checks: number };
  const rows = await db.$queryRaw<Row[]>`
    SELECT s.id, s."challengeTitle", s."challengeId", s.version, s.edition, s."solvedAt", s.review,
      COALESCE(s."openedAt", s."createdAt") AS date,
      (SELECT COUNT(*)::int FROM "TrainingAttempt" a WHERE a."sessionId" = s.id AND ${checkedSql}) AS checks
    FROM "TrainingSession" s WHERE s."userId" = ${userId} AND s.edition = ${trainingEdition}
    ORDER BY date DESC, s.id DESC OFFSET ${offset} LIMIT ${limit}`;
  return rows.map(row => ({
    mode: "training" as const, id: row.id, title: trainingTitle(row), date: row.date.toISOString(),
    available: !!trainingContent(row), review: row.review, solved: !!row.solvedAt, checks: row.checks,
  }));
}

export type PracticeFilter = { id: string } | { challengeId: string; version: number };

export async function trainingHistory(userId: string, favorites: boolean, requestedPage: number, filter?: PracticeFilter) {
  const where = { ...filter, userId, edition: trainingEdition, ...(favorites && { favorite: true }) };
  const [current, count] = await Promise.all([
    db.trainingSession.findFirst({ where: currentTraining(userId), select: { id: true } }),
    db.trainingSession.count({ where }),
  ]);
  const pages = Math.max(1, Math.ceil(count / pageSize));
  const page = Math.min(pages, Math.max(1, requestedPage));
  const sessions = await db.trainingSession.findMany({
    where, orderBy: [{ createdAt: "desc" }, { id: "desc" }], skip: (page - 1) * pageSize, take: pageSize,
    select: {
      id: true, challengeId: true, version: true, edition: true, favorite: true, review: true,
      challengeTitle: true, challengeSkill: true,
      createdAt: true, solvedAt: true, solutionUsed: true,
      _count: { select: { attempts: { where: checked } } },
    },
  });
  const entries = sessions.map(session => {
    const item = trainingContent(session);
    const metadata = historicalMetadata(session) ?? item;
    const available = item !== undefined;
    return {
      id: session.id, favorite: session.favorite, review: session.review, createdAt: session.createdAt,
      solved: !!session.solvedAt, assisted: session.solutionUsed, checks: session._count.attempts,
      title: trainingTitle(session),
      skill: trainingSkills[session.challengeSkill ?? metadata?.skill ?? ""],
      available, variant: available ? trainingVariant(trainingBank, item)?.title : undefined,
    };
  });
  return { entries, current: current?.id ?? null, page, pages };
}

export async function trainingWork(userId: string, id: string, page = 1) {
  const session = await db.trainingSession.findFirst({
    where: { id, userId, edition: trainingEdition },
    select: {
      code: true,
      attempts: {
        where: { mode: "submit", status: "PASSED" },
        orderBy: [{ createdAt: "desc" }, { id: "desc" }], take: 1, select: { code: true },
      },
    },
  });
  if (!session) return null;
  const attempts = await db.trainingAttempt.findMany({
    where: { sessionId: id, session: { userId, edition: trainingEdition } },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }], take: pageSize + 1, skip: (page - 1) * pageSize,
    select: { id: true, createdAt: true, status: true, mode: true, code: true, results: true },
  });
  // Conservar solo el recuento y una orientación sobre el primer error
  // visible. Ningún dato de las pruebas viaja al historial del navegador.
  const entries = attempts.slice(0, pageSize).map(({ results, ...attempt }) => {
    const tests = Array.isArray(results) ? results as TestResult[] : [];
    const failure = tests.find(test => test.visible && !test.passed);
    const tip = failure && (failure.status === "runtime" || failure.status === "timeout")
      ? executionFeedback(failure.status, failure.error) : undefined;
    return { ...attempt, total: tests.length, passed: tests.filter(test => test.passed).length, tip };
  });
  return { code: session.code, passed: session.attempts[0]?.code, attempts: entries, more: attempts.length > pageSize };
}

export async function trainingSummary(userId: string) {
  // Un reintento suma una comprobación. Solo el primer acierto de la sesión
  // cuenta para el desglose por consulta de solución.
  type Row = {
    challengeId: string; version: number; title: string | null; skill: string | null;
    sessions: number; passed: number; failed: number; assisted: number; independent: number; unknown: number; last: Date;
    favorites: number;
  };
  const rows = await db.$queryRaw<Row[]>`
    SELECT s."challengeId", s.version, MAX(s."challengeTitle") AS title, MAX(s."challengeSkill") AS skill,
      COUNT(DISTINCT s.id)::int AS sessions, MAX(a."createdAt") AS last,
      COUNT(DISTINCT s.id) FILTER (WHERE s.favorite)::int AS favorites,
      COUNT(*) FILTER (WHERE a.status = 'PASSED')::int AS passed,
      COUNT(*) FILTER (WHERE a.status = 'FAILED')::int AS failed,
      COUNT(DISTINCT s.id) FILTER (WHERE a.status = 'PASSED' AND s."solutionUsed")::int AS assisted,
      COUNT(DISTINCT s.id) FILTER (WHERE a.status = 'PASSED' AND NOT s."solutionUsed")::int AS independent,
      COUNT(DISTINCT s.id) FILTER (WHERE a.status = 'PASSED' AND s."solutionUsed" IS NULL)::int AS unknown
    FROM "TrainingSession" s JOIN "TrainingAttempt" a ON a."sessionId" = s.id
    WHERE s."userId" = ${userId} AND s.edition = ${trainingEdition}
      AND ${checkedSql}
    GROUP BY s."challengeId", s.version
    ORDER BY last DESC, s."challengeId", s.version`;
  const groups = new Map<string, Row[]>();
  for (const row of rows) {
    const item = historicalMetadata(row) ?? trainingContent({ ...row, edition: trainingEdition });
    const skill = row.skill ?? item?.skill ?? "";
    const group = groups.get(skill) ?? [];
    group.push({ ...row, title: row.title ?? item?.title ?? "Reto retirado" });
    groups.set(skill, group);
  }
  return Array.from(groups, ([skill, contexts]) => {
    const sum = (key: "sessions" | "passed" | "failed" | "assisted" | "independent" | "unknown") =>
      contexts.reduce((total, row) => total + row[key], 0);
    return {
      id: skill, skill: trainingSkills[skill] ?? "Habilidad sin registrar", contexts,
      sessions: sum("sessions"), passed: sum("passed"), failed: sum("failed"),
      assisted: sum("assisted"), independent: sum("independent"), unknown: sum("unknown"),
    };
  });
}
