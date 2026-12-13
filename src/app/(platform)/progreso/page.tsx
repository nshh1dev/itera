import Link from "next/link";
import { ArrowRight, Check, CircleDashed, Eclipse, Orbit, Sparkles, Telescope, Rocket, LockKeyhole } from "lucide-react";
import { currentUser } from "@/server/auth";
import { db } from "@/server/db";
import { getHistoryGroups } from "@/server/progress-history";
import { getPracticeNavigation } from "@/server/practice-navigation";
import { exerciseHref } from "@/lib/learning-paths";
import { languageNames, publicLanguage, type Language } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { ExerciseHistory } from "@/components/exercise-history";
import { LanguageNavigation } from "@/components/language-navigation";
import { Progress } from "@/components/arc/progress";
import { Disclosure } from "@/components/arc/disclosure";
import { languagePaths } from "@/lib/language-curriculum";
import { historicalCode } from "@/lib/historical-code";

export const metadata = { title: "Mi progreso" };
const planets = [Orbit, Rocket, Eclipse, Telescope];

function Dial({ solved, total }: { solved: number; total: number }) {
  const fraction = total ? solved / total : 0;
  return <div className="orbit-dial" aria-hidden="true">
    <svg viewBox="0 0 300 300" fill="none">
      <defs>
        <linearGradient id="spectrum"><stop stopColor="#80f3eb"/><stop offset="1" stopColor="#be92ff"/></linearGradient>
      </defs>
      <circle cx="150" cy="150" r="132" stroke="currentColor" strokeWidth="7" strokeDasharray="1 5" pathLength="360"/>
      <circle cx="150" cy="150" r="111" stroke="currentColor" strokeWidth="15" opacity=".32"/>
      <circle cx="150" cy="150" r="94" stroke="currentColor" opacity=".32"/>
      <g transform="rotate(-90 150 150)">
        <circle cx="150" cy="150" r="111" stroke="url(#spectrum)" strokeWidth="15" pathLength="1" strokeDasharray={`${fraction} 1`}/>
        <circle cx="261" cy="150" r="9" fill="#8dfff3" transform={`rotate(${fraction * 360} 150 150)`}/>
      </g>
    </svg>
    <strong>{fraction === 1 ? 100 : Math.floor(fraction * 100)}<small>%</small></strong>
  </div>;
}

export default async function ProgressPage({ searchParams }: { searchParams: Promise<{ lenguaje?: string; pagina?: string; archivo?: string; borradores?: string }> }) {
  const user = await currentUser();
  if (!user) return <div className="orbit-page">
    <h1>Mi progreso</h1>
    <div className="orbit-overview">
      <div className="orbit-dial"><LockKeyhole size={56} aria-hidden="true" /></div>
      <section className="orbit-guest">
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
  const archivePage = Math.min(100000, Math.max(1, Number.parseInt(params.archivo ?? "1") || 1));
  const draftPage = Math.min(100000, Math.max(1, Number.parseInt(params.borradores ?? "1") || 1));
  const [{ catalog, recommendation }, history, storedPaths, help, archivedProgress, archivedDrafts, archivedSubmissions, currentVersions] = await Promise.all([
    getPracticeNavigation(user.id, language),
    getHistoryGroups(user.id, language),
    db.learningPath.findMany({ orderBy: { order: "asc" }, select: { slug: true, title: true, items: { select: { exerciseId: true } } } }),
    db.helpUsage.findMany({ where: { userId: user.id, language }, select: { exerciseId: true, kind: true } }),
    db.progress.count({ where: { userId: user.id, language, firstPassedAt: { not: null }, exercise: { published: false } } }),
    db.draft.findMany({ where: { userId: user.id, variant: { language, version: { exercise: { published: false } } } }, orderBy: [{ updatedAt: "desc" }, { id: "desc" }], skip: (archivePage - 1) * 20, take: 21, select: { id: true, code: true, files: language === "python", variant: { select: { language: true, version: { select: { title: true } } } } } }),
    db.submission.findMany({ where: { userId: user.id, diagnosticItemId: null, variant: { language, version: { exercise: { published: false } } } }, orderBy: [{ createdAt: "desc" }, { id: "desc" }], skip: (archivePage - 1) * 20, take: 21, select: { id: true, code: true, files: language === "python", status: true, variant: { select: { language: true, version: { select: { title: true } } } } } }),
    db.exerciseVersion.findMany({ where: { published: true, variants: { some: { language } }, exercise: { published: true } }, distinct: ["exerciseId"], orderBy: { number: "desc" }, select: { id: true } }),
  ]);
  const paths = languagePaths(storedPaths, catalog, language);
  const historicalDrafts = await db.draft.findMany({ where: { userId: user.id, variant: { language, version: { id: { notIn: currentVersions.map(version => version.id) }, exercise: { published: true } } } }, orderBy: [{ updatedAt: "desc" }, { id: "desc" }], skip: (draftPage - 1) * 20, take: 21, select: { id: true, code: true, files: language === "python", updatedAt: true, variant: { select: { version: { select: { title: true, number: true } } } } } });
  const solved = catalog.filter(e => e.solved).length;
  const pages = Math.max(1, Math.ceil(history.length / 10));
  const page = Math.min(pages, Math.max(1, Number.parseInt(params.pagina ?? "1") || 1));
  const toReview = catalog.filter(exercise => exercise.started && !exercise.solved);
  const helped = catalog.filter(e => e.solved && help.some(h => h.exerciseId === e.id)).length;
  return <div className="orbit-page">
    <header><h1>Progreso</h1><LanguageNavigation language={language} pathname="/progreso" /></header>
    <div className="orbit-grid">
    <section className="orbit-overview" aria-label="Resumen">
    <Dial solved={solved} total={catalog.length} />
    <dl className="orbit-stats">
      <div><dt><Check/>Resueltos en {languageNames[language]}</dt><dd>{solved}<span> / {catalog.length}</span></dd></div>
      <div><dt><CircleDashed/>En progreso</dt><dd>{toReview.length}</dd></div>
      <div><dt><Sparkles/>Resueltos con ayuda</dt><dd>{helped}</dd></div>
    </dl>
    {recommendation && <p className="progress-next"><Button asChild size="lg"><Link href={exerciseHref(recommendation.exercise.slug, language, recommendation.pathSlug)}>{recommendation.resume ? "Retomar" : "Continuar con"}: {recommendation.exercise.title}<ArrowRight aria-hidden="true" /></Link></Button></p>}
    </section>
    <section className="orbit-paths" aria-labelledby="by-route-title">
      <h2 id="by-route-title" className="progress-section-title">Por ruta</h2>
      {paths.map((path, index) => {
        const items = catalog.filter(exercise => path.items.some(item => item.exerciseId === exercise.id));
        const done = items.filter(exercise => exercise.solved).length;
        const Icon = planets[index % planets.length];
        return <Link className="orbit-path" key={path.slug} href={`/rutas/${path.slug}?lenguaje=${language}`}>
          <Icon aria-hidden="true"/><strong>{path.title}</strong><span>{done} / {items.length}</span>
          <Progress label={path.title} value={done} max={items.length} />
        </Link>;
      })}
    </section>
    </div>

    <section className="activity-journal progress-section" aria-labelledby="history-title"><h2 id="history-title" className="progress-section-title">Historial por ejercicio</h2>
      {history.length ? <>{history.slice((page - 1) * 10, page * 10).map(group => { const exercise = catalog.find(item => item.id === group.exerciseId); return exercise ? <ExerciseHistory key={`${language}-${group.exerciseId}`} {...group} title={exercise.title} slug={exercise.slug} language={language} solved={exercise.solved} /> : null; })}{pages > 1 && <nav aria-label="Paginación del historial" className="mt-4 flex flex-wrap items-center justify-between gap-3">{page > 1 ? <Link className="text-link" href={`/progreso?lenguaje=${language}&pagina=${page - 1}`}>Anterior</Link> : <span />}<span className="text-muted-foreground">{page} de {pages}</span>{page < pages && <Link className="text-link" href={`/progreso?lenguaje=${language}&pagina=${page + 1}`}>Siguiente</Link>}</nav>}</>
      : <div className="progress-empty"><p>{toReview.length ? "Tienes borradores guardados, sin intentos todavía." : `Aún no hay intentos en ${languageNames[language]}.`}</p>{!recommendation && <Link href={`/ejercicios?lenguaje=${language}${toReview.length ? "&estado=en-progreso" : ""}`} className="progress-text-link">{toReview.length ? "Retomar un borrador" : "Explorar ejercicios"}<ArrowRight className="size-5" aria-hidden="true" /></Link>}</div>}
    </section>

    <Disclosure title="Por categoría" className="progress-section progress-disclosure"><div className="progress-rows">{[...new Set(catalog.map(e => e.category))].map(category => { const items = catalog.filter(e => e.category === category); const done = items.filter(e => e.solved).length; return <div className="progress-row" key={category}><span className="progress-row-name-static">{category}</span><span className="progress-row-count">{done} / {items.length}</span><Progress label={category} value={done} max={items.length} /></div>; })}</div></Disclosure>
    <p className="progress-note">Un ejercicio cuenta como resuelto solo al superar la comprobación completa. Cada ejercicio cuenta una vez por lenguaje.</p>
    {toReview.length > 0 && <p className="progress-retake"><Link href={`/ejercicios?lenguaje=${language}&estado=en-progreso`} className="progress-text-link">Ver los {toReview.length} ejercicios en progreso<ArrowRight className="size-5" aria-hidden="true" /></Link></p>}
    {(historicalDrafts.length > 0 || draftPage > 1) && <Disclosure key={`drafts-${language}-${draftPage}`} defaultOpen={draftPage > 1} title="Borradores de versiones anteriores" className="mt-10"><p className="text-sm leading-6 text-muted-foreground">Borradores históricos en {languageNames[language]}, en páginas de 20. Puedes copiar su código para consultarlo; no reemplazan el borrador de la versión actual.</p>{historicalDrafts.slice(0, 20).map(draft => <Disclosure key={draft.id} title={`${draft.variant.version.title} · Versión ${draft.variant.version.number}`}><time dateTime={draft.updatedAt.toISOString()} className="text-xs text-muted-foreground">{new Intl.DateTimeFormat("es", { dateStyle: "medium", timeZone: "UTC" }).format(draft.updatedAt)}</time><pre tabIndex={0} className="code-block mt-3" aria-label={`Borrador de ${draft.variant.version.title}, versión ${draft.variant.version.number}`}><code>{historicalCode(language, draft.code, draft.files)}</code></pre></Disclosure>)}<ArchivePagination language={language} page={draftPage} more={historicalDrafts.length > 20} parameter="borradores" /></Disclosure>}
    {(archivedProgress > 0 || archivedDrafts.length > 0 || archivedSubmissions.length > 0 || archivePage > 1) && <section id="historial-anterior" className="mt-10" aria-labelledby="archive-title">
      <Disclosure key={`archive-${language}-${archivePage}`} defaultOpen={archivePage > 1} title="Tu catálogo anterior">
      <h2 id="archive-title" className="sr-only">Archivo del catálogo anterior</h2>
      <p className="mt-2 max-w-prose text-sm leading-7 text-muted-foreground">Tus registros anteriores se conservan y no completan los ejercicios nuevos. Resueltos en el catálogo anterior: {archivedProgress} en {languageNames[language]}. Consulta borradores e intentos archivados en páginas de 20 por tipo.</p>
      <div className="mt-5 flex flex-col gap-3">{archivedDrafts.slice(0, 20).map(draft => <Disclosure key={draft.id} title={`Borrador · ${draft.variant.version.title} · ${languageNames[draft.variant.language as Language]}`}><pre tabIndex={0} aria-label={`Código guardado de ${draft.variant.version.title}`} className="code-block mt-2"><code>{historicalCode(language, draft.code, draft.files)}</code></pre></Disclosure>)}</div>
      <div className="mt-5 flex flex-col gap-3">{archivedSubmissions.slice(0, 20).map(submission => <Disclosure key={submission.id} title={`Intento · ${submission.variant.version.title} · ${languageNames[submission.variant.language as Language]}`}><p className="text-sm text-muted-foreground">{submission.status === "PASSED" ? "Pruebas superadas" : submission.status === "FAILED" ? "Pruebas no superadas" : "Sin evaluación completada"}</p><pre tabIndex={0} aria-label={`Código enviado a ${submission.variant.version.title}`} className="code-block mt-2"><code>{historicalCode(language, submission.code, submission.files)}</code></pre></Disclosure>)}</div>
      <ArchivePagination language={language} page={archivePage} more={archivedDrafts.length > 20 || archivedSubmissions.length > 20} parameter="archivo" />
      </Disclosure>
    </section>}
  </div>;
}

function ArchivePagination({ language, page, more, parameter }: { language: Language; page: number; more: boolean; parameter: "archivo" | "borradores" }) {
  if (page === 1 && !more) return null;
  return <nav aria-label={parameter === "archivo" ? "Paginación del archivo" : "Paginación de borradores históricos"} className="mt-4 flex items-center justify-between gap-3 text-sm">{page > 1 ? <Link className="text-link" href={`/progreso?lenguaje=${language}&${parameter}=${page - 1}`}>Anterior</Link> : <span />}<span className="text-muted-foreground">Página {page}</span>{more && <Link className="text-link" href={`/progreso?lenguaje=${language}&${parameter}=${page + 1}`}>Siguiente</Link>}</nav>;
}
