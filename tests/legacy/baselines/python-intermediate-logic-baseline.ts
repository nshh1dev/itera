import type { VersionContent } from "../../../prisma/editorial-revision";
import { logicExercises } from "../../../content/legacy/shared/logic-content";
import { pythonIntermediateHelp } from "../../../content/legacy/python/python-intermediate-help";
import { beforePythonAdvancedLogic } from "./python-advanced-logic-baseline";

export const previousFunctionCounts: Record<string, number> = {
  "python-conjunto-seguro": 3, "python-interseccion": 3, "python-diferencia": 3, "python-simetrica": 3,
  "python-subconjunto": 4, "logica-repetido": 5, "logica-primer-unico": 5, "logica-anagramas": 8,
  "python-comprension": 3, "python-comprension-dict": 3, "python-iterador": 3, "python-map": 3,
  "python-filter": 4, "python-clave-longitud": 3, "python-lambda-desempate": 3, "python-formato-decimal": 4,
  "python-consulta-anidada": 5, "python-inventario-valora": 3, "python-academia-resume": 6,
  "python-contactos-busca": 4, "python-transforma-campo": 3, "python-transforma-registros": 4,
  "logica-insercion-posicion": 4, "logica-ordena-registros": 4, "logica-combina": 5, "logica-palindromo": 7,
  "logica-pareja": 7, "logica-intervalos-suma": 4, "logica-ventana-fija": 6, "logica-ventana-suma": 6,
  "logica-celda": 4, "logica-columnas": 4, "logica-vecinos": 4, "logica-pila": 5, "logica-cola": 5,
  "logica-delimitadores": 5, "logica-deshacer": 5, "logica-suma-recursiva": 5, "logica-busqueda-recursiva": 5,
  "logica-une-intervalos": 5, "logica-segundo-maximo": 5, "logica-sin-repeticiones": 5, "logica-ranking": 4,
};

export const previousProjectCounts: Record<string, number> = {
  "logica-escribe-archivo": 3, "logica-guarda-recupera": 3, "logica-actualiza-persistidos": 3,
  "logica-inventario-modular": 3, "logica-inventario-persistente": 3, "logica-agenda-operaciones": 3,
  "logica-agenda-almacenamiento": 3, "logica-agenda-regresion": 5,
};

export const previousIntermediateCounts = { ...previousFunctionCounts, ...previousProjectCounts };

export function beforePythonIntermediateLogic(slug: string, content: VersionContent): VersionContent {
  content = beforePythonAdvancedLogic(slug, content);
  if (content.level !== "INTERMEDIATE") return content;
  const count = previousIntermediateCounts[slug];
  if (count) content = { ...content, variants: content.variants.map(v => ({ ...v, tests: v.tests.slice(0, count) })) };
  const help = pythonIntermediateHelp[slug];
  if (!help) return content;
  const source = logicExercises.find(exercise => exercise.slug === slug);
  if (!source) return {
    ...content,
    prerequisites: ["Las prácticas anteriores de este bloque y los conceptos ya presentados en la ruta de Python."],
    constraints: ["Listas y diccionarios de hasta 100 elementos por nivel, salvo límites más específicos del enunciado.", "Las pruebas oficiales comprueban el resultado; no certifican la técnica interna empleada."],
  };
  return {
    ...content,
    ...(help.prerequisites && { prerequisites: source.prerequisites ?? [] }),
    ...(help.commonErrors && { commonErrors: source.commonErrors ?? [] }),
  };
}
