import Link from "next/link";
import { Disclosure } from "@/components/arc/disclosure";
import { modulesForPath } from "@/lib/learning-modules";
import { exerciseHref } from "@/lib/learning-paths";
import { moduleSkills } from "@/lib/skill-map";
import { hasPythonCurriculum } from "@/lib/python-curriculum";
import type { ExerciseCard, Language } from "@/lib/types";

export function SkillMap({ catalog, paths, language }: {
  catalog: ExerciseCard[]; paths: { slug: string; title: string; items: { exerciseId: string }[] }[]; language: Language;
}) {
  const python = hasPythonCurriculum(catalog);
  return <section className="progress-section" aria-labelledby="skill-heading">
    <h2 className="progress-section-title" id="skill-heading">Mapa de habilidades</h2>
    <p className="mb-3 max-w-prose text-sm leading-6 text-muted-foreground">«Practicado» indica que completaste los ejercicios. Intenta explicar la idea con un ejemplo nuevo para comprobar qué recuerdas.</p>
    {paths.map(path => {
      const ids = new Set(path.items.map(item => item.exerciseId));
      const skills = moduleSkills(modulesForPath(path.slug, python ? language : undefined, catalog), catalog.filter(item => ids.has(item.id)));
      if (!skills.length) return null;
      return <Disclosure defer key={path.slug} className="border-b" title={<><strong>{path.title}</strong>
        <span className="ml-auto shrink-0 tabular-nums">{skills.filter(s => s.done === s.total).length} / {skills.length} módulos</span></>}>
        <ol className="grid gap-4 pb-5 sm:grid-cols-2">{skills.map(({ unit, done, total, target, state }) =>
          <li key={unit.slug} className="min-w-0 border-l-2 border-border-soft pl-3">
            <p className="text-sm text-primary-text">{state} · {done} / {total}</p>
            <h3 className="font-bold">{unit.title}</h3>
            <p className="my-1 text-sm leading-6">{unit.readiness.join(" ")}</p>
            <Link className="text-link text-sm" href={exerciseHref(target.slug, language, path.slug) + (target.solved ? "&repaso=1" : "")}>
              {target.solved ? "Repasar" : target.started ? "Continuar" : "Empezar"} · {target.title}
            </Link>
          </li>)}</ol>
      </Disclosure>;
    })}
  </section>;
}
