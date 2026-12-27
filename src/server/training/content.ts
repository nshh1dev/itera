import "server-only";
import { trainingBank } from "../../../content/python/training/python-training-expansion";
import { eligibleChallenges } from "@/lib/training";
import { getExerciseIndex } from "@/server/catalog";
import { db } from "@/server/db";

// Identificador histórico del banco. Una nueva estructura de Rutas no cambia
// el espacio de nombres de las sesiones ni el par (challengeId, version).
export const trainingEdition = "logica-python-v1";
export const currentTraining = (userId: string) => ({ userId, current: true, edition: trainingEdition });

export async function trainingOptions(userId: string, catalog?: { slug: string; solved: boolean }[]) {
  return eligibleChallenges(trainingBank, catalog ?? await getExerciseIndex("python", userId));
}

export function trainingContent(session: { challengeId: string; version: number; edition: string }) {
  if (session.edition !== trainingEdition) return;
  return trainingBank.find(item => item.id === session.challengeId && item.version === session.version);
}

export async function trainingEntry(userId: string, catalog: { slug: string; solved: boolean }[]) {
  const options = await trainingOptions(userId, catalog);
  if (!options.length) return null;
  const session = await db.trainingSession.findFirst({
    where: currentTraining(userId),
    select: { challengeId: true, version: true, edition: true, solvedAt: true },
  });
  const current = session && !session.solvedAt && trainingContent(session);
  if (current) return { label: "Retomar reto", title: current.title };
  const repeat = session && options.length === 1 && options[0].id === session.challengeId;
  return { label: repeat ? "Volver a practicar" : "Un reto más", title: null };
}

export async function trainingLabel(userId: string, catalog: { slug: string; solved: boolean }[]) {
  return (await trainingEntry(userId, catalog))?.label;
}
