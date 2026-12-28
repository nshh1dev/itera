import Link from "next/link";
import { Disclosure } from "@/components/arc/disclosure";
import { CheckBreakdown } from "@/components/progress/check-breakdown";
import { modulesForPath } from "@/lib/learning-modules";
import { exerciseHref } from "@/lib/learning-paths";
import { moduleSkills } from "@/lib/skill-map";
import { hasPythonCurriculum } from "@/lib/python-curriculum";
import type { ExerciseCard, Language } from "@/lib/types";

export function SkillMap({ catalog, paths, language, checks }: {
  catalog: ExerciseCard[]; paths: { slug: string; title: string; items: { exerciseId: string }[] }[]; language: Language;
  checks: Map<string, { passed: number; failed: number }>;
}) {
  const python = hasPythonCurriculum(catalog);
  return <section className="progress-section" aria-labelledby="skill-heading">
    <h2 className="progress-section-title scroll-mt-24" id="skill-heading">Mapa de habilidades</h2>
    <p className="mb-3 max-w-prose text-sm leading-6 text-muted-foreground">«Practicado» indica que completaste los ejercicios. Las barras cuentan cada comprobación de solución, incluidos los repasos. Un fallo posterior conserva el aprobado.</p>
    {paths.map(path => {
      const ids = new Set(path.items.map(item => item.exerciseId));
      const exercises = catalog.filter(item => ids.has(item.id));
      const bySlug = new Map(exercises.map(item => [item.slug, item]));
      const skills = moduleSkills(modulesForPath(path.slug, python ? language : undefined, catalog), exercises);
      if (!skills.length) return null;
      return <Disclosure defer key={path.slug} className="border-b" title={<><strong>{path.title}</strong>
        <span className="ml-auto shrink-0 tabular-nums">{skills.filter(s => s.done === s.total).length} / {skills.length} módulos</span></>}>
        <ol className="grid gap-4 pb-5 sm:grid-cols-2">{skills.map(({ unit, done, total, target, state }) => {
          const rows = unit.slugs.flatMap(slug => bySlug.get(slug) ?? []);
          const passed = rows.reduce((sum, row) => sum + (checks.get(row.id)?.passed ?? 0), 0);
          const failed = rows.reduce((sum, row) => sum + (checks.get(row.id)?.failed ?? 0), 0);
          const difficult = rows.find(row => !row.solved && checks.get(row.id)?.failed);
          return <li key={unit.slug} className="min-w-0 border-l-2 border-border-soft pl-3">
            <p className="text-sm text-primary-text">{state} · {done} / {total}</p>
            <h3 className="font-bold">{unit.title}</h3>
            <p className="my-1 text-sm leading-6">{unit.readiness.join(" ")}</p>
            <CheckBreakdown passed={passed} failed={failed} />
            {difficult && <p className="mb-1 text-sm">Revisa el primer dato que cambia en «{difficult.title}» y predice el resultado antes de corregir.</p>}
            <Link className="text-link text-sm" href={exerciseHref(target.slug, language, path.slug) + (target.solved ? "&repaso=1" : "")}>
              {target.solved ? "Repasar" : target.started ? "Continuar" : "Empezar"} · {target.title}
            </Link>
          </li>;
        })}</ol>
      </Disclosure>;
    })}
  </section>;
}
