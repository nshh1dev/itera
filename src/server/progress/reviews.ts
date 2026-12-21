import "server-only";
import { db } from "@/server/db";
import type { ExerciseCard, Language } from "@/lib/types";
import { suggestedReviews } from "@/lib/reviews";

export async function getReviewActivity(userId: string, language: Language) {
  const [records, help] = await Promise.all([
    db.progress.findMany({ where: { userId, language, firstPassedAt: { not: null } },
      select: { exerciseId: true, attempts: true, lastAttemptAt: true } }),
    db.helpUsage.findMany({ where: { userId, language }, select: { exerciseId: true } }),
  ]);
  return { records, assisted: new Set(help.map(row => row.exerciseId)) };
}

export function getReviews(catalog: ExerciseCard[], { records, assisted }: Awaited<ReturnType<typeof getReviewActivity>>) {
  return {
    helped: catalog.filter(item => item.solved && assisted.has(item.id)).length,
    reviews: suggestedReviews(catalog, records, assisted, Date.now()),
  };
}
