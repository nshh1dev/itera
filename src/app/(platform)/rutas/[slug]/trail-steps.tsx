import Link from "next/link";
import { ArrowRight, Check, ChevronRight } from "lucide-react";
import { exerciseSkillSummary } from "@/lib/exercise-skills";
import { exerciseHref } from "@/lib/path-navigation";
import { exerciseState } from "@/lib/practice-navigation";
import type { ExerciseCard, Language } from "@/lib/types";

type Props = {
  steps: { exercise: ExerciseCard; position: number; star?: React.ReactNode }[];
  pathSlug: string;
  language: Language;
  logic: boolean;
  current?: string;
  continuing: boolean;
};

export function TrailSteps({ steps, pathSlug, language, logic, current, continuing }: Props) {
  return <ol className="trail-steps">
    {steps.map(({ exercise, position, star }) => {
      const active = exercise.id === current;
      // En la edición de lógica, practiceGoals contiene la pregunta para después del intento.
      const objective = logic ? exercise.description : exerciseSkillSummary(exercise);
      return <li key={exercise.id} value={position} className="flex items-center">
        <Link className="trail-step min-w-0 flex-1 wrap-anywhere" id={`paso-${exercise.slug}`} aria-current={active ? "step" : undefined}
          href={exerciseHref(exercise.slug, language, pathSlug)} prefetch={false}>
          <span className="trail-stop" aria-hidden="true">{exercise.solved ? <Check /> : position}</span>
          <span>
            <span className="sr-only">Paso {position}. {exerciseState(exercise)}. </span>
            <strong>{exercise.title}</strong>
            <span className="trail-meta">
              {!active && exercise.started && !exercise.solved && <b aria-hidden="true">En progreso · </b>}
              {objective && `${objective.replace(/\.$/, "")} `}<span className="whitespace-nowrap">{objective && "· "}{exercise.minutes} min</span>
            </span>
          </span>
          {active ? <span className="trail-action">
            <span>{exercise.started || continuing ? "Continuar" : "Empezar"}</span><ArrowRight aria-hidden="true" />
          </span> : <ChevronRight className="trail-arrow" aria-hidden="true" />}
        </Link>
        {star}
      </li>;
    })}
  </ol>;
}
