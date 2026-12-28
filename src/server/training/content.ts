import "server-only";
import { trainingBank } from "../../../content/python/training/python-training-expansion";
import { activeEdition } from "@/lib/python-curriculum";
import { getExerciseIndex } from "@/server/catalog";
import { db } from "@/server/db";

// Identificador histórico del banco. Una nueva estructura de Rutas no cambia
// el espacio de nombres de las sesiones ni el par (challengeId, version).
export const trainingEdition = "logica-python-v1";
export const currentTraining = (userId: string) => ({ userId, current: true, edition: trainingEdition });

// La edición histórica de 224 fichas no ofrece nuevos sorteos. El banco
// conserva sus propias versiones y se puede retomar sin consultar aprobados.
export async function trainingOptions(catalog?: { slug: string }[]) {
  return activeEdition(catalog ?? await getExerciseIndex("python")) ? trainingBank : [];
}

export function trainingContent(session: { challengeId: string; version: number; edition: string }) {
  if (session.edition !== trainingEdition) return;
  return trainingBank.find(item => item.id === session.challengeId && item.version === session.version);
}

export async function trainingEntry(userId: string, catalog: { slug: string }[]) {
  const session = await db.trainingSession.findFirst({
    where: currentTraining(userId),
    select: { challengeId: true, version: true, edition: true, solvedAt: true },
  });
  const current = session && !session.solvedAt && trainingContent(session);
  if (current) return { label: "Retomar reto", title: current.title };
  return (await trainingOptions(catalog)).length ? { label: "Sortear reto", title: null } : null;
}

export async function trainingLabel(userId: string, catalog: { slug: string; solved: boolean }[]) {
  return (await trainingEntry(userId, catalog))?.label;
}
