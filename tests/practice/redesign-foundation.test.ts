import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";

const read = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");

test("el shell no duplica títulos ni conserva el cajón móvil ni el colapso", () => {
  const shell = read("src/components/app-shell.tsx");
  assert.match(shell, /shell-bottomnav/);
  assert.doesNotMatch(shell, /Expandir navegación|navigation-drawer|itera:navigation|navigation-tooltip/);
});

test("Inicio usa el documento a todo ancho sin subtítulos ni clases del dashboard anterior", () => {
  const home = read("src/app/(platform)/inicio/page.tsx");
  assert.match(home, /home-hero/);
  assert.match(home, /home-stats/);
  assert.match(home, /A continuación/);
  assert.doesNotMatch(home, /dashboard-|dashboard-description/);
});

test("Rutas y Ejercicios no vuelven a las tarjetas encapsuladas", () => {
  const paths = read("src/app/(platform)/rutas/page.tsx");
  assert.match(paths, /path-index/);
  assert.doesNotMatch(paths, /path-map-entry|Aprende con una guía/);
  const css = read("src/app/globals.css");
  assert.match(css, /\.path-index \{/);
  assert.doesNotMatch(css, /\.path-map-entry \{|\.catalog-results \{[^}]*background: var\(--surface-primary\)|\.progress-layout \.activity-journal \{[^}]*background/);
});

test("los estilos retirados no vuelven a globals.css", () => {
  const css = read("src/app/globals.css");
  assert.match(css, /\.shell-bottomnav \{/);
  assert.match(css, /\.home-hero \{/);
  assert.doesNotMatch(css, /\.dashboard-page|\.practice-focus|\.app-sidebar|\.navigation-link|\.settings-dialog/);
});
