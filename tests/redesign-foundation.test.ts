import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("el shell no duplica títulos ni conserva el cajón móvil ni el colapso", () => {
  const shell = read("src/components/app-shell.tsx");
  assert.match(shell, /shell-bottomnav/);
  assert.doesNotMatch(shell, /Expandir navegación|navigation-drawer|itera:navigation|navigation-tooltip/);
});

test("Inicio usa la rejilla nueva sin subtítulos ni clases del dashboard anterior", () => {
  const home = read("src/app/(platform)/inicio/page.tsx");
  assert.match(home, /home-grid/);
  assert.doesNotMatch(home, /dashboard-|Tu siguiente paso|dashboard-description/);
});

test("los estilos retirados no vuelven a globals.css", () => {
  const css = read("src/app/globals.css");
  assert.match(css, /\.shell-bottomnav \{/);
  assert.match(css, /\.home-grid \{/);
  assert.doesNotMatch(css, /\.dashboard-page|\.practice-focus|\.app-sidebar|\.navigation-link|\.settings-dialog/);
});
