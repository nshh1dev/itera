import { test } from "node:test";
import assert from "node:assert/strict";
import { safeReturnTo } from "../src/lib/utils";

test("safeReturnTo conserva las rutas internas válidas", () => {
  for (const route of [
    "/inicio",
    "/ejercicios/suma-de-dos-numeros?lenguaje=python",
    "/configuracion?seccion=aprendizaje",
    "/buscar?q=programaci%C3%B3n",
  ]) {
    assert.equal(safeReturnTo(route), route);
  }
});

test("safeReturnTo usa el destino seguro para entradas nulas o externas", () => {
  for (const value of [null, undefined, "", "inicio", "https://evil.example", "//evil.example", "/\\evil.example"]) {
    assert.equal(safeReturnTo(value), "/inicio");
  }
});

test("safeReturnTo rechaza barras decodificadas que saldrían del sitio", () => {
  for (const value of [
    "/%2F%2Fevil.example",
    "/%2f%2fevil.example",
    "/%5Cevil.example",
    "/%5cevil.example",
    "/%2F",
    "/%5C",
    "/a//b",
    "/a/%2F/b",
  ]) {
    assert.equal(safeReturnTo(value), "/inicio");
  }
});

test("safeReturnTo rechaza la codificación múltiple de barras", () => {
  for (const value of [
    "/%252F%252Fevil.example",
    "/%255Cevil.example",
    "/%25252F%25252Fevil.example",
    "/%2%46%2%46evil.example",
  ]) {
    assert.equal(safeReturnTo(value), "/inicio");
  }
});
