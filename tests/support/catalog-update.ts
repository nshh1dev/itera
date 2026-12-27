import { logicRelease, logicSources } from "../../content/python/exercises/python-logic-edition";
import { logicV1 } from "../../content/python/curriculum/python-logic-curriculum";
import { assembleEdition, pythonEditionFingerprint, type Bundle } from "../../prisma/python-transition";

export const baseline = { release: logicRelease, sources: logicSources };
export const projectSlug = logicSources.find(item => item.content.variants[0].project)!.slug;

export function extension(): Bundle {
  const structure = structuredClone(logicV1);
  structure.id = "ensayo-ampliacion";
  const skills = new Map(logicRelease.modules.flatMap(unit => unit.steps.map(step => [step.slug, step.skill] as const)));
  const additions = Array.from({ length: 5 }, (_, i) => ({
    slug: `ensayo-decision-${i + 1}`, skill: `decision-${i + 1}`,
  }));
  structure.modules[0].title = "El orden de las instrucciones";
  structure.modules[0].slugs.unshift(...additions.map(item => item.slug));
  for (const item of additions) skills.set(item.slug, item.skill);
  const sources = structuredClone(logicSources);
  sources[0].content.title = "Una instrucción inicial";
  sources.find(item => item.slug === projectSlug)!.content.title = "Proyecto revisado";
  const retired = sources.at(-1)!.slug;
  const replacement = { slug: "ensayo-otra-logica", skill: "otra-decision" };
  structure.modules.at(-1)!.slugs.splice(-1, 1, replacement.slug);
  skills.set(replacement.slug, replacement.skill);
  sources.at(-1)!.slug = replacement.slug;
  const review = { from: logicRelease.fingerprint, equivalent: [sources[0].slug, projectSlug], retire: [retired] };
  sources.push(...additions.map(({ slug }) => ({ ...structuredClone(logicSources[0]), slug })));
  const next = assembleEdition(structure, sources.map(entry => ({ ...entry, skill: skills.get(entry.slug)! })), review, "");
  next.release.fingerprint = pythonEditionFingerprint(next.release, next.sources);
  return next;
}
