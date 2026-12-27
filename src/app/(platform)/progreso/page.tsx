import Link from "next/link";
import { SkillMap } from "@/components/learning/skill-map";
import { PracticeJournal } from "@/components/progress/practice-journal";
import { getReviewActivity, getReviews } from "@/server/progress/reviews";
import { ArrowRight, Check, CircleDashed, Trees, Mountain, LifeBuoy, Tent, Flag, LockKeyhole } from "lucide-react";
import { currentUser } from "@/server/auth";
import { db } from "@/server/db";
import { getHistoryGroups, getJournalActivity } from "@/server/progress/history";
import { getPracticeNavigation } from "@/server/practice/navigation";
import { exerciseHref } from "@/lib/learning-paths";
import { languageNames, publicLanguage } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { ExerciseHistory } from "@/components/progress/exercise-history";
import { Progress } from "@/components/arc/progress";
import { Disclosure } from "@/components/arc/disclosure";
import { ArchiveCode } from "@/components/progress/archive-code";
import { officialCatalog } from "@/lib/language-curriculum";

export const metadata = { title: "Mi progreso" };
const landmarks = [Tent, Trees, Mountain, Flag];

export default async function ProgressPage({ searchParams }: { searchParams: Promise<{ lenguaje?: string; pagina?: string; archivo?: string; borradores?: string }> }) {
  const user = await currentUser();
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
  const params = await searchParams;
  const language = publicLanguage(params.lenguaje ?? user.preference?.language);
  const archivePage = archiveNumber(params.archivo);
  const draftPage = archiveNumber(params.borradores);
  const [{ catalog, recommendation, paths }, history, reviewActivity, activity, archivedProgress, archivedDrafts, archivedSubmissions, currentVersions] = await Promise.all([
    getPracticeNavigation(user.id, language),
    getHistoryGroups(user.id, language),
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
  const pages = Math.max(1, Math.ceil(history.length / 10));
  const page = Math.min(pages, Math.max(1, Number.parseInt(params.pagina ?? "1") || 1));
  function pageHref(parameter: "pagina" | "archivo" | "borradores", number: number) {
    const query = new URLSearchParams({ lenguaje: language, [parameter]: String(number) });
    if (parameter !== "pagina" && page > 1) query.set("pagina", String(page));
    if (parameter !== "archivo" && params.archivo) query.set("archivo", String(archivePage));
    if (parameter !== "borradores" && params.borradores) query.set("borradores", String(draftPage));
    return `/progreso?${query}`;
  }
  const toReview = official.filter(exercise => exercise.started && !exercise.solved);
  const { helped, reviews } = getReviews(official, reviewActivity);
  return <div className="page-container journal">
    <header className="page-heading-row"><h1 className="page-title">Progreso</h1>
      <Link className="text-link" href="/progreso/entrenamiento">Historial de entrenamiento<ArrowRight size={16} /></Link>
    </header>
    <div className="journal-grid">
    <section className="journal-overview" aria-label="Resumen">
    <Progress label="Progreso general" value={solved} max={official.length} />
    <dl className="journal-stats">
      <div><dt><Check/>Resueltos en {languageNames[language]}</dt><dd>{solved}<span> / {official.length}</span></dd></div>
      <div><dt><CircleDashed/>En progreso</dt><dd>{toReview.length}</dd></div>
      <div><dt><LifeBuoy/>Resueltos con ayuda</dt><dd>{helped}</dd></div>
    </dl>
    {recommendation && <p className="progress-next"><Button asChild size="lg"><Link href={exerciseHref(recommendation.exercise.slug, language, recommendation.pathSlug)}>{recommendation.resume ? "Retomar" : "Continuar con"}: {recommendation.exercise.title}<ArrowRight aria-hidden="true" /></Link></Button></p>}
    </section>
    <section className="journal-paths" aria-labelledby="by-route-title">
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
    </div>

    {reviews.length > 0 && <section className="progress-section" aria-labelledby="review-heading">
      <h2 id="review-heading" className="progress-section-title">Para repasar</h2>
      <p className="mb-3 text-sm text-muted-foreground">Prueba desde la plantilla. Tu borrador y tus logros se conservan.</p>
      {reviews.slice(0, 3).map(({ exercise, reason }) => <Link key={exercise.id} href={exerciseHref(exercise.slug, language) + "&repaso=1"} className="flex flex-wrap items-center justify-between gap-2 border-b py-3 hover:text-primary-text">
        <strong>{exercise.title}</strong><span className="text-sm">{reason} · {exercise.minutes} min</span>
      </Link>)}
    </section>}
    <PracticeJournal userId={user.id} language={language} exercises={catalog.map(({ slug, title, solved }) => ({ slug, title, solved }))}
      entries={activity} />
    <SkillMap catalog={catalog} paths={paths} language={language} />
    <section className="activity-journal progress-section" aria-labelledby="history-title"><h2 id="history-title" tabIndex={-1} className="progress-section-title scroll-mt-24">Historial por ejercicio</h2>
      {history.length ? <>{history.slice((page - 1) * 10, page * 10).map(group => { const exercise = catalog.find(item => item.id === group.exerciseId); return exercise ? <ExerciseHistory key={`${language}-${group.exerciseId}`} {...group} title={exercise.title} slug={exercise.slug} language={language} solved={exercise.solved} /> : null; })}{pages > 1 && <nav aria-label="Paginación del historial" className="mt-4 flex flex-wrap items-center justify-between gap-3">{page > 1 ? <Link className="text-link" href={pageHref("pagina", page - 1)}>Anterior</Link> : <span />}<span className="text-muted-foreground">{page} de {pages}</span>{page < pages && <Link className="text-link" href={pageHref("pagina", page + 1)}>Siguiente</Link>}</nav>}</>
      : <div className="progress-empty"><p>{toReview.length ? "Tienes borradores guardados, sin intentos todavía." : `Aún no hay intentos en ${languageNames[language]}.`}</p>{!recommendation && <Link href={`/ejercicios?lenguaje=${language}${toReview.length ? "&estado=en-progreso" : ""}`} className="progress-text-link">{toReview.length ? "Retomar un borrador" : "Explorar ejercicios"}<ArrowRight className="size-5" aria-hidden="true" /></Link>}</div>}
    </section>

    <Disclosure title="Por categoría" className="progress-section progress-disclosure"><div className="progress-rows">{[...new Set(catalog.map(e => e.category))].map(category => { const items = catalog.filter(e => e.category === category); const done = items.filter(e => e.solved).length; return <div className="progress-row" key={category}><span className="progress-row-name-static">{category}</span><span className="progress-row-count">{done} / {items.length}</span><Progress label={category} value={done} max={items.length} /></div>; })}</div></Disclosure>
    <p className="progress-note">Un ejercicio cuenta como resuelto solo al superar la comprobación completa.</p>
    {toReview.length > 0 && <p className="progress-retake"><Link href={`/ejercicios?lenguaje=${language}&estado=en-progreso`} className="progress-text-link">Ver los {toReview.length} ejercicios en progreso<ArrowRight className="size-5" aria-hidden="true" /></Link></p>}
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
