import "server-only";
import { db } from "@/server/db";
import { getCatalog } from "@/server/catalog";
import { publicLanguage, type Language } from "@/lib/types";
import { personalizedPractice } from "@/lib/practice-navigation";
import { getLearningSummary } from "@/server/learning/summary";
import { dashboardOverview } from "@/lib/dashboard";
import { isOptionalStep, practicePaths, logicMilestone } from "@/lib/language-curriculum";
import { publishedStructure } from "@/lib/python-curriculum";

export async function getPracticeNavigation(userId: string | undefined, preference: Language) {
  const preferred = publicLanguage(preference);
  const catalogPromise = getCatalog(userId, preferred);
  const [catalog, contexts, paths, learning] = await Promise.all([
    catalogPromise,
    userId ? db.practiceContext.findMany({ where: { userId, language: preferred, exercise: { published: true } }, orderBy: { visitedAt: "desc" } }) : [],
    db.learningPath.findMany({ orderBy: { order: "asc" }, select: { id: true, slug: true, title: true, description: true, items: { orderBy: { position: "asc" }, select: { exerciseId: true } } } }),
    userId ? catalogPromise.then(entries => getLearningSummary(userId, preferred, entries)) : null,
  ]);
  const routesForPython = practicePaths(paths, catalog, preferred);
  const entries = catalog.map(exercise => {
    const language = preferred;
    const context = contexts.find(item => item.exerciseId === exercise.id && item.language === language);
    const routes = routesForPython.filter(path => path.items.some(item => item.exerciseId === exercise.id)).map(path => path.slug);
    return { exercise, language, pathSlug: context?.pathSlug && routes.includes(context.pathSlug) ? context.pathSlug : undefined, routes, date: [exercise.continuationAt, context?.visitedAt.toISOString()].filter(Boolean).sort().at(-1) };
  });
  const milestone = logicMilestone(catalog);
  // Terminar C no equivale a elegir la profundización. Una visita explícita a D sí.
  const structure = publishedStructure(catalog);
  const optionalChosen = entries.some(entry => isOptionalStep(entry.exercise.slug, structure) && (entry.date || entry.exercise.started));
  const candidates = entries.filter(entry => {
    if (entry.date || entry.exercise.started) return true;
    if (isOptionalStep(entry.exercise.slug, structure)) return optionalChosen || (!milestone && learning?.path.slug === "un-paso-mas");
    // Las actividades propias sin empezar siguen en el catálogo, sin ocultar el cierre.
    return !milestone;
  });
  const recommendation = personalizedPractice(candidates, preferred, learning?.path.slug);
  if (recommendation && !entries.some(entry => entry.language === preferred && entry.date)) recommendation.pathSlug ??= entries.find(entry => entry.language === recommendation.language && entry.exercise.id === recommendation.exercise.id)?.routes[0];
  const language = recommendation?.language ?? preferred;
  const lastPath = contexts.find(context => context.language === preferred && context.pathSlug && paths.some(path => path.slug === context.pathSlug));
  // Una ruta completada sigue siendo la ruta actual: no ocultar su finalización
  // sustituyéndola automáticamente por otra con ejercicios pendientes.
  const overview = dashboardOverview({ catalog, paths: routesForPython, recommendation, currentPathSlug: lastPath?.pathSlug ?? learning?.path.slug });
  const initialChoice = learning && recommendation?.pathSlug === learning.path.slug && !entries.some(entry => entry.date || entry.exercise.started || entry.exercise.solved);
  const startingPoint = initialChoice && learning.declaredLevel
    ? (learning.suggestedLevel ? "Según tu diagnóstico" : "Según el nivel que elegiste")
    : null;
  return { recommendation, language, catalog, paths: routesForPython, milestone, startingPoint, contexts, ...overview };
}
