"use server";

import { currentUser, requireUser } from "@/server/auth";
import { db } from "@/server/db";
import { draftSchema } from "@/lib/validation";
import { z } from "zod";
import { temporaryDraftFailure, type DraftSaveResult } from "@/lib/draft-sync";
import { reportOperationalFailure } from "@/server/operational-failure";
import { Prisma } from "@/generated/prisma/client";
import { validateProjectDefinition, validateProjectSnapshot, validateProjectSolution } from "@/lib/project";
import { languagePaths } from "@/lib/language-curriculum";

// El titular procede siempre de la sesión. El identificador de la vista
// permite rechazar operaciones de una pestaña que sigue en otra cuenta.
const changedAccount = "Tu sesión cambió. Vuelve a entrar en tu cuenta.";

export async function saveDraft(input: unknown, expectedUserId: string): Promise<DraftSaveResult> {
  try {
    const user = await currentUser();
    if (!user) return { error: "Inicia sesión para sincronizar tu borrador.", kind: "auth" };
    if (user.id !== expectedUserId) return { error: changedAccount, kind: "auth" };
    const parsed = draftSchema.safeParse(input);
    if (!parsed.success) return { error: "El borrador no es válido.", kind: "invalid" };
    const { variantId, code, files, revision } = parsed.data;
    const variant = await db.exerciseVariant.findFirst({ where: { id: variantId, language: "python", version: { published: true, exercise: { published: true } } }, select: { id: true, project: true } });
    if (!variant) return { error: "El ejercicio ya no está disponible. Copia tu código antes de salir.", kind: "unavailable" };
    let projectFiles: ReturnType<typeof validateProjectSnapshot> | undefined;
    if (variant.project) {
      if (!files) return { error: "Este proyecto requiere guardar todos sus archivos.", kind: "invalid" };
      try { projectFiles = validateProjectSnapshot(validateProjectDefinition(variant.project), files); }
      catch { return { error: "Los archivos del proyecto no son válidos. Conserva tu copia local y recarga.", kind: "invalid" }; }
    } else if (files || code === undefined) return { error: "Este ejercicio requiere un único archivo de código.", kind: "invalid" };
    const draftData = projectFiles ? { code: "", files: projectFiles as Prisma.InputJsonValue } : { code: code! };
    if (revision === 0) {
      try {
        const draft = await db.draft.create({ data: { userId: user.id, variantId, ...draftData } });
        return { revision: draft.revision };
      } catch (error) {
        // Solo una colisión de la clave única confirma un borrador concurrente.
        // Una caída de la base no debe bloquear los reintentos del navegador.
        if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
          return { error: "Ya existe un borrador guardado. Copia tu código y recarga para recuperar la última versión.", kind: "conflict" };
        }
        throw error;
      }
    }
    const updated = await db.draft.updateMany({ where: { userId: user.id, variantId, revision }, data: { ...draftData, revision: { increment: 1 } } });
    if (!updated.count) return { error: "Este borrador cambió en otra pestaña. Copia tu código y recarga para recuperar la última versión.", kind: "conflict" };
    return { revision: revision + 1 };
  } catch { reportOperationalFailure("draft.save"); return temporaryDraftFailure; }
}

export async function recordHint(variantId: string, index: number, expectedUserId: string) {
  const user = await currentUser();
  if (!user || user.id !== expectedUserId) return changedAccount;
  if (!z.string().max(100).safeParse(variantId).success || !Number.isInteger(index) || index < 0 || index > 9) return;
  const variant = await db.exerciseVariant.findFirst({ where: { id: variantId, language: "python", version: { published: true, exercise: { published: true } } }, select: { language: true, version: { select: { exerciseId: true, hints: true } } } });
  if (!variant || index >= variant.version.hints.length) return;
  const key = { userId: user.id, exerciseId: variant.version.exerciseId, language: variant.language, kind: `hint:${index}` };
  await db.helpUsage.upsert({ where: { userId_exerciseId_language_kind: key }, create: key, update: {} });
}

export async function revealSolution(variantId: string, expectedUserId: string | undefined, strategy: "reference" | "alternative" = "reference") {
  const user = await currentUser();
  if (!user) return { error: "Inicia sesión para consultar la solución y registrar tu aprendizaje." };
  if (user.id !== expectedUserId) return { error: changedAccount };
  if (!z.string().min(1).max(100).safeParse(variantId).success) return { error: "Ejercicio inválido." };
  const variant = await db.exerciseVariant.findFirst({ where: { id: variantId, language: "python", version: { published: true, exercise: { published: true } } }, select: { solution: true, solutionFiles: true, alternative: true, alternativeFiles: true, project: true, explanation: true, language: true, version: { select: { exerciseId: true } } } });
  if (!variant) return { error: "No encontramos esta solución." };
  const alternative = strategy === "alternative";
  const code = alternative ? variant.alternative : variant.solution;
  const files = alternative ? variant.alternativeFiles : variant.solutionFiles;
  if (alternative && (!code || (!variant.project && code.trim() === variant.solution.trim()) || (variant.project && !files))) {
    return { error: "Esta versión no tiene otra solución disponible." };
  }
  const key = { userId: user.id, exerciseId: variant.version.exerciseId, language: variant.language, kind: "solution" };
  await db.helpUsage.upsert({ where: { userId_exerciseId_language_kind: key }, create: key, update: {} });
  if (files) {
    try {
      if (!variant.project) throw new Error();
      return { files: validateProjectSolution(validateProjectDefinition(variant.project), files), explanation: variant.explanation };
    } catch { return { error: "La solución del proyecto no está disponible. Contacta con el equipo editorial." }; }
  }
  return { code: code!, explanation: variant.explanation };
}

// Resolver solo fichas oficiales de la edición publicada. El texto privado
// de una ficha personalizada no forma parte de las consultas de aprendizaje.
async function publishedMaterial(variantId: string) {
  const id = z.string().min(1).max(100).parse(variantId);
  const variant = await db.exerciseVariant.findFirst({
    where: { id, language: "python", version: { published: true, exercise: { published: true } } },
    select: { version: { select: { prerequisiteSlugs: true, exercise: { select: { slug: true, catalogEdition: true } } } } },
  });
  if (!variant) return;
  const { exercise, prerequisiteSlugs } = variant.version;
  const { editions } = await import("../../../content/python/exercises/python-logic-edition");
  const bundle = editions.find(item => item.release.id === (exercise.catalogEdition ?? editions[0].release.id));
  const source = bundle?.sources.find(item => item.slug === exercise.slug);
  if (bundle && source) return { bundle, source, prerequisiteSlugs };
}

export async function practiceReasoning(variantId: string) {
  const material = await publishedMaterial(variantId);
  return material?.source.content.variants[0].explanation ?? null;
}

export async function practiceConcepts(variantId: string) {
  const material = await publishedMaterial(variantId);
  if (!material) return [];
  const { resolveConcepts } = await import("../../../prisma/python-material");
  return resolveConcepts(material.bundle, material.prerequisiteSlugs);
}

export async function rememberPractice(input: unknown) {
  const user = await currentUser();
  if (!user) return;
  const parsed = z.object({ expectedUserId: z.string(), variantId: z.string().min(1).max(100), language: z.literal("python"), pathSlug: z.string().regex(/^[a-z0-9-]+$/).max(100).optional() }).safeParse(input);
  if (!parsed.success || parsed.data.expectedUserId !== user.id) return;
  const { variantId, language, pathSlug } = parsed.data;
  const variant = await db.exerciseVariant.findFirst({ where: { id: variantId, language, version: { published: true, exercise: { published: true } } }, select: { version: { select: { exerciseId: true } } } });
  if (!variant) return;
  const exerciseId = variant.version.exerciseId;
  let validPath: string | null = null;
  if (pathSlug) {
    // La proyección valida el conjunto publicado, sin consultar contenido ni progreso.
    const [path, entries] = await Promise.all([
      db.learningPath.findUnique({
        where: { slug: pathSlug },
        select: { slug: true, items: { where: { exerciseId }, select: { exerciseId: true } } },
      }),
      db.exercise.findMany({
        where: { published: true,
          versions: { some: { published: true, variants: { some: { language } } } } },
        select: { id: true, slug: true, catalogEdition: true },
      }),
    ]);
    if (path && languagePaths([path], entries, language)[0].items.some(item => item.exerciseId === exerciseId)) {
      validPath = path.slug;
    }
  }
  const key = { userId: user.id, exerciseId, language };
  await db.practiceContext.upsert({ where: { userId_exerciseId_language: key }, create: { ...key, pathSlug: validPath }, update: { pathSlug: validPath, visitedAt: new Date() } });
}

export async function getExerciseAttempts(input: unknown) {
  const user = await requireUser();
  const parsed = z.object({ expectedUserId: z.string(), exerciseId: z.string().min(1).max(100), language: z.literal("python"), page: z.number().int().min(0).max(100000) }).safeParse(input);
  if (!parsed.success) return { error: "No pudimos identificar el historial.", entries: [], more: false };
  // Evitar mezclar páginas de intentos si otra pestaña cambió de cuenta.
  if (parsed.data.expectedUserId !== user.id) return { error: "Tu sesión cambió. Recarga el historial.", entries: [], more: false };
  const { exerciseId, language, page } = parsed.data;
  const entries = await db.submission.findMany({
    where: { userId: user.id, diagnosticItemId: null, variant: { language, version: { exerciseId, exercise: { published: true } } } },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }], skip: page * 10, take: 11,
    select: { id: true, code: true, files: true, status: true, mode: true, passedCount: true, totalCount: true, createdAt: true, variant: { select: { project: true, version: { select: { number: true } } } } },
  });
  // El historial solo necesita el resultado global; nunca envía casos ocultos.
  return { entries: entries.slice(0, 10).map(entry => {
    const { project, ...variant } = entry.variant;
    const files = entry.files && project ? validateProjectSnapshot(validateProjectDefinition(project), entry.files) : undefined;
    return { ...entry, files, variant, createdAt: entry.createdAt.toISOString() };
  }), more: entries.length > 10 };
}
