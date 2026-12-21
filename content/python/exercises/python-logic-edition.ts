import { logicModules, logicSlug } from "../curriculum/python-logic-curriculum";
import type { VersionContent } from "../../../prisma/editorial-revision";
import type { PythonRelease } from "../../../prisma/python-transition";
import { logicCalculations } from "./python-logic-calculations";
import { logicCoordination } from "./python-logic-coordination";
import { logicDecisions } from "./python-logic-decisions";
import { logicFunctions } from "./python-logic-functions";
import { logicLists } from "./python-logic-lists";
import { logicPilot } from "./python-logic-pilot";
import { logicProjects } from "./python-logic-projects";
import { logicReadingRoom } from "./python-logic-reading-room";
import { logicRecords } from "./python-logic-records";
import { logicRepetition } from "./python-logic-repetition";
import { logicSequences } from "./python-logic-sequences";
import { logicState } from "./python-logic-state";
import { logicStrategies } from "./python-logic-strategies";

// Las muestras de entrenamiento no son pasos de la ruta.
export const logicRoute = [
  ...logicPilot, ...logicCalculations, ...logicDecisions, ...logicReadingRoom,
  ...logicRepetition, ...logicLists, ...logicSequences, ...logicState,
  ...logicFunctions, ...logicRecords, ...logicCoordination, ...logicProjects, ...logicStrategies,
] as const;
const lessons = new Map(logicRoute.map(entry => [logicSlug(entry.id), entry]));
const units = new Map(logicModules.flatMap(unit => unit.slugs.map(slug => [slug, unit] as const)));

export const logicRelease: PythonRelease = {
  id: "logica-python-v1",
  fingerprint: "c8a727940e4fc7a52b97ea22a37fd4b2c0578271893101cba1d52a48e50297ef",
  modules: logicModules.map(({ slug, path, slugs }) => ({
    slug, path, steps: slugs.map(slug => ({ slug, skill: lessons.get(slug)!.skill })),
  })),
};

export const logicSources = logicRoute.map(entry => {
  const slug = logicSlug(entry.id);
  const { level, category } = units.get(slug)!;
  const prerequisiteSlugs = entry.requires.map(logicSlug);
  const content: VersionContent = {
    title: entry.title, description: entry.objective, objective: entry.objective,
    statement: `${entry.task}\n\nAntes de resolver:\n${entry.theory}`,
    level, minutes: entry.minutes, activityType: entry.activityType, hints: entry.hints,
    runtimeMode: "runtimeMode" in entry ? entry.runtimeMode : "PROGRAM", conceptRule: "conceptRule" in entry ? entry.conceptRule ?? "" : "",
    prerequisiteSlugs, prerequisites: prerequisiteSlugs.map(id => lessons.get(id)!.title),
    practiceGoals: [entry.exitQuestion], commonErrors: [entry.commonError], constraints: [], complexity: "",
    variants: [{
      language: "python", starter: entry.starter, solution: entry.solution, explanation: entry.explanation,
      ...("project" in entry && entry.project ? { project: entry.project, solutionFiles: entry.solutionFiles } : {}),
      tests: entry.tests.map((test, order) => ({
        ...test, order, expectedPersistence: "expectedPersistence" in test ? test.expectedPersistence ?? undefined : undefined,
      })),
    }],
  };
  return { slug, category, content };
});
