import Link from "next/link";
import { SkillMap } from "@/components/learning/skill-map";
import { PracticeJournal } from "@/components/progress/practice-journal";
import { Notes } from "@/components/progress/notes";
import { getExerciseIndex } from "@/server/catalog";
import { getReviewActivity, getReviews } from "@/server/progress/reviews";
import { ArrowRight, Check, CircleDashed, Trees, Mountain, LifeBuoy, Tent, Flag, LockKeyhole, SkipForward, Infinity as InfinityIcon } from "lucide-react";
import { currentUser } from "@/server/auth";
import { db } from "@/server/db";
import { getHistoryGroups, getJournalActivity } from "@/server/progress/history";
import { getPracticeNavigation } from "@/server/practice/navigation";
import { exerciseHref } from "@/lib/learning-paths";
import { languageNames, publicLanguage } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Timeline } from "@/components/progress/timeline";
import { reopenTraining } from "@/server/training/actions";
import { activeEdition } from "@/lib/python-curriculum";
import { Progress } from "@/components/arc/progress";
import { Disclosure } from "@/components/arc/disclosure";
import { ArchiveCode } from "@/components/progress/archive-code";
import { officialCatalog } from "@/lib/language-curriculum";

type Props = { searchParams: Promise<{ lenguaje?: string; pagina?: string; archivo?: string; borradores?: string; apuntes?: string }> };
export async function generateMetadata({ searchParams }: Props) {
  return { title: (await searchParams).apuntes === "1" ? "Apuntes" : "Mi progreso" };
}
const landmarks = [Tent, Trees, Mountain, Flag];

export default async function ProgressPage({ searchParams }: Props) {
  const user = await currentUser();
  const params = await searchParams;
  const language = publicLanguage(params.lenguaje ?? user?.preference?.language);
  if (params.apuntes === "1") {
    if (!user) return <div className="page-container">
      <h1 className="page-title">Apuntes</h1>
      <p className="my-5">Entra para escribir y consultar tus apuntes de Rutas en este navegador.</p>
      <Button asChild><Link href="/iniciar-sesion?volver=%2Fprogreso%3Fapuntes%3D1">Iniciar sesión<ArrowRight /></Link></Button>
    </div>;
    const [exercises, visits] = await Promise.all([
      getExerciseIndex(language),
      db.practiceContext.findMany({ where: { userId: user.id, language }, orderBy: { visitedAt: "desc" },
        select: { exerciseId: true, pathSlug: true } }),
    ]);
    const recent = new Map(visits.map(({ exerciseId, pathSlug }, order) => [exerciseId, { order, pathSlug }]));
    const rank = (id: string) => recent.get(id)?.order ?? visits.length;
    const choices = exercises.sort((a, b) => rank(a.id) - rank(b.id)).map(({ id, slug, title }) => ({
      slug, title, pathSlug: recent.get(id)?.pathSlug ?? undefined,
    }));
    return <Notes key={user.id + language} userId={user.id} language={language} exercises={choices} />;
  }
  if (!user) return <div className="page-container journal">
    <h1 className="page-title">Mi progreso</h1>
    <div className="journal-overview">
      <div className="journal-lock"><LockKeyhole size={56} aria-hidden="true" /></div>
      <section className="journal-guest">
        <h2>Entra para ver tu progreso</h2>
        <p>Sin sesión, los borradores solo se guardan en este navegador.</p>
        <Button asChild><Link href="/iniciar-sesion?volver=%2Fprogreso">Iniciar sesión<ArrowRight /></Link></Button>
        <Link href="/registro?volver=%2Fprogreso" className="text-link">Crear una cuenta local</Link>
        <Link href="/rutas" className="text-link">Explorar rutas sin cuenta</Link>
      </section>
    </div>
  </div>;
  const archivePage = archiveNumber(params.archivo);
  const draftPage = archiveNumber(params.borradores);
  const navigation = getPracticeNavigation(user.id, language);
  const [{ catalog, recommendation, paths, contexts }, history, reviewActivity, activity, archivedProgress, archivedDrafts, archivedSubmissions, currentVersions] = await Promise.all([
    navigation,
    navigation.then(({ catalog, contexts }) => getHistoryGroups(user.id, language, catalog, contexts, archiveNumber(params.pagina))),
    getReviewActivity(user.id, language),
    getJournalActivity(user.id, language),
    db.progress.count({ where: { userId: user.id, language, firstPassedAt: { not: null }, exercise: { published: false } } }),
    db.draft.findMany({ where: { userId: user.id, variant: { language, version: { exercise: { published: false } } } }, orderBy: [{ updatedAt: "desc" }, { id: "desc" }], skip: (archivePage - 1) * 20, take: 21, select: { id: true, variant: { select: { statement: true, version: { select: { title: true, statement: true, number: true } } } } } }),
    db.submission.findMany({ where: { userId: user.id, diagnosticItemId: null, variant: { language, version: { exercise: { published: false } } } }, orderBy: [{ createdAt: "desc" }, { id: "desc" }], skip: (archivePage - 1) * 20, take: 21, select: { id: true, status: true, variant: { select: { statement: true, version: { select: { title: true, statement: true, number: true } } } } } }),
    db.exerciseVersion.findMany({ where: { published: true, variants: { some: { language } }, exercise: { published: true } }, distinct: ["exerciseId"], orderBy: { number: "desc" }, select: { id: true } }),
  ]);
  const historicalDrafts = await db.draft.findMany({ where: { userId: user.id, variant: { language, version: { id: { notIn: currentVersions.map(version => version.id) }, exercise: { published: true } } } }, orderBy: [{ updatedAt: "desc" }, { id: "desc" }], skip: (draftPage - 1) * 20, take: 21, select: { id: true, updatedAt: true, variant: { select: { version: { select: { title: true, number: true } } } } } });
  const official = officialCatalog(catalog);
  const solved = official.filter(e => e.solved).length;
  const { page, pages, training } = history;
  const percent = official.length ? Math.floor(100 * solved / official.length) : 0;
  function pageHref(parameter: "pagina" | "archivo" | "borradores", number: number) {
    const query = new URLSearchParams({ lenguaje: language, [parameter]: String(number) });
    if (parameter !== "pagina" && page > 1) query.set("pagina", String(page));
    if (parameter !== "archivo" && params.archivo) query.set("archivo", String(archivePage));
    if (parameter !== "borradores" && params.borradores) query.set("borradores", String(draftPage));
    return `/progreso?${query}${parameter === "pagina" ? "#history-title" : ""}`;
  }
  const toReview = official.filter(exercise => exercise.started && !exercise.solved);
  const { helped, reviews } = getReviews(official, reviewActivity);
  return <div className="page-container journal wrap-anywhere">
    <header className="page-heading-row"><h1 className="page-title">Progreso</h1>
      <nav className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-bold" aria-label="Mi cuaderno">
        <a className="text-link" href="#history-title">Historial</a>
        <Link className="text-link" href="/progreso/entrenamiento?vista=favoritos">Favoritos</Link>
        <a className="text-link" href="#journal-heading">Objetivos</a>
        <Link className="text-link" href="/progreso?apuntes=1#apuntes">Apuntes</Link>
      </nav>
    </header>
    <div className="journal-grid">
    <section className="journal-overview" aria-label="Rutas">
    <div className="flex flex-wrap items-center gap-4">
      <div className="relative grid size-20 place-items-center text-lg font-bold tabular-nums">
        <svg className="absolute inset-0 -rotate-90" viewBox="0 0 40 40" fill="none" strokeWidth="3" aria-hidden="true">
          <circle cx="20" cy="20" r="17" stroke="var(--border-soft)" />
          <circle cx="20" cy="20" r="17" stroke="var(--primary)" pathLength="100" strokeDasharray={`${percent} 100`} />
        </svg>
        {solved > 0 && percent === 0 ? "<1" : percent}%
      </div>
      <div><h2 className="progress-section-title">Rutas</h2>
        <a className="text-link text-sm" href="#skill-heading">Mapa de habilidades<ArrowRight size={16} /></a></div>
    </div>
    <dl className="journal-stats">
      <div><dt><Check/>Resueltos en {languageNames[language]}</dt><dd>{solved}<span> / {official.length}</span></dd></div>
      <div><dt><CircleDashed/>En progreso</dt><dd>{toReview.length}</dd></div>
      <div><dt><LifeBuoy/>Resueltos con pista o solución</dt><dd>{helped}</dd></div>
    </dl>
    {recommendation && <p className="progress-next"><Button asChild size="lg"><Link href={exerciseHref(recommendation.exercise.slug, language, recommendation.pathSlug)}>{recommendation.resume ? "Retomar" : "Continuar con"}: {recommendation.exercise.title}<ArrowRight aria-hidden="true" /></Link></Button></p>}
    </section>
    <section className="journal-overview" aria-label="Modo infinito">
      <div className="flex flex-wrap items-center gap-4">
        <span className="grid size-20 place-items-center rounded-full bg-selection text-primary-text"><InfinityIcon aria-hidden="true" size={42} /></span>
        <div><h2 className="progress-section-title">Modo infinito</h2>
          <Link className="text-link text-sm" href="/progreso/entrenamiento?vista=habilidades">Por habilidad<ArrowRight size={16} /></Link></div>
      </div>
      <dl className="journal-stats">
        <div><dt><Check/>Prácticas superadas</dt><dd>{training.solved}</dd></div>
        <div><dt><CircleDashed/>{training.pending && !training.resumable ? "Pendiente retirado" : "En curso"}</dt><dd>{training.pending}</dd></div>
        <div><dt><SkipForward/>Saltadas</dt><dd>{training.skipped}</dd></div>
      </dl>
      {training.resumable || activeEdition(catalog) ? <Button asChild variant="outline" size="lg">
        <Link href={training.resumable ? "/entrenamiento" : "/entrenamiento?sortear=1"}>{training.resumable ? `Retomar reto: ${training.resumable}` : "Sortear reto"}<ArrowRight /></Link>
      </Button> : <p>Esta edición no tiene banco de entrenamiento.</p>}
      <Link className="text-link text-sm" href="/progreso/entrenamiento">Historial de entrenamiento<ArrowRight size={16} /></Link>
    </section>
    </div>
    {toReview.length > 0 && <Disclosure title={`En progreso (${toReview.length})`} className="progress-section progress-disclosure">
      {toReview.map(exercise => {
        const origin = contexts.find(context => context.exerciseId === exercise.id)?.pathSlug;
        const route = paths.find(path => path.slug === origin && path.items.some(item => item.exerciseId === exercise.id));
        return <Link key={exercise.id} className="flex items-center justify-between gap-3 border-b py-3 hover:text-primary-text"
          href={exerciseHref(exercise.slug, language, route?.slug)} prefetch={false}>
          {exercise.title}<ArrowRight className="size-5 shrink-0" aria-hidden="true" />
        </Link>;
      })}
    </Disclosure>}
    <section className="journal-paths progress-section" aria-labelledby="by-route-title">
      <h2 id="by-route-title" className="progress-section-title">Por ruta</h2>
      {paths.map((path, index) => {
        const items = catalog.filter(exercise => path.items.some(item => item.exerciseId === exercise.id));
        const done = items.filter(exercise => exercise.solved).length;
        const Icon = landmarks[index % landmarks.length];
        return <Link className="journal-path" key={path.slug} href={`/rutas/${path.slug}?lenguaje=${language}`}>
          <Icon aria-hidden="true"/><strong>{path.title}</strong><span>{done} / {items.length}</span>
          <Progress label={path.title} value={done} max={items.length} />
        </Link>;
      })}
    </section>
    {(reviews.length > 0 || training.review) && <section className="progress-section" aria-labelledby="review-heading">
      <h2 id="review-heading" className="progress-section-title">Para repasar</h2>
      <p className="mb-3 text-sm text-muted-foreground">Si quieres, prueba desde la plantilla. Tu borrador y tus logros se conservan.</p>
      {reviews.slice(0, 3).map(({ exercise, reason }) => <Link key={exercise.id} href={exerciseHref(exercise.slug, language) + "&repaso=1"} className="flex flex-wrap items-center justify-between gap-2 border-b py-3 hover:text-primary-text">
        <strong>Rutas · {exercise.title}</strong><span className="text-sm">{reason} · {exercise.minutes} min</span>
      </Link>)}
      {training.review && <form className="flex flex-wrap items-center justify-between gap-3 py-3"
        action={reopenTraining.bind(null, { current: training.current, favorites: false, page: 1 }, training.review.id, "retry")}>
        <div><strong>Modo infinito · {training.review.title}</strong>
          <p className="text-sm">{training.review.reason}. El reto actual quedará en el historial.</p></div>
        <Button type="submit" variant="outline">Empezar un repaso</Button>
      </form>}
    </section>}
    <SkillMap catalog={catalog} paths={paths} language={language} checks={history.checks} />
    <section className="activity-journal progress-section" aria-labelledby="history-title"><h2 id="history-title" tabIndex={-1} className="progress-section-title scroll-mt-24">Historial por ejercicio</h2>
      <p className="max-w-prose text-sm text-muted-foreground">Última apertura conocida de cada ejercicio y práctica. Solo las comprobaciones completas cuentan como aciertos o fallos. Saltar o interrumpir un reto no suma fallos.</p>
      {history.entries.length ? <><Timeline history={history} language={language} userId={user.id} />
      {pages > 1 && <nav aria-label="Paginación del historial" className="mt-4 flex flex-wrap items-center justify-between gap-3">{page > 1 ? <Link className="text-link" href={pageHref("pagina", page - 1)}>Anterior</Link> : <span />}<span className="text-muted-foreground">{page} de {pages}</span>{page < pages && <Link className="text-link" href={pageHref("pagina", page + 1)}>Siguiente</Link>}</nav>}</>
      : <div className="progress-empty"><p>{toReview.length ? "Tienes borradores guardados, sin intentos todavía." : `Aún no hay intentos en ${languageNames[language]}.`}</p>{!recommendation && <Link href="/rutas" className="progress-text-link">Explorar rutas<ArrowRight className="size-5" aria-hidden="true" /></Link>}</div>}
    </section>
    <PracticeJournal userId={user.id} language={language} exercises={catalog.map(({ slug, title, solved }) => ({ slug, title, solved }))}
      activity={activity} />

    <Disclosure title="Por categoría" className="progress-section progress-disclosure"><div className="progress-rows">{[...new Set(catalog.map(e => e.category))].map(category => { const items = catalog.filter(e => e.category === category); const done = items.filter(e => e.solved).length; return <div className="progress-row" key={category}><span className="progress-row-name-static">{category}</span><span className="progress-row-count">{done} / {items.length}</span><Progress label={category} value={done} max={items.length} /></div>; })}</div></Disclosure>
    <p className="progress-note">Un ejercicio cuenta como resuelto solo al superar la comprobación completa.</p>
    {(historicalDrafts.length > 0 || draftPage > 1) && <Disclosure key={`drafts-${user.id}-${draftPage}`} defaultOpen={!!params.borradores} title="Borradores de versiones anteriores" className="mt-10">
      <p className="text-sm leading-6 text-muted-foreground">Borradores históricos en {languageNames[language]}, en páginas de 20. Puedes copiar su código para consultarlo; no reemplazan el borrador de la versión actual.</p>
      {!historicalDrafts.length && <p>No hay borradores en esta página.</p>}
      {historicalDrafts.slice(0, 20).map(({ id, updatedAt, variant: { version } }) => <Disclosure defer key={id} title={`${version.title} · Versión ${version.number}`}>
        <time dateTime={updatedAt.toISOString()} className="text-xs text-muted-foreground">{new Intl.DateTimeFormat("es", { dateStyle: "medium", timeZone: "UTC" }).format(updatedAt)}</time>
        <ArchiveCode type="borrador" id={id} label={`Borrador de ${version.title}, versión ${version.number}`} />
      </Disclosure>)}
      <ArchivePagination pageHref={pageHref} page={draftPage} more={historicalDrafts.length > 20} parameter="borradores" />
    </Disclosure>}
    {(archivedProgress > 0 || archivedDrafts.length > 0 || archivedSubmissions.length > 0 || archivePage > 1) && <section id="historial-anterior" className="mt-10" aria-labelledby="archive-title">
      <Disclosure key={`archive-${user.id}-${archivePage}`} defaultOpen={!!params.archivo} title="Tu catálogo anterior">
      <h2 id="archive-title" className="sr-only">Archivo del catálogo anterior</h2>
      <p className="mt-2 max-w-prose text-sm leading-7 text-muted-foreground">Tus registros anteriores se conservan y no completan los ejercicios nuevos. Resueltos en el catálogo anterior: {archivedProgress} en {languageNames[language]}. Consulta borradores e intentos archivados en páginas de 20 por tipo.</p>
      {!archivedDrafts.length && !archivedSubmissions.length && <p>No hay borradores ni intentos en esta página.</p>}
      <div className="mt-5 flex flex-col gap-3">{archivedDrafts.slice(0, 20).map(({ id, variant: { version, statement } }) => <Disclosure defer key={id} title={`Borrador · ${version.title} · ${languageNames[language]}`}>
        <p className="text-sm">Versión {version.number} · {statement || version.statement}</p>
        <ArchiveCode type="borrador" id={id} label={`Código guardado de ${version.title}`} />
      </Disclosure>)}</div>
      <div className="mt-5 flex flex-col gap-3">{archivedSubmissions.slice(0, 20).map(({ id, status, variant: { version, statement } }) => <Disclosure defer key={id} title={`Intento · ${version.title} · ${languageNames[language]}`}>
        <p className="text-sm text-muted-foreground">{status === "PASSED" ? "Pruebas superadas" : status === "FAILED" ? "Pruebas no superadas" : "Sin evaluación completada"}</p>
        <p className="text-sm">Versión {version.number} · {statement || version.statement}</p>
        <ArchiveCode type="intento" id={id} label={`Código enviado a ${version.title}`} />
      </Disclosure>)}</div>
      <ArchivePagination pageHref={pageHref} page={archivePage} more={archivedDrafts.length > 20 || archivedSubmissions.length > 20} parameter="archivo" />
      </Disclosure>
    </section>}
  </div>;
}

function archiveNumber(value?: string) {
  return Math.min(100000, Math.max(1, Number.parseInt(value ?? "1", 10) || 1));
}

function ArchivePagination({ pageHref, page, more, parameter }: { pageHref: (key: "archivo" | "borradores", page: number) => string; page: number; more: boolean; parameter: "archivo" | "borradores" }) {
  if (page === 1 && !more) return null;
  return <nav aria-label={parameter === "archivo" ? "Paginación del archivo" : "Paginación de borradores históricos"} className="mt-4 flex items-center justify-between gap-3 text-sm">{page > 1 ? <Link className="text-link" scroll={false} href={pageHref(parameter, page - 1)}>Anterior</Link> : <span />}<span className="text-muted-foreground">Página {page}</span>{more && <Link className="text-link" scroll={false} href={pageHref(parameter, page + 1)}>Siguiente</Link>}</nav>;
}
