import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { PasswordRecoveryHelp } from "../../src/components/accounts/password-recovery-help";

test("la ayuda explica cómo obtener el enlace sin instrucciones de mantenimiento", () => {
  const html = renderToStaticMarkup(createElement(PasswordRecoveryHelp));
  assert.match(html, /no envía el enlace por correo/);
  assert.match(html, /quien administra Itera/);
  assert.match(html, /No lo compartas/);
  assert.doesNotMatch(html, /Docker|local-mail|\.local|scripts\/|<pre|<code/i);
});

test("la documentación conserva las instrucciones de recuperación local", () => {
  const doc = readFileSync("docs/docker.md", "utf8");
  assert.ok(doc.includes("node scripts/docker.mjs exec -T app ls -t .local/mail"));
  assert.ok(doc.includes("node scripts/docker.mjs exec -T app cat .local/mail/ARCHIVO.txt"));
  assert.match(readFileSync("docker/compose.app.yaml", "utf8"), /local-mail:\/app\/\.local\/mail/);
  assert.match(readFileSync("docker/Dockerfile", "utf8"), /WORKDIR \/app/);
});
