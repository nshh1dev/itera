import { test } from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

test("todas las acciones editoriales exigen una sesión de administrador antes de operar", async t => {
  // Ejecutar las acciones y requireAdmin reales. Solo se simulan las fronteras
  // de Next, la sesión, la base y el ejecutor. Registrar incluso errores capturados.
  let signedIn = false;
  const effects: string[] = [];
  function unexpected(operation: string): never {
    effects.push(operation);
    throw new Error(operation);
  }
  const key = Symbol.for("itera:test:editorial-auth");
  const globals = globalThis as typeof globalThis & { [key: symbol]: unknown };
  globals[key] = {
    betterAuth: () => ({ api: { getSession: async () => signedIn ? { user: { id: "estudiante" } } : null } }),
    db: new Proxy({}, {
      get(_, name) {
        if (name !== "user") return unexpected(`db.${String(name)}`);
        return { findFirst: async () => ({ id: "estudiante", role: "USER" }) };
      },
    }),
    blocked: () => unexpected("efecto externo"),
  };
  const modules: Record<string, string> = {
    "server-only": "export {};",
    "better-auth": "export { betterAuth };",
    "better-auth/api": "export class APIError extends Error {} export const createAuthMiddleware = fn => fn;",
    "better-auth/adapters/prisma": "export const prismaAdapter = () => ({});",
    "next/headers": "export const headers = async () => ({});",
    "next/navigation": "export const redirect = path => { throw new Error('redirect ' + path) };",
    "next/cache": "export { blocked as revalidatePath };",
    "./db": "export { db };",
    "@/server/db": "export { db };",
    "@/server/execution/piston": "export { blocked as availableRuntime, blocked as runCode };",
    "@/server/execution/concepts": "export { blocked as checkConcept };",
  };
  const hooks = registerHooks({
    resolve(specifier, context, next) {
      const parent = context.parentURL?.replaceAll("\\", "/") ?? "";
      if (specifier === "server-only" || (Object.hasOwn(modules, specifier) && /\/src\/server\/(admin\/actions|auth)\.ts$/.test(parent))) {
        return { url: "itera-admin:" + specifier, shortCircuit: true };
      }
      return next(specifier, context);
    },
    load(url, context, next) {
      if (!url.startsWith("itera-admin:")) return next(url, context);
      const source = 'const {betterAuth, db, blocked} = globalThis[Symbol.for("itera:test:editorial-auth")];' + modules[url.slice("itera-admin:".length)];
      return { format: "module", source, shortCircuit: true };
    },
  });
  try {
    const actions = await import("../../src/server/admin/actions");
    const inputs = {
      saveExercise: {}, publishExerciseVersion: "version", hideExercise: "ejercicio", prepareCatalogRevision: {},
    } satisfies Record<keyof typeof actions, unknown>;
    assert.deepEqual(Object.keys(actions).sort(), Object.keys(inputs).sort());
    for (const name of Object.keys(inputs) as (keyof typeof inputs)[]) {
      for (const session of [false, true]) {
        await t.test(`${name} · ${session ? "estudiante" : "sin sesión"}`, async () => {
          signedIn = session;
          const invoke = actions[name] as (input: unknown) => Promise<unknown>;
          await assert.rejects(invoke(inputs[name]), { message: session ? "redirect /inicio" : "redirect /iniciar-sesion" });
          assert.deepEqual(effects, []);
        });
      }
    }
  } finally {
    hooks.deregister();
    delete globals[key];
  }
});
