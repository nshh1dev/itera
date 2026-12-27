import Link from "next/link";
import { ArrowRight, Check, ChevronRight, Compass } from "lucide-react";
import { Cordillera } from "./cordillera";
import { currentUser } from "@/server/auth";
import { getPracticeNavigation } from "@/server/practice/navigation";
import { languageNames, levelNames, publicLanguage } from "@/lib/types";
import { exerciseHref, learningPathLevel } from "@/lib/learning-paths";
import { moduleForExercise } from "@/lib/learning-modules";
import { activePathExercise } from "@/lib/practice-navigation";
import { officialCatalog } from "@/lib/language-curriculum";
import { hasPythonCurriculum, publishedStructure } from "@/lib/python-curriculum";

export const metadata = { title: "Rutas de aprendizaje" };
export default async function PathsPage({ searchParams }: { searchParams: Promise<{ lenguaje?: string }> }) {
  const user = await currentUser();
  const language = publicLanguage((await searchParams).lenguaje ?? user?.preference?.language);
  const { paths: routes, catalog, recommendation, startingPoint } = await getPracticeNavigation(user?.id, language);
  const byId = new Map(catalog.map(exercise => [exercise.id, exercise]));
  const paths = routes.map(path => ({
    ...path, href: `/rutas/${encodeURIComponent(path.slug)}?lenguaje=${language}`,
    exercises: path.items.flatMap(item => byId.get(item.exerciseId) ?? []),
  }));
  const suggestedPath = recommendation ? paths.find(path => path.slug === recommendation.pathSlug)
    ?? paths.find(path => path.exercises.some(exercise => exercise.id === recommendation.exercise.id)) : undefined;
  const next = suggestedPath && activePathExercise(suggestedPath.exercises);
  const structure = publishedStructure(catalog);
  const activeModule = next && moduleForExercise(next.slug, hasPythonCurriculum(catalog) ? language : undefined, structure);
  const official = officialCatalog(catalog);
  const completed = official.filter(exercise => exercise.solved).length;
  return <div className="trail-page atlas-page">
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
  </div>;
}
