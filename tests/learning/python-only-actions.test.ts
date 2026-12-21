/* eslint-disable @typescript-eslint/no-explicit-any */
import { test } from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

// Juez: estos tests documentan el contrato público de «solo Python».
// Deben fallar mientras las server actions sigan aceptando JavaScript/TypeScript.
test("las acciones públicas rechazan los lenguajes que la interfaz marca como próximos", async t => {
  let writes = 0;
  let diagnostics = 0;
  const user: { id: string } = { id: "cuenta" };
  const db: any = {
    $transaction: async (run: any) => typeof run === "function" ? run(db) : Promise.all(run),
    $executeRaw: async () => {},
    learningProfile: {
      upsert: async () => { writes++; },
      findUnique: async () => ({ declaredLevel: "BEGINNER" }),
    },
    userPreference: { upsert: async () => { writes++; } },
    user: { updateMany: async () => { writes++; } },
    exercise: {
      findMany: async ({ where }: any) => where.slug.in.map((slug: string) => ({
        slug,
        versions: [{ variants: [{ id: `v-${slug}`, starter: "", tests: [{ id: "t" }] }] }],
      })),
    },
    diagnostic: {
      findFirst: async () => null,
      create: async () => { diagnostics++; writes++; return { id: `diag-${diagnostics}` }; },
    },
  };
  const state = {
    requireUser: async () => user,
    db,
    getLearningSummary: async () => ({ path: { slug: "desde-cero" } }),
  };
  const key = Symbol.for("itera:test:python-only-actions");
  (globalThis as any)[key] = state;
  const hooks = registerHooks({
    resolve(specifier, context, next) {
      const parent = decodeURI(context.parentURL ?? "").replaceAll("\\", "/");
      if (parent.endsWith("/src/server/learning-actions.ts")) {
        const targets: Record<string, string> = {
          "./auth": "auth", "@/server/auth": "auth", "./db": "db", "@/server/db": "db",
          "next/cache": "cache", "./learning": "learning", "@/server/learning": "learning",
        };
        if (targets[specifier]) return { url: `itera-python-only-actions:${targets[specifier]}`, shortCircuit: true };
      }
      return next(specifier, context);
    },
    load(url, context, next) {
      if (!url.startsWith("itera-python-only-actions:")) return next(url, context);
      const kind = url.split(":")[1];
      if (kind === "cache") return { format: "module", source: "export function revalidatePath() {}", shortCircuit: true };
      const name = kind === "auth" ? "requireUser" : kind === "learning" ? "getLearningSummary" : "db";
      return { format: "module", source: `export const {${name}} = globalThis[Symbol.for("itera:test:python-only-actions")];`, shortCircuit: true };
    },
  });
  try {
    const { saveLearningPreferences, startDiagnostic } = await import("../../src/server/learning-actions");

    await t.test("saveLearningPreferences no guarda JavaScript ni TypeScript", async () => {
      const before = writes;
      for (const language of ["javascript", "typescript"] as const) {
        const result = await saveLearningPreferences({ language, level: "BEGINNER" }) as any;
        assert.ok("error" in result, `se guardó una preferencia en ${language}`);
      }
      assert.equal(writes, before, "no debe escribir perfiles ni preferencias de lenguajes próximos");
    });

    await t.test("startDiagnostic no crea diagnósticos JavaScript ni TypeScript", async () => {
      const before = diagnostics;
      for (const language of ["javascript", "typescript"] as const) {
        const result = await startDiagnostic(language) as any;
        assert.ok("error" in result, `se creó un diagnóstico en ${language}`);
      }
      assert.equal(diagnostics, before, "no debe crear diagnósticos de lenguajes próximos");
    });
  } finally {
    hooks.deregister();
    delete (globalThis as any)[key];
  }
});
