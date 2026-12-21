import "server-only";
import { db } from "@/server/db";

export async function getAdminStatistics() {
  const since = new Date(Date.now() - 7 * 86400_000);
  const [users, enabled, exercises, published, submissions, completed, failed, examples, drafts, completions, recentlyActive, recent] = await Promise.all([
    db.user.count(),
    db.user.count({ where: { disabledAt: null } }),
    db.exercise.count(),
    db.exercise.count({ where: { published: true, versions: { some: { published: true } } } }),
    db.submission.count({ where: { diagnosticItemId: null, variant: { language: "python" } } }),
    db.submission.count({ where: { diagnosticItemId: null, variant: { language: "python" }, mode: "submit", status: "PASSED" } }),
    db.submission.count({ where: { diagnosticItemId: null, variant: { language: "python" }, mode: "submit", status: "FAILED" } }),
    db.submission.count({ where: { diagnosticItemId: null, variant: { language: "python" }, mode: "examples" } }),
    db.draft.count({ where: { variant: { language: "python" } } }),
    db.progress.count({ where: { language: "python", firstPassedAt: { not: null } } }),
    db.user.count({ where: { OR: [{ submissions: { some: { diagnosticItemId: null, variant: { language: "python" }, createdAt: { gte: since } } } }, { drafts: { some: { variant: { language: "python" }, updatedAt: { gte: since } } } }, { practiceContexts: { some: { language: "python", visitedAt: { gte: since } } } }] } }),
    db.submission.findMany({ where: { diagnosticItemId: null, variant: { language: "python" } }, orderBy: [{ createdAt: "desc" }, { id: "desc" }], take: 10, select: { id: true, createdAt: true, mode: true, status: true, user: { select: { id: true, name: true } }, variant: { select: { language: true, version: { select: { title: true } } } } } }),
  ]);
  return { users, enabled, disabled: users - enabled, exercises, published, submissions, completed, failed, examples, drafts, completions, recentlyActive, recent };
}
