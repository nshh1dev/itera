import { createHash } from "node:crypto";
import type { Level, RuntimeMode } from "../src/lib/types";
import { Prisma } from "../src/generated/prisma/client";

export type VersionContent = {
  theory?: string | null;
  title: string; description: string; statement: string; constraints: string[]; hints: string[]; level: Level; minutes: number;
  objective: string; prerequisites: string[];
  practiceGoals: string[]; prerequisiteSlugs: string[]; activityType: string;
  runtimeMode: RuntimeMode;
  conceptRule?: string;
  complexity: string; commonErrors: string[];
  variants: { language: string; starter: string; solution: string; explanation: string; statement?: string; typeContract?: string; project?: Prisma.InputJsonValue; solutionFiles?: Prisma.InputJsonValue;
     alternative?: string | null; alternativeFiles?: Prisma.InputJsonValue;
     tests: { input: unknown; expected: unknown; expectedFiles?: Prisma.InputJsonValue; expectedPersistence?: Prisma.InputJsonValue | Prisma.NullableJsonNullValueInput; explanation?: string; visible: boolean; order: number }[] }[];
};

type ComparableTest = Omit<VersionContent["variants"][number]["tests"][number], "expectedFiles" | "expectedPersistence"> & { expectedFiles?: unknown; expectedPersistence?: unknown };
type ComparableVariant = Omit<VersionContent["variants"][number], "project" | "solutionFiles" | "alternativeFiles" | "tests"> & { project?: unknown; solutionFiles?: unknown; alternativeFiles?: unknown; tests: ComparableTest[] };
type ComparableVersion = Omit<VersionContent, "variants"> & { variants: ComparableVariant[] };

function normalized(version: ComparableVersion) {
  return {
    title: version.title, description: version.description, statement: version.statement,
    ...(version.theory != null && { theory: version.theory }),
    objective: version.objective, prerequisites: version.prerequisites,
    practiceGoals: version.practiceGoals, prerequisiteSlugs: version.prerequisiteSlugs, activityType: version.activityType,
    runtimeMode: version.runtimeMode,
    conceptRule: version.conceptRule ?? "",
    complexity: version.complexity, commonErrors: version.commonErrors,
    constraints: version.constraints, hints: version.hints, level: version.level, minutes: version.minutes,
    variants: version.variants.map(variant => ({
      language: variant.language, statement: variant.statement ?? "", typeContract: variant.typeContract ?? "", starter: variant.starter, solution: variant.solution, explanation: variant.explanation,
      project: variant.project ?? null, solutionFiles: variant.solutionFiles ?? null,
      ...(variant.alternative != null && { alternative: variant.alternative }),
      ...(variant.alternativeFiles != null && { alternativeFiles: variant.alternativeFiles }),
      tests: variant.tests.map(test => ({ input: test.input, expected: test.expected, expectedFiles: test.expectedFiles ?? null, ...((variant.project as { verifyPersistence?: unknown } | undefined)?.verifyPersistence === true ? { expectedPersistence: test.expectedPersistence === Prisma.JsonNull ? null : test.expectedPersistence ?? null } : {}), explanation: test.explanation ?? "", visible: test.visible, order: test.order })).sort((a, b) => a.order - b.order),
    })).sort((a, b) => a.language.localeCompare(b.language)),
  };
}

export function catalogRevisionFingerprint(version: ComparableVersion) {
  const canonical = JSON.stringify(normalized(version), (_key, value) => value && typeof value === "object" && !Array.isArray(value)
    ? Object.fromEntries(Object.keys(value).sort().map(key => [key, value[key]])) : value);
  return createHash("sha256").update(canonical).digest("hex");
}
