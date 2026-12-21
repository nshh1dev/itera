import assert from "node:assert/strict";
import { test } from "node:test";
import type { editor, languages } from "monaco-editor";
import { pythonCompletions, registerPythonCompletions } from "../../src/components/practice/python-completions";

test("Monaco reemplaza solo la palabra activa y deja de sugerir en el archivo anterior", () => {
  let provider!: languages.CompletionItemProvider;
  const monaco = {
    Range: class {
      constructor(public startLineNumber: number, public startColumn: number, public endLineNumber: number, public endColumn: number) {}
    },
    languages: {
      registerCompletionItemProvider(language: string, value: languages.CompletionItemProvider) {
        assert.equal(language, "python");
        provider = value;
      },
      CompletionItemKind: {},
      CompletionItemInsertTextRule: { InsertAsSnippet: 4 },
    },
  };
  const line = "x = pri(valor)";
  const model = {
    getWordAtPosition: () => ({ word: "pri", startColumn: 5, endColumn: 8 }),
    getValueInRange: (range: { endColumn: number }) => line.slice(0, range.endColumn - 1),
    getLineContent: () => line,
  } as unknown as editor.ITextModel;
  let active: editor.ITextModel | null = model;
  registerPythonCompletions(monaco as unknown as typeof import("monaco-editor"), { getModel: () => active } as editor.IStandaloneCodeEditor);
  const suggest = provider.provideCompletionItems as (model: editor.ITextModel, position: { lineNumber: number; column: number }) => languages.CompletionList | undefined;
  const position = { lineNumber: 1, column: 7 };
  const print = suggest(model, position)?.suggestions.find(item => item.label === "print");
  assert.equal(print?.insertText, "print");
  assert.deepEqual(print.range, new monaco.Range(1, 5, 1, 8));
  active = null;
  assert.equal(suggest(model, position), undefined);
});

test("las llamadas colocan el cursor dentro sin duplicar los paréntesis existentes", () => {
  for (const name of ["print", "input", "len", "range"]) {
    const call = pythonCompletions("resultado = ", "").find(item => item.name === name);
    assert.equal(call?.snippet, `${name}($0)`);
    assert.ok(call.signature?.startsWith(`${name}(`));
    assert.equal(pythonCompletions("", "(valor)").find(item => item.name === name)?.snippet, undefined);
  }
});

test("los bloques solo se insertan en líneas libres, no dentro de expresiones", () => {
  const items = pythonCompletions("    ", "");
  assert.match(items.find(item => item.name === "def")!.snippet!, /^def .+:\n\t\$0$/);
  assert.match(items.find(item => item.name === "for")!.snippet!, /^for .+ in .+:\n\t\$0$/);
  assert.equal(pythonCompletions("[x ", " x in datos]").find(item => item.name === "for")?.snippet, undefined);
  assert.equal(pythonCompletions("", " a in datos:").find(item => item.name === "for")?.snippet, undefined);
});

test("sugiere variables, funciones y parámetros sin mezclar ámbitos ni repetir nombres", () => {
  const source = "año = 2026\ndef añadir(precio, tasa=1):\n    total = precio * tasa\n\n    for dato in datos:\n";
  const inside = pythonCompletions(source + "        ", "").map(item => item.name);
  for (const name of ["precio", "tasa", "total", "dato", "año"]) assert.ok(inside.includes(name));
  const outside = pythonCompletions(source + "print = 1\n", "");
  assert.equal(outside.find(item => item.name === "añadir")?.snippet, "añadir($0)");
  assert.ok(!outside.some(item => ["precio", "tasa", "total", "dato"].includes(item.name)));
  assert.deepEqual(outside.filter(item => item.name === "print").map(item => item.kind), ["Variable"]);
});

test("ignora comentarios, cadenas y accesos a atributos incluso con activación manual", () => {
  for (const source of ["# ejemplo ", "print('", 'texto = "a \\" ', '"""bloque\n', "objeto.", "def "]) {
    assert.deepEqual(pythonCompletions(source, ""), []);
  }
  const names = pythonCompletions('"""texto\nfalsa = 1\n"""\n# otra = 2\nreal = "#"\n', "").map(item => item.name);
  assert.ok(names.includes("real"));
  assert.ok(!names.includes("falsa") && !names.includes("otra"));
});
