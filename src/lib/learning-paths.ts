import type { Level } from "./types";
import { stepsForPath } from "./learning-modules";
import { pathOptions } from "./path-navigation";
export { exerciseHref } from "./path-navigation";

export const learningPaths = pathOptions.map(path => ({ ...path, slugs: stepsForPath(path.slug) }));

// No deducir el nivel a partir de la posición: puede haber varias rutas del mismo nivel.
export function learningPathLevel(slug: string): Level | undefined {
  return learningPaths.find(path => path.slug === slug)?.level;
}

export function nextExerciseSlug(slug: string, slugs: string[]): string | undefined {
  const index = slugs.indexOf(slug);
  return index < 0 ? undefined : slugs[index + 1];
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
