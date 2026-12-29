import { buildPreview, previewFiles } from "./python-web-catalog";
import type { BrowserCard, BrowserConcept, BrowserModule, BrowserPath, Trial } from "../src/lib/browser-trials";
import { activityNames, type ActivityType } from "../src/lib/types";

function activityType(value: string): ActivityType {
  if (!Object.hasOwn(activityNames, value)) throw new Error("Modalidad desconocida: " + value);
  return value as ActivityType;
}

// La huella de la proyección se comprueba antes de preparar la entrada de Next.
// El inventario y las fuentes de autoría se quedan en este proceso.
export function browserCatalog() {
  const preview = buildPreview();
  previewFiles(preview);
  const { paths, modules } = preview.index;
  const concepts = new Map<string, BrowserConcept>();
  for (const [i, card] of preview.index.cards.entries()) {
    const detail = preview.details[i];
    if (card.origin !== "route" || !("concept" in detail)) continue;
    const { input, expected } = detail.examples[0];
    concepts.set(card.id, { edition: preview.index.edition, slug: card.id, title: card.title, skill: card.skill,
      label: detail.concept.label ?? card.title, caption: detail.concept.caption ?? detail.objective,
      explanation: detail.theory ?? "", example: { input, expected } });
  }
  const cards: BrowserCard[] = [];
  const trials: Trial[] = [];
  for (const [i, card] of preview.index.cards.entries()) {
    const detail = preview.details[i];
    const { title, level, minutes, id: slug } = card;
    const { objective, statement, theory, hints, commonErrors, examples } = detail;
    const training = card.origin === "training";
    const version = training ? card.version : 1;
    const pathSlug = modules.find(unit => unit.slugs.some(id => id === slug))?.path;
    const steps = pathSlug ? modules.filter(unit => unit.path === pathSlug).flatMap(unit => unit.slugs) : [];
    const index = steps.indexOf(slug);
    const prompt = "prompt" in detail ? detail.prompt : undefined;
    cards.push({ id: slug, version, title, objective, level, minutes, origin: card.origin, pathSlug,
      skill: card.skill, family: card.family, grade: card.grade,
      ...(training && { baseId: typeof card.baseId === "string" ? card.baseId : undefined, approach: { mode: card.mode, prompt: prompt ?? "" } }) });
    const shared = { title, level, minutes, slug, objective, version, pathSlug, previous: steps[index - 1], next: steps[index + 1],
      activityType: activityType(training ? "PRACTICE" : card.mode), guide: detail.guide,
      concepts: detail.requires.map(id => {
        const concept = concepts.get(id);
        if (!concept) throw new Error("Revisa los antecedentes de " + slug);
        return concept;
      }),
      statement: prompt ? statement + "\n\n" + prompt : statement, theory: theory ?? "", hints, commonErrors };
    if ("project" in detail && detail.project) {
      const project = detail.project;
      const starter = project.files.find(file => file.path === project.entrypoint)!.content;
      trials.push({ ...shared, kind: "project", project, starter, examples });
    } else if ("predictionProgram" in detail && detail.predictionProgram) {
      trials.push({ ...shared, kind: "prediction", starter: "", program: detail.predictionProgram });
    } else if (card.mode === "Buscar un contraejemplo" && "starter" in detail && detail.starter) {
      trials.push({ ...shared, kind: "counterexample", starter: detail.starter });
    } else if ("starter" in detail && detail.starter && examples.length) {
      trials.push({ ...shared, kind: "single", starter: detail.starter, runtime: card.runtime, origin: card.origin, examples });
    } else throw new Error("Falta la plantilla de " + slug);
  }
  return { paths: paths satisfies BrowserPath[], modules: modules satisfies BrowserModule[], cards, trials };
}

export function browserTrials() {
  const trials = browserCatalog().trials.filter(item => item.kind !== "single");
  if (trials.length !== 17) throw new Error("Revisa las modalidades de la vista previa.");
  return trials;
}
