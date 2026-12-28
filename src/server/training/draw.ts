"use server";

import { z } from "zod";
import { drawChallenge, matchesFilters, modes, topics } from "@/lib/training";
import { levels } from "@/lib/types";
import { db } from "@/server/db";
import { requireUser } from "@/server/auth";
import { currentTraining, trainingContent, trainingEdition, trainingOptions } from "./content";

const reference = z.object({ challengeId: z.string().min(1).max(100), version: z.number().int().positive() });
const request = z.object({
  source: z.object({ userId: z.string(), current: z.string().max(100).nullable() }),
  filters: z.object({
    level: z.enum(["", ...levels]), family: z.string().refine(key => !key || Object.hasOwn(topics, key)),
    mode: z.enum(["", ...modes]),
  }),
  proposals: z.array(reference).max(3),
  adjustment: z.enum(["auto", "easier", "harder"]),
});

export async function proposeTraining(input: unknown) {
  const { id: userId } = await requireUser();
  const { source, filters, proposals, adjustment } = request.parse(input);
  if (source.userId !== userId) return null;
  const [bank, session, history] = await Promise.all([
    trainingOptions(),
    db.trainingSession.findFirst({
      where: currentTraining(userId), select: { id: true, edition: true, challengeId: true, version: true },
    }),
    db.trainingSession.groupBy({
      by: ["challengeId", "version"], where: { userId, edition: trainingEdition },
      orderBy: [{ _max: { createdAt: "desc" } }, { challengeId: "asc" }],
    }),
  ]);
  if ((session?.id ?? null) !== source.current) return null;
  const current = session ? trainingContent(session) : undefined;
  const { item, count, contexts, review } = drawChallenge(bank, filters, current, history, proposals, adjustment);
  const canRedraw = bank.some(other => other !== item && other !== current && matchesFilters(other, filters));
  return {
    count, contexts, canRedraw, review, repeat: !!item && item.id === current?.id,
    item: item && {
      ref: { challengeId: item.id, version: item.version },
      title: item.title, level: item.level, family: item.family, mode: item.approach?.mode ?? "Resolver",
      task: item.task, variant: "baseId" in item,
    },
  };
}

export async function previewConcepts(input: unknown) {
  await requireUser();
  const { challengeId, version } = reference.parse(input);
  const item = (await trainingOptions()).find(entry => entry.id === challengeId && entry.version === version);
  if (!item) return [];
  const { editions } = await import("../../../content/python/exercises/python-logic-edition");
  const { bankConcepts } = await import("../../../prisma/python-material");
  return bankConcepts(editions[0], item);
}
