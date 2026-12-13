import type { editor, languages } from "monaco-editor";

type Suggestion = {
  name: string;
  kind: "Function" | "Keyword" | "Variable" | "Snippet";
  description: string;
  signature?: string;
  snippet?: string;
};

const functions: Suggestion[] = [
  ["print", "valor, …, sep=' ', end='\\n'", "Muestra valores en pantalla."],
  ["input", "mensaje", "Lee una línea de texto. El mensaje es opcional."],
  ["range", "inicio, fin, paso", "Genera enteros sin incluir el fin. Con un argumento empieza en cero."],
  ["len", "objeto", "Cuenta los elementos de una colección o texto."],
  ["int", "valor", "Convierte un valor a entero."],
  ["float", "valor", "Convierte un valor a número decimal."],
  ["str", "valor", "Convierte un valor en texto."],
  ["bool", "valor", "Convierte un valor en True o False."],
  ["type", "objeto", "Devuelve el tipo del objeto."],
  ["isinstance", "objeto, tipo", "Comprueba si el objeto pertenece al tipo indicado."],
  ["list", "iterable", "Crea una lista."],
  ["dict", "pares", "Crea un diccionario de claves y valores."],
  ["set", "iterable", "Crea un conjunto sin duplicados."],
  ["tuple", "iterable", "Crea una tupla."],
  ["sum", "iterable", "Suma los valores."],
  ["min", "iterable", "Devuelve el valor menor."],
  ["max", "iterable", "Devuelve el valor mayor."],
  ["abs", "número", "Devuelve el valor absoluto."],
  ["round", "número, decimales", "Redondea un número. La cantidad de decimales es opcional."],
  ["sorted", "iterable, key=None, reverse=False", "Devuelve una lista ordenada sin modificar la original."],
  ["reversed", "secuencia", "Recorre la secuencia en orden inverso."],
  ["enumerate", "iterable, start=0", "Recorre pares de índice y valor."],
  ["zip", "iterable, …", "Agrupa elementos de varios iterables por posición."],
  ["all", "iterable", "Comprueba si todos los elementos son verdaderos."],
  ["any", "iterable", "Comprueba si algún elemento es verdadero."],
  ["open", "ruta, mode='r'", "Abre un archivo en el modo indicado."],
].map(([name, parameters, description]) => ({ name, description, signature: `${name}(${parameters})`, kind: "Function" }));

const keywords: Suggestion[] = [
  ["def", "Define una función.", "def ${1:nombre}($2):\n\t$0"],
  ["for", "Recorre los elementos de un iterable.", "for ${1:elemento} in ${2:iterable}:\n\t$0"],
  ["if", "Evalúa una condición.", "if ${1:condición}:\n\t$0"],
  ["elif", "Evalúa otra condición.", "elif ${1:condición}:\n\t$0"],
  ["else", "Se ejecuta si no se cumplió ninguna condición anterior.", "else:\n\t$0"],
  ["while", "Repite un bloque mientras se cumpla la condición.", "while ${1:condición}:\n\t$0"],
  ["return", "Devuelve un valor desde una función."],
  ["break", "Sale del bucle."], ["continue", "Pasa a la siguiente iteración."],
  ["in", "Comprueba pertenencia o indica qué recorrer."], ["is", "Compara la identidad de dos objetos."],
  ["and", "Conjunción lógica."], ["or", "Disyunción lógica."], ["not", "Niega una condición."],
  ["True", "Valor verdadero."], ["False", "Valor falso."], ["None", "Ausencia de valor."],
  ["import", "Importa un módulo."], ["from", "Indica el módulo de origen."],
  ["as", "Asigna un alias."], ["with", "Gestiona un recurso dentro de un bloque."],
  ["try", "Inicia un bloque de manejo de errores."], ["except", "Captura una excepción."],
  ["finally", "Ejecuta un bloque incluso si hubo un error."], ["raise", "Lanza una excepción."],
  ["class", "Define una clase."], ["pass", "Deja un bloque vacío."],
].map(([name, description, snippet]) => ({ name, description, snippet, kind: snippet ? "Snippet" : "Keyword" }));

// Analizamos solo el texto anterior al cursor. No se ejecuta el programa ni se
// consultan otros modelos abiertos, el enunciado o las soluciones del catálogo.
function codeLines(source: string) {
  const lines = source.split(/\r?\n/);
  let quote = "";
  for (let n = 0; n < lines.length; n++) {
    const line = lines[n];
    let code = "";
    for (let i = 0; i < line.length; i++) {
      if (quote) {
        if (line[i] === "\\") i++;
        else if (line.startsWith(quote, i)) {
          i += quote.length - 1;
          quote = "";
        }
      } else if (line[i] === "#") {
        if (n === lines.length - 1) return null;
        break;
      } else if (line[i] === "'" || line[i] === '"') {
        quote = line.startsWith(line[i].repeat(3), i) ? line[i].repeat(3) : line[i];
        i += quote.length - 1;
        code += "…";
      } else code += line[i];
    }
    lines[n] = code;
    if (quote.length === 1 && n < lines.length - 1 && !line.endsWith("\\")) quote = "";
  }
  return quote ? null : lines;
}

export function pythonCompletions(beforeWord: string, afterWord: string): Suggestion[] {
  const lines = codeLines(beforeWord);
  if (!lines) return [];
  const current = lines.pop()!;
  if (/\.\s*$|^\s*(?:def|class|for|import|from)\s+$/.test(current)) return [];

  const names = new Map<string, Suggestion>();
  const inStatement = !current.trim() && !afterWord.trim();
  for (const item of [...functions, ...keywords]) {
    // En una expresión se puede escribir «for» sin insertar un bloque completo.
    names.set(item.name, item.snippet && !inStatement ? { ...item, snippet: undefined, kind: "Keyword" } : item);
  }
  // Se descartan parámetros y variables locales al salir de cada función.
  const scopes = [{ indent: -1, names }];
  for (const line of lines) {
    if (!line.trim()) continue;
    const indent = line.search(/\S|$/);
    while (scopes.length > 1 && indent <= scopes.at(-1)!.indent) scopes.pop();
    const local = scopes.at(-1)!.names;
    const fn = /^\s*def\s+([\p{L}_][\p{L}\p{N}_]*)\s*\(([^)]*)\)/u.exec(line);
    if (fn) {
      local.set(fn[1], { name: fn[1], kind: "Function", signature: `${fn[1]}(${fn[2]})`, description: "Función de este archivo." });
      const params = new Map<string, Suggestion>();
      scopes.push({ indent, names: params });
      for (const param of fn[2].split(",")) {
        const name = /^\s*\**([\p{L}_][\p{L}\p{N}_]*)/u.exec(param)?.[1];
        if (name) params.set(name, { name, kind: "Variable", description: "Parámetro de función." });
      }
    }
    const assignment = /^\s*([\p{L}_][\p{L}\p{N}_]*)\s*(?::[^=]+)?=(?!=)/u.exec(line);
    const loop = /^\s*for\s+([\p{L}_][\p{L}\p{N}_]*)\s+in\b/u.exec(line);
    const name = assignment?.[1] ?? loop?.[1];
    if (name) local.set(name, { name, kind: "Variable", description: "Variable de este archivo." });
  }
  const cursorIndent = current.search(/\S|$/);
  for (const scope of scopes.slice(1)) {
    if (cursorIndent <= scope.indent) break;
    scope.names.forEach((value, key) => names.set(key, value));
  }
  return Array.from(names.values(), item => item.kind === "Function" && !/^\s*\(/.test(afterWord)
    ? { ...item, snippet: `${item.name}($0)` } : item);
}

export function registerPythonCompletions(monaco: typeof import("monaco-editor"), instance: editor.IStandaloneCodeEditor) {
  return monaco.languages.registerCompletionItemProvider("python", {
    provideCompletionItems(model, position) {
      if (model !== instance.getModel()) return;
      const { lineNumber, column } = position;
      const word = model.getWordAtPosition(position);
      const startColumn = word?.startColumn ?? column;
      const endColumn = word?.endColumn ?? column;
      const range = new monaco.Range(lineNumber, startColumn, lineNumber, endColumn);
      const before = model.getValueInRange(new monaco.Range(1, 1, lineNumber, startColumn));
      const after = model.getLineContent(lineNumber).slice(endColumn - 1);
      const suggestions = pythonCompletions(before, after).map((item): languages.CompletionItem => ({
        label: item.name,
        detail: item.signature ?? item.description,
        documentation: item.description,
        kind: monaco.languages.CompletionItemKind[item.kind],
        insertText: item.snippet ?? item.name,
        insertTextRules: item.snippet ? monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet : undefined,
        range,
      }));
      return { suggestions };
    },
  });
}
