import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import type { ExerciseCard, Language } from "@/lib/types";
import { levelNames } from "@/lib/types";
import { exerciseHref } from "@/lib/learning-paths";
import { exerciseState } from "@/lib/practice-navigation";
import { exerciseSkillSummary } from "@/lib/exercise-skills";

export function ExerciseRow({ exercise: e, language = "python", catalogSuffix = "" }: { exercise: ExerciseCard; language?: Language; catalogSuffix?: string }) {
  const summary = exerciseSkillSummary(e);
  return <Link href={exerciseHref(e.slug, language) + catalogSuffix} className="list-entry exercise-row group" data-state={e.solved ? "done" : e.started ? "started" : "new"}>
    <span className="exercise-row-main">
      <span className="exercise-row-title">{e.title}</span>
      {summary && <span className="exercise-row-summary">{summary}</span>}
      <span className="exercise-row-mobile-meta">{levelNames[e.level]} · {e.minutes} min</span>
    </span>
    <span className="exercise-row-state">{e.solved && <Check className="size-5 text-success-text" aria-hidden="true" />}<span>{exerciseState(e)}</span></span>
    <span className="exercise-row-level">{levelNames[e.level]}</span>
    <span className="exercise-row-minutes">{e.minutes} min</span>
    <ArrowRight aria-hidden="true" className="exercise-row-arrow" />
  </Link>;
}
