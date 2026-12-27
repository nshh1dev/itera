import { notFound } from "next/navigation";
import { consolidation } from "@/lib/consolidation";
import { currentUser } from "@/server/auth";
import { getExercise, getExerciseIndex } from "@/server/catalog";
import { Workspace } from "@/components/practice/workspace";
import type { Json } from "@/lib/types";
import { db } from "@/server/db";
import { getRecentSubmissions } from "@/server/progress/activity";
import { getPracticeNavigation } from "@/server/practice/navigation";
import { afterPassing, exerciseHref, exercisePosition, nextExerciseSlug, previousExerciseSlug } from "@/lib/learning-paths";
import { catalogSuffix } from "@/lib/path-navigation";
import { educationalMetadataSchema } from "@/lib/learning-metadata";
import { publicLanguage } from "@/lib/types";
import { moduleForExercise } from "@/lib/learning-modules";
import { theoryForLanguage } from "@/lib/lesson-language";
import Link from "next/link";
import { validateProjectDefinition, validateProjectSnapshot, type ProjectFile } from "@/lib/project";
import { practicePaths } from "@/lib/language-curriculum";
import { activeEdition, hasPythonCurriculum, managedPythonSlug, publishedStructure, pythonStepCategory } from "@/lib/python-curriculum";
import { lessonText } from "@/lib/lesson-language";
import { routeGuide } from "../../../../../content/python/learning-guides";

export const dynamic = "force-dynamic";
export const metadata = { title: "Espacio de práctica" };
export default async function ExercisePage({ params, searchParams }: { params: Promise<{slug:string}>; searchParams: Promise<{lenguaje?:string; ruta?:string; repaso?:string}> }) {
  const user = await currentUser();
  const {slug} = await params;
  const query = await searchParams;
  const language = publicLanguage(query.lenguaje ?? user?.preference?.language ?? "python");
  const exercisePromise = getExercise(slug, language, user?.id);
  const reviewing = user && query.repaso === "1";
  const [exercise, navigation, requestedPath, recentSubmissions] = await Promise.all([
    exercisePromise,
    reviewing ? getPracticeNavigation(user.id, language) : getExerciseIndex(language, user?.id).then(catalog => ({ catalog, recommendation: undefined, paths: undefined })),
    !reviewing && typeof query.ruta === "string" && query.ruta.length <= 100
      ? db.learningPath.findUnique({ where: { slug: query.ruta }, select: { slug: true, items: { orderBy: { position: "asc" }, select: { exerciseId: true } } } })
      : null,
    exercisePromise.then(exercise => user && exercise ? getRecentSubmissions(user.id, 5, exercise.id, language) : []),
  ]);
  const { catalog, recommendation } = navigation;
  const path = requestedPath ?? navigation.paths?.find(entry => entry.slug === query.ruta);
  if (!exercise && managedPythonSlug(slug) && activeEdition(catalog) && await db.exercise.findFirst({
    where: { slug, published: false, versions: { some: { published: true } } }, select: { id: true },
  })) {
    return <main id="main-content" className="page-container">
      <h1 className="page-title">Este ejercicio pasó al archivo</h1>
      <p className="my-4">{user ? "Puedes consultar tus intentos y borradores anteriores en Progreso." : "Inicia sesión para ver tu archivo. Las copias de invitado solo se guardan en este navegador."}</p>
      <Link className="text-link mr-5" href="/rutas">Ver las rutas actuales</Link>
      <Link className="text-link" href="/progreso?archivo=1#historial-anterior">Consultar mi archivo</Link>
    </main>;
  }
  if (!exercise) notFound();
  const { version, solved } = exercise;
  const variant = version?.variants[0];
  if (!variant) return <main id="main-content" className="page-container"><h1 className="page-title">Este ejercicio no está disponible en Python.</h1><Link className="text-link mt-5" href="/rutas">Volver a las rutas</Link></main>;
  const draft = variant.drafts?.[0];
  const python = language === "python" && hasPythonCurriculum(catalog);
  const category = python ? pythonStepCategory(slug) ?? exercise.category : exercise.category;
  const structure = publishedStructure(catalog);
  const lessonModule = moduleForExercise(slug, python ? language : undefined, structure);
  const guide = python && structure?.modules.some(unit => unit.slugs.includes(slug)) ? routeGuide(structure.id, slug) : undefined;
  const { statement, theory } = lessonText(variant.statement || version.statement, version.theory, !!lessonModule?.question);
  const lesson = lessonModule ? { title: lessonModule.title, objective: lessonModule.objective, theory: theory ?? theoryForLanguage(lessonModule, language), example: lessonModule.examples[language] } : undefined;
  const resolvedPath = requestedPath ? practicePaths([requestedPath], catalog, language)[0] : path;
  const pathSlugs = resolvedPath?.items.flatMap(item => { const entry = catalog.find(e => e.id === item.exerciseId); return entry ? [entry.slug] : []; });
  const pathSlug = pathSlugs?.includes(slug) ? path!.slug : undefined;
  const sequence = pathSlug ? pathSlugs! : catalog.map(e => e.slug);
  const suffix = pathSlug ? "" : catalogSuffix(query);
  const review = solved && query.repaso === "1";
  const continuation = !review ? afterPassing(slug, sequence, catalog, language, pathSlug, suffix)
    : recommendation ? { href: exerciseHref(recommendation.exercise.slug, language, recommendation.pathSlug), label: `Volver al pendiente · ${recommendation.exercise.title}` }
    : { href: "/inicio", label: "Volver a Inicio" };
  const nextSlug = nextExerciseSlug(slug, sequence);
  const nextHref = nextSlug ? exerciseHref(nextSlug, language, pathSlug) + suffix : undefined;
  const previousSlug = previousExerciseSlug(slug, sequence);
  const previousHref = previousSlug ? exerciseHref(previousSlug, language, pathSlug) + suffix : undefined;
  const { position, total } = exercisePosition(slug, sequence);
  // Proyección para la celebración. El cliente solo la presenta tras el aprobado
  // del servidor. La posición en la ruta puede incluir pasos todavía pendientes.
  const completed = new Set(catalog.filter(entry => entry.solved).map(entry => entry.slug));
  completed.add(slug);
  const progress = {
    count: sequence.filter(step => completed.has(step)).length,
    moduleComplete: !!lessonModule && lessonModule.slugs.every(step => completed.has(step)),
  };
  const previousExercises = version.prerequisiteSlugs.flatMap(previousSlug => {
    const entry = catalog.find(item => item.slug === previousSlug);
    return entry ? [{ title: entry.title, href: exerciseHref(entry.slug, language, pathSlugs?.includes(entry.slug) ? pathSlug : undefined) + suffix + (entry.solved ? "&repaso=1" : "") }] : [];
  });
  const activityType = educationalMetadataSchema.shape.activityType.catch("PRACTICE").parse(version.activityType);
  const project = variant.project ? validateProjectDefinition(variant.project) : undefined;
  let initialFiles: ProjectFile[] | undefined;
  let previousFiles: ProjectFile[] | undefined;
  let previousProject: ReturnType<typeof validateProjectDefinition> | undefined;
  let previousVariantId: string | undefined;
  if (project) {
    const stored = draft?.files;
    if (stored) initialFiles = validateProjectSnapshot(project, stored);
    else if (draft?.code) initialFiles = validateProjectSnapshot(project, project.files.map(file => ({ ...file, content: file.path === project.entrypoint ? draft.code : file.content })));
    else initialFiles = project.files;
    if (project.previousStep) {
      const previous = await db.exercise.findUnique({ where: { slug: project.previousStep, published: true }, select: { versions: { where: { published: true, variants: { some: { language } } }, orderBy: { number: "desc" }, take: 1, select: { variants: { where: { language }, take: 1, select: { id: true, project: true, drafts: { where: { userId: user?.id ?? "__guest__" }, take: 1, select: { code: true, files: true } } } } } } } });
      const priorVariant = previous?.versions[0]?.variants[0];
      if (priorVariant?.project) {
        try {
          const priorProject = validateProjectDefinition(priorVariant.project);
          previousProject = priorProject;
          previousVariantId = priorVariant.id;
          const saved = priorVariant.drafts[0];
          if (saved?.files) previousFiles = validateProjectSnapshot(priorProject, saved.files);
          else if (saved?.code) previousFiles = validateProjectSnapshot(priorProject, priorProject.files.map(file => ({ ...file, content: file.path === priorProject.entrypoint ? saved.code : file.content })));
          else previousFiles = priorProject.files;
        } catch { previousFiles = undefined; }
      }
    }
  }
  const challenge = lessonModule?.slugs.at(-1) === slug && python ? lessonModule.question ?? consolidation[lessonModule.slug] : undefined;
  return <Workspace catalogSuffix={suffix} challenge={challenge} solved={solved} review={review} continuation={continuation}
    exerciseId={exercise.id} favorite={exercise.favorite}
    guide={guide} hasAlternative={version._count.variants > 0} helpUsed={exercise.helpUsed}
    progress={progress} userId={user?.id} user={user ? { name: user.name, email: user.email, role: user.role } : null}
    slug={slug} title={version.title} category={category} level={version.level} minutes={version.minutes}
    statement={statement} objective={version.objective} prerequisites={version.prerequisites}
    practiceGoals={version.practiceGoals} previousExercises={previousExercises} activityType={activityType}
    runtimeMode={version.runtimeMode} constraints={version.constraints} hints={version.hints}
    complexity={version.complexity} commonErrors={version.commonErrors} recentSubmissions={recentSubmissions}
    language={language} lesson={lesson} variantId={variant.id} starter={variant.starter}
    initialCode={draft?.code ?? variant.starter} project={project} initialFiles={initialFiles}
    previousFiles={previousFiles} previousProject={previousProject}
    previousStorageKey={previousVariantId ? `itera:draft:${user?.id ?? "guest"}:${previousVariantId}` : undefined}
    revision={draft?.revision ?? 0}
    examples={variant.tests as {input:Json;expected:Json;expectedFiles?:ProjectFile[];explanation:string}[]}
    nextHref={nextHref} previousHref={previousHref} position={position} total={total} pathSlug={pathSlug} />;
}
