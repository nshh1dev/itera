import Link from "next/link";
import { ArrowUpRight, Compass } from "lucide-react";
import { Cordillera } from "./cordillera";
import { currentUser } from "@/server/auth";
import { getPracticeNavigation } from "@/server/practice/navigation";
import { levelNames, publicLanguage } from "@/lib/types";
import { learningPathLevel } from "@/lib/learning-paths";
import { moduleForExercise } from "@/lib/learning-modules";
import { activePathExercise } from "@/lib/practice-navigation";
import { hasPythonCurriculum, publishedStructure } from "@/lib/python-curriculum";

export const metadata = { title: "Rutas de aprendizaje" };
export default async function PathsPage({ searchParams }: { searchParams: Promise<{ lenguaje?: string }> }) {
  const user = await currentUser();
  const language = publicLanguage((await searchParams).lenguaje ?? user?.preference?.language);
  const { paths: routes, catalog, recommendation } = await getPracticeNavigation(user?.id, language);
  const byId = new Map(catalog.map(exercise => [exercise.id, exercise]));
  const paths = routes.map(path => ({ ...path, exercises: path.items.flatMap(item => byId.get(item.exerciseId) ?? []) }));
  const suggestedPath = recommendation ? paths.find(path => path.slug === recommendation.pathSlug)
    ?? paths.find(path => path.exercises.some(exercise => exercise.id === recommendation.exercise.id)) : undefined;
  const next = suggestedPath && activePathExercise(suggestedPath.exercises);
  const activeModule = next && moduleForExercise(next.slug, hasPythonCurriculum(catalog) ? language : undefined, publishedStructure(catalog));
  return <div className="atlas-page">
    <div className="atlas-guide">
    <header><Compass aria-hidden="true" /><h1>Rutas</h1></header>
    <ol className="path-index">
      {paths.map((path, i) => {
        const done = path.exercises.filter(exercise => exercise.solved).length;
        const total = path.exercises.length;
        const level = learningPathLevel(path.slug);
        return <li key={path.id} data-suggested={suggestedPath?.slug === path.slug || undefined}>
          <Link href={`/rutas/${path.slug}?lenguaje=${language}`} className="path-index-entry" aria-label={`${path.title}: ${done} de ${total} ejercicios completados`} aria-describedby={`atlas-desc-${i}`}>
            <span className="path-index-number" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
            <span className="path-index-main">
              <span className="path-index-title">{path.title}</span>
              <span className="path-index-meta">{level && `${levelNames[level]} · `}{done} de {total} ejercicios</span>
              <span className="path-index-desc" id={`atlas-desc-${i}`}>
                {suggestedPath?.slug === path.slug && activeModule?.path === path.slug && <strong className="block text-primary-text">Módulo actual: {activeModule.title.replace(/^\d+\.\s*/, "")}</strong>}
                {path.description}
              </span>
            </span>
            <ArrowUpRight className="path-index-arrow" aria-hidden="true" />
          </Link>
        </li>;
      })}
    </ol>
    {!paths.length && <p>Sin rutas disponibles.</p>}
    </div>
    <Cordillera stops={paths.map(path => ({ title: path.title, description: path.description, href: `/rutas/${path.slug}?lenguaje=${language}` }))} />
  </div>;
}
