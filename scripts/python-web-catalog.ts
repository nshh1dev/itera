// Solo para autoría en Node. Nunca importar estas fuentes desde la aplicación web.
import { createHash } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { z } from "zod";

import { logicSlug, logicV1 } from "../content/python/curriculum/python-logic-curriculum";
import { editions, logicRelease, logicRoute, logicSources } from "../content/python/exercises/python-logic-edition";
import { conceptNotes, routeGuide, trainingGuide } from "../content/python/learning-guides";
import { trainingBank } from "../content/python/training/python-training-expansion";
import { validateMaterials } from "../prisma/python-material";
import { inspectPythonTransition, requireReviewed } from "../prisma/python-transition";
import { pathOptions } from "../src/lib/path-navigation";
import { validateExpectedProjectFiles, validateProjectDefinition, type ProjectDefinition } from "../src/lib/project";
import type { Json } from "../src/lib/types";

const pair = z.tuple([z.string(), z.string()]);
const guideSchema = z.strictObject({
  steps: z.array(pair).optional(),
  trace: z.strictObject({ title: z.string(), points: z.array(pair) }).optional(),
  comparison: z.strictObject({ first: z.string(), second: z.string(), tradeoff: z.string() }).optional(),
});

// Propuestas nuevas, deducidas del enunciado público, no de los casos del instalador.
// Nunca son pruebas acreditables de la identidad de origen.
const proposals = new Map<string, { input: Json; expected: Json }[]>([
  [logicSlug("A11.2"), [{ input: "2\n10", expected: "entrar" }, { input: "2\n11", expected: "esperar" }]],
  [logicSlug("B01.2"), [{ input: 49, expected: 51 }]],
  ["T01", [{ input: "Ñandú\nSol", expected: "Ñandú\nSol\nÑandú" }, { input: "Sur\nSur", expected: "Sur\nSur\nSur" }]],
  ["T03", [{ input: "87\n100", expected: "aviso" }, { input: "103\n112", expected: "silencio" }]],
]);

type SourceCase = { visible: boolean; input: unknown; expected: unknown; expectedFiles?: unknown };
function examples(tests: readonly SourceCase[], project?: ProjectDefinition) {
  return tests.filter(test => test.visible === true).map(test => ({
    input: z.json().parse(test.input), expected: z.json().parse(test.expected),
    ...(project && test.expectedFiles != null && { expectedFiles: validateExpectedProjectFiles(project, test.expectedFiles) }),
  }));
}

function routeEntries() {
  return logicSources.map(({ slug, content, category }, i) => {
    const lesson = logicRoute[i];
    if (logicSlug(lesson.id) !== slug) throw new Error("Orden de Rutas no reconocido.");
    const [variant] = content.variants;
    if (content.variants.length !== 1 || variant.language !== "python") throw new Error("Revisar variantes de Rutas.");
    const project = variant.project ? validateProjectDefinition(variant.project) : undefined;
    const notes = conceptNotes(logicV1.id, slug);
    return {
      card: {
        origin: "route" as const, id: slug, title: content.title, level: content.level, category,
        skill: lesson.skill, family: lesson.family, variant: lesson.variant, grade: lesson.grade,
        minutes: content.minutes, mode: content.activityType, runtime: content.runtimeMode,
      },
      detail: {
        objective: content.objective, statement: variant.statement || content.statement, theory: content.theory,
        requires: content.prerequisiteSlugs, questions: content.practiceGoals, hints: content.hints,
        commonErrors: content.commonErrors, concept: { label: notes.label, caption: notes.caption },
        guide: guideSchema.parse(routeGuide(logicV1.id, slug)),
        ...(project ? { project } : { starter: variant.starter }),
        examples: examples(variant.tests, project),
      },
      tests: variant.tests, conceptRule: content.conceptRule, project, alternative: !!variant.alternative,
    };
  });
}

function trainingEntries() {
  return trainingBank.map(item => {
    const mode = item.approach?.mode ?? "Resolver";
    // Ni la respuesta que se pide predecir ni el comparador privado son ejemplos.
    const special = mode === "Predecir" || mode === "Buscar un contraejemplo";
    if (item.tests.some(test => !!test.counterexample) !== (mode === "Buscar un contraejemplo")) {
      throw new Error("Regla de entrenamiento sin revisar.");
    }
    return {
      card: {
        origin: "training" as const, id: item.id, version: item.version,
        baseId: "baseId" in item ? item.baseId : undefined,
        title: item.title, level: item.level, skill: item.skill, family: item.family, variant: item.variant,
        grade: item.grade, minutes: item.minutes, mode, runtime: item.runtimeMode,
      },
      detail: {
        objective: item.objective, statement: item.task, theory: item.theory,
        requires: item.requires.map(logicSlug), questions: [item.exitQuestion], hints: item.hints,
        commonErrors: [item.commonError], prompt: item.approach?.prompt,
        guide: guideSchema.parse(trainingGuide(item.id, item.version)),
        ...(mode === "Predecir" ? { predictionProgram: item.starter } : { starter: item.starter }),
        examples: special ? [] : examples(item.tests),
      },
      tests: item.tests, conceptRule: undefined, project: undefined, alternative: !!item.alternative,
    };
  });
}

type Entry = ReturnType<typeof routeEntries>[number] | ReturnType<typeof trainingEntries>[number];

function describe(entry: Entry) {
  const { card, detail, tests, conceptRule, project, alternative } = entry;
  const checks = proposals.get(card.id) ?? [];
  if (checks.some(check => tests.some(test => isDeepStrictEqual(check.input, test.input)))) {
    throw new Error(`${card.id}: revisar propuestas de autoevaluación repetidas.`);
  }
  const visible = tests.filter(test => test.visible).length;
  const kind = project ? "project" : card.mode === "Predecir" ? "prediction"
    : card.mode === "Buscar un contraejemplo" ? "counterexample" : "single";
  if (checks.length && kind !== "single") throw new Error("Las propuestas solo cubren fichas ordinarias.");
  const path = card.origin === "route" ? `routes/${card.id}.json` : `training/${card.id}-v${card.version}.json`;
  return {
    card: { ...card, path, contract: "pending" as const },
    detail: { ...detail, checks },
    // Solo metadatos de revisión. No se copian programas, entradas ni respuestas privadas.
    inventory: {
      ...card, kind, phase: kind === "single" ? "P2" : "P5", conceptRule: conceptRule || null,
      prerequisites: detail.requires, hints: detail.hints.length, guide: Object.keys(detail.guide), alternative,
      files: project?.files.length ?? 0, protectedFiles: project?.files.filter(file => file.readOnly).length ?? 0,
      ownTests: !!project?.testEntrypoint, persistence: !!project?.verifyPersistence,
      fileCases: tests.filter(test => "expectedFiles" in test && test.expectedFiles != null).length,
      persistenceCases: tests.filter(test => "expectedPersistence" in test && test.expectedPersistence !== undefined).length,
      cases: tests.length, hidden: tests.length - visible, withheld: visible - detail.examples.length,
      examples: detail.examples.length, proposals: checks.length, contract: "pending",
    },
  };
}

export function buildPreview() {
  // Una revisión nueva no puede heredar la selección de campos de v1 automáticamente.
  if (editions.length !== 1 || editions[0].release !== logicRelease) throw new Error("Revisar la nueva edición de Rutas.");
  requireReviewed(inspectPythonTransition(logicRelease, logicSources, []));
  validateMaterials(editions);
  const entries = [...routeEntries(), ...trainingEntries()].map(describe);
  const ids = new Set(entries.map(entry => entry.card.id));
  if (ids.size !== entries.length || [...proposals.keys()].some(key => !ids.has(key))) throw new Error("Identidades inconsistentes.");
  const index = {
    edition: "python-web-p1-v1", sourceEdition: logicV1.id, preview: true, grantsProgress: false,
    paths: pathOptions.map(({ slug, title, level }) => ({
      slug, title, level, description: logicV1.paths[slug].description, diagnostics: logicV1.diagnostics[level],
    })),
    modules: logicV1.modules.map(({ slug, path, title, objective, question, slugs }) => ({ slug, path, title, objective, question, slugs })),
    cards: entries.map(entry => entry.card),
  };
  return {
    index, details: entries.map(entry => entry.detail), inventory: entries.map(entry => entry.inventory),
  };
}

export type Preview = ReturnType<typeof buildPreview>;

// Solo para las auditorías privadas. No inferir una referencia por posición en el índice.
export function sourceFor(card: Preview["index"]["cards"][number]) {
  const source = card.origin === "route"
    ? logicRoute.find(entry => logicSlug(entry.id) === card.id)
    : trainingBank.find(entry => entry.id === card.id && entry.version === card.version);
  if (!source) throw new Error("No se encontró la versión de origen.");
  return source;
}

// Sello de la proyección local, no de los casos privados ni de la instalación.
// Bloquea también campos incrustados en los JSON de ejemplo y cambios de visibilidad.
// Cambiarlo requiere revisar el material proyectado, no solo sus recuentos.
const reviewed = "d9298e19ede4aafbea652b2b50dfbee2015639d58d7fd4ad630d789af76c1221";
export function previewFiles({ index, details }: Preview) {
  const files = new Map([["index.json", JSON.stringify(index)]]);
  for (const [i, card] of index.cards.entries()) {
    if (!/^(routes|training)\/[a-zA-Z0-9-]+\.json$/.test(card.path) || files.has(card.path)) {
      throw new Error("Ruta de ficha desconocida o repetida.");
    }
    files.set(card.path, JSON.stringify(details[i]));
  }
  const digest = createHash("sha256").update(JSON.stringify([...files])).digest("hex");
  if (digest !== reviewed) throw new Error("La vista previa no coincide con los campos y ejemplos revisados.");
  return files;
}
