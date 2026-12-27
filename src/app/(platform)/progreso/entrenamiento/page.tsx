import Link from "next/link";
import { ArrowLeft, Star } from "lucide-react";
import { ActivityDate } from "@/components/progress/activity-date";
import { Button } from "@/components/ui/button";
import { requireUser } from "@/server/auth";
import { reopenTraining, setTrainingFavorite } from "@/server/training/actions";
import { trainingHistory, trainingSummary, trainingWork } from "@/server/training/history";

export const metadata = { title: "Historial de entrenamiento" };
const path = "/progreso/entrenamiento";
const views = [["historial", "Historial"], ["favoritos", "Favoritos"], ["habilidades", "Por habilidad"]] as const;

export default async function TrainingHistoryPage({ searchParams }: {
  searchParams: Promise<{ vista?: string; pagina?: string; trabajo?: string; aviso?: string }>;
}) {
  const { id: userId } = await requireUser();
  const params = await searchParams;
  const view = views.find(([key]) => key === params.vista)?.[0] ?? "historial";
  return <div className="page-container">
    <Link className="text-link" href="/progreso"><ArrowLeft size={16} />Mi progreso</Link>
    <h1 className="page-title mt-4">Modo infinito</h1>
    <p className="mt-3 text-muted-foreground">Tu entrenamiento en Python se guarda aparte del avance de las rutas.</p>
    <nav aria-label="Entrenamiento" className="mt-6 flex flex-wrap gap-x-6 border-b border-border">
      {views.map(([key, name]) => <Link key={key} href={path + "?vista=" + key} aria-current={view === key ? "page" : undefined}
        className="border-b-2 border-transparent py-3 font-bold hover:text-primary-text aria-[current=page]:border-primary aria-[current=page]:text-primary-text">{name}</Link>)}
    </nav>
    {params.aviso === "cambio" && <p className="mt-4 text-primary-text" role="alert">El reto cambió o ya no está disponible. Revisa el historial actualizado.</p>}
    {view === "habilidades" ? <Skills userId={userId} /> :
      <Sessions userId={userId} favorites={view === "favoritos"} page={Number.parseInt(params.pagina ?? "1", 10) || 1} work={params.trabajo} />}
  </div>;
}

async function Sessions({ userId, favorites, page, work }: {
  userId: string; favorites: boolean; page: number; work?: string;
}) {
  const history = await trainingHistory(userId, favorites, page);
  const source = { current: history.current, page: history.page, favorites };
  const href = (n: number) => path + "?vista=" + (favorites ? "favoritos" : "historial") + "&pagina=" + n;
  if (!history.entries.length) return <p className="my-8">
    {favorites ? "Puedes guardar una práctica desde el taller o el historial." : "Aquí aparecerán los retos que abras desde Inicio."}
    {" "}<Link className="text-link" href={favorites ? path : "/inicio"}>{favorites ? "Ver historial" : "Ir a Inicio"}</Link>
  </p>;
  return <>
    <p className="mt-5 max-w-prose text-sm">«Volver a intentar» abre una práctica nueva desde la plantilla. Tu trabajo anterior se conserva.</p>
    <ol className="divide-y divide-border">
      {history.entries.map(entry => <li key={entry.id} className="py-6">
        <article aria-labelledby={"title-" + entry.id}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm text-muted-foreground">
                <ActivityDate date={entry.createdAt.toISOString()} />
                {entry.id === history.current && " · Actual"}{entry.review && " · Repaso"}
                {" · "}{entry.solved ? "Superado" : entry.id === history.current ? "Pendiente" : "Saltado"}
                {" · "}{entry.checks} {entry.checks === 1 ? "comprobación" : "comprobaciones"}
                {entry.assisted && (entry.solved ? " · Solución consultada antes de acertar" : " · Solución consultada")}
              </p>
              <h2 id={"title-" + entry.id} className="section-title mt-1">{entry.title}</h2>
              {entry.skill && <p className="mt-1">{entry.skill}</p>}
            </div>
            <form action={setTrainingFavorite.bind(null, entry.id, !entry.favorite)}>
              <Button type="submit" variant="ghost" size="sm" aria-pressed={entry.favorite}>
                <Star aria-hidden="true" className={entry.favorite ? "fill-current text-primary-text" : ""} />
                {entry.favorite ? "Quitar de favoritos" : "Guardar en favoritos"}
              </Button>
            </form>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            {entry.available ? <>
              <form action={reopenTraining.bind(null, source, entry.id, "resume")}>
                <Button type="submit" size="sm" variant="outline">{entry.solved ? "Abrir práctica" : "Retomar"}</Button>
              </form>
              <form action={reopenTraining.bind(null, source, entry.id, "retry")}>
                <Button type="submit" size="sm" variant="ghost">Volver a intentar</Button>
              </form>
              {entry.variant && <form action={reopenTraining.bind(null, source, entry.id, "variant")}>
                <Button type="submit" size="sm" variant="ghost">Practicar variante · {entry.variant}</Button>
              </form>}
            </> : <span className="text-sm">Esta práctica ya no está disponible para ejecutar.</span>}
            <Link className="text-link" prefetch={false} scroll={false} aria-expanded={work === entry.id}
              href={href(history.page) + (work === entry.id ? "" : "&trabajo=" + entry.id)}>
              {work === entry.id ? "Ocultar mi trabajo" : "Ver mi trabajo"}
            </Link>
          </div>
          {work === entry.id && <Work userId={userId} id={entry.id} />}
        </article>
      </li>)}
    </ol>
    {history.pages > 1 && <nav aria-label="Páginas del historial" className="flex flex-wrap items-center justify-center gap-5 border-t border-border py-6">
      {history.page > 1 && <Link className="text-link" href={href(history.page - 1)}>Anterior</Link>}
      <span>Página {history.page} de {history.pages}</span>
      {history.page < history.pages && <Link className="text-link" href={href(history.page + 1)}>Siguiente</Link>}
    </nav>}
  </>;
}

async function Work({ userId, id }: { userId: string; id: string }) {
  const work = await trainingWork(userId, id);
  if (!work) return null;
  const passed = work.attempts[0]?.code;
  return <div className="mt-4 space-y-2 text-sm">
    {passed && <><h3 className="font-bold">Última respuesta correcta</h3>
      <pre className="max-h-80 overflow-auto bg-editor-background p-4 font-mono">{passed}</pre></>}
    {work.code !== passed && <><h3 className="font-bold">Borrador guardado</h3>
      <pre className="max-h-80 overflow-auto bg-editor-background p-4 font-mono">{work.code || "Sin respuesta"}</pre></>}
  </div>;
}

async function Skills({ userId }: { userId: string }) {
  const groups = await trainingSummary(userId);
  return <>
    <p className="my-5 max-w-prose">Cada práctica con una comprobación correcta o incorrecta cuenta una vez, aunque la corrijas. Las fechas indican la última comprobación de cada reto.</p>
    {!groups.length && <p>Todavía no has comprobado una respuesta.</p>}
    <ul className="divide-y divide-border">{groups.map(group => <li key={group.skill} className="grid gap-3 py-5 md:grid-cols-2">
      <h2 className="section-title">{group.skill}</h2>
      <ul className="space-y-3">{group.contexts.map(context => <li key={context.title}>
        <p className="font-bold">{context.title}</p>
        <p className="text-sm text-muted-foreground">{context.sessions} {context.sessions === 1 ? "práctica" : "prácticas"} · <ActivityDate date={context.last.toISOString()} /></p>
      </li>)}</ul>
    </li>)}</ul>
  </>;
}
