import type { VersionContent } from "../../../prisma/editorial-revision";
import { logicExercises } from "../../../content/legacy/shared/logic-content";
import { pythonAdvancedHelp } from "../../../content/legacy/python/python-advanced-help";
import { beforePythonProgression } from "./python-progression-baseline";

export const previousAdvancedCounts: Record<string, number> = {
  "logica-cuenta-nodos": 5, "logica-altura": 7, "logica-preorden": 6, "logica-niveles": 6,
  "logica-arbol-busqueda": 7, "logica-ancestro": 5, "logica-monticulo-inserta": 4,
  "logica-monticulo-extrae": 4, "logica-prioridad": 4, "logica-k-mayores": 5,
  "logica-actividades": 6, "logica-combina-archivos": 5, "logica-potencia": 9, "logica-mezcla": 5,
  "logica-subconjuntos": 5, "logica-permutaciones": 6, "logica-combinaciones": 5, "logica-reinas": 5,
  "logica-caminos-obstaculos": 7, "logica-monedas": 5, "logica-mochila": 6, "logica-subsecuencia-comun": 7,
  "logica-adyacencia": 6, "logica-alcanzables": 6, "logica-distancias": 6, "logica-ciclo-dirigido": 4,
  "logica-dependencias": 6, "logica-dijkstra": 6, "logica-islas": 5, "logica-laberinto": 6,
  "logica-capacidad": 5, "logica-edicion": 6, "logica-subsecuencia-creciente": 5, "logica-planifica-tareas": 6,
};

export function beforePythonAdvancedLogic(slug: string, content: VersionContent): VersionContent {
  content = beforePythonProgression(slug, content);
  if (content.level !== "ADVANCED") return content;
  const count = previousAdvancedCounts[slug];
  if (count) content = { ...content, variants: content.variants.map(v => ({ ...v, tests: v.tests.slice(0, count) })) };
  const help = pythonAdvancedHelp[slug];
  if (!help) return content;
  const source = logicExercises.find(exercise => exercise.slug === slug)!;
  return {
    ...content,
    ...(help.hints && { hints: source.hints }),
    ...(help.constraints && { constraints: source.constraints }),
    ...(help.prerequisites && { prerequisites: source.prerequisites ?? [] }),
    ...(help.commonErrors && { commonErrors: source.commonErrors ?? [] }),
  };
}
