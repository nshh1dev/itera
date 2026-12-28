import { test } from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { ExerciseCard, Language } from "../../src/lib/types";
import { learningPaths } from "../../src/lib/learning-paths";

const reactUrl = import.meta.resolve("react");

test("Configuración agrupa la cuenta y conserva los destinos antiguos sin duplicar controles", async () => {
  const hooks = registerHooks({
    resolve(specifier, context, next) {
      if (specifier === "react" && context.parentURL?.startsWith("itera-settings:")) return { url: reactUrl, shortCircuit: true };
      const parent = decodeURI(context.parentURL ?? "").replaceAll("\\", "/");
      if (parent.endsWith("/src/components/accounts/settings-page.tsx")) {
        const targets: Record<string, string> = { "next/navigation": "router", "next-themes": "theme", "@/server/learning/actions": "actions", "./account-security": "account", "@/components/learning/learning-preferences": "learning" };
        if (targets[specifier]) return { url: `itera-settings:${targets[specifier]}`, shortCircuit: true };
      }
      return next(specifier, context);
    },
    load(url, context, next) {
      if (!url.startsWith("itera-settings:")) return next(url, context);
      const sources: Record<string, string> = {
        router: "export const useRouter = () => ({refresh() {}});",
        theme: 'export const useTheme = () => ({theme: "light", setTheme() {}});',
        actions: "export const saveAccountName = async () => ({success:true});",
        account: 'import {createElement} from "react"; export const AccountSecurity = ({section = "account"}) => createElement("span", {"data-account-mode": section}, section);',
        learning: "export const LearningPreferences = () => null; export const DiagnosticStart = () => null;",
      };
      return { format: "module", source: sources[url.slice("itera-settings:".length)], shortCircuit: true };
    },
  });
  try {
    const { SettingsPageContent } = await import("../../src/components/accounts/settings-page");
    for (const section of ["cuenta", "seguridad", "privacidad", "aprendizaje", "apariencia", "desconocida"]) {
      const html = renderToStaticMarkup(createElement(SettingsPageContent, {
        section, user: { id: "cuenta", name: "Estudiante", email: "estudiante@example.test" }, profiles: [], history: [],
        summary: { language: "python", declaredLevel: null, suggestedLevel: null, reason: "Empieza aquí.", diagnosticDate: null, path: learningPaths[0] },
      }));
      const nav = html.match(/<nav[^>]*aria-label="Secciones de configuración"[^>]*>(.*?)<\/nav>/s)![1];
      assert.equal((nav.match(/<a /g) ?? []).length, 3);
      const canonical = ["aprendizaje", "apariencia"].includes(section) ? section : "cuenta";
      const current = nav.match(/<a\b[^>]*aria-current="page"[^>]*>/)![0];
      assert.match(current, new RegExp(`href="/configuracion\\?seccion=${canonical}"`));
      for (const mode of ["account", "security", "privacy"]) assert.equal((html.match(new RegExp(`data-account-mode="${mode}"`, "g")) ?? []).length, 1);
      assert.equal((html.match(/id="account-name"/g) ?? []).length, 1);
      assert.match(html, /id="security-title"/);
      assert.match(html, /id="privacy-title"/);
      assert.equal((html.match(/<section hidden=""/g) ?? []).length, 2);
    }
  } finally { hooks.deregister(); }
});

test("Progreso prioriza continuidad e historial sin perder archivos, páginas o aislamiento", async t => {
  let signedIn = true;
  let userId = "cuenta";
  const selected = "python";
  const catalog: ExerciseCard[] = Array.from({ length: 12 }, (_, index) => ({ id: `e${index}`, slug: `reto-${index}`, title: `Reto ${index}`, description: "", category: "Listas", level: "BEGINNER", order: index, minutes: 5, runtimeMode: "FUNCTION", solved: index === 0, started: index === 1, solvedOther: false }));
  const scoped = (query: { where: { userId: string; language?: string; variant?: { language: string } } }) => {
    assert.equal(query.where.userId, userId);
    assert.equal(query.where.language ?? query.where.variant?.language, selected);
  };
  let pageNumber = 2;
  const checkMetadata = (query: Parameters<typeof scoped>[0] & { skip: number; take: number; select: Record<string, unknown> }) => {
    scoped(query);
    assert.equal(query.skip, (pageNumber - 1) * 20);
    assert.equal(query.take, 21);
    assert.equal("code" in query.select, false);
    assert.equal("files" in query.select, false);
  };
  const key = Symbol.for("itera:test:progress-page");
  const globals = globalThis as typeof globalThis & { [key: symbol]: unknown };
  globals[key] = {
    currentUser: async () => signedIn ? { id: userId, preference: { language: "python" } } : null,
    getExerciseIndex: async (language: Language) => {
      assert.ok(signedIn);
      assert.equal(language, selected);
      return [...catalog];
    },
    getPracticeNavigation: async (id: string, language: Language) => {
      assert.equal(id, userId); assert.equal(language, selected);
      const paths = [{ slug: "bases", title: "Bases", items: catalog.map(exercise => ({ exerciseId: exercise.id })) }];
      const contexts = [{ exerciseId: catalog[1].id, language, pathSlug: "bases" }];
      return { catalog, paths, contexts, recommendation: { exercise: catalog[1], language, pathSlug: "bases", resume: true } };
    },
    getJournalActivity: async (id: string, language: Language) => {
      assert.equal(id, userId); assert.equal(language, selected);
      return { routes: [], practices: [] };
    },
    getHistoryGroups: async (id: string, language: Language, items: ExerciseCard[], contexts: unknown, page: number) => {
      assert.equal(id, userId); assert.equal(language, selected);
      assert.equal(page, pageNumber);
      const entries = items.slice((page - 1) * 10, page * 10).map(exercise => ({
        mode: "route", exercise, date: "2026-10-30", summary: { count: 2, date: "2026-10-30", lastResult: "Ejemplos" },
      }));
      return { entries, checks: new Map(), page, pages: 2, training: { solved: 0, skipped: 0, pending: 0, current: null } };
    },
    db: {
      practiceContext: { findMany: async (query: Parameters<typeof scoped>[0]) => {
        assert.ok(signedIn);
        scoped(query);
        return [{ exerciseId: "e7", pathSlug: "bases" }, { exerciseId: "e3", pathSlug: null }];
      } },
      helpUsage: { findMany: async (query: Parameters<typeof scoped>[0]) => { scoped(query); return []; } },
      progress: {
        findMany: async (query: Parameters<typeof scoped>[0]) => {
          scoped(query);
          return [{ exerciseId: "e0", attempts: 3, lastAttemptAt: new Date("2025-01-01") }];
        },
        count: async (query: Parameters<typeof scoped>[0]) => { scoped(query); return 2; },
      },
      draft: { findFirst: async ({ where }: { where: { id: string; userId: string; variant: { language: string } } }) => {
        assert.deepEqual(where, { id: where.id, userId, variant: { language: "python" } });
        if (userId !== "titular") return null;
        return { code: "", files: [{ path: "main.py", content: "# privado" }], variant: { versionId: where.id, version: {
          exercise: { published: where.id !== "retirado", versions: [{ id: "actual" }] },
        } } };
      }, findMany: async (query: Parameters<typeof checkMetadata>[0]) => {
        checkMetadata(query);
        return [{ id: "borrador", code: "# conservado", updatedAt: new Date("2026-10-30"), variant: { language: selected, version: { title: "Actividad antigua", number: 1 } } }];
      } },
      submission: { findFirst: async ({ where }: { where: { id: string } }) => {
        assert.deepEqual(where, { id: where.id, userId, diagnosticItemId: null, variant: { language: "python", version: { exercise: { published: false } } } });
        return userId === "titular" ? { code: "# envío", files: null } : null;
      }, findMany: async (query: Parameters<typeof checkMetadata>[0]) => {
        checkMetadata(query);
        return [{ id: "intento", code: "# intento conservado", status: "FAILED", variant: { language: selected, version: { title: "Actividad archivada" } } }];
      } },
      exerciseVersion: { findMany: async () => [{ id: "actual" }] },
    },
  };
  const hooks = registerHooks({
    resolve(specifier, context, next) {
      if (specifier === "react" && context.parentURL?.startsWith("itera-progress:")) return { url: reactUrl, shortCircuit: true };
      const parent = decodeURI(context.parentURL ?? "").replaceAll("\\", "/");
      if (parent.endsWith("/server/progress/reviews.ts")) {
        if (specifier === "server-only") return { url: "data:text/javascript,export{}", shortCircuit: true };
        if (specifier === "@/server/db") return { url: "itera-progress:db", shortCircuit: true };
      }
      if (parent.endsWith("/progreso/page.tsx") || parent.endsWith("/progreso/archivo/[id]/route.ts") || parent.endsWith("/progress/timeline.tsx")) {
        const targets: Record<string, string> = { "@/server/auth": "auth", "@/server/db": "db", "@/server/catalog": "catalog", "@/server/practice/navigation": "navigation", "@/server/progress/history": "history", "@/server/training/actions": "training", "./exercise-history": "exercise" };
        if (targets[specifier]) return { url: `itera-progress:${targets[specifier]}`, shortCircuit: true };
      }
      return next(specifier, context);
    },
    load(url, context, next) {
      if (!url.startsWith("itera-progress:")) return next(url, context);
      if (url.endsWith(":training")) return { format: "module", source: "export async function reopenTraining() {}", shortCircuit: true };
      if (url.endsWith(":exercise")) return { format: "module", source: 'import {createElement} from "react"; export const ExerciseHistory = ({title}) => createElement("p", {"data-history": true}, title);', shortCircuit: true };
      const names: Record<string, string> = { auth: "currentUser", db: "db", catalog: "getExerciseIndex", navigation: "getPracticeNavigation", history: "getHistoryGroups,getJournalActivity" };
      return { format: "module", source: `export const {${names[url.slice("itera-progress:".length)]}} = globalThis[Symbol.for("itera:test:progress-page")];`, shortCircuit: true };
    },
  });
  try {
    const { default: ProgressPage } = await import("../../src/app/(platform)/progreso/page");
    await t.test("Apuntes muestra primero las visitas de la cuenta y solo entrega título y destino", async () => {
      const view = await ProgressPage({ searchParams: Promise.resolve({ apuntes: "1" }) });
      assert.equal(view.props.userId, userId);
      assert.deepEqual(view.props.exercises.slice(0, 3), [
        { slug: "reto-7", title: "Reto 7", pathSlug: "bases" },
        { slug: "reto-3", title: "Reto 3", pathSlug: undefined },
        { slug: "reto-0", title: "Reto 0", pathSlug: undefined },
      ]);
      assert.doesNotMatch(renderToStaticMarkup(view), /Diario de práctica|Historial por ejercicio/);
    });
    await t.test("el lenguaje explícito y la cuenta se conservan en consultas, enlaces y archivos", async () => {
      const renderPage = async (lenguaje: Language) => renderToStaticMarkup(await ProgressPage({
        searchParams: Promise.resolve({ lenguaje, pagina: "2", archivo: "2", borradores: "2" }),
      }));
      userId = "cuenta-python";
      const html = await renderPage("python");
      assert.match(html, /\/ejercicios\/reto-1\?lenguaje=python&amp;ruta=bases/);
      assert.match(html, /reto-0\?lenguaje=python&amp;repaso=1/);
      assert.match(html, /Retomar:.*En progreso \(1\).*Por ruta.*Historial por ejercicio/s);
      assert.match(html, /\/rutas\/bases\?lenguaje=python/);
      assert.equal((html.match(/data-history="true"/g) ?? []).length, 2);
      assert.match(html, /Reto 10/); assert.match(html, /Reto 11/);
      assert.doesNotMatch(html, /# conservado|# intento conservado/);
      assert.match(html, /Actividad antigua/);
      assert.match(html, /Actividad archivada/);
      assert.match(html, /lenguaje=python&amp;archivo=1&amp;pagina=2&amp;borradores=2/);
      assert.match(html, /lenguaje=python&amp;borradores=1&amp;pagina=2&amp;archivo=2/);
      assert.match(html, /Por categoría/); assert.match(html, /data-state="closed"/);
      assert.match(html, /cuenta como resuelto solo al superar la comprobación completa/);
      assert.doesNotMatch(html, /por lenguaje|Próximamente/);
      userId = "cuenta-coercion";
      const coerced = await renderPage("typescript");
      assert.match(coerced, /lenguaje=python/);
      assert.doesNotMatch(coerced, /lenguaje=typescript/);
    });
    await t.test("Progreso no selecciona código ni archivos al entrar sin abrir registros", async () => {
      pageNumber = 1;
      const html = renderToStaticMarkup(await ProgressPage({ searchParams: Promise.resolve({}) }));
      assert.match(html, /Borradores de versiones anteriores/);
      assert.match(html, /Tu catálogo anterior/);
      assert.doesNotMatch(html, /# conservado|# intento conservado|archivo=1|borradores=1/);
    });
    await t.test("el archivo solo entrega el registro solicitado a su titular y no admite el borrador actual", async () => {
      const { GET } = await import("../../src/app/api/progreso/archivo/[id]/route");
      const read = (id: string, type = "borrador") => GET(new Request(`http://localhost/api/progreso/archivo/${id}?tipo=${type}`), { params: Promise.resolve({ id }) });
      userId = "titular";
      assert.equal((await read("actual")).status, 404);
      assert.equal((await read("anterior", "desconocido")).status, 400);
      assert.equal((await read("x".repeat(101))).status, 400);
      for (const id of ["anterior", "retirado"]) {
        const response = await read(id);
        assert.match(response.headers.get("Cache-Control") ?? "", /no-store/);
        assert.equal(await response.json(), "main.py\n# privado");
      }
      assert.equal(await (await read("envio", "intento")).json(), "# envío");
      userId = "otra";
      for (const [id, type] of [["anterior", "borrador"], ["retirado", "borrador"], ["envio", "intento"]]) {
        assert.equal((await read(id, type)).status, 404);
        signedIn = false;
        assert.equal((await read(id, type)).status, 401);
        signedIn = true;
      }
    });
    await t.test("los visitantes no consultan datos de cuenta", async () => {
      signedIn = false;
      const html = renderToStaticMarkup(await ProgressPage({ searchParams: Promise.resolve({}) }));
      assert.match(html, /Entra para ver tu progreso/);
      assert.doesNotMatch(html, /# conservado|# intento conservado/);
      const notes = renderToStaticMarkup(await ProgressPage({ searchParams: Promise.resolve({ apuntes: "1" }) }));
      assert.match(notes, /iniciar-sesion\?volver=%2Fprogreso%3Fapuntes%3D1/);
    });
  } finally { hooks.deregister(); delete globals[key]; }
});
