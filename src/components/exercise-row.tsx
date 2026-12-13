import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import type { ExerciseCard, Language } from "@/lib/types";
import { levelNames } from "@/lib/types";
import { exerciseHref } from "@/lib/learning-paths";
import { exerciseState } from "@/lib/practice-navigation";
import { exerciseSkillSummary } from "@/lib/exercise-skills";

export function ExerciseRow({ exercise: e, language = "python", pathSlug, recommended = false }: { exercise: ExerciseCard; language?: Language; pathSlug?: string; recommended?: boolean }) {
  const summary = exerciseSkillSummary(e);
  return <Link href={exerciseHref(e.slug, language, pathSlug)} className="list-entry exercise-row group" aria-current={recommended ? "step" : undefined}>
    {pathSlug && <span className="exercise-row-number" aria-hidden="true">{String(e.order + 1).padStart(2, "0")}</span>}
    <span className="exercise-row-main">
      <span className="exercise-row-title">{e.title}{recommended && <span className="exercise-row-next">{e.started ? "En curso" : "Siguiente"}</span>}</span>
      {summary && <span className="exercise-row-summary">{summary}</span>}
      <span className="exercise-row-mobile-meta">{levelNames[e.level]} · {e.minutes} min</span>
      {e.solvedOther && <span className="exercise-row-summary">Resuelto en otro lenguaje</span>}
    </span>
    <span className="exercise-row-state">{e.solved && <Check className="size-5 text-success-text" aria-hidden="true" />}<span className={recommended ? "exercise-row-cta" : undefined}>{recommended ? e.started ? "Continuar" : "Empezar" : exerciseState(e)}</span></span>
    <span className="exercise-row-level">{levelNames[e.level]}</span>
    <span className="exercise-row-minutes">{e.minutes} min</span>
    <ArrowRight aria-hidden="true" className="exercise-row-arrow" />
  </Link>;
}
