import { learningPaths } from "../src/lib/learning-paths";
import { officialSteps } from "../content/python/curriculum/python-logic-curriculum";
import { languagePaths } from "../src/lib/language-curriculum";
import { Prisma } from "../src/generated/prisma/client";
import { type VersionContent } from "./editorial-revision";
import { archivedPython } from "./python-archive";
import type { Json } from "../src/lib/types";

const include = { versions: { orderBy: { number: "desc" as const }, include: { variants: { include: { tests: { orderBy: { order: "asc" as const } } } } } } };
export function readPythonEditions(db: Prisma.TransactionClient, slugs: string[] = []) {
  return db.exercise.findMany({ where: { OR: [
    { slug: { in: [...archivedPython.map(([slug]) => slug), ...officialSteps, ...slugs] } },
    { catalogEdition: { not: null } },
  ] }, orderBy: { slug: "asc" }, include });
}

const json = (value: unknown) => value === null ? Prisma.JsonNull : value as Exclude<Json, null>;
function data(entry: { content: VersionContent }, number: number) {
  const { variants, ...content } = entry.content;
  return { ...content, number, published: false, variants: { create: variants.map(variant => ({
    language: "python", starter: variant.starter, solution: variant.solution, explanation: variant.explanation,
    alternative: variant.alternative, alternativeFiles: variant.alternativeFiles ?? undefined,
    statement: variant.statement ?? "", typeContract: variant.typeContract ?? "",
    ...(variant.project ? { project: variant.project, solutionFiles: variant.solutionFiles } : {}),
    tests: { create: variant.tests.map(test => ({ order: test.order, visible: test.visible, explanation: test.explanation ?? "", input: json(test.input), expected: json(test.expected), ...(test.expectedFiles ? { expectedFiles: test.expectedFiles } : {}), ...(test.expectedPersistence !== undefined ? { expectedPersistence: test.expectedPersistence } : {}) })) },
  })) } };
}
export function pythonDraft(entry: { slug: string; category: string; content: VersionContent }, order: number, number = 1) {
  return { slug: entry.slug, category: entry.category, order: 10000 + order, published: false, versions: { create: data(entry, number) } };
}

export async function ensurePythonPaths(tx: Prisma.TransactionClient, catalog: { id: string; slug: string; catalogEdition?: string }[]) {
  const paths = learningPaths.map(({ slug, title, description, order }) => ({ slug, title, description, order, items: [] as { exerciseId: string }[] }));
  for (const { items, ...path } of languagePaths(paths, catalog, "python")) {
    await tx.learningPath.upsert({
      where: { slug: path.slug }, update: {},
      create: { ...path, items: { create: items.map(({ exerciseId }, position) => ({ exerciseId, position })) } },
    });
  }
}
