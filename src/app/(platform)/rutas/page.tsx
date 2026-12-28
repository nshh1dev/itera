import Link from "next/link";
import { ArrowRight, Check, ChevronRight, Compass } from "lucide-react";
import { Cordillera } from "./cordillera";
import { TrailNavigation } from "./trail-navigation";
import { ExerciseRow } from "@/components/learning/exercise-row";
import { ExerciseFavorite } from "@/components/progress/exercise-favorite";
import { favoriteIds } from "@/server/catalog";
import { currentUser } from "@/server/auth";
import { getPracticeNavigation } from "@/server/practice/navigation";
import { languageNames, levelNames, publicLanguage } from "@/lib/types";
import { exerciseHref, learningPathLevel } from "@/lib/learning-paths";
import { moduleForExercise } from "@/lib/learning-modules";
import { activePathExercise } from "@/lib/practice-navigation";
import { officialCatalog } from "@/lib/language-curriculum";
import { hasPythonCurriculum, publishedStructure } from "@/lib/python-curriculum";

export const metadata = { title: "Rutas de aprendizaje" };
const pageSize = 24;

export default async function PathsPage({ searchParams }: { searchParams: Promise<{ lenguaje?: string; desde?: string; pagina?: string }> }) {
  const user = await currentUser();
  const { lenguaje, desde, pagina } = await searchParams;
  const language = publicLanguage(lenguaje ?? user?.preference?.language);
  const { paths: routes, catalog, recommendation, startingPoint } = await getPracticeNavigation(user?.id, language);
  const byId = new Map(catalog.map(exercise => [exercise.id, exercise]));
  const paths = routes.map(path => ({
    ...path, href: `/rutas/${encodeURIComponent(path.slug)}?lenguaje=${language}`,
    exercises: path.items.flatMap(item => byId.get(item.exerciseId) ?? []),
  }));
  const assigned = new Set(paths.flatMap(path => path.exercises.map(item => item.id)));
  const independent = catalog.filter(exercise => !assigned.has(exercise.id));
  // El taller vuelve por identidad aunque el orden haya cambiado desde la visita.
  const returning = independent.findIndex(item => item.slug === desde);
  const pages = Math.ceil(independent.length / pageSize);
  const requested = Math.floor(Number(pagina)) || 1;
  const page = returning >= 0 ? Math.floor(returning / pageSize) + 1 : Math.max(1, Math.min(pages, requested));
  const visible = independent.slice((page - 1) * pageSize, page * pageSize);
  const pageHref = (number: number) => `/rutas?lenguaje=${language}&pagina=${number}#sin-ruta`;
  const favorites = user && visible.length ? await favoriteIds(user.id, language, visible.map(item => item.id)) : new Set<string>();
  const suggestedPath = recommendation ? paths.find(path => path.slug === recommendation.pathSlug)
    ?? paths.find(path => path.exercises.some(exercise => exercise.id === recommendation.exercise.id)) : undefined;
  const next = suggestedPath && activePathExercise(suggestedPath.exercises);
  const structure = publishedStructure(catalog);
  const activeModule = next && moduleForExercise(next.slug, hasPythonCurriculum(catalog) ? language : undefined, structure);
  const official = officialCatalog(catalog);
  const completed = official.filter(exercise => exercise.solved).length;
  return <TrailNavigation index from={independent[returning]?.slug}>
    <header className="trail-cover">
      <p className="trail-label"><Compass aria-hidden="true" />Tu recorrido · {languageNames[language]}</p>
      <h1>Rutas</h1>
      {official.length > 0 && <p>{completed} de {official.length} ejercicios superados</p>}
      {paths.length > 0 && <Cordillera stops={paths.map(path => ({
        title: path.title, href: path.href, suggested: path === suggestedPath,
      }))} />}
    </header>
    <ol className="path-index">
      {paths.map((path, i) => {
        const done = path.exercises.filter(exercise => exercise.solved).length;
        const total = path.exercises.length;
        const level = learningPathLevel(path.slug);
        const suggested = path === suggestedPath;
        const complete = total > 0 && total === done;
        return <li key={path.id} data-suggested={suggested || undefined}>
          <Link href={path.href} className="path-index-entry" aria-labelledby={`atlas-title-${i} atlas-count-${i}`} aria-describedby={`atlas-desc-${i}`}>
            <span className="trail-stop" aria-hidden="true">{complete ? <Check /> : i + 1}</span>
            <div>
              <p className="trail-label">{level && levelNames[level]}{structure && path.slug === "un-paso-mas" && " · Opcional"}</p>
              <h2 id={`atlas-title-${i}`}>{path.title}</h2>
              <p className="trail-meta" id={`atlas-count-${i}`}>{complete ? "Completada · " : ""}{done} de {total} ejercicios<span className="sr-only"> completados</span></p>
              <p id={`atlas-desc-${i}`} className="trail-meta">
                {suggested && activeModule?.path === path.slug
                  ? <strong>Módulo actual: {activeModule.title.replace(/^\d+\.\s*/, "")}</strong>
                  : path.description}
              </p>
            </div>
            <ChevronRight className="trail-arrow" aria-hidden="true" />
          </Link>
          {suggested && next && <>
            {startingPoint && <p className="trail-meta">{startingPoint}</p>}
            <Link className="trail-action" href={exerciseHref(next.slug, language, path.slug)}>
              {next.started ? "Retomar" : done ? "Continuar" : "Empezar"} · {next.title}<ArrowRight aria-hidden="true" />
            </Link>
          </>}
        </li>;
      })}
    </ol>
    {!paths.length && <p>Sin rutas disponibles.</p>}
    {independent.length > 0 && <details key={page} className="col-span-full border-t border-border" open={returning >= 0 || !!pagina}>
      <summary id="sin-ruta" className="scroll-mt-24 cursor-pointer py-3 text-lg font-bold">Ejercicios sin ruta ({independent.length})</summary>
      <ul>{visible.map(exercise => <li key={exercise.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center wrap-anywhere">
        <ExerciseRow exercise={exercise} language={language} />
        {user && <ExerciseFavorite userId={user.id} exerciseId={exercise.id} language={language} title={exercise.title} favorite={favorites.has(exercise.id)} />}
      </li>)}</ul>
      {pages > 1 && <nav aria-label="Paginación de ejercicios sin ruta" className="mt-4 flex flex-wrap items-center justify-between gap-3">
        {page > 1 ? <Link className="text-link" href={pageHref(page - 1)} prefetch={false}>Anterior</Link> : <span />}
        <span className="text-muted-foreground">{page} de {pages}</span>
        {page < pages ? <Link className="text-link" href={pageHref(page + 1)} prefetch={false}>Siguiente</Link> : <span />}
      </nav>}
    </details>}
  </TrailNavigation>;
}
