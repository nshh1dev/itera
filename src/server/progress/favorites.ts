"use server";

import { refresh } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";
import { currentUser } from "@/server/auth";
import { db } from "@/server/db";

const input = z.object({
  userId: z.string(), exerciseId: z.string().min(1).max(100),
  language: z.literal("python"), favorite: z.boolean(),
});

export async function setExerciseFavorite(value: unknown) {
  const origin = (await headers()).get("origin");
  const parsed = input.safeParse(value);
  if (!parsed.success || !origin || !["http://localhost:3000", "http://127.0.0.1:3000"].includes(origin)) {
    return "No se pudo confirmar la solicitud. Recarga la página.";
  }
  const user = await currentUser();
  if (!user || user.id !== parsed.data.userId) return "Tu sesión cambió. Vuelve a entrar en tu cuenta.";
  const { exerciseId, language, favorite } = parsed.data;
  const key = { userId: user.id, exerciseId, language };
  if (favorite) {
    const available = await db.exercise.findFirst({
      where: { id: exerciseId, published: true, versions: { some: { published: true, variants: { some: { language } } } } },
      select: { id: true },
    });
    if (!available) return "El ejercicio ya no está disponible.";
    await db.exerciseFavorite.createMany({ data: [key], skipDuplicates: true });
  } else {
    // El titular también puede quitar una estrella del archivo.
    await db.exerciseFavorite.deleteMany({ where: key });
  }
  refresh();
  return null;
}
