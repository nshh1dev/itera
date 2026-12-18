import type { Language, Level } from "./types";

// Navegación y preferencias no necesitan cargar los pasos ni la teoría.
export const pathOptions: { slug: string; title: string; description: string; level: Level; order: number }[] = [
  { slug: "desde-cero", title: "Desde cero", description: "Sin experiencia previa: instrucciones, valores, variables, entradas, operaciones y primeras funciones. Termina escribiendo y explicando una solución pequeña por tu cuenta.", level: "INITIATION", order: -1 },
  { slug: "primeros-pasos", title: "Construye tus bases", description: "Decisiones, bucles, listas y funciones; comprende alcance, referencias, validación y pruebas antes de construir tu gestor de gastos.", level: "BEGINNER", order: 0 },
  { slug: "pensar-en-soluciones", title: "Conecta las ideas", description: "Conjuntos y mapas, módulos y archivos reales: construye inventario y agenda, y conecta búsqueda, matrices, recursión y recorridos eficientes.", level: "INTERMEDIATE", order: 1 },
  { slug: "un-paso-mas", title: "Ve un paso más allá", description: "Recursión avanzada, programación dinámica, árboles, grafos y estrategias voraces. Problemas que invitan a mirar desde otro ángulo.", level: "ADVANCED", order: 2 },
];

export function exerciseHref(slug: string, language: Language, pathSlug?: string): string {
  const query = new URLSearchParams({ lenguaje: language });
  if (pathSlug) query.set("ruta", pathSlug);
  return `/ejercicios/${encodeURIComponent(slug)}?${query}`;
}
