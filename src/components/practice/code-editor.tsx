"use client";
import { useEffect, useRef, useState } from "react";
import Editor, { loader, type Monaco } from "@monaco-editor/react";
import type { editor } from "monaco-editor";
import { useTheme } from "next-themes";
import type { Language } from "@/lib/types";
import { typescriptNodeDeclarations, type ProjectFile } from "@/lib/project";
import { languageNames } from "@/lib/types";
import { registerPythonCompletions } from "./python-completions";

loader.config({ paths: { vs: "/monaco/vs" } });

function applyTheme(monaco: Monaco, dark: boolean) {
  const style = getComputedStyle(document.documentElement);
  // El optimizador CSS abrevia #FFFFFF a #fff; Monaco necesita seis dígitos.
  const color = (name: string) => style.getPropertyValue(`--${name}`).trim().replace(/^#([\da-f])([\da-f])([\da-f])$/i, "#$1$1$2$2$3$3");
  const token = (name: string) => color(name).replace("#", "");
  monaco.editor.defineTheme("itera", {
    base: dark ? "vs-dark" : "vs", inherit: false,
    rules: [
      { token: "", foreground: token("foreground") },
      { token: "comment", foreground: token("muted-foreground"), fontStyle: "italic" },
      { token: "keyword", foreground: token("primary-text") },
      { token: "string", foreground: token("syntax-string") },
      { token: "number", foreground: token("syntax-number") },
      { token: "delimiter", foreground: token("muted-foreground") },
    ],
    colors: {
      "editor.background": color("editor-background"), "editor.foreground": color("foreground"),
      "editorLineNumber.foreground": color("muted-foreground"), "editorLineNumber.activeForeground": color("foreground"),
      "editor.lineHighlightBackground": color("editor-line"), "editorCursor.foreground": color("primary"),
      "editor.selectionBackground": `${color("primary")}30`, "editor.inactiveSelectionBackground": `${color("primary")}20`,
      "editorIndentGuide.background1": color("border"), "editorError.foreground": color("destructive"),
      "editorWarning.foreground": color("warning"), "editorWidget.background": color("surface"),
      "editorSuggestWidget.background": color("elevated"),
      "editorSuggestWidget.foreground": color("foreground"),
      "editorSuggestWidget.border": color("border"),
      "editorSuggestWidget.highlightForeground": color("primary-text"),
      "editorSuggestWidget.focusHighlightForeground": color("primary-text"),
      "editorSuggestWidget.selectedBackground": color("selection"),
      "editorSuggestWidget.selectedForeground": color("foreground"),
      "editorSuggestWidget.selectedIconForeground": color("primary-text"),
      "editorSuggestWidgetStatus.foreground": color("muted-foreground"),
      "editorBracketMatch.background": color("surface"), "editorBracketMatch.border": color("border"),
      "editorBracketHighlight.foreground1": color("muted-foreground"),
      "editorBracketHighlight.foreground2": color("muted-foreground"),
      "editorBracketHighlight.foreground3": color("muted-foreground"),
      "editorBracketHighlight.foreground4": color("muted-foreground"),
      "editorBracketHighlight.foreground5": color("muted-foreground"),
      "editorBracketHighlight.foreground6": color("muted-foreground"),
      "editorBracketHighlight.unexpectedBracket.foreground": color("destructive"),
    },
  });
  monaco.editor.setTheme("itera");
}

export default function CodeEditor({ code, onChange, language, fontSize, onRun, onSubmit, readOnly = false, autocomplete, modelPath, projectFiles = [] }: { code: string; onChange: (value: string) => void; language: Language; fontSize: number; onRun: () => void; onSubmit: () => void; readOnly?: boolean; autocomplete?: boolean; modelPath?: string; projectFiles?: ProjectFile[] }) {
  const { resolvedTheme } = useTheme();
  const monacoRef = useRef<Monaco | null>(null);
  const [mountedMonaco, setMountedMonaco] = useState<Monaco | null>(null);
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);
  const suggest = autocomplete && !readOnly && language === "python";
  useEffect(() => {
    if (!suggest || !mountedMonaco || !editorRef.current) return;
    const provider = registerPythonCompletions(mountedMonaco, editorRef.current);
    return () => provider.dispose();
  }, [mountedMonaco, suggest]);
  const projectLibs = useRef<{ dispose(): void }[]>([]);
  const modelFolder = modelPath?.split("/")[0];
  const callbacks = useRef({ onRun, onSubmit });
  useEffect(() => { callbacks.current = { onRun, onSubmit }; }, [onRun, onSubmit]);
  useEffect(() => { if (monacoRef.current) applyTheme(monacoRef.current, resolvedTheme === "dark"); }, [resolvedTheme]);
  useEffect(() => {
    if (!mountedMonaco || language !== "typescript" || !modelPath) return;
    projectLibs.current.forEach(lib => lib.dispose());
    projectLibs.current = projectFiles.filter(file => file.path !== modelPath.split("/").at(-1) && file.path.toLowerCase().endsWith(".ts")).map(file =>
      mountedMonaco.typescript.typescriptDefaults.addExtraLib(file.content, `file:///itera/${modelPath.split("/")[0]}/${file.path}`),
    );
    return () => { projectLibs.current.forEach(lib => lib.dispose()); projectLibs.current = []; };
  }, [mountedMonaco, language, modelPath, projectFiles]);
  useEffect(() => {
    if (!mountedMonaco || !modelFolder) return;
    const prefix = `file:///itera/${encodeURIComponent(modelFolder)}/`;
    return () => {
      for (const model of mountedMonaco.editor.getModels()) if (model.uri.toString().startsWith(prefix)) model.dispose();
    };
  }, [mountedMonaco, modelFolder]);
  useEffect(() => {
    // next-themes puede aplicar la clase después de los efectos de React.
    // Observamos el cambio real de tokens para mantener editor e interfaz sincronizados.
    const observer = new MutationObserver(() => {
      if (monacoRef.current) applyTheme(monacoRef.current, document.documentElement.classList.contains("dark"));
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);
  return <Editor height="100%" language={language} value={code} path={modelPath ? `file:///itera/${modelPath.split("/").map(encodeURIComponent).join("/")}` : undefined} keepCurrentModel={!!modelPath} theme="itera" loading={<div className="flex h-full items-center justify-center text-sm text-muted-foreground">Preparando tu editor local…</div>}
    beforeMount={monaco => {
      monacoRef.current = monaco;
      applyTheme(monaco, resolvedTheme === "dark");
      monaco.typescript.typescriptDefaults.setCompilerOptions({ strict: true, target: monaco.typescript.ScriptTarget.ES2022, module: monaco.typescript.ModuleKind.CommonJS, moduleResolution: monaco.typescript.ModuleResolutionKind.NodeJs, noEmit: true, allowNonTsExtensions: true });
      monaco.typescript.typescriptDefaults.addExtraLib(typescriptNodeDeclarations, "file:///itera-node-fs.d.ts");
    }}
    onMount={(editor, monaco) => {
      editorRef.current = editor;
      setMountedMonaco(monaco);
      editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => callbacks.current.onRun());
      editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.Enter, () => callbacks.current.onSubmit());
    }}
    onChange={value => onChange(value ?? "")}
    options={{ readOnly, fontFamily: "Geist Mono, monospace", fontSize, lineHeight: Math.round(fontSize * 1.8), minimap: { enabled: false }, padding: { top: 20, bottom: 20 }, scrollBeyondLastLine: false, automaticLayout: true, tabSize: language === "python" ? 4 : 2, insertSpaces: true, wordWrap: "on", bracketPairColorization: { enabled: false }, renderLineHighlight: "line", overviewRulerLanes: 0, hideCursorInOverviewRuler: true, lineNumbersMinChars: 3, folding: false, glyphMargin: false, contextmenu: false, ariaLabel: `Editor de código ${languageNames[language]}`, accessibilitySupport: "auto", scrollbar: { verticalScrollbarSize: 8, horizontalScrollbarSize: 8 },
      quickSuggestions: suggest ? { other: true, comments: false, strings: false } : false,
      ...(language === "python" && autocomplete !== undefined && { wordBasedSuggestions: "off" as const }),
      ...(suggest && {
        quickSuggestionsDelay: 120,
        acceptSuggestionOnEnter: "smart" as const,
        suggest: { filterGraceful: false },
      }),
    }} />;
}
