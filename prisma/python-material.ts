import { logicSlug } from "../content/python/curriculum/python-logic-curriculum";
import { conceptNotes } from "../content/python/learning-guides";
import { trainingBank } from "../content/python/training/python-training-expansion";
import type { Bundle } from "./python-transition";

// Un concepto queda fijado por entrega y antecedente. La consulta expone
// únicamente material educativo y el primer ejemplo público del antecedente.
export function resolveConcepts(bundle: Bundle, slugs: readonly string[]) {
  return slugs.map(slug => {
    const source = bundle.sources.find(entry => entry.slug === slug);
    const step = bundle.release.modules.flatMap(unit => unit.steps).find(entry => entry.slug === slug);
    const example = source?.content.variants[0]?.tests.find(test => test.visible);
    if (!step || !source?.content.theory?.trim() || !example) {
      throw new Error(`${slug}: falta un concepto con explicación y ejemplo público.`);
    }
    const notes = conceptNotes(bundle.release.id, slug);
    return {
      edition: bundle.release.id, slug, skill: step.skill, title: source.content.title,
      label: notes.label ?? source.content.title, caption: notes.caption ?? source.content.objective,
      explanation: source.content.theory, example: { input: example.input, expected: example.expected },
    };
  });
}

// El banco actual cita la primera edición de lógica. Consultar el material
// nunca acredita una práctica ni participa en eligibleChallenges.
export function bankConcepts(reference: Bundle, challenge: { requires: string[] }) {
  return resolveConcepts(reference, challenge.requires.map(logicSlug));
}

export function validateMaterials(bundles: readonly Bundle[]) {
  const candidate = bundles.at(-1)!;
  for (const { content } of candidate.sources) resolveConcepts(candidate, content.prerequisiteSlugs);
  for (const item of trainingBank) bankConcepts(bundles[0], item);
}
