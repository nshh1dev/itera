"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { z } from "zod";
import type { Prisma } from "@/generated/prisma/client";
import { draftSchema } from "@/lib/validation";
import { chooseChallenge, practiceOutcome, trainingVariant } from "@/lib/training";
import { requireUser } from "@/server/auth";
import { db } from "@/server/db";
import { currentTraining, trainingContent, trainingEdition, trainingOptions } from "./content";

export async function openTraining(origin: string | null) {
  const { id } = await requireUser();
  const session = await db.trainingSession.findFirst({ where: currentTraining(id) });
  if (!session || session.solvedAt || !trainingContent(session)) {
    const result = await nextTraining(session?.id ?? null, "auto");
    if (result.error) redirect("/inicio");
  }
  redirect(origin && typeof origin === "string" ? "/entrenamiento?origen=" + encodeURIComponent(origin) : "/entrenamiento");
}

async function lockCurrent(tx: Prisma.TransactionClient, userId: string) {
  // El selector y el historial comparten el mismo bloqueo por cuenta.
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(742902, hashtext(${userId}))`;
  const current = await tx.trainingSession.findFirst({ where: currentTraining(userId), select: { id: true } });
  return current?.id ?? null;
}

async function startFresh(tx: Prisma.TransactionClient, userId: string, item: NonNullable<ReturnType<typeof trainingContent>>) {
  const review = await tx.trainingSession.findFirst({
    where: { userId, edition: trainingEdition, challengeId: item.id }, select: { id: true },
  });
  await tx.trainingSession.updateMany({ where: { userId, current: true }, data: { current: null } });
  await tx.trainingSession.create({ data: {
    userId, challengeId: item.id, version: item.version, edition: trainingEdition,
    challengeTitle: item.title, challengeSkill: item.skill,
    code: item.approach?.mode === "Predecir" ? "" : item.starter, current: true, review: !!review,
  } });
}

export async function nextTraining(previous: string | null, adjustment: string) {
  const { id: userId } = await requireUser();
  const direction = z.enum(["auto", "easier", "harder"]).parse(adjustment);
  const options = await trainingOptions(userId);
  return db.$transaction(async tx => {
    if (await lockCurrent(tx, userId) !== previous) return { error: "El reto cambió. Recarga para recuperar el actual." };
    const history = await tx.trainingSession.findMany({
      where: { userId, edition: trainingEdition },
      // Al retomar, la dificultad se ajusta desde el reto abierto, aunque sea antiguo.
      orderBy: [{ current: { sort: "desc", nulls: "last" } }, { createdAt: "desc" }, { id: "desc" }], take: 16,
      select: {
        challengeId: true, version: true, solvedAt: true, solutionUsed: true, review: true,
        attempts: {
          where: { mode: "submit", status: { in: ["PASSED", "FAILED"] } },
          orderBy: { createdAt: "asc" }, take: 1, select: { status: true },
        },
      },
    });
    const practice = history.map(session => {
      const { challengeId, version } = session;
      const item = options.find(entry => entry.id === challengeId && entry.version === version);
      return { challengeId, version, outcome: practiceOutcome(session, item?.approach?.mode === "Predecir") };
    });
    const item = chooseChallenge(options, practice, direction);
    if (!item) return { error: "No hay otro reto compatible en esa dificultad. Prueba «Otro reto» o continúa la ruta." };
    await startFresh(tx, userId, item);
    return { error: "" };
  });
}

export async function setTrainingFavorite(id: string, favorite: boolean) {
  const { id: userId } = await requireUser();
  await db.trainingSession.updateMany({
    where: { userId, edition: trainingEdition, id: z.string().min(1).parse(id) },
    data: { favorite: z.boolean().parse(favorite) },
  });
  refresh();
}

export async function reopenTraining(source: { current: string | null; favorites: boolean; page: number },
  id: string, action: "resume" | "retry" | "variant") {
  const { id: userId } = await requireUser();
  const { current, favorites, page } = z.object({
    current: z.string().nullable(), favorites: z.boolean(), page: z.number().int().positive(),
  }).parse(source);
  const choice = z.enum(["resume", "retry", "variant"]).parse(action);
  const options = await trainingOptions(userId);
  const opened = await db.$transaction(async tx => {
    if (await lockCurrent(tx, userId) !== current) return false;
    const session = await tx.trainingSession.findFirst({
      where: { userId, edition: trainingEdition, id: z.string().min(1).parse(id) },
      select: { challengeId: true, version: true, current: true },
    });
    const item = session && options.find(entry => entry.id === session.challengeId && entry.version === session.version);
    if (!item) return false;
    if (choice === "resume") {
      if (!session.current) {
        await tx.trainingSession.updateMany({ where: { userId, current: true }, data: { current: null } });
        await tx.trainingSession.update({ where: { id, userId }, data: { current: true } });
      }
    } else {
      const target = choice === "variant" ? trainingVariant(options, item) : item;
      if (!target) return false;
      await startFresh(tx, userId, target);
    }
    return true;
  });
  if (!opened) redirect("/progreso/entrenamiento?aviso=cambio");
  redirect(`/entrenamiento?origen=historial&vista=${favorites ? "favoritos" : "historial"}&pagina=${page}`);
}

export async function saveTraining(input: unknown) {
  const { id: userId } = await requireUser();
  const { variantId, revision, code } = draftSchema.parse(input);
  if (code === undefined) return null;
  const saved = await db.trainingSession.updateMany({
    where: { ...currentTraining(userId), id: variantId, revision },
    data: { code, revision: { increment: 1 } },
  });
  return saved.count ? revision + 1 : null;
}

async function currentMaterial(id: string) {
  const { id: userId } = await requireUser();
  const session = await db.trainingSession.findFirst({ where: { ...currentTraining(userId), id: z.string().min(1).max(100).parse(id) },
    select: { challengeId: true, version: true, edition: true } });
  return session && trainingContent(session);
}

export async function trainingReasoning(id: string) {
  const item = await currentMaterial(id);
  // En estas dos modalidades la explicación de la solución contiene la respuesta.
  if (!item || item.approach?.mode === "Predecir" || item.approach?.mode === "Buscar un contraejemplo") return null;
  return item.explanation;
}

export async function trainingConcepts(id: string) {
  const item = await currentMaterial(id);
  if (!item) return [];
  const { editions } = await import("../../../content/python/exercises/python-logic-edition");
  const { bankConcepts } = await import("../../../prisma/python-material");
  return bankConcepts(editions[0], item);
}

export async function trainingSolution(id: string, strategy: "reference" | "alternative" = "reference") {
  const { id: userId } = await requireUser();
  const session = await db.trainingSession.findFirst({ where: { ...currentTraining(userId), id: z.string().parse(id) } });
  const item = session && trainingContent(session);
  if (!item) return null;
  const alternative = strategy === "alternative";
  if (alternative && (item.approach?.mode === "Predecir" || item.alternative.trim() === item.solution.trim())) return null;
  await db.trainingSession.updateMany({
    where: { ...currentTraining(userId), id: session.id, solvedAt: null }, data: { solutionUsed: true },
  });
  const code = item.approach?.mode === "Predecir" ? String(item.tests[0].expected) : alternative ? item.alternative : item.solution;
  return { code, explanation: item.explanation, question: item.exitQuestion };
}
