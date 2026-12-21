import type { VersionContent } from "../../../prisma/editorial-revision";
import { logicExercises } from "../../../content/legacy/shared/logic-content";
import { pythonBeginnerHelp } from "../../../content/legacy/python/python-beginner-help";
import { beforePythonIntermediateLogic } from "./python-intermediate-logic-baseline";

export const previousBeginnerCounts: Record<string, number> = {
  "logica-mayor-tres": 5, "logica-dos-requisitos": 5, "logica-multiplos": 4, "python-omite-negativos": 4,
  "logica-suma-lista": 5, "logica-cuenta-condicion": 4, "logica-filtra-lista": 5,
  "logica-minusculas": 5, "logica-invierte": 5, "logica-palabras": 5,
  "python-recorta": 4, "python-desempaqueta": 3, "python-enumera": 3, "python-empareja": 5,
  "logica-sin-estado-global": 3, "python-actualiza-diccionario": 3, "python-borra-clave": 3,
  "python-recorre-pares": 3, "python-lista-registros": 3, "logica-localiza-error": 4,
  "logica-pruebas-limites": 4, "logica-reproduce-fallo": 4, "logica-gastos-validacion": 4,
};

export function beforePythonBeginnerLogic(slug: string, content: VersionContent): VersionContent {
  content = beforePythonIntermediateLogic(slug, content);
  if (content.level !== "BEGINNER") return content;
  const count = previousBeginnerCounts[slug];
  if (count) content = { ...content, variants: content.variants.map(v => ({ ...v, tests: v.tests.slice(0, count) })) };
  const help = pythonBeginnerHelp[slug];
  if (!help) return content;
  const source = logicExercises.find(exercise => exercise.slug === slug);
  if (!source) return {
    ...content,
    prerequisites: ["Las prácticas anteriores de este bloque y los conceptos ya presentados en la ruta de Python."],
    constraints: ["Listas y diccionarios de hasta 100 elementos por nivel, salvo límites más específicos del enunciado.", "Las pruebas oficiales comprueban el resultado; no certifican la técnica interna empleada."],
  };
  if (slug === "logica-vocales") {
    const statement = content.statement.replace(/Entrada\n[^\n]+/, "Entrada\ndata es un texto ASCII de hasta 1000 caracteres; puede estar vacío.");
    content = { ...content, statement, constraints: source.constraints ?? [], variants: content.variants.map(v => ({
      ...v, statement, tests: v.tests.map(t => t.order === 5
        ? { ...t, explanation: "Solo A y E cuentan; las vocales acentuadas quedan fuera del contrato." } : t),
    })) };
  }
  return {
    ...content,
    ...(help.prerequisites && { prerequisites: source.prerequisites ?? [] }),
    ...(help.commonErrors && { commonErrors: source.commonErrors ?? [] }),
    ...(help.constraints && { constraints: source.constraints ?? [] }),
  };
}
