import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Sustituye la instrucción «revisar enlaces» por una comprobación ejecutable.
const root = fileURLToPath(new URL("..", import.meta.url));

test("todas las guías figuran en el índice de documentación", () => {
  const index = readFileSync(resolve(root, "docs/README.md"), "utf8");
  const files = execFileSync("git", ["ls-files", "docs/*.md"], { cwd: root, encoding: "utf8" }).trim().split(/\r?\n/).filter(Boolean);
  const missing = files.filter(file => file !== "docs/README.md" && !index.includes(`(${file.slice(5)})`));
  assert.deepEqual(missing, []);
});

test("los enlaces relativos de la documentación resuelven", () => {
  const files = execFileSync("git", ["ls-files", "*.md"], { cwd: root, encoding: "utf8" }).trim().split(/\r?\n/).filter(Boolean);
  const broken: string[] = [];
  for (const file of files) {
    const content = readFileSync(resolve(root, file), "utf8");
    for (const match of content.matchAll(/\]\(([^)]+)\)/g)) {
      const target = match[1].trim().split("#")[0].split("?")[0];
      if (!target || /^(?:https?:|mailto:|#|\/)/.test(target)) continue;
      if (!existsSync(resolve(root, dirname(file), decodeURI(target)))) broken.push(`${file} -> ${match[1]}`);
    }
  }
  assert.deepEqual(broken, []);
});
