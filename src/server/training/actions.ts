"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { z } from "zod";
import type { Prisma } from "@/generated/prisma/client";
import { draftSchema } from "@/lib/validation";
import { trainingVariant } from "@/lib/training";
import { trainingBank } from "../../../content/python/training/python-training-expansion";
import { requireUser } from "@/server/auth";
import { db } from "@/server/db";
import { currentTraining, trainingContent, trainingEdition, trainingOptions } from "./content";

export async function openTraining(origin: string | null) {
  const { id } = await requireUser();
  const session = await db.trainingSession.findFirst({ where: currentTraining(id) });
  const params = new URLSearchParams();
  if (origin && typeof origin === "string") params.set("origen", origin);
  if (session?.solvedAt) params.set("sortear", "1");
  redirect("/entrenamiento" + (params.size ? "?" + params : ""));
}

async function lockCurrent(tx: Prisma.TransactionClient, userId: string) {
  // El selector y el historial comparten el mismo bloqueo por cuenta.
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(742902, hashtext(${userId}))`;
  const current = await tx.trainingSession.findFirst({ where: currentTraining(userId), select: { id: true } });
  return current?.id ?? null;
}

async function startFresh(tx: Prisma.TransactionClient, userId: string, item: NonNullable<ReturnType<typeof trainingContent>>, favorite = false) {
  const review = await tx.trainingSession.findFirst({
    where: { userId, edition: trainingEdition, challengeId: item.id, version: item.version }, select: { id: true },
  });
  await tx.trainingSession.updateMany({ where: { userId, current: true }, data: { current: null } });
  await tx.trainingSession.create({ data: {
    userId, challengeId: item.id, version: item.version, edition: trainingEdition,
    challengeTitle: item.title, challengeSkill: item.skill, favorite,
    code: item.approach?.mode === "Predecir" ? "" : item.starter, current: true, review: !!review,
  } });
}

// La vista previa nunca sustituye el reto actual. Al confirmar, comprobar
// de nuevo cuenta, edición, versión y la sesión que vio la pestaña.
export async function acceptTraining(input: unknown) {
  const { id: userId } = await requireUser();
  const { source, ref, favorite } = z.object({
    source: z.object({ userId: z.string(), current: z.string().nullable() }),
    ref: z.object({ challengeId: z.string().max(100), version: z.number().int().positive() }),
    favorite: z.boolean(),
  }).parse(input);
  if (source.userId !== userId) return false;
  const item = (await trainingOptions()).find(entry => entry.id === ref.challengeId && entry.version === ref.version);
  if (!item) return false;
  return db.$transaction(async tx => {
    if (await lockCurrent(tx, userId) !== source.current) return false;
    await startFresh(tx, userId, item, favorite);
    return true;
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

export async function rememberTraining(id: string) {
  const { id: userId } = await requireUser();
  await db.trainingSession.updateMany({
    where: { ...currentTraining(userId), id: z.string().min(1).max(100).parse(id) },
    data: { openedAt: new Date() },
  });
}

export async function reopenTraining(source: { current: string | null; favorites: boolean; page: number; journal?: boolean },
  id: string, action: "resume" | "retry" | "variant") {
  const { id: userId } = await requireUser();
  const { current, favorites, page, journal } = z.object({
    current: z.string().nullable(), favorites: z.boolean(), page: z.number().int().positive(),
    journal: z.boolean().optional(),
  }).parse(source);
  const choice = z.enum(["resume", "retry", "variant"]).parse(action);
  const opened = await db.$transaction(async tx => {
    if (await lockCurrent(tx, userId) !== current) return false;
    const session = await tx.trainingSession.findFirst({
      where: { userId, edition: trainingEdition, id: z.string().min(1).parse(id) },
      select: { challengeId: true, version: true, current: true },
    });
    const item = session && trainingBank.find(entry => entry.id === session.challengeId && entry.version === session.version);
    if (!item) return false;
    if (choice === "resume") {
      if (!session.current) {
        await tx.trainingSession.updateMany({ where: { userId, current: true }, data: { current: null } });
        await tx.trainingSession.update({ where: { id, userId }, data: { current: true } });
      }
    } else {
      const target = choice === "variant" ? trainingVariant(trainingBank, item) : item;
      if (!target) return false;
      await startFresh(tx, userId, target);
    }
    return true;
  });
  if (!opened) redirect("/progreso/entrenamiento?aviso=cambio");
  if (journal) redirect(`/entrenamiento?origen=cuaderno&pagina=${page}`);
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
