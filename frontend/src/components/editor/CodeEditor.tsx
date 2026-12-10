"use client";

import React, { useRef } from "react";
import Editor, { OnMount } from "@monaco-editor/react";
import type * as Monaco from "monaco-editor";
import { LoadingState } from "@/components/ui/Feedback";

export interface CodeEditorProps {
  value: string;
  language: string;
  theme?: "codeforge-dark" | "vs-dark" | "hc-black";
  fontSize?: number;
  tabSize?: number;
  wordWrap?: boolean;
  minimap?: boolean;
  onChange: (value: string) => void;
  onRunShortcut?: () => void;
  onSaveShortcut?: () => void;
  onEditorReady?: (editor: Monaco.editor.IStandaloneCodeEditor) => void;
}

function registerCodeForgeTheme(monaco: typeof Monaco) {
  monaco.editor.defineTheme("codeforge-dark", {
    base: "vs-dark",
    inherit: true,
    rules: [
      { token: "", foreground: "F3F4F8", background: "0D1017" },
      { token: "comment", foreground: "5E677A", fontStyle: "italic" },
      { token: "keyword", foreground: "8B7CFF" },
      { token: "storage", foreground: "8B7CFF" },
      { token: "string", foreground: "35C98A" },
      { token: "number", foreground: "E9B45D" },
      { token: "type", foreground: "5B9DFF" },
      { token: "class", foreground: "5B9DFF" },
      { token: "function", foreground: "79B8FF" },
      { token: "identifier", foreground: "F3F4F8" },
      { token: "delimiter", foreground: "929AAA" },
      { token: "operator", foreground: "929AAA" },
    ],
    colors: {
      "editor.background": "#0D1017",
      "editor.foreground": "#F3F4F8",
      "editorLineNumber.foreground": "#4B5366",
      "editorLineNumber.activeForeground": "#929AAA",
      "editorCursor.foreground": "#8B7CFF",
      "editor.selectionBackground": "#8B7CFF33",
      "editor.inactiveSelectionBackground": "#8B7CFF1A",
      "editor.lineHighlightBackground": "#14192399",
      "editor.lineHighlightBorder": "#1C212C",
      "editorIndentGuide.background1": "#1C212C",
      "editorIndentGuide.activeBackground1": "#2E3647",
      "editorWidget.background": "#10131B",
      "editorWidget.border": "#252B38",
      "editorSuggestWidget.background": "#10131B",
      "editorSuggestWidget.border": "#252B38",
      "editorSuggestWidget.selectedBackground": "#1B2230",
      "editorBracketMatch.background": "#5B9DFF25",
      "editorBracketMatch.border": "#5B9DFF",
      "scrollbarSlider.background": "#252B3880",
      "scrollbarSlider.hoverBackground": "#343C4E",
    },
  });
}

export function CodeEditor({
  value,
  language,
  theme = "codeforge-dark",
  fontSize = 13,
  tabSize = 4,
  wordWrap = false,
  minimap = false,
  onChange,
  onRunShortcut,
  onSaveShortcut,
  onEditorReady,
}: CodeEditorProps) {
  const runRef = useRef(onRunShortcut);
  const saveRef = useRef(onSaveShortcut);

  React.useEffect(() => {
    runRef.current = onRunShortcut;
    saveRef.current = onSaveShortcut;
  }, [onRunShortcut, onSaveShortcut]);

  const handleMount: OnMount = (editor, monaco) => {
    registerCodeForgeTheme(monaco);
    monaco.editor.setTheme(theme);

    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      runRef.current?.();
    });

    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
      saveRef.current?.();
    });

    onEditorReady?.(editor);
  };

  return (
    <div className="h-full w-full bg-[#0D1017]">
      <Editor
        height="100%"
        language={language}
        value={value}
        theme={theme}
        onMount={handleMount}
        onChange={(next) => onChange(next ?? "")}
        loading={<LoadingState label="Initializing Monaco editor..." />}
        options={{
          fontFamily: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
          fontLigatures: true,
          fontSize,
          tabSize,
          insertSpaces: true,
          automaticLayout: true,
          minimap: { enabled: minimap },
          wordWrap: wordWrap ? "on" : "off",
          scrollBeyondLastLine: false,
          padding: { top: 14, bottom: 14 },
          lineNumbersMinChars: 3,
          renderLineHighlight: "all",
          bracketPairColorization: { enabled: true },
          autoClosingBrackets: "always",
          autoClosingQuotes: "always",
          smoothScrolling: true,
          cursorBlinking: "smooth",
          cursorSmoothCaretAnimation: "on",
          suggestOnTriggerCharacters: true,
          find: {
            addExtraSpaceOnTop: false,
          },
        }}
      />
    </div>
  );
}
