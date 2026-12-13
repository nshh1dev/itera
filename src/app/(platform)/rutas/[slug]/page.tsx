import Link from "next/link";
import { Fragment } from "react";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { db } from "@/server/db";
import { currentUser } from "@/server/auth";
import { getCatalog } from "@/server/catalog";
import { ExerciseRow } from "@/components/exercise-row";
import { modulesForPath } from "@/lib/learning-modules";
import { levelNames, publicLanguage } from "@/lib/types";
import { LanguageNavigation } from "@/components/language-navigation";
import { learningPaths } from "@/lib/learning-paths";
import { Disclosure } from "@/components/arc/disclosure";
import { activePathExercise } from "@/lib/practice-navigation";
import { PathCompletion, PathReview } from "@/components/path-review";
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
  const modules = modulesForPath(slug, hasPythonCurriculum(catalog) ? language : undefined);
  const definition = learningPaths.find(path => path.slug === slug);
  const next = definition ? learningPaths.find(path => path.order > definition.order) : undefined;
  const nextExercise = activePathExercise(exercises);
  const completed = Boolean(user) && modules.length > 0 && exercises.length > 0 && exercises.every(exercise => exercise.solved);
  const done = exercises.filter(e => e.solved).length;
  return <div className="poster-page">
    <header className="poster-cover">
      <Link href={`/rutas?lenguaje=${language}`}><ArrowLeft aria-hidden="true" />Todas las rutas</Link>
      <div>
        {definition && <p>{levelNames[definition.level]}</p>}
        <h1>{path.title}</h1>
      </div>
      <svg viewBox="0 0 360 180" fill="currentColor" aria-hidden="true">
        <path d="M0 180A180 180 0 0 1 180 0v60A120 120 0 0 0 60 180ZM90 180a90 90 0 0 1 90-90v90Z"/>
        <g transform={`rotate(${(definition?.order ?? 1) * 90} 270 90)`}>
          <path d="M180 0h90v90a90 90 0 0 1-90-90ZM360 0v90h-90a90 90 0 0 1 90-90ZM360 180h-90V90a90 90 0 0 1 90 90ZM180 180V90h90a90 90 0 0 1-90 90Z"/>
        </g>
      </svg>
      <div className="poster-count"><strong>{done} / {exercises.length}</strong> completados</div>
    </header>
    <div className="poster-syllabus">
    <LanguageNavigation language={language} pathname={`/rutas/${encodeURIComponent(slug)}`} label="Lenguaje de la ruta" />
    {completed && <PathCompletion language={language} count={exercises.length} />}
    <div className="route-content">
    {modules.map((module, index) => {
      const entries = module.slugs.flatMap(slug => exercises.filter(exercise => exercise.slug === slug));
      if (!entries.length) return null;
      const active = entries.some(exercise => exercise.id === nextExercise?.id);
      const group = module.group && module.group !== modules[index - 1]?.group ? module.group : undefined;
      return <Fragment key={`${language}-${module.slug}-${active}`}>
        {group && <h2 className="route-group">{group}</h2>}
        <Disclosure defaultOpen={active} className={`route-module${active ? " route-module-active" : ""}`}
          triggerClassName="route-toggle"
          title={<>
            <span className="path-index-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
            <span className="route-module-name">{module.title.replace(/^\d+\.\s*/, "")}</span>
            <span className="route-module-count">{entries.filter(exercise => exercise.solved).length} / {entries.length}</span>
          </>}>
        <section id={`module-${module.slug}`} aria-label={module.title}>
        <p className="learning-copy mb-4 text-muted-foreground">{module.objective.charAt(0).toUpperCase()}{module.objective.slice(1).replace(/\.\s*·\s*/g, ". ")}</p>
        {entries.map(exercise => <ExerciseRow key={exercise.id} exercise={{ ...exercise, order: exercises.findIndex(entry => entry.id === exercise.id) }} language={language} pathSlug={slug} recommended={exercise.id === nextExercise?.id} />)}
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
