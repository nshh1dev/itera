import "server-only";
import { db } from "./db";
import { getCatalog } from "./catalog";
import { publicLanguage, type Language } from "@/lib/types";
import { personalizedPractice } from "@/lib/practice-navigation";
import { getLearningSummary } from "./learning";
import { dashboardOverview } from "@/lib/dashboard";
import { languagePaths } from "@/lib/language-curriculum";

export async function getPracticeNavigation(userId: string | undefined, preference: Language) {
  const preferred = publicLanguage(preference);
  const [catalog, contexts, paths, learning] = await Promise.all([
    getCatalog(userId, preferred),
    userId ? db.practiceContext.findMany({ where: { userId, language: preferred, exercise: { published: true } }, orderBy: { visitedAt: "desc" } }) : [],
    db.learningPath.findMany({ orderBy: { order: "asc" }, select: { id: true, slug: true, title: true, description: true, items: { orderBy: { position: "asc" }, select: { exerciseId: true } } } }),
    userId ? getLearningSummary(userId, preferred) : null,
  ]);
  const routesForPython = languagePaths(paths, catalog, preferred);
  const entries = catalog.map(exercise => {
    const language = preferred;
    const context = contexts.find(item => item.exerciseId === exercise.id && item.language === language);
    const routes = routesForPython.filter(path => path.items.some(item => item.exerciseId === exercise.id)).map(path => path.slug);
    return { exercise, language, pathSlug: context?.pathSlug && routes.includes(context.pathSlug) ? context.pathSlug : undefined, routes, date: [exercise.continuationAt, context?.visitedAt.toISOString()].filter(Boolean).sort().at(-1) };
  });
  const recommendation = personalizedPractice(entries, preferred, learning?.path.slug);
  if (recommendation && !entries.some(entry => entry.language === preferred && entry.date)) recommendation.pathSlug ??= entries.find(entry => entry.language === recommendation.language && entry.exercise.id === recommendation.exercise.id)?.routes[0];
  const language = recommendation?.language ?? preferred;
  const lastPath = contexts.find(context => context.language === preferred && context.pathSlug && paths.some(path => path.slug === context.pathSlug));
  // Una ruta completada sigue siendo la ruta actual: no ocultar su finalización
  // sustituyéndola automáticamente por otra con ejercicios pendientes.
  const overview = dashboardOverview({ catalog, paths: routesForPython, recommendation, currentPathSlug: lastPath?.pathSlug ?? learning?.path.slug });
  return { recommendation, language, catalog, paths: routesForPython, ...overview };
}
