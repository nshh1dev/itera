import { test } from "node:test";
import assert from "node:assert/strict";
import { ESLint } from "eslint";
import ts from "typescript";

const checkedPaths = [
  "src/server/catalog.ts",
  "content/python/curriculum/python-logic-curriculum.ts",
  "content/python/exercises/python-logic-edition.ts",
  "content/python/training/python-training.ts",
  "prisma/python-archive.ts",
  "scripts/replace-catalog.ts",
  "tests/learning/catalog-loading.test.ts",
];

test("lint excluye las herramientas y trazas locales sin excluir el producto ni las pruebas", async () => {
  const eslint = new ESLint();
  for (const path of [
    ".agents/skills/prueba.ts", ".opencode/skills/prueba.ts",
    "test-results/id/playwright/traces/resources/chunk.js", "playwright-report/trace/index.js",
  ]) assert.equal(await eslint.isPathIgnored(path), true, path);
  for (const path of checkedPaths) assert.equal(await eslint.isPathIgnored(path), false, path);
});

test("lint rechaza importar el cliente Prisma antiguo en el servidor", async () => {
  const eslint = new ESLint();
  const [result] = await eslint.lintText('import { PrismaClient } from "@prisma/client";', { filePath: "src/server/db.ts" });
  assert.ok(result.messages.some(message => message.ruleId === "no-restricted-imports" && message.severity === 2));
});

test("TypeScript conserva fuentes, scripts y pruebas y excluye las carpetas de herramientas locales", () => {
  const loaded = ts.readConfigFile("tsconfig.json", ts.sys.readFile);
  assert.equal(loaded.error, undefined);
  const config = ts.parseJsonConfigFileContent(loaded.config, ts.sys, process.cwd());
  assert.deepEqual(config.errors, []);
  assert.ok(config.raw.include.includes("next-env.d.ts"));
  for (const path of [".agents", ".opencode"]) assert.ok(config.raw.exclude.includes(path), path);
  const files = config.fileNames.map(file => file.replaceAll("\\", "/"));
  assert.equal(files.some(file => /\/(\.agents|\.opencode)\//.test(file)), false);
  for (const path of checkedPaths) assert.ok(files.some(file => file.endsWith(`/${path}`)), path);
});
