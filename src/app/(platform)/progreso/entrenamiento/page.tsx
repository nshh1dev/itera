import Link from "next/link";
import { ArrowLeft, Star } from "lucide-react";
import { ActivityDate } from "@/components/progress/activity-date";
import { Button } from "@/components/ui/button";
import { requireUser } from "@/server/auth";
import { db } from "@/server/db";
import { exerciseHref } from "@/lib/path-navigation";
import { ExerciseFavorite } from "@/components/progress/exercise-favorite";
import { CheckBreakdown, FailedCheck } from "@/components/progress/check-breakdown";
import { Disclosure } from "@/components/arc/disclosure";
import { reopenTraining, setTrainingFavorite } from "@/server/training/actions";
import { trainingHistory, trainingSummary, trainingWork, type PracticeFilter } from "@/server/training/history";

export const metadata = { title: "Historial de entrenamiento" };
const path = "/progreso/entrenamiento";
const views = [["historial", "Historial"], ["favoritos", "Favoritos"], ["habilidades", "Por habilidad"]] as const;

export default async function TrainingHistoryPage({ searchParams }: {
  searchParams: Promise<{ vista?: string; pagina?: string; trabajo?: string; aviso?: string; intentos?: string; practica?: string; reto?: string; version?: string }>;
}) {
  const { id: userId } = await requireUser();
  const params = await searchParams;
  const view = views.find(([key]) => key === params.vista)?.[0] ?? "historial";
  const favorites = view === "favoritos";
  let filter: PracticeFilter | undefined;
  if (view === "historial") {
    if (typeof params.practica === "string") filter = { id: params.practica.slice(0, 100) };
    else if (typeof params.reto === "string" && typeof params.version === "string" && /^\d{1,9}$/.test(params.version)) {
      filter = { challengeId: params.reto.slice(0, 100), version: Number(params.version) };
    }
  }
  return <div className="page-container wrap-anywhere">
    <Link className="text-link" href="/progreso"><ArrowLeft size={16} />Mi progreso</Link>
    <h1 className="page-title mt-4">{favorites ? "Favoritos" : "Modo infinito"}</h1>
    <p className="mt-3 text-muted-foreground">{favorites ? "Abre un ejercicio o recupera la práctica que guardaste con la estrella." : "Tu entrenamiento en Python se guarda aparte del avance de las rutas."}</p>
    <nav aria-label="Entrenamiento" className="mt-6 flex flex-wrap gap-x-6 border-b border-border">
      {views.map(([key, name]) => <Link key={key} href={path + "?vista=" + key} aria-current={view === key ? "page" : undefined}
        className="border-b-2 border-transparent py-3 font-bold hover:text-primary-text aria-[current=page]:border-primary aria-[current=page]:text-primary-text">{name}</Link>)}
    </nav>
    {params.aviso === "cambio" && <p className="mt-4 text-primary-text" role="alert">El reto cambió o ya no está disponible. Revisa el historial actualizado.</p>}
    {view === "habilidades" ? <Skills userId={userId} /> :
      <div className={favorites ? "mt-8 grid gap-8 lg:grid-cols-2" : ""}>
        {favorites && <RouteFavorites userId={userId} />}
        <section aria-label="Modo infinito" className="min-w-0">
          {favorites && <h2 className="progress-section-title">Modo infinito</h2>}
          {filter && <Link className="text-link mt-4" href={path}>Ver todas las prácticas</Link>}
          <Sessions userId={userId} favorites={favorites} filter={filter} page={Number.parseInt(params.pagina ?? "1", 10) || 1}
            work={params.trabajo} attempts={Math.max(1, Math.min(100000, Number.parseInt(params.intentos ?? "1", 10) || 1))} />
        </section>
      </div>}
  </div>;
}

async function RouteFavorites({ userId }: { userId: string }) {
  const language = "python";
  const saved = await db.exerciseFavorite.findMany({
    where: { userId, language }, orderBy: [{ createdAt: "desc" }, { exerciseId: "asc" }],
    select: { exerciseId: true, exercise: { select: {
      slug: true, published: true,
      practiceContexts: { where: { userId, language }, select: { pathSlug: true } },
      progress: { where: { userId, language, firstPassedAt: { not: null } }, select: { id: true } },
      versions: { where: { published: true, variants: { some: { language } } }, orderBy: { number: "desc" }, take: 1, select: { title: true } },
    } } },
  });
  // Se puede marcar una ficha sin haberla abierto. Solo hay archivo si
  // el titular conserva progreso, un borrador o un envío de esa ficha.
  const retired = saved.filter(row => !row.exercise.published).map(row => row.exerciseId);
  const archived = new Set(retired.length ? (await db.exercise.findMany({
    where: { id: { in: retired }, OR: [
      { progress: { some: { userId, language, firstPassedAt: { not: null } } } },
      { versions: { some: { variants: { some: { language, OR: [
        { drafts: { some: { userId } } }, { submissions: { some: { userId, diagnosticItemId: null } } },
      ] } } } } },
    ] },
    select: { id: true },
  })).map(row => row.id) : []);
  return <section aria-label="Rutas" className="min-w-0">
    <h2 className="progress-section-title">Rutas</h2>
    {!saved.length && <p className="my-8">Marca la estrella junto al título en <Link href="/rutas" className="text-link">Rutas</Link>, el catálogo o el taller.</p>}
    <ul className="mt-4 divide-y divide-border">
      {saved.map(({ exerciseId, exercise }) => {
        const title = exercise.published && exercise.versions[0]?.title;
        return <li key={exerciseId} className="flex items-center justify-between gap-2 py-4">
          {title ? <div>
            <Link className="text-link font-bold" href={exerciseHref(exercise.slug, language, exercise.practiceContexts[0]?.pathSlug ?? undefined)}>{title}</Link>
            <p className="text-sm text-muted-foreground">{exercise.progress.length ? "Resuelto" : "Pendiente"}</p>
          </div> : <div>Ejercicio retirado{archived.has(exerciseId) &&
            <> · <Link className="text-link" href="/progreso?archivo=1#historial-anterior">Ver archivo</Link></>}</div>}
          <ExerciseFavorite userId={userId} language={language} exerciseId={exerciseId} favorite title={title || "Ejercicio retirado"} />
        </li>;
      })}
    </ul>
  </section>;
}

async function Sessions({ userId, favorites, page, work, attempts, filter }: {
  userId: string; favorites: boolean; page: number; work?: string; attempts: number; filter?: PracticeFilter;
}) {
  const history = await trainingHistory(userId, favorites, page, filter);
  const source = { current: history.current, page: history.page, favorites };
  const href = (n: number) => path + "?vista=" + (favorites ? "favoritos" : "historial") + "&pagina=" + n
    + (!filter ? "" : "id" in filter ? "&practica=" + encodeURIComponent(filter.id) : "&" + challengeQuery(filter));
  if (filter && !history.entries.length) return <p className="my-8">No se encontró esa práctica.</p>;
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
                <ActivityDate date={entry.createdAt.toISOString()} showTime />
                {entry.id === history.current && " · Actual"}{entry.review && " · Repaso"}
                {" · "}{entry.solved ? "Superado" : entry.id === history.current ? "Pendiente" : "Saltado"}
                {" · "}{entry.checks} {entry.checks === 1 ? "comprobación" : "comprobaciones"}
                {entry.assisted === null ? " · Consulta de solución sin registrar" : entry.assisted
                  ? entry.solved ? " · Solución consultada antes de acertar" : " · Solución consultada"
                  : entry.solved ? " · Sin consultar la solución" : ""}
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
              href={href(history.page) + (work === entry.id ? "" : "&trabajo=" + encodeURIComponent(entry.id))}>
              {work === entry.id ? "Ocultar mi trabajo" : "Ver mi trabajo"}
            </Link>
          </div>
          {work === entry.id && <Work userId={userId} id={entry.id} page={attempts} href={href(history.page)} />}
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

async function Work({ userId, id, page, href }: { userId: string; id: string; page: number; href: string }) {
  const work = await trainingWork(userId, id, page);
  if (!work) return null;
  const { passed } = work;
  const link = (n: number) => `${href}&trabajo=${encodeURIComponent(id)}&intentos=${n}#mis-intentos`;
  return <div className="mt-4 space-y-2 text-sm">
    {passed && <><h3 className="font-bold">Última respuesta correcta</h3>
      <pre className="max-h-80 overflow-auto bg-editor-background p-4 font-mono">{passed}</pre></>}
    {work.code !== passed && <><h3 className="font-bold">Borrador guardado</h3>
      <pre className="max-h-80 overflow-auto bg-editor-background p-4 font-mono">{work.code || "Sin respuesta"}</pre></>}
    {(work.attempts.length > 0 || page > 1) && <h3 id="mis-intentos" className="scroll-mt-24 font-bold">Mis intentos</h3>}
    {work.attempts.map(attempt => <Disclosure defer key={attempt.id} title={<>
      {attempt.mode === "submit" ? "Comprobación" : "Ejemplos"} · {attempt.status === "PASSED" ? "Superada" : attempt.status === "FAILED" ? "Sin superar" : attempt.status === "RUNNING" ? "En curso" : "Interrumpida"} · <ActivityDate date={attempt.createdAt.toISOString()} showTime />
    </>}>
      {attempt.status === "ERROR" || attempt.status === "RUNNING" ? <p>Sin resultado definitivo. No suma fallos.</p>
        : attempt.total > 0 && <p>{attempt.passed} de {attempt.total} pruebas superadas</p>}
      {attempt.status === "FAILED" && attempt.mode === "submit" &&
        <FailedCheck passed={attempt.passed} total={attempt.total} tip={attempt.tip} />}
      <pre tabIndex={0} className="max-h-80 overflow-auto bg-editor-background p-4 font-mono">{attempt.code}</pre>
    </Disclosure>)}
    {(page > 1 || work.more) && <nav aria-label="Páginas de intentos" className="flex flex-wrap gap-3">
      {page > 1 && <Link className="text-link" href={link(page - 1)}>Más recientes</Link>}
      {work.more && <Link className="text-link" href={link(page + 1)}>Más antiguos</Link>}
    </nav>}
  </div>;
}

function challengeQuery({ challengeId, version }: { challengeId: string; version: number }) {
  return new URLSearchParams({ reto: challengeId, version: String(version) }).toString();
}

async function Skills({ userId }: { userId: string }) {
  const groups = await trainingSummary(userId);
  return <>
    <p className="my-5 max-w-prose">Cada barra cuenta las comprobaciones completas. Corregir una respuesta suma otro intento en la misma práctica. El desglose indica si abriste la solución antes del primer acierto.</p>
    {!groups.length && <p>Todavía no has comprobado una respuesta.</p>}
    <ul className="divide-y divide-border">{groups.map(group => <li key={group.id} className="grid gap-3 py-5 md:grid-cols-2">
      <div>
        <h2 className="section-title">{group.skill}</h2>
        <CheckBreakdown passed={group.passed} failed={group.failed} />
        <p className="text-sm">Prácticas superadas: {group.assisted + group.independent + group.unknown} de {group.sessions}</p>
        {group.passed > 0 && <p className="text-sm text-muted-foreground">
          Sin consultar la solución: {group.independent} · Con solución: {group.assisted}
          {group.unknown > 0 && ` · Sin registro: ${group.unknown}`}
        </p>}
      </div>
      <ul className="space-y-3">{group.contexts.map(context => <li key={`${context.challengeId}-${context.version}`}>
        <Link className="text-link font-bold" href={`${path}?${challengeQuery(context)}`}>{context.title}</Link>
        <p className="text-sm text-muted-foreground">{context.sessions} {context.sessions === 1 ? "práctica" : "prácticas"} · <ActivityDate date={context.last.toISOString()} />
          {context.favorites > 0 && ` · ${context.favorites} en favoritos`}</p>
      </li>)}</ul>
    </li>)}</ul>
  </>;
}
