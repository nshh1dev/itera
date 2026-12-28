import "server-only";
import { db } from "./db";
import { completed as finishedExecution } from "@/server/progress/checks";
import { languages, type ExerciseCard, type Language } from "@/lib/types";
import { learningPaths } from "@/lib/learning-paths";
import { orderLanguageCatalog } from "@/lib/language-curriculum";
import { hasPythonCurriculum, pythonStepCategory } from "@/lib/python-curriculum";

const ranks = new Map(learningPaths.flatMap(path => path.slugs ?? []).map((slug, index) => [slug, index]));

// Los ejercicios personalizados conservan el orden de la base tras los curriculares.
function inCurriculumOrder<T extends { slug: string }>(entries: T[]) {
  return entries.sort((a, b) => (ranks.get(a.slug) ?? ranks.size) - (ranks.get(b.slug) ?? ranks.size));
}

export async function getCatalog(userId?: string, language: Language = "python"): Promise<ExerciseCard[]> {
  const [catalog] = await getCatalogs(userId, [language]);
  return catalog;
}

// Una lectura común por llamada, sin caché global ni datos compartidos entre cuentas.
// El orden de salida corresponde al de los lenguajes solicitados.
async function getCatalogs(userId: string | undefined, requestedLanguages: readonly Language[]): Promise<ExerciseCard[][]> {
  const [exercises, activities] = await Promise.all([db.exercise.findMany({
    where: { published: true, versions: { some: { published: true } } }, orderBy: [{ order: "asc" }, { id: "asc" }],
    select: { id: true, slug: true, catalogEdition: true, category: true, order: true,
      versions: { where: { published: true }, orderBy: { number: "desc" }, select: { title: true, description: true, level: true, minutes: true, runtimeMode: true, practiceGoals: true, activityType: true, variants: { select: { language: true } } } },
      progress: { where: { userId: userId ?? "__guest__", language: { in: [...languages] } }, select: { language: true, firstPassedAt: true, attempts: true } },
    },
  }), Promise.all(requestedLanguages.map(language => userId ? db.exerciseVariant.findMany({
    where: { language, version: { exercise: { published: true } }, OR: [{ drafts: { some: { userId } } }, { submissions: { some: { userId, diagnosticItemId: null } } }] },
    select: { version: { select: { exerciseId: true } }, drafts: { where: { userId }, select: { updatedAt: true } }, submissions: { where: { userId, diagnosticItemId: null, ...finishedExecution }, orderBy: { createdAt: "desc" }, take: 1, select: { createdAt: true } } },
  }) : []))]);
  inCurriculumOrder(exercises);
  return requestedLanguages.map((language, languageIndex) => {
    const drafts = new Map<string, string>();
    const submissions = new Map<string, string>();
    function remember(dates: Map<string, string>, id: string, date: Date) {
      const value = date.toISOString();
      if (value > (dates.get(id) ?? "")) dates.set(id, value);
    }
    for (const variant of activities[languageIndex]) {
      const id = variant.version.exerciseId;
      for (const draft of variant.drafts) remember(drafts, id, draft.updatedAt);
      for (const submission of variant.submissions) remember(submissions, id, submission.createdAt);
    }
    const entries = exercises.flatMap(e => {
      const version = e.versions.find(version => version.variants.some(variant => variant.language === language));
      if (!version) return [];
      const { variants: _variants, ...metadata } = version;
      void _variants; // No enviar metadatos internos de variantes al catálogo público.
      const active = e.progress.find(item => item.language === language);
      const other = e.progress.find(item => item.language !== language && item.firstPassedAt);
      const lastSubmissionAt = submissions.get(e.id);
      const draft = drafts.get(e.id);
      const lastActivityAt = [draft, lastSubmissionAt].filter(Boolean).sort().at(-1);
      // Una vez resuelto, practicar desde la plantilla no desplaza la continuación.
      // Las visitas normales siguen contando a través de PracticeContext.
      const completed = active?.firstPassedAt?.toISOString();
      const continuationAt = completed ? [draft, completed].filter(Boolean).sort().at(-1) : lastActivityAt;
      return [{ id: e.id, slug: e.slug, catalogEdition: e.catalogEdition, category: e.category, order: 0, ...metadata, solved: !!active?.firstPassedAt, started: !!lastActivityAt || (active?.attempts ?? 0) > 0, solvedOther: !!other?.firstPassedAt, lastActivityAt, lastSubmissionAt, continuationAt }];
    });
    const python = language === "python" && hasPythonCurriculum(entries);
    return orderLanguageCatalog(entries, language).map((entry, order) => {
      const category = python ? pythonStepCategory(entry.slug) ?? entry.category : entry.category;
      return { ...entry, category, order };
    });
  });
}

// Para saltar los resueltos basta con su marca, sin cargar borradores ni envíos.
export async function getExerciseIndex(language: Language, userId?: string) {
  const exercises = await db.exercise.findMany({
    where: { published: true }, orderBy: [{ order: "asc" }, { id: "asc" }],
    select: {
      id: true, slug: true, catalogEdition: true,
      progress: userId ? { where: { userId, language, firstPassedAt: { not: null } }, select: { id: true } } : false,
      versions: {
        where: { published: true, variants: { some: { language } } },
        orderBy: { number: "desc" }, take: 1, select: { title: true },
      },
    },
  });
  const entries = exercises.flatMap(({ id, slug, catalogEdition, versions, progress }) => versions.length ? [{ id, slug, catalogEdition, title: versions[0].title, solved: !!progress?.length }] : []);
  return orderLanguageCatalog(inCurriculumOrder(entries), language);
}

export async function getExercise(slug: string, language: Language, userId?: string) {
  const exercise = await db.exercise.findUnique({
    // Sin versiones publicadas es un 404; sin variante para el lenguaje se ofrece volver a Rutas.
    where: { slug, published: true, versions: { some: { published: true } } },
    select: { id: true, category: true,
      favorites: userId ? { where: { userId, language }, select: { exerciseId: true } } : false,
      helpUsage: userId ? { where: { userId, language }, take: 1, select: { id: true } } : false,
      progress: userId ? { where: { userId, language, firstPassedAt: { not: null } }, select: { id: true } } : false,
      versions: { where: { published: true, variants: { some: { language } } }, orderBy: { number: "desc" }, take: 1, select: {
        title: true, statement: true, theory: true, constraints: true, hints: true, level: true, minutes: true,
        objective: true, prerequisites: true, practiceGoals: true, prerequisiteSlugs: true, activityType: true,
        runtimeMode: true, complexity: true, commonErrors: true,
        _count: { select: { variants: { where: { language, alternative: { not: null } } } } },
        variants: { where: { language }, select: { id: true, starter: true, statement: true, project: true,
          tests: { where: { visible: true }, orderBy: { order: "asc" }, select: { input: true, expected: true, expectedFiles: true, explanation: true } },
          drafts: userId ? { where: { userId }, select: { code: true, files: true, revision: true } } : false,
        } },
      } },
    },
  });
  if (!exercise) return null;
  return { id: exercise.id, category: exercise.category, solved: !!exercise.progress?.length, favorite: !!exercise.favorites?.length,
    helpUsed: !!exercise.helpUsage?.length, version: exercise.versions[0] };
}

export async function favoriteIds(userId: string | undefined, language: Language, exerciseIds?: string[]) {
  const rows = userId ? await db.exerciseFavorite.findMany({
    where: { userId, language, ...(exerciseIds && { exerciseId: { in: exerciseIds } }) }, select: { exerciseId: true },
  }) : [];
  return new Set(rows.map(row => row.exerciseId));
}
