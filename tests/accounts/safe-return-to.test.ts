import { test } from "node:test";
import assert from "node:assert/strict";
import { safeReturnTo } from "../../src/lib/utils";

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

test("safeReturnTo conserva query y fragmento aunque contengan barras", () => {
  for (const route of [
    "/buscar?q=https%3A%2F%2Fexample.com",
    "/ejercicios?volver=%2Fejercicios%2Fsuma",
    "/a?x=//evil.example",
    "/a#//evil.example",
    "/a?x=%5Cevil.example",
  ]) {
    assert.equal(safeReturnTo(route), route);
  }
});

test("safeReturnTo rechaza barras fuera del query y del fragmento", () => {
  for (const value of [
    "//evil.example?x=1",
    "/%2F%2Fevil.example?x=1",
    "/%5Cevil.example#x",
    "/a//b?x=1",
    "/a/%2F/b#x",
  ]) {
    assert.equal(safeReturnTo(value), "/inicio");
  }
});

test("safeReturnTo rechaza caracteres de control en la ruta", () => {
  for (const value of [
    "/\u0009/evil.example",
    "/\u000a/evil.example",
    "/\u000d/evil.example",
    "/%09/evil.example",
    "/%0A/evil.example",
    "/%0D/evil.example",
    "/a/%00b",
    "/a/%7Fb",
    "/%2509/evil.example",
  ]) {
    assert.equal(safeReturnTo(value), "/inicio");
  }
});

test("safeReturnTo conserva caracteres de control codificados en query y fragmento", () => {
  for (const route of ["/a?x=%09", "/a#%0A", "/a?x=%7F"]) {
    assert.equal(safeReturnTo(route), route);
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
