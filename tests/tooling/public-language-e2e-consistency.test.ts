import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

function specFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? specFiles(path) : entry.name.endsWith(".ts") ? [path] : [];
  });
}

// Juez: las suites E2E, Docker y real siguen intentando seleccionar o pulsar
// JavaScript/TypeScript. Con la interfaz pública en «solo Python», esas
// interacciones son imposibles: los <option> están deshabilitados y la
// navegación de lenguaje los renderiza como <span>.
test("las suites E2E no intentan usar lenguajes que la interfaz ya no ofrece", () => {
  const selectDisabledLanguage = /selectOption\(\s*["'](?:javascript|typescript)["']\s*\)/;
  const clickLanguageLink = /getByRole\(\s*["']link["']\s*,\s*\{\s*name:\s*["'](?:JavaScript|TypeScript)["']/;
  const offenders: string[] = [];
  for (const root of ["tests/e2e", "tests/docker", "tests/real"]) {
    for (const file of specFiles(join(process.cwd(), root))) {
      const lines = readFileSync(file, "utf8").split(/\r?\n/);
      lines.forEach((line, index) => {
        // Las aserciones de ausencia (toHaveCount(0)) sí son válidas.
        const interacts = selectDisabledLanguage.test(line)
          || (clickLanguageLink.test(line) && !/toHaveCount\(\s*0\s*\)/.test(line));
        if (interacts) offenders.push(`${file.replaceAll("\\", "/")}:${index + 1}`);
      });
    }
  }
  assert.deepEqual(offenders, [], `Suites desactualizadas; usan lenguajes no disponibles:\n${offenders.join("\n")}`);
});
