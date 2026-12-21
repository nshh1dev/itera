import { Panorama } from "@/components/panorama";
import { consolidation } from "@/lib/consolidation";
import Link from "next/link";
import { Fragment } from "react";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { db } from "@/server/db";
import { currentUser } from "@/server/auth";
import { trainingLabel } from "@/server/training/content";
import { openTraining } from "@/server/training/actions";
import { Button } from "@/components/ui/button";
import { getCatalog } from "@/server/catalog";
import { ExerciseRow } from "@/components/learning/exercise-row";
import { modulesForPath } from "@/lib/learning-modules";
import { levelNames, publicLanguage } from "@/lib/types";
import { exerciseHref, learningPaths } from "@/lib/learning-paths";
import { Disclosure } from "@/components/arc/disclosure";
import { activePathExercise } from "@/lib/practice-navigation";
import { PathCompletion, PathReview } from "@/components/learning/path-review";
import { languagePaths } from "@/lib/language-curriculum";
import { hasPythonCurriculum } from "@/lib/python-curriculum";

export default async function PathPage({ params, searchParams }: { params: Promise<{slug:string}>; searchParams: Promise<{lenguaje?:string}> }) {
  const {slug} = await params;
  const user = await currentUser();
  const language = publicLanguage((await searchParams).lenguaje ?? user?.preference?.language);
  const [path, catalog] = await Promise.all([
    db.learningPath.findUnique({ where: { slug }, include: { items: { orderBy: { position: "asc" } } } }),
    getCatalog(user?.id, language),
  ]);
  if (!path) notFound();
  const resolvedPath = languagePaths([path], catalog, language)[0];
  const exercises = resolvedPath.items.flatMap(item => { const exercise = catalog.find(e => e.id === item.exerciseId); return exercise ? [exercise] : []; });
  const modules = modulesForPath(slug, hasPythonCurriculum(catalog) ? language : undefined, catalog);
  const definition = learningPaths.find(path => path.slug === slug);
  const next = definition ? learningPaths.find(path => path.order > definition.order) : undefined;
  const nextExercise = activePathExercise(exercises);
  const activeModule = nextExercise && modules.find(module => module.slugs.includes(nextExercise.slug));
  const completed = Boolean(user) && modules.length > 0 && exercises.length > 0 && exercises.every(exercise => exercise.solved);
  const done = exercises.filter(e => e.solved).length;
  const training = completed && user && await trainingLabel(user.id, catalog);
  return <div className="trail-page">
    <header className="trail-cover">
      <Link href={`/rutas?lenguaje=${language}`}><ArrowLeft aria-hidden="true" />Todas las rutas</Link>
      <div>
        {definition && <p>{levelNames[definition.level]}</p>}
        <h1>{path.title}</h1>
      </div>
      <Panorama />
      <div className="trail-count"><strong>{done} / {exercises.length}</strong> completados</div>
      {nextExercise && <Link className="text-link mt-3" href={exerciseHref(nextExercise.slug, language, slug)}>
        {nextExercise.started ? "Retomar" : "Empezar"} · {nextExercise.title}
      </Link>}
      {activeModule && <a className="text-link" href={`#modulo-${activeModule.slug}`}>Ir al módulo actual: {activeModule.title.replace(/^\d+\.\s*/, "")}</a>}
    </header>
    <div className="trail-syllabus">
    {completed && <PathCompletion language={language} count={exercises.length} />}
    {training && <form className="mt-3" action={openTraining.bind(null, slug)}>
      <Button variant="outline" type="submit">{training}</Button>
    </form>}
    <div className="route-content">
    {modules.map((module, index) => {
      const entries = module.slugs.flatMap(slug => exercises.filter(exercise => exercise.slug === slug));
      if (!entries.length) return null;
      const active = module === activeModule;
      const count = entries.filter(exercise => exercise.solved).length;
      const state = count === entries.length ? "Completado" : active ? "Siguiente paso" : entries.some(e => e.started || e.solved) ? "En curso" : "Pendiente";
      const group = module.group && module.group !== modules[index - 1]?.group ? module.group : undefined;
      return <Fragment key={`${language}-${module.slug}-${active}`}>
        {group && <h2 className="route-group">{group}</h2>}
        <Disclosure defaultOpen={active} className={`route-module${count === entries.length ? " route-done" : ""}${active ? " route-module-active" : ""}`}
          triggerClassName="route-toggle"
          title={<>
            <span className="path-index-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
            <span id={`modulo-${module.slug}`} className="route-module-name scroll-mt-24"><span className="route-stage">{state}</span>{module.title.replace(/^\d+\.\s*/, "")}</span>
            <span className="route-module-count">{count} / {entries.length}</span>
          </>}>
        <section id={`module-${module.slug}`} aria-label={module.title}>
        <p className="learning-copy mb-4 text-muted-foreground">{module.objective.charAt(0).toUpperCase()}{module.objective.slice(1).replace(/\.\s*·\s*/g, ". ")}</p>
        {entries.map(exercise => <ExerciseRow key={exercise.id} exercise={{ ...exercise, order: exercises.findIndex(entry => entry.id === exercise.id) }} language={language} pathSlug={slug} recommended={exercise.id === nextExercise?.id} />)}
        {hasPythonCurriculum(catalog) && (module.question ?? consolidation[module.slug]) && <div className="mt-4 border-t border-border-soft py-4">
          <h3 className="font-bold text-primary-text">Reto de cierre</h3>
          <p className="mt-1 max-w-prose leading-7">{(module.question ?? consolidation[module.slug])}</p>
          <p className="mt-2 text-sm text-muted-foreground">Inténtalo sin pistas y explica tu decisión. Es opcional y no suma progreso.</p>
        </div>}
        </section>
      </Disclosure>
      </Fragment>;
    })}
    {exercises.filter(exercise => !modules.some(module => module.slugs.includes(exercise.slug))).map(exercise => <ExerciseRow key={exercise.id} exercise={exercise} language={language} pathSlug={slug} />)}
    {modules.length > 0 && <PathReview pathSlug={slug} language={language} modules={modules} exercises={exercises} next={next} />}
    </div>
    </div>
  </div>;
}
