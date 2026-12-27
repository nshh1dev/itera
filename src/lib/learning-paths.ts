import type { Language, Level } from "./types";
import { moduleForExercise, stepsForPath } from "./learning-modules";
import { isOptionalStep, logicMilestone } from "./language-curriculum";
import { publishedStructure } from "./python-curriculum";
import { exerciseHref, pathOptions } from "./path-navigation";
export { exerciseHref };

export const learningPaths = pathOptions.map(path => ({ ...path, slugs: stepsForPath(path.slug) }));

// No deducir el nivel a partir de la posición: puede haber varias rutas del mismo nivel.
export function learningPathLevel(slug: string): Level | undefined {
  return learningPaths.find(path => path.slug === slug)?.level;
}

export function nextExerciseSlug(slug: string, slugs: string[]): string | undefined {
  const index = slugs.indexOf(slug);
  return index < 0 ? undefined : slugs[index + 1];
}

// Las flechas recorren todo el índice. Solo el aprobado salta resueltos y
// recupera huecos anteriores al llegar al final de la secuencia.
export function afterPassing(slug: string, sequence: string[], catalog: { slug: string; title: string; solved: boolean }[], language: Language, pathSlug?: string, suffix = "") {
  const index = sequence.indexOf(slug);
  if (index < 0) return;
  const milestone = logicMilestone(catalog, slug);
  const structure = publishedStructure(catalog);
  if (milestone === "all") return { href: "/inicio", label: "Cuatro rutas completadas · Ver opciones de repaso" };
  if (milestone === "main" && !isOptionalStep(slug, structure)) return { href: "/inicio", label: "Recorrido principal completado · Repasar o profundizar" };
  const bySlug = new Map(catalog.map(entry => [entry.slug, entry]));
  const pending = [...sequence.slice(index + 1), ...sequence.slice(0, index)]
    .map(key => bySlug.get(key)).find(entry => entry && !entry.solved && (isOptionalStep(slug, structure) || !isOptionalStep(entry.slug, structure)));
  if (!pending) return;
  const current = moduleForExercise(slug, language, structure);
  const next = moduleForExercise(pending.slug, language, structure);
  const label = next && current && next.slug !== current.slug && sequence.indexOf(pending.slug) > index
    ? `Siguiente módulo · ${next.title}` : `Siguiente ejercicio pendiente · ${pending.title}`;
  return { href: exerciseHref(pending.slug, language, pathSlug) + suffix, label };
}

export function previousExerciseSlug(slug: string, slugs: string[]): string | undefined {
  const index = slugs.indexOf(slug);
  return index <= 0 ? undefined : slugs[index - 1];
}

// Posición 1-based dentro de la secuencia (ruta o catálogo). 0 si no pertenece.
export function exercisePosition(slug: string, slugs: string[]): { position: number; total: number } {
  const index = slugs.indexOf(slug);
  return { position: index < 0 ? 0 : index + 1, total: slugs.length };
}
