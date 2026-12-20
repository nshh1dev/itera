"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { draftSchema } from "@/lib/validation";
import { chooseChallenge, practiceOutcome } from "@/lib/training";
import { requireUser } from "./auth";
import { db } from "./db";
import { currentTraining, trainingContent, trainingEdition, trainingOptions } from "./training";

export async function openTraining(origin: string | null) {
  const { id } = await requireUser();
  const session = await db.trainingSession.findFirst({ where: currentTraining(id) });
  if (!session || session.solvedAt || !trainingContent(session)) {
    const result = await nextTraining(session?.id ?? null, "auto");
    if (result.error) redirect("/inicio");
  }
  redirect(origin && typeof origin === "string" ? "/entrenamiento?origen=" + encodeURIComponent(origin) : "/entrenamiento");
}

export async function nextTraining(previous: string | null, adjustment: string) {
  const { id: userId } = await requireUser();
  const direction = z.enum(["auto", "easier", "harder"]).parse(adjustment);
  const options = await trainingOptions(userId);
  return db.$transaction(async tx => {
    // Dos clics sobre la misma instancia solo pueden reemplazarla una vez.
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(742902, hashtext(${userId}))`;
    const current = await tx.trainingSession.findFirst({ where: currentTraining(userId) });
    if ((current?.id ?? null) !== previous) return { error: "El reto cambió. Recarga para recuperar el actual." };
    const history = await tx.trainingSession.findMany({
      where: { userId, edition: trainingEdition }, orderBy: [{ createdAt: "desc" }, { id: "desc" }], take: 16,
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
    const review = await tx.trainingSession.findFirst({
      where: { userId, edition: trainingEdition, challengeId: item.id }, select: { id: true },
    });
    await tx.trainingSession.updateMany({ where: { userId, current: true }, data: { current: null } });
    await tx.trainingSession.create({ data: {
      userId, challengeId: item.id, version: item.version, edition: trainingEdition,
      code: item.approach?.mode === "Predecir" ? "" : item.starter, current: true, review: !!review,
    } });
    return { error: "" };
  });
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

export async function trainingSolution(id: string) {
  const { id: userId } = await requireUser();
  const session = await db.trainingSession.findFirst({ where: { ...currentTraining(userId), id: z.string().parse(id) } });
  const item = session && trainingContent(session);
  if (!item) return null;
  await db.trainingSession.updateMany({
    where: { ...currentTraining(userId), id: session.id, solvedAt: null }, data: { solutionUsed: true },
  });
  const code = item.approach?.mode === "Predecir" ? String(item.tests[0].expected) : item.solution;
  return { code, explanation: item.explanation, question: item.exitQuestion };
}
