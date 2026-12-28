import { Landscape } from "@/components/landscape";
import { consolidation } from "@/lib/consolidation";
import Link from "next/link";
import { Fragment } from "react";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ListOrdered } from "lucide-react";
import { db } from "@/server/db";
import { currentUser } from "@/server/auth";
import { trainingLabel } from "@/server/training/content";
import { openTraining } from "@/server/training/actions";
import { Button } from "@/components/ui/button";
import { favoriteIds, getCatalog } from "@/server/catalog";
import { ExerciseFavorite } from "@/components/progress/exercise-favorite";
import { modulesForPath } from "@/lib/learning-modules";
import { levelNames, publicLanguage } from "@/lib/types";
import { exerciseHref, learningPaths } from "@/lib/learning-paths";
import { Disclosure } from "@/components/arc/disclosure";
import { activePathExercise } from "@/lib/practice-navigation";
import { PathCompletion, PathReview } from "@/components/learning/path-review";
import { practicePaths } from "@/lib/language-curriculum";
import { hasPythonCurriculum, publishedStructure } from "@/lib/python-curriculum";
import { TrailSteps } from "./trail-steps";
import { TrailNavigation } from "../trail-navigation";

export default async function PathPage({ params, searchParams }: { params: Promise<{slug:string}>; searchParams: Promise<{lenguaje?:string}> }) {
  const {slug} = await params;
  const user = await currentUser();
  const language = publicLanguage((await searchParams).lenguaje ?? user?.preference?.language);
  const [path, catalog, favorites] = await Promise.all([
    db.learningPath.findUnique({ where: { slug }, include: { items: { orderBy: { position: "asc" } } } }),
    getCatalog(user?.id, language),
    favoriteIds(user?.id, language),
  ]);
  if (!path) notFound();
  const resolvedPath = practicePaths([path], catalog, language)[0];
  const byId = new Map(catalog.map(exercise => [exercise.id, exercise]));
  const exercises = resolvedPath.items.flatMap(item => byId.get(item.exerciseId) ?? []);
  const steps = new Map(exercises.map((exercise, i) => [exercise.slug, {
    exercise, position: i + 1,
    star: user && <ExerciseFavorite userId={user.id} exerciseId={exercise.id} language={language}
      title={exercise.title} favorite={favorites.has(exercise.id)} />,
  }]));
  const python = hasPythonCurriculum(catalog);
  const logic = !!publishedStructure(catalog);
  const modules = modulesForPath(slug, python ? language : undefined, catalog);
  const stages = modules.map(module => ({
    ...module,
    name: module.title.replace(/^\d+\.\s*/, ""),
    entries: module.slugs.flatMap(key => steps.get(key) ?? []),
  })).filter(module => module.entries.length);
  const grouped = new Set(stages.flatMap(module => module.slugs));
  const remaining = [...steps.values()].filter(({ exercise }) => !grouped.has(exercise.slug));
  const definition = learningPaths.find(path => path.slug === slug);
  const next = definition ? learningPaths.find(path => path.order > definition.order) : undefined;
  const nextExercise = activePathExercise(exercises);
  const activeModule = nextExercise && stages.find(module => module.slugs.includes(nextExercise.slug));
  const done = exercises.filter(e => e.solved).length;
  const completed = Boolean(user) && stages.length > 0 && done === exercises.length;
  const training = completed && user && await trainingLabel(user.id, catalog);
  const trail = { language, pathSlug: slug, current: nextExercise?.id, continuing: done > 0 };
  return <TrailNavigation>
    <header className="trail-cover">
      <Link className="trail-back" href={`/rutas?lenguaje=${language}`}><ArrowLeft aria-hidden="true" />Todas las rutas</Link>
      {definition && <p className="trail-label">{levelNames[definition.level]}</p>}
      <h1>{path.title}</h1>
      {exercises.length > 0 && <>
        <p className="trail-count">{done} / {exercises.length} completados</p>
        <progress className="trail-progress" value={done} max={exercises.length} aria-label="Ejercicios completados" />
      </>}
      {nextExercise && <Link className="trail-resume" href={exerciseHref(nextExercise.slug, language, slug)}>
        <span>{nextExercise.started ? "Retomar" : done ? "Continuar" : "Empezar"} · Paso {steps.get(nextExercise.slug)?.position}</span>
        {nextExercise.title}<ArrowRight aria-hidden="true" />
      </Link>}
      {activeModule && <a className="trail-jump" href={`#modulo-${activeModule.slug}`}>Ir al módulo actual</a>}
      {stages.length > 0 && <details className="trail-index">
        <summary><ListOrdered aria-hidden="true" />Índice de etapas</summary>
        <ol>{stages.map((stage, index) => <li key={stage.slug}>
          <a href={`#modulo-${stage.slug}`}>{index + 1}. {stage.name}</a>
        </li>)}</ol>
      </details>}
      <div className="trail-landscape"><Landscape /></div>
    </header>
    <div className="trail-syllabus">
      {!exercises.length && <p>Aún no hay ejercicios publicados en esta ruta.</p>}
      {completed && <PathCompletion language={language} count={exercises.length} />}
      {training && <form className="mt-3" action={openTraining.bind(null, slug)}>
        <Button variant="outline" type="submit">{training}</Button>
      </form>}
      {stages.length > 0 && !stages[0].group && <h2 className="sr-only">Etapas de la ruta</h2>}
      {stages.map((module, index) => {
        const active = module === activeModule;
        const count = module.entries.filter(step => step.exercise.solved).length;
        const state = count === module.entries.length ? "Completada" : active ? "Siguiente paso"
          : module.entries.some(step => step.exercise.started || step.exercise.solved) ? "En curso" : "Pendiente";
        const question = python && (module.question ?? consolidation[module.slug]);
        return <Fragment key={module.slug}>
          {module.group && module.group !== stages[index - 1]?.group && <h2 className="route-group">{module.group}</h2>}
          <Disclosure defaultOpen className={`route-module${active ? " route-module-active" : ""}`}
            triggerClassName="route-toggle"
            title={<>
              <span id={`modulo-${module.slug}`} className="route-module-name">
                <span className="trail-label">Etapa {index + 1} · {state}</span>{module.name}
              </span>
              <span className="trail-meta">{count} / {module.entries.length}</span>
            </>}>
            <section id={`module-${module.slug}`} aria-label={module.title}>
              <TrailSteps {...trail} steps={module.entries} logic={logic} />
              <details className="trail-notes">
                <summary>Objetivo{question && " y reto de cierre"}</summary>
                <p>{module.objective.charAt(0).toUpperCase()}{module.objective.slice(1).replace(/\.\s*·\s*/g, ". ")}</p>
                {question && <>
                  <h4 className="mt-3 font-bold">Reto de cierre</h4>
                  <p>{question}</p>
                  <p className="trail-meta">Inténtalo sin pistas y explica tu decisión. Es opcional y no suma progreso.</p>
                </>}
              </details>
            </section>
          </Disclosure>
        </Fragment>;
      })}
      {remaining.length > 0 && <TrailSteps {...trail} steps={remaining} logic={false} />}
      {stages.length > 0 && <PathReview pathSlug={slug} language={language} modules={modules} exercises={exercises} next={next} />}
    </div>
  </TrailNavigation>;
}
