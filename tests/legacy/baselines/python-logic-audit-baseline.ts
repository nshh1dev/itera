import type { VersionContent } from "../../../prisma/editorial-revision";
import { logicExercises } from "../../../content/legacy/shared/logic-content";
import { beforePythonBeginnerLogic } from "./python-beginner-logic-baseline";

// Reconstrucción de la entrega previa para las huellas editoriales históricas.
export const previousCaseCounts: Record<string, number> = {
  "logica-lee-nombre": 3, "logica-mensaje-resultado": 3, "logica-igualdad": 6, "logica-merienda": 5,
  "logica-mayor-tres": 4, "logica-alternativas": 6, "python-centinela": 4,
  "python-union": 3, "python-agrega": 3, "logica-palindromo": 6, "logica-busqueda-recursiva": 4,
  "logica-caminos-obstaculos": 5,
};

export function beforePythonLogicAudit(slug: string, content: VersionContent): VersionContent {
  content = beforePythonBeginnerLogic(slug, content);
  const count = previousCaseCounts[slug];
  if (count) content = { ...content, variants: content.variants.map(v => ({ ...v, tests: v.tests.slice(0, count) })) };
  if (content.level !== "INITIATION") return content;
  const source = logicExercises.find(exercise => exercise.slug === slug);
  if (source) return {
    ...content, commonErrors: source.commonErrors ?? [],
    prerequisites: slug === "logica-dos-parametros" ? content.prerequisites : source.prerequisites ?? [],
  };
  if (slug === "python-constante") {
    const statement = content.statement.replace("pide multiplicar los dos valores guardados, pero no certifica el uso de mayúsculas", "observa el resultado y no certifica que hayas escrito la constante");
    content = { ...content, conceptRule: "", statement, variants: content.variants.map(v => ({ ...v, statement })) };
  }
  return {
    ...content,
    prerequisites: ["Las prácticas anteriores de este bloque y los conceptos ya presentados en la ruta de Python."],
    constraints: ["Listas y diccionarios de hasta 100 elementos por nivel, salvo límites más específicos del enunciado.", "Las pruebas oficiales comprueban el resultado; no certifican la técnica interna empleada."],
  };
}
