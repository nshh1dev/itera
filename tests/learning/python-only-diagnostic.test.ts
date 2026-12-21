/* eslint-disable @typescript-eslint/no-explicit-any */
import { test } from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { renderToStaticMarkup } from "react-dom/server";

// Juez: un diagnóstico histórico de JavaScript/TypeScript no debe abrir
// el espacio público de práctica mientras esos lenguajes estén próximos.
test("un diagnóstico JavaScript no abre el espacio público de práctica", async () => {
  const key = Symbol.for("itera:test:python-only-diagnostic");
  const state: any = {
    requireUser: async () => ({ id: "cuenta", onboardingStep: 0 }),
    captured: undefined,
    db: {
      diagnostic: {
        findFirst: async () => ({
          id: "diag-js",
          language: "javascript",
          finishedAt: null,
          reason: null,
          items: [{
            id: "item", variantId: "v", code: "function solve(data) { return data; }", revision: 0,
            variant: { statement: "", version: { title: "Prueba", statement: "Prueba", runtimeMode: "FUNCTION" }, tests: [{ input: 1, expected: 1 }] },
            submissions: [],
          }],
        }),
      },
    },
  };
  (globalThis as any)[key] = state;
  const hooks = registerHooks({
    resolve(specifier, context, next) {
      const parent = decodeURI(context.parentURL ?? "").replaceAll("\\", "/");
      if (parent.includes("/diagnostico/[id]/page.tsx")) {
        const targets: Record<string, string> = {
          "@/server/auth": "auth", "@/server/db": "db", "@/server/execution/service": "service",
          "@/server/learning/summary": "learning", "@/components/learning/diagnostic-workspace": "workspace",
          "@/components/learning/starting-point": "components", "@/components/ui/button": "components",
          "next/link": "link", "next/navigation": "navigation",
        };
        if (targets[specifier]) return { url: `itera-python-only-diagnostic:${targets[specifier]}`, shortCircuit: true };
      }
      return next(specifier, context);
    },
    load(url, context, next) {
      if (!url.startsWith("itera-python-only-diagnostic:")) return next(url, context);
      const kind = url.split(":")[1];
      const sources: Record<string, string> = {
        auth: "export const {requireUser} = globalThis[Symbol.for(\"itera:test:python-only-diagnostic\")];",
        db: "export const {db} = globalThis[Symbol.for(\"itera:test:python-only-diagnostic\")];",
        service: "export async function expireInterruptedSubmissions() {}",
        learning: "export async function getLearningSummary() { return {}; }",
        workspace: "export function DiagnosticWorkspace(props) { globalThis[Symbol.for(\"itera:test:python-only-diagnostic\")].captured = props; return null; }",
        components: "export function StartingPoint() { return null; } export function Button() { return null; }",
        link: "export default function Link() { return null; }",
        navigation: "export function notFound() { throw new Error(\"no encontrado\"); }",
      };
      return { format: "module", source: sources[kind], shortCircuit: true };
    },
  });
  try {
    const { default: Page } = await import("../../src/app/(platform)/diagnostico/[id]/page");
    renderToStaticMarkup(await Page({ params: Promise.resolve({ id: "diag-js" }), searchParams: Promise.resolve({}) }) as any);
    assert.equal(state.captured, undefined, "la página abrió el workspace de un diagnóstico JavaScript");
  } finally {
    hooks.deregister();
    delete (globalThis as any)[key];
  }
});
