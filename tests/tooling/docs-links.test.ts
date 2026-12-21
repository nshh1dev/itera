import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Sustituye la instrucción «revisar enlaces» por una comprobación ejecutable.
const root = fileURLToPath(new URL("../..", import.meta.url));

test("todas las guías figuran en el índice de documentación", () => {
  const index = readFileSync(resolve(root, "docs/README.md"), "utf8");
  const files = execFileSync("git", ["ls-files", "docs/*.md"], { cwd: root, encoding: "utf8" }).trim().split(/\r?\n/).filter(Boolean);
  const missing = files.filter(file => file !== "docs/README.md" && !index.includes(`(${file.slice(5)})`));
  assert.deepEqual(missing, []);
});

const slug = (heading: string) => {
  let value = heading.trim().toLowerCase().replace(/<[^>]*>/g, "");
  value = value.replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1");
  value = value.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1");
  value = value.replace(/[^\p{L}\p{N}\p{M}\s-]/gu, "");
  return value.replace(/\s/g, "-");
};

const anchors = (file: string) => {
  const result = new Set<string>();
  const counts = new Map<string, number>();
  let fence: string | null = null;
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const fenceMatch = line.match(/^\s*(```+|~~~+)/);
    if (fenceMatch) {
      if (fence === null) fence = fenceMatch[1][0];
      else if (fence === fenceMatch[1][0]) fence = null;
      continue;
    }
    if (fence !== null) continue;
    const heading = line.match(/^#{1,6}\s+(.+?)\s*$/);
    if (!heading) continue;
    const base = slug(heading[1]);
    const seen = counts.get(base) ?? 0;
    counts.set(base, seen + 1);
    result.add(seen === 0 ? base : `${base}-${seen}`);
  }
  return result;
};

test("los enlaces relativos de la documentación resuelven", () => {
  const files = execFileSync("git", ["ls-files", "*.md"], { cwd: root, encoding: "utf8" }).trim().split(/\r?\n/).filter(Boolean);
  const broken: string[] = [];
  const cache = new Map<string, Set<string>>();
  const anchorsFor = (file: string) => {
    const cached = cache.get(file);
    if (cached) return cached;
    const found = anchors(file);
    cache.set(file, found);
    return found;
  };

  for (const file of files) {
    const content = readFileSync(resolve(root, file), "utf8");
    for (const match of content.matchAll(/\]\(([^)]+)\)/g)) {
      const link = match[1].trim();
      if (!link || /^(?:https?:|mailto:|\/)/.test(link)) continue;
      const [beforeHash, rawAnchor] = link.split("#");
      const [rawPath] = beforeHash.split("?");
      const anchor = rawAnchor === undefined ? "" : decodeURIComponent(rawAnchor);
      const target = rawPath ? resolve(root, dirname(file), decodeURI(rawPath)) : resolve(root, file);

      if (!rawPath) {
        if (!anchor || !file.endsWith(".md")) continue;
        if (!anchorsFor(target).has(anchor)) broken.push(`${file} -> ${link}`);
        continue;
      }

      if (!existsSync(target)) {
        broken.push(`${file} -> ${link}`);
        continue;
      }
      if (!anchor || !target.endsWith(".md")) continue;
      if (!anchorsFor(target).has(anchor)) broken.push(`${file} -> ${link}`);
    }
  }
  assert.deepEqual(broken, []);
});
