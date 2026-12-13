import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { db } from "@/server/db";
import { currentUser } from "@/server/auth";
import { getPracticeNavigation } from "@/server/practice-navigation";
import { levelNames, publicLanguage } from "@/lib/types";
import { learningPathLevel } from "@/lib/learning-paths";
import { languagePaths } from "@/lib/language-curriculum";

export const metadata = { title: "Rutas de aprendizaje" };
export default async function PathsPage({ searchParams }: { searchParams: Promise<{ lenguaje?: string }> }) {
  const user = await currentUser();
  const language = publicLanguage((await searchParams).lenguaje ?? user?.preference?.language);
  const [storedPaths, { catalog, recommendation }] = await Promise.all([
    db.learningPath.findMany({ orderBy: { order: "asc" }, include: { items: { orderBy: { position: "asc" }, select: { exerciseId: true } } } }),
    getPracticeNavigation(user?.id, language),
  ]);
  const paths = languagePaths(storedPaths, catalog, language).map(path => ({ ...path, exercises: path.items.flatMap(item => catalog.filter(exercise => exercise.id === item.exerciseId)) }));
  const suggestedPath = recommendation ? paths.find(path => path.slug === recommendation.pathSlug)
    ?? paths.find(path => path.exercises.some(exercise => exercise.id === recommendation.exercise.id)) : undefined;
  return <div className="page-container">
    <h1 className="page-title">Rutas</h1>
    <ol className="path-index">
      {paths.map((path, i) => {
        const done = path.exercises.filter(exercise => exercise.solved).length;
        const total = path.exercises.length;
        const level = learningPathLevel(path.slug);
        const percent = total ? Math.round(done / total * 100) : 0;
        return <li key={path.id}>
          <Link href={`/rutas/${path.slug}?lenguaje=${language}`} className="path-index-entry group" aria-label={`${path.title}: ${done} de ${total} ejercicios completados`}>
            <span className="path-index-number" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
            <span className="path-index-main">
              <span className="path-index-title">{path.title}{suggestedPath?.slug === path.slug && <span className="path-index-next">Siguiente</span>}</span>
              <span className="path-index-desc">{path.description}</span>
              <span className="path-index-meta">{level ? levelNames[level] : "A tu ritmo"} · {done} de {total} ejercicios</span>
            </span>
            <span className="path-index-side">
              <span className="path-index-percent">{percent}%</span>
              <span className="path-index-track" aria-hidden="true"><span className="path-index-fill" style={{ width: `${percent}%` }} /></span>
              <ArrowRight className="path-index-arrow" aria-hidden="true" />
            </span>
          </Link>
        </li>;
      })}
    </ol>
  </div>;
}
