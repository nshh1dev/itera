import { learningPaths } from "../src/lib/learning-paths";
import { languagePaths } from "../src/lib/language-curriculum";
import { pythonCurriculumSlugs } from "../src/lib/python-curriculum";
import type { Language, Level } from "../src/lib/types";
import { assertTestTarget } from "./browser-suites.mjs";
import { assertAppTarget } from "./maintenance-commands.mjs";

export const devProfiles: { key: string; name: string; level: Level; languages: Language[]; fractions: number[]; inactive?: boolean; disabled?: boolean; admin?: boolean; practice?: boolean }[] = [
  { key: "nuevo", name: "Nora · Nuevo", level: "INITIATION", languages: ["python"], fractions: [0, 0, 0, 0] },
  { key: "iniciacion", name: "Inés · Iniciación", level: "INITIATION", languages: ["python"], fractions: [.25, 0, 0, 0] },
  { key: "principiante", name: "Pablo · Principiante", level: "BEGINNER", languages: ["python"], fractions: [1, .25, 0, 0] },
  { key: "intermedio", name: "Irene · Intermedio", level: "INTERMEDIATE", languages: ["python"], fractions: [.75, .55, .35, 0] },
  { key: "avanzado", name: "Álex · Avanzado", level: "ADVANCED", languages: ["python"], fractions: [1, 1, .8, .65] },
  { key: "multilenguaje", name: "Mar · Repaso", level: "INTERMEDIATE", languages: ["python"], fractions: [.5, .3, .15, 0] },
  { key: "practica", name: "Luca · En práctica", level: "INITIATION", languages: ["python"], fractions: [0, 0, 0, 0], practice: true },
  { key: "inactivo", name: "Olivia · Sin actividad reciente", level: "BEGINNER", languages: ["python"], fractions: [.6, .15, 0, 0], inactive: true },
  { key: "desactivado", name: "Dani · Cuenta desactivada", level: "INTERMEDIATE", languages: ["python"], fractions: [.5, .2, .1, 0], disabled: true },
  { key: "admin", name: "Ada · Administración", level: "BEGINNER", languages: ["python"], fractions: [.3, .1, 0, 0], admin: true },
];

// El recorrido histórico de Python reubica pasos del índice común, entre
// ellos la búsqueda lineal. Usar la misma distribución que ve el navegador.
export function historicalProfilePaths() {
  const catalog = pythonCurriculumSlugs.map(slug => ({ id: slug, slug }));
  const paths = learningPaths.map(({ slug }) => ({ slug, items: [] as { exerciseId: string }[] }));
  return languagePaths(paths, catalog, "python").map(({ slug, items }) => ({
    slug, slugs: items.map(item => item.exerciseId),
  }));
}

export function profileSlugs(profile: (typeof devProfiles)[number], language: Language, paths: { slugs: string[] }[] = learningPaths) {
  const offset = profile.languages.indexOf(language);
  return paths.flatMap((path, index) => {
    const slugs = path.slugs ?? [];
    const fraction = Math.max(0, (profile.fractions[index] ?? 0) - offset * .1);
    return slugs.slice(0, Math.floor(slugs.length * fraction));
  });
}

export class DevSeedError extends Error {}

export function assertDevelopmentDatabase(env: Record<string, string | undefined>) {
  if (env.NODE_ENV === "production" || env.ITERA_DEV_USERS !== "1") throw new DevSeedError("Solo desarrollo: establece ITERA_DEV_USERS=1 y no uses NODE_ENV=production.");
  let url: URL;
  try { url = new URL(env.DATABASE_URL ?? ""); }
  catch { throw new DevSeedError("DATABASE_URL debe ser una URL válida de PostgreSQL local."); }
  if (env.ITERA_TEST_ID || env.ITERA_TEST_SUITE) {
    assertTestTarget(env);
    if (!["simulated", "profiles"].includes(env.ITERA_TEST_SUITE ?? "") || env.ITERA_E2E_LEGACY !== "1") {
      throw new DevSeedError("Los perfiles de navegador requieren la edición histórica y el doble HTTP.");
    }
    return url.host + url.pathname;
  }
  if (env.ITERA_CONTAINER === "1") {
    assertAppTarget(env);
    if (env.NODE_ENV !== "development") throw new DevSeedError("Inicia Itera en modo de desarrollo.");
    return url.host + url.pathname;
  }
  if (!["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) || !["postgres:", "postgresql:"].includes(url.protocol)) throw new DevSeedError("El seed solo admite un PostgreSQL local. No se modificó ninguna cuenta.");
  // pg permite que parámetros como ?host= sustituyan al servidor de la URL.
  if ([...url.searchParams.keys()].some(key => key !== "sslmode")) throw new DevSeedError("El seed no admite parámetros de conexión adicionales salvo sslmode. Usa una URL local directa.");
  return `${url.hostname}:${url.port || "5432"}${url.pathname}`;
}
