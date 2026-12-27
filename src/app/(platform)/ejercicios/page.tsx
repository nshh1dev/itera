import Link from "next/link";
import { Search, ArrowLeft, ArrowRight, X } from "lucide-react";
import { currentUser } from "@/server/auth";
import { favoriteIds, getCatalog } from "@/server/catalog";
import { ExerciseFavorite } from "@/components/progress/exercise-favorite";
import { levelNames, publicLanguage, type Level } from "@/lib/types";
import { searchNormalize } from "@/lib/utils";
import { ExerciseRow } from "@/components/learning/exercise-row";
import { Button } from "@/components/ui/button";
import { ExerciseFilters } from "@/components/learning/exercise-filters";
import { Badge } from "@/components/ui/badge";
import { MotionRegion } from "@/components/motion-region";
import { sortExercises } from "@/lib/practice-navigation";
import { catalogSuffix } from "@/lib/path-navigation";
import { exerciseSkillSummary } from "@/lib/exercise-skills";

export const metadata = { title: "Ejercicios" };
export default async function ExercisesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const user = await currentUser();
  const str = (key: string) => typeof params[key] === "string" ? params[key] as string : "";
  const language = publicLanguage(str("lenguaje") || user?.preference?.language);
  const [catalog, favorites] = await Promise.all([getCatalog(user?.id, language), favoriteIds(user?.id, language)]);
  const query = str("q").trim().slice(0, 100);
  const level = str("nivel");
  const category = str("categoria");
  const status = str("estado");
  const order = ["dificultad", "duracion"].includes(str("orden")) ? str("orden") : "curricular";
  const filtered = sortExercises(catalog.filter(e => (!query || searchNormalize(`${e.title} ${e.description} ${e.category} ${e.practiceGoals?.join(" ") ?? ""} ${exerciseSkillSummary(e)}`).includes(searchNormalize(query))) && (!level || e.level === level) && (!category || e.category === category) && (!status || (status === "resueltos" ? e.solved : status === "pendientes" ? !e.solved : status === "sin-empezar" ? !e.started && !e.solved : status === "en-progreso" ? e.started && !e.solved : true))), order);
  const pages = Math.max(1, Math.ceil(filtered.length / 12));
  const page = Math.min(pages, Math.max(1, Number.parseInt(str("pagina")) || 1));
  const filters = { q: query, nivel: level, categoria: category, estado: status, orden: order };
  const suffix = catalogSuffix({ ...filters, pagina: String(page) });
  const pageLink = (n: number) => `/ejercicios?lenguaje=${language}${catalogSuffix({ ...filters, pagina: String(n) })}`;
  const activeFilters = [
    { key: "q", value: query, label: `Búsqueda: ${query}` },
    { key: "nivel", value: level, label: levelNames[level as Level] ?? level },
    { key: "categoria", value: category, label: category },
    { key: "estado", value: status, label: ({ resueltos: "Resueltos", pendientes: "Todos sin resolver", "sin-empezar": "Sin empezar", "en-progreso": "En progreso" } as Record<string, string>)[status] ?? status },
  ].filter(f => f.value);
  const removeFilter = (key: string) => `/ejercicios?lenguaje=${language}${catalogSuffix({ ...filters, [key]: undefined })}`;
  return <div className="page-container catalog-page">
    <header className="page-heading-row">
      <h1 className="page-title">Ejercicios</h1>
      <p className="page-heading-count" role="status">{filtered.length} {filtered.length === 1 ? "ejercicio" : "ejercicios"}</p>
    </header>
    <div className="catalog-layout">
    <ExerciseFilters query={query} language={language} level={level} category={category} status={status} order={order} categories={[...new Set(catalog.map(e => e.category))]} />
    <section className="catalog-results" aria-label="Resultados de ejercicios">
    <MotionRegion motionKey={JSON.stringify(params)}>
    {activeFilters.length > 0 && <div role="group" className="mt-4 flex flex-wrap items-center gap-2" aria-label="Filtros activos">{activeFilters.map(filter => <Badge key={filter.key} variant="filter" asChild className="min-h-11 md:min-h-8"><Link href={removeFilter(filter.key)} aria-label={`Quitar filtro: ${filter.label}`}><span className="truncate">{filter.label}</span><X data-icon="inline-end" aria-hidden="true" /></Link></Badge>)}<Link className="px-2 py-2 text-xs text-primary-text hover:underline" href={`/ejercicios?lenguaje=${language}`}>Limpiar filtros</Link></div>}
    {filtered.length ? <div className="exercise-list">
      {filtered.slice((page - 1) * 12, page * 12).map(e => <div key={e.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center wrap-anywhere">
        <ExerciseRow exercise={e} language={language} catalogSuffix={suffix} />
        {user && <ExerciseFavorite userId={user.id} exerciseId={e.id} language={language} title={e.title} favorite={favorites.has(e.id)} />}
      </div>)}
    </div> : <div className="empty-state"><Search className="size-7 text-muted-foreground" /><h2 className="font-medium">Sin coincidencias</h2><p className="text-sm text-muted-foreground">Prueba otra búsqueda o cambia los filtros.</p><Link href={`/ejercicios?lenguaje=${language}`} className="text-link">Ver todos los ejercicios</Link></div>}
    {pages > 1 && <nav aria-label="Paginación" className="catalog-pagination">
      {page === 1 ? <Button variant="outline" disabled><ArrowLeft />Anterior</Button> : <Button variant="outline" asChild><Link href={pageLink(page - 1)}><ArrowLeft />Anterior</Link></Button>}
      <span className="text-muted-foreground tabular-nums">Página {page} de {pages}</span>
      {page === pages ? <Button variant="outline" disabled>Siguiente<ArrowRight /></Button> : <Button variant="outline" asChild><Link href={pageLink(page + 1)}>Siguiente<ArrowRight /></Link></Button>}
    </nav>}
    </MotionRegion></section></div>
  </div>;
}
