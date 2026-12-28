import { test } from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { logicSlugs } from "../../content/python/curriculum/python-logic-curriculum";

test("intentos y borradores usan la identidad de sesión, nunca la enviada por el cliente", async t => {
  let user: { id: string } | null = { id: "cuenta-b" };
  let calls = 0;
  let projectHistory = false;
  let curriculumActive = true;
  let exerciseSlug = "logica-saludo";
  const visits: (string | null)[] = [];
  const consultations: string[] = [];
  const project = { version: 1, entrypoint: "main.js", files: [{ path: "main.js", content: "plantilla" }, { path: "reglas.js", content: "auxiliar" }] };
  const submittedFiles = project.files.map(file => ({ ...file, content: `privado de A: ${file.path}` }));
  const updates: { userId: string; variantId: string; revision: number }[] = [];
  const drafts = [{ userId: "cuenta-a", variantId: "variante", code: "privado de A", revision: 3 }];
  const state = {
    currentUser: async () => user,
    requireUser: async () => { if (!user) throw new Error("sin sesión"); return user; },
    expireInterruptedSubmissions: async () => { calls++; },
    db: {
      exerciseVariant: { findFirst: async ({ where }: { where: { id: string } }) => {
        calls++;
        return where.id === "variante" ? {
          id: "variante", language: "python", solution: "referencia privada", alternative: "segunda estrategia",
          explanation: "explicación privada", version: { exerciseId: "ejercicio",
            exercise: { slug: logicSlugs[1], catalogEdition: null }, prerequisiteSlugs: [logicSlugs[0]] },
        } : null;
      } },
      helpUsage: { upsert: async ({ create }: { create: { userId: string } }) => consultations.push(create.userId) },
      exercise: { findMany: async ({ where, select }: { where: unknown; select: unknown }) => {
        calls++;
        assert.deepEqual(select, { id: true, slug: true, catalogEdition: true });
        assert.deepEqual(where, { published: true,
          versions: { some: { published: true, variants: { some: { language: "python" } } } } });
        if (logicSlugs.includes(exerciseSlug)) return logicSlugs.map(slug => ({ slug, id: slug === exerciseSlug ? "ejercicio" : slug }));
        return [{ id: "ejercicio", slug: exerciseSlug }, ...(curriculumActive ? [{ id: "señal", slug: "python-constante" }] : [])];
      } },
      learningPath: { findUnique: async ({ where }: { where: { slug: string } }) => {
        calls++;
        return where.slug === "inexistente" ? null : { slug: where.slug, items: where.slug === "desde-cero" ? [] : [{ exerciseId: "ejercicio" }] };
      } },
      practiceContext: { upsert: async ({ create, update }: {
        create: { userId: string; exerciseId: string; language: string; pathSlug: string | null };
        update: { pathSlug: string | null };
      }) => {
        calls++;
        assert.deepEqual(create, { userId: "cuenta-b", exerciseId: "ejercicio", language: "python", pathSlug: update.pathSlug });
        visits.push(update.pathSlug);
      } },
      draft: {
        create: async ({ data }: { data: { userId: string; variantId: string; code: string } }) => {
          calls++;
          assert.equal(data.userId, user?.id);
          if (drafts.some(draft => draft.userId === data.userId && draft.variantId === data.variantId)) throw new Error("duplicado");
          const draft = { ...data, revision: 1 };
          drafts.push(draft);
          return draft;
        },
        updateMany: async ({ where, data }: { where: { userId: string; variantId: string; revision: number }; data: { code: string; revision: { increment: number } } }) => {
          calls++;
          updates.push(where);
          assert.equal(data.revision.increment, 1);
          const draft = drafts.find(draft => draft.userId === where.userId && draft.variantId === where.variantId && draft.revision === where.revision);
          if (!draft) return { count: 0 };
          draft.code = data.code;
          draft.revision++;
          return { count: 1 };
        },
      },
      submission: {
        findFirst: async ({ where, select }: { where: { id: string; userId: string }; select: Record<string, boolean> }) => {
          calls++;
          assert.equal(where.userId, user?.id);
          assert.deepEqual(Object.keys(select).sort(), ["id", "status", "mode", "passedCount", "totalCount", "results", "message"].sort());
          return where.id === "intento-a" && where.userId === "cuenta-a"
            ? { id: "intento-a", status: "ERROR", mode: "submit", passedCount: 0, totalCount: 1, results: null, message: "Detalle técnico antiguo" }
            : null;
        },
        findMany: async ({ where, select, skip, take }: { where: { userId: string; diagnosticItemId: null; variant: unknown }; select: Record<string, unknown>; skip: number; take: number }) => {
          calls++;
          assert.equal(where.userId, user?.id);
          assert.equal(where.diagnosticItemId, null);
          assert.deepEqual(where.variant, { language: "python", version: { exerciseId: "ejercicio", exercise: { published: true } } });
          assert.equal(skip, 10);
          assert.equal(take, 11);
          assert.deepEqual(Object.keys(select).sort(), ["id", "code", "files", "status", "mode", "passedCount", "totalCount", "createdAt", "variant"].sort());
          return where.userId === "cuenta-a" ? [{ id: "intento-a", code: projectHistory ? "" : "privado de A", ...(projectHistory ? { files: submittedFiles } : {}), createdAt: new Date(0), variant: { version: { number: 1 }, ...(projectHistory ? { project } : {}) } }] : [];
        },
      },
    },
  };
  // Sustituir solo dependencias de frontera. Se importan los módulos reales sin
  // Next en marcha, Prisma conectado ni cambios para inyectar dobles en producción.
  const key = Symbol.for("itera:test:user-authorization");
  const globals = globalThis as typeof globalThis & { [key: symbol]: unknown };
  globals[key] = state;
  const hooks = registerHooks({
    resolve(specifier, context, next) {
      const parent = context.parentURL?.replaceAll("\\", "/") ?? "";
      const target = parent.endsWith("/src/server/practice/actions.ts") || parent.includes("/src/app/api/executions/");
      if (target) {
        const replacements: Record<string, string> = {
          "@/server/auth": "auth", "@/server/db": "db",
          "@/server/execution/service": "service", "next/cache": "cache",
          "@/server/execution/training": "training",
        };
        if (replacements[specifier]) return { url: `itera-test:${replacements[specifier]}`, shortCircuit: true };
      }
      return next(specifier, context);
    },
    load(url, context, next) {
      if (!url.startsWith("itera-test:")) return next(url, context);
      const prelude = 'const state = globalThis[Symbol.for("itera:test:user-authorization")];';
      const sources: Record<string, string> = {
        "itera-test:auth": "export const {currentUser, requireUser} = state;",
        "itera-test:db": "export const {db} = state;",
        "itera-test:service": "export const {expireInterruptedSubmissions} = state; export const interrupted = { message: 'Evaluación interrumpida' };",
        "itera-test:training": "export function trainingResult() { throw new Error('La práctica no debe consultar un entrenamiento'); }",
        "itera-test:cache": "export function revalidatePath() { throw new Error('revalidación inesperada'); }",
      };
      return { format: "module", source: prelude + sources[url], shortCircuit: true };
    },
  });
  try {
    const { saveDraft, getExerciseAttempts, rememberPractice, recordHint, revealSolution, practiceConcepts, practiceReasoning } = await import("../../src/server/practice/actions");
    const { GET } = await import("../../src/app/api/executions/[id]/route");
    const query = (id: string) => GET(new Request(`http://127.0.0.1:3000/api/executions/${id}`), { params: Promise.resolve({ id }) });

    await t.test("consultar conceptos no registra una solución y cada estrategia requiere petición y sesión", async () => {
      const concepts = await practiceConcepts("variante");
      assert.equal(concepts.length, 1);
      assert.ok(!/privada|segunda estrategia|solution|alternative|tests/.test(JSON.stringify(concepts)));
      const reasoning = await practiceReasoning("variante");
      assert.ok(reasoning && !/privada|segunda estrategia|solution|alternative|tests/.test(reasoning));
      assert.equal(await practiceReasoning("retirada"), null);
      assert.deepEqual(consultations, []);
      assert.equal((await revealSolution("variante", "cuenta-b", "alternative")).code, "segunda estrategia");
      assert.equal((await revealSolution("variante", "cuenta-b")).code, "referencia privada");
      assert.ok((await revealSolution("retirada", "cuenta-b", "alternative")).error);
      assert.deepEqual(consultations, ["cuenta-b", "cuenta-b"]);
    });

    await t.test("consultar un intento ajeno devuelve el mismo 404 que uno inexistente", async () => {
      const foreign = await query("intento-a");
      const missing = await query("inexistente");
      assert.equal(foreign.status, 404);
      assert.equal(missing.status, 404);
      assert.deepEqual(await foreign.json(), await missing.json());
      user = { id: "cuenta-a" };
      const own = await query("intento-a");
      assert.equal(own.status, 200);
      assert.equal(own.headers.get("Cache-Control"), "no-store");
      const attempt = await own.json();
      assert.deepEqual(attempt.results, []);
      assert.equal(attempt.message, "Evaluación interrumpida");
      user = { id: "cuenta-b" };
    });

    await t.test("el historial multarchivo conserva la instantánea propia sin exponer el manifiesto ni casos", async () => {
      projectHistory = true;
      const input = { exerciseId: "ejercicio", language: "python", page: 1, expectedUserId: "cuenta-a" };
      assert.deepEqual(await getExerciseAttempts(input), { error: "Tu sesión cambió. Recarga el historial.", entries: [], more: false });
      user = { id: "cuenta-a" };
      const own = await getExerciseAttempts(input);
      assert.deepEqual(own.entries[0].files, submittedFiles);
      assert.equal("project" in own.entries[0].variant, false);
      assert.equal("results" in own.entries[0], false);
      user = { id: "cuenta-b" };
      projectHistory = false;
    });

    await t.test("historial ignora un userId falsificado y no selecciona resultados de casos", async () => {
      const input = { exerciseId: "ejercicio", language: "python", page: 1, userId: "cuenta-a", expectedUserId: "cuenta-b" };
      assert.deepEqual(await getExerciseAttempts(input), { entries: [], more: false });
      user = { id: "cuenta-a" };
      assert.match((await getExerciseAttempts(input)).error ?? "", /sesión cambió/);
      const own = await getExerciseAttempts({ ...input, expectedUserId: user.id });
      assert.equal(own.entries[0]?.code, "privado de A");
      assert.equal(own.entries[0]?.createdAt, new Date(0).toISOString());
      user = { id: "cuenta-b" };
    });

    await t.test("una revisión ajena no permite modificar ni obtener el borrador de otra cuenta", async () => {
      const result = await saveDraft({ userId: "cuenta-a", variantId: "variante", code: "intrusión", revision: 3 }, "cuenta-b");
      assert.deepEqual(updates.at(-1), { userId: "cuenta-b", variantId: "variante", revision: 3 });
      assert.equal("kind" in result && result.kind, "conflict");
      assert.deepEqual(drafts, [{ userId: "cuenta-a", variantId: "variante", code: "privado de A", revision: 3 }]);
      assert.equal(JSON.stringify(result).includes("privado de A"), false);
    });

    await t.test("crear y actualizar usan la sesión y preservan la concurrencia optimista", async () => {
      const input = { userId: "cuenta-a", variantId: "variante", code: "propio de B", revision: 0 };
      assert.deepEqual(await saveDraft(input, "cuenta-b"), { revision: 1 });
      assert.deepEqual(await saveDraft({ ...input, code: "edición B", revision: 1 }, "cuenta-b"), { revision: 2 });
      const stale = await saveDraft({ ...input, code: "edición obsoleta", revision: 1 }, "cuenta-b");
      assert.equal("kind" in stale && stale.kind, "conflict");
      assert.equal(drafts[0].code, "privado de A");
      assert.equal(drafts[1].userId, "cuenta-b");
      assert.equal(drafts[1].code, "edición B");
      assert.equal(drafts[1].revision, 2);
      assert.deepEqual(updates.slice(1), [
        { userId: "cuenta-b", variantId: "variante", revision: 1 },
        { userId: "cuenta-b", variantId: "variante", revision: 1 },
      ]);
    });

    await t.test("una visita valida la ruta proyectada, las rutas propias y el catálogo anterior con la identidad de sesión", async () => {
      const visit = (pathSlug?: string) => rememberPractice({ variantId: "variante", language: "python", pathSlug, userId: "cuenta-a", expectedUserId: "cuenta-b" });
      await visit("desde-cero"); // La proyección incorpora el saludo aunque no esté en los elementos guardados.
      await visit("primeros-pasos"); // Referencia guardada obsoleta: el saludo pertenece a Desde cero.
      await visit("inexistente");
      await visit("personalizada");
      exerciseSlug = "actividad-propia";
      await visit("primeros-pasos");
      exerciseSlug = "logica-saludo";
      curriculumActive = false;
      await visit("primeros-pasos");
      await visit("desde-cero");
      await visit();
      await rememberPractice({ expectedUserId: "cuenta-b", variantId: "retirada", language: "python", pathSlug: "desde-cero" });
      assert.deepEqual(visits, ["desde-cero", null, null, "personalizada", "primeros-pasos", "primeros-pasos", null, null]);
      exerciseSlug = logicSlugs[0];
      await visit("desde-cero");
      await visit("primeros-pasos");
      assert.deepEqual(visits.slice(-2), ["desde-cero", null]);
    });

    await t.test("sin sesión o con entradas inválidas no se consulta ni escribe en la base", async () => {
      user = null;
      const before = calls;
      assert.ok((await revealSolution("variante", "cuenta-b", "alternative")).error);
      await rememberPractice({ variantId: "variante", language: "python", pathSlug: "desde-cero" });
      assert.equal((await query("intento-a")).status, 401);
      const draft = await saveDraft({ variantId: "variante", code: "intrusión", revision: 0 }, "cuenta-b");
      assert.equal("kind" in draft && draft.kind, "auth");
      await assert.rejects(getExerciseAttempts({ exerciseId: "ejercicio", language: "python", page: 1 }), /sin sesión/);
      assert.equal(calls, before);
      user = { id: "cuenta-b" };
      await rememberPractice({ expectedUserId: "cuenta-b", variantId: "variante", language: "javascript", pathSlug: "desde-cero" });
      await rememberPractice({ expectedUserId: "cuenta-b", variantId: "variante", language: "python", pathSlug: "../desde-cero" });
      await rememberPractice({ expectedUserId: "cuenta-a", variantId: "variante", language: "python", pathSlug: "desde-cero" });
      assert.match((await revealSolution("variante", "cuenta-a")).error ?? "", /sesión cambió/);
      assert.match(await recordHint("variante", 0, "cuenta-a") ?? "", /sesión cambió/);
      const stale = await saveDraft({ variantId: "variante", code: "anterior", revision: 2 }, "cuenta-a");
      assert.equal("kind" in stale && stale.kind, "auth");
      assert.equal((await query("x".repeat(101))).status, 400);
      assert.deepEqual(await getExerciseAttempts({ expectedUserId: "cuenta-b", exerciseId: "ejercicio", language: "python", page: -1 }), { error: "No pudimos identificar el historial.", entries: [], more: false });
      const invalid = await saveDraft({ variantId: "variante", code: "intrusión", revision: -1 }, "cuenta-b");
      assert.equal("kind" in invalid && invalid.kind, "invalid");
      assert.equal(calls, before);
    });
  } finally {
    hooks.deregister();
    delete globals[key];
  }
});
