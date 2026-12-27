import "server-only";
import { trainingSkills } from "@/lib/training-skills";
import { trainingVariant } from "@/lib/training";
import { db } from "@/server/db";
import { currentTraining, trainingContent, trainingEdition, trainingOptions } from "./content";
import { trainingArchive } from "../../../content/python/training/python-training-expansion";

const pageSize = 10;

function historicalMetadata(session: { challengeId: string; version: number }) {
  return trainingArchive.find(item => item.id === session.challengeId && item.version === session.version);
}

export async function trainingHistory(userId: string, favorites: boolean, requestedPage: number) {
  const where = { userId, edition: trainingEdition, ...(favorites && { favorite: true }) };
  const [options, current, count] = await Promise.all([
    trainingOptions(userId),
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
      _count: { select: { attempts: { where: { mode: "submit", status: { in: ["PASSED", "FAILED"] } } } } },
    },
  });
  const entries = sessions.map(session => {
    const item = trainingContent(session);
    const metadata = historicalMetadata(session) ?? item;
    const available = item !== undefined && options.includes(item);
    return {
      id: session.id, favorite: session.favorite, review: session.review, createdAt: session.createdAt,
      solved: !!session.solvedAt, assisted: session.solutionUsed, checks: session._count.attempts,
      title: session.challengeTitle ?? metadata?.title ?? "Reto retirado",
      skill: trainingSkills[session.challengeSkill ?? metadata?.skill ?? ""],
      available, variant: available ? trainingVariant(options, item)?.title : undefined,
    };
  });
  return { entries, current: current?.id ?? null, page, pages };
}

export async function trainingWork(userId: string, id: string) {
  return db.trainingSession.findFirst({
    where: { id, userId, edition: trainingEdition },
    select: {
      code: true,
      attempts: {
        where: { mode: "submit", status: "PASSED" },
        orderBy: [{ createdAt: "desc" }, { id: "desc" }], take: 1, select: { code: true },
      },
    },
  });
}

export async function trainingSummary(userId: string) {
  // Agrupar en PostgreSQL evita traer todo el historial y permite fechar la
  // última comprobación incluso al retomar un borrador antiguo.
  const rows = await db.$queryRaw<{ challengeId: string; version: number; title: string | null; skill: string | null; sessions: number; last: Date }[]>`
    SELECT s."challengeId", s.version, MAX(s."challengeTitle") AS title, MAX(s."challengeSkill") AS skill,
      COUNT(DISTINCT s.id)::int AS sessions, MAX(a."createdAt") AS last
    FROM "TrainingSession" s JOIN "TrainingAttempt" a ON a."sessionId" = s.id
    WHERE s."userId" = ${userId} AND s.edition = ${trainingEdition}
      AND a.mode = 'submit' AND a.status IN ('PASSED', 'FAILED')
    GROUP BY s."challengeId", s.version
    ORDER BY last DESC, s."challengeId", s.version`;
  const groups = new Map<string, { title: string; sessions: number; last: Date }[]>();
  for (const row of rows) {
    const item = historicalMetadata(row) ?? trainingContent({ ...row, edition: trainingEdition });
    const skill = row.skill ?? item?.skill;
    if (!skill) continue;
    const group = groups.get(skill) ?? [];
    group.push({ title: row.title ?? item?.title ?? "Reto retirado", sessions: row.sessions, last: row.last });
    groups.set(skill, group);
  }
  return Array.from(groups, ([skill, contexts]) => ({ skill: trainingSkills[skill], contexts }));
}
