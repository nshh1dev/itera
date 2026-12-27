import Link from "next/link";
import { BookOpen, Compass } from "lucide-react";
import { Disclosure } from "@/components/arc/disclosure";
import { Children, type ReactNode } from "react";
import { learningHelp } from "@/lib/learning-help";
import { Concepts, type LoadConcepts } from "./study-help";

export type PreviousExercise = { title: string; href: string };

type Props = {
  objective: string; prerequisites: string[]; practiceGoals?: string[]; previousExercises?: PreviousExercise[];
  title?: string; statement?: string; children?: ReactNode; collapsibleTheory?: boolean; loadConcepts?: LoadConcepts;
};

export function LearningGuide({ objective, prerequisites, practiceGoals = [], previousExercises = [], title, statement, children, collapsibleTheory = false, loadConcepts }: Props) {
  const content = learningHelp({ title, statement, objective, practiceGoals, prerequisites });
  const hasDetails = content.goals.length > 0 || Children.toArray(children).some(child => child !== "");
  if (!hasDetails && !content.prerequisites.length && !previousExercises.length && !loadConcepts) return null;
  const links = previousExercises.length > 0 && <nav aria-label="Ejercicios previos recomendados" className="mt-3">
    <p className="text-sm text-muted-foreground">Repaso opcional</p>
    <ul className="mt-1 flex flex-col items-start">{previousExercises.map(exercise => <li key={exercise.href}>
      <Link className="text-link min-h-11 py-2 text-sm" href={exercise.href}>{exercise.title}</Link>
    </li>)}</ul>
  </nav>;
  const details = hasDetails && <div className="space-y-5 py-5">
    {content.goals.length > 0 && <div><h3 className="text-sm font-semibold">Qué vas a practicar</h3><ul className="mt-2 list-disc space-y-1 pl-4 text-base leading-7 text-muted-foreground">{content.goals.map(goal => <li key={goal}>{goal}</li>)}</ul></div>}
    {children}
  </div>;
  return <section aria-label="Guía de aprendizaje">
    {loadConcepts ? <Concepts load={loadConcepts} none={!previousExercises.length}>{links}</Concepts>
      : (content.prerequisites.length > 0 || previousExercises.length > 0) && <Disclosure triggerClassName="help-row" title={<><Compass aria-hidden="true" />Antes de empezar</>}><div className="pb-3">
        {content.prerequisites.length > 0 && <ul className="mt-2 list-disc space-y-1 pl-4 text-base leading-7 text-muted-foreground">{content.prerequisites.map(item => <li key={item}>{item}</li>)}</ul>}
        {links}
      </div></Disclosure>}
    {hasDetails && (collapsibleTheory ? <Disclosure defer triggerClassName="help-row" title={<><BookOpen aria-hidden="true" />Teoría y objetivos</>}>{details}</Disclosure> : details)}
  </section>;
}
