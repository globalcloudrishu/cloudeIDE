"use client";

import React, { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type * as Monaco from "monaco-editor";
import {
  Check,
  Download,
  LayoutDashboard,
  Play,
  RotateCcw,
  Save,
  Share2,
  Sparkles,
  User as UserIcon,
} from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import {
  IconButton,
  PrimaryButton,
  SecondaryButton,
} from "@/components/ui/Button";
import { Dropdown, ConfirmationDialog } from "@/components/ui/Overlay";
import { LoadingState, useToast } from "@/components/ui/Feedback";
import { CodeEditor } from "@/components/editor/CodeEditor";
import { TerminalPanel } from "@/components/terminal/TerminalPanel";
import {
  WorkspacePanelTab,
  WorkspaceSidebar,
} from "@/components/editor/WorkspaceSidebar";
import { LANGUAGE_LIST, getLanguageMeta } from "@/lib/languages";
import {
  executionService,
  getStoredUser,
  projectService,
  settingsService,
  snippetService,
} from "@/services/apiClient";
import {
  DEFAULT_USER_SETTINGS,
  EXAMPLE_PROGRAMS,
} from "@/services/mockData";
import {
  ExampleProgram,
  ExecutionRecord,
  LanguageId,
  Project,
  ProjectFile,
  Snippet,
  User,
  UserSettings,
} from "@/types";

function PlaygroundWorkspaceInner() {
  const searchParams = useSearchParams();
  const { notify } = useToast();

  const [user, setUser] = useState<User | null>(null);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_USER_SETTINGS);

  const [projectId, setProjectId] = useState<string | null>(null);
  const [projectName, setProjectName] = useState("untitled-playground");
  const [language, setLanguage] = useState<LanguageId>("python");
  const [files, setFiles] = useState<ProjectFile[]>([
    {
      id: "file_default",
      projectId: "scratch",
      filename: "main.py",
      sourceCode: getLanguageMeta("python").starterCode,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ]);
  const [activeFileId, setActiveFileId] = useState("file_default");
  const [isDirty, setIsDirty] = useState(false);
  const [lastSavedLabel, setLastSavedLabel] = useState("Local draft");

  const [projects, setProjects] = useState<Project[]>([]);
  const [snippets, setSnippets] = useState<Snippet[]>([]);

  const [sidebarTab, setSidebarTab] = useState<WorkspacePanelTab>("explorer");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const [stdin, setStdin] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [result, setResult] = useState<ExecutionRecord | null>(null);
  const [executionError, setExecutionError] = useState<string | null>(null);

  const [layout, setLayout] = useState<"bottom" | "right">("bottom");
  const [splitRatio, setSplitRatio] = useState(64);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const editorRef = useRef<Monaco.editor.IStandaloneCodeEditor | null>(null);
  const splitContainerRef = useRef<HTMLDivElement>(null);
  const isResizingRef = useRef(false);

  const activeFile = files.find((f) => f.id === activeFileId) ?? files[0];

  // Initial load: settings, projects, snippets, and query param hydration
  useEffect(() => {
    let mounted = true;

    async function hydrate() {
      const [loadedSettings, loadedProjects, loadedSnippets] = await Promise.all([
        settingsService.get(),
        projectService.list(),
        snippetService.list(),
      ]);

      if (!mounted) return;
      setUser(getStoredUser());
      setSettings(loadedSettings);
      setProjects(loadedProjects.items);
      setSnippets(loadedSnippets.items);

      const paramProject = searchParams.get("project");
      const paramExample = searchParams.get("example");
      const paramSnippet = searchParams.get("snippet");
      const paramLang = searchParams.get("lang") as LanguageId | null;

      if (paramProject) {
        const match = loadedProjects.items.find((p) => p.id === paramProject);
        if (match && match.files.length > 0) {
          setProjectId(match.id);
          setProjectName(match.name);
          setLanguage(match.language);
          setFiles(match.files);
          setActiveFileId(match.files[0].id);
          setIsDirty(false);
          setLastSavedLabel("Saved");
          return;
        }
      }

      if (paramExample) {
        const ex = EXAMPLE_PROGRAMS.find((e) => e.id === paramExample);
        if (ex) {
          const meta = getLanguageMeta(ex.language);
          setLanguage(ex.language);
          setProjectName(
            ex.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 32)
          );
          setFiles([
            {
              id: "file_example",
              projectId: "scratch",
              filename: meta.defaultFilename,
              sourceCode: ex.sourceCode,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
          ]);
          setActiveFileId("file_example");
          setIsDirty(false);
          setLastSavedLabel("Example loaded");
          return;
        }
      }

      if (paramSnippet) {
        const snip = loadedSnippets.items.find((s) => s.id === paramSnippet);
        if (snip) {
          const meta = getLanguageMeta(snip.language);
          setLanguage(snip.language);
          setProjectName(
            snip.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 32)
          );
          setFiles([
            {
              id: "file_snippet",
              projectId: "scratch",
              filename: meta.defaultFilename,
              sourceCode: snip.sourceCode,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
          ]);
          setActiveFileId("file_snippet");
          setIsDirty(false);
          setLastSavedLabel("Snippet loaded");
          return;
        }
      }

      const initialLang =
        paramLang && LANGUAGE_LIST.some((l) => l.id === paramLang)
          ? paramLang
          : loadedSettings.defaultLanguage;
      const meta = getLanguageMeta(initialLang);
      setLanguage(initialLang);
      setFiles([
        {
          id: "file_default",
          projectId: "scratch",
          filename: meta.defaultFilename,
          sourceCode: meta.starterCode,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ]);
      setActiveFileId("file_default");
    }

    hydrate();
    return () => {
      mounted = false;
    };
  }, [searchParams]);

  // Drag-to-resize split panels
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!isResizingRef.current || !splitContainerRef.current) return;
      const rect = splitContainerRef.current.getBoundingClientRect();
      if (layout === "bottom") {
        const pct = ((e.clientY - rect.top) / rect.height) * 100;
        setSplitRatio(Math.min(82, Math.max(25, pct)));
      } else {
        const pct = ((e.clientX - rect.left) / rect.width) * 100;
        setSplitRatio(Math.min(80, Math.max(28, pct)));
      }
    };
    const onUp = () => {
      isResizingRef.current = false;
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, [layout]);

  const handleCodeChange = (nextCode: string) => {
    setFiles((prev) =>
      prev.map((f) =>
        f.id === activeFile.id
          ? { ...f, sourceCode: nextCode, updatedAt: new Date().toISOString() }
          : f
      )
    );
    setIsDirty(true);
  };

  const handleLanguageChange = (nextLang: LanguageId) => {
    const prevMeta = getLanguageMeta(language);
    const nextMeta = getLanguageMeta(nextLang);
    setLanguage(nextLang);

    setFiles((prev) =>
      prev.map((f, idx) => {
        if (idx !== 0) return f;
        const isUnmodifiedStarter =
          f.sourceCode.trim() === prevMeta.starterCode.trim() ||
          f.sourceCode.trim() === "";
        return {
          ...f,
          filename: nextMeta.defaultFilename,
          sourceCode: isUnmodifiedStarter ? nextMeta.starterCode : f.sourceCode,
        };
      })
    );
    setIsDirty(true);
  };

  const handleRun = useCallback(async () => {
    if (isRunning || !activeFile) return;
    if (!activeFile.sourceCode.trim()) {
      notify({
        variant: "warning",
        title: "Editor is empty",
        description: "Write some code before executing.",
      });
      return;
    }
    setIsRunning(true);
    setExecutionError(null);

    const response = await executionService.execute({
      language,
      sourceCode: activeFile.sourceCode,
      stdin,
      projectId,
      projectName,
    });

    setIsRunning(false);
    if (!response.ok) {
      setExecutionError(response.error);
      notify({
        variant: "error",
        title: "Execution failed",
        description: response.error,
      });
      return;
    }

    setResult(response.record);
  }, [isRunning, activeFile, language, stdin, projectId, projectName, notify]);

  const handleSaveProject = useCallback(async () => {
    if (projectId) {
      const updated = await projectService.update(projectId, {
        name: projectName.trim() || "untitled-project",
        language,
        files: files.map((f) => ({
          filename: f.filename,
          sourceCode: f.sourceCode,
        })),
      });
      if (updated) {
        setProjects((prev) =>
          prev.map((p) => (p.id === updated.id ? updated : p))
        );
      }
    } else {
      const created = await projectService.create({
        name: projectName.trim() || "untitled-project",
        language,
        sourceCode: activeFile?.sourceCode,
      });
      setProjectId(created.id);
      setProjects((prev) => [created, ...prev]);
    }
    setIsDirty(false);
    setLastSavedLabel("Saved just now");
    notify({
      variant: "success",
      title: "Project saved",
      description: `${projectName} (${getLanguageMeta(language).name})`,
    });
  }, [projectId, projectName, language, files, activeFile, notify]);

  const handleFormat = () => {
    editorRef.current?.getAction("editor.action.formatDocument")?.run();
    notify({
      variant: "info",
      title: "Format triggered",
      description: "Formatted active document buffer.",
    });
  };

  const handleShare = async () => {
    const url = window.location.href;
    await navigator.clipboard.writeText(url);
    notify({
      variant: "success",
      title: "Workspace link copied",
      description: "URL copied to clipboard.",
    });
  };

  const handleDownload = () => {
    if (!activeFile) return;
    const blob = new Blob([activeFile.sourceCode], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = activeFile.filename;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const handleResetConfirm = () => {
    const meta = getLanguageMeta(language);
    handleCodeChange(meta.starterCode);
    setResult(null);
    setExecutionError(null);
    setResetConfirmOpen(false);
    notify({
      variant: "info",
      title: "Editor reset",
      description: `Restored default ${meta.name} template.`,
    });
  };

  const handleUpdateSettings = async (next: UserSettings) => {
    setSettings(next);
    await settingsService.save(next);
  };

  const handleLoadProject = (proj: Project) => {
    setProjectId(proj.id);
    setProjectName(proj.name);
    setLanguage(proj.language);
    setFiles(proj.files);
    if (proj.files[0]) setActiveFileId(proj.files[0].id);
    setIsDirty(false);
    setLastSavedLabel("Saved");
    setResult(null);
    setExecutionError(null);
  };

  const handleLoadSnippet = (snip: Snippet) => {
    const meta = getLanguageMeta(snip.language);
    setProjectId(null);
    setProjectName(snip.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"));
    setLanguage(snip.language);
    setFiles([
      {
        id: `file_${snip.id}`,
        projectId: "scratch",
        filename: meta.defaultFilename,
        sourceCode: snip.sourceCode,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ]);
    setActiveFileId(`file_${snip.id}`);
    setIsDirty(true);
    setLastSavedLabel("Snippet loaded");
  };

  const handleLoadExample = (ex: ExampleProgram) => {
    const meta = getLanguageMeta(ex.language);
    setProjectId(null);
    setProjectName(ex.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"));
    setLanguage(ex.language);
    setFiles([
      {
        id: `file_${ex.id}`,
        projectId: "scratch",
        filename: meta.defaultFilename,
        sourceCode: ex.sourceCode,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ]);
    setActiveFileId(`file_${ex.id}`);
    setIsDirty(false);
    setLastSavedLabel("Example loaded");
    setResult(null);
    setExecutionError(null);
  };

  const handleAddFile = (filename: string) => {
    const now = new Date().toISOString();
    const newFile: ProjectFile = {
      id: `file_${Date.now().toString(36)}`,
      projectId: projectId ?? "scratch",
      filename,
      sourceCode: `// ${filename}\n`,
      createdAt: now,
      updatedAt: now,
    };
    setFiles((prev) => [...prev, newFile]);
    setActiveFileId(newFile.id);
    setIsDirty(true);
  };

  const handleDeleteFile = (fileId: string) => {
    setFiles((prev) => {
      const next = prev.filter((f) => f.id !== fileId);
      if (activeFileId === fileId && next[0]) {
        setActiveFileId(next[0].id);
      }
      return next;
    });
    setIsDirty(true);
  };

  const currentMeta = getLanguageMeta(language);

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-[#090B10] text-[#F3F4F8]">
      {/* TOP WORKSPACE TOOLBAR */}
      <header className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-[#252B38] bg-[#10131B] px-3">
        <div className="flex min-w-0 items-center gap-3">
          <Logo href="/" compact />
          <span className="h-4 w-px bg-[#252B38]" />

          <input
            type="text"
            value={projectName}
            aria-label="Project name"
            onChange={(e) => {
              setProjectName(e.target.value);
              setIsDirty(true);
            }}
            className="w-36 sm:w-48 truncate rounded border border-transparent bg-transparent px-2 py-1 text-xs font-medium text-[#F3F4F8] hover:border-[#252B38] focus:border-[#8B7CFF] focus:bg-[#090B10] focus:outline-none"
          />

          <span className="hidden items-center gap-1.5 text-[11px] text-[#929AAA] lg:inline-flex">
            {isDirty ? (
              <>
                <span className="h-1.5 w-1.5 rounded-full bg-[#E9B45D]" />
                <span>Unsaved changes</span>
              </>
            ) : (
              <>
                <Check className="h-3 w-3 text-[#35C98A]" />
                <span>{lastSavedLabel}</span>
              </>
            )}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Dropdown
            value={language}
            label="Select programming language"
            onChange={handleLanguageChange}
            className="w-36 sm:w-40"
            options={LANGUAGE_LIST.map((l) => ({
              value: l.id,
              label: l.name,
              meta: l.version,
            }))}
          />

          <PrimaryButton
            size="sm"
            loading={isRunning}
            disabled={isRunning}
            onClick={handleRun}
            leftIcon={<Play className="h-3.5 w-3.5 fill-current" />}
            title="Run code (Ctrl/Cmd + Enter)"
          >
            {isRunning ? "Running" : "Run"}
          </PrimaryButton>

          <div className="hidden items-center gap-1 md:flex">
            <SecondaryButton
              size="sm"
              onClick={handleSaveProject}
              leftIcon={<Save className="h-3.5 w-3.5" />}
            >
              Save
            </SecondaryButton>

            <IconButton label="Format code" onClick={handleFormat}>
              <Sparkles className="h-3.5 w-3.5" />
            </IconButton>

            <IconButton label="Share workspace" onClick={handleShare}>
              <Share2 className="h-3.5 w-3.5" />
            </IconButton>

            <IconButton label="Download file" onClick={handleDownload}>
              <Download className="h-3.5 w-3.5" />
            </IconButton>

            <IconButton
              label="Reset editor"
              onClick={() => setResetConfirmOpen(true)}
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </IconButton>
          </div>

          <span className="hidden h-4 w-px bg-[#252B38] sm:inline-block" />

          <Link
            href="/dashboard"
            title="Go to Dashboard"
            className="hidden h-8 items-center gap-1.5 rounded border border-[#252B38] bg-[#141923] px-2.5 text-xs font-medium text-[#929AAA] hover:text-[#F3F4F8] sm:inline-flex"
          >
            <LayoutDashboard className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">Dashboard</span>
          </Link>

          <Link
            href={user ? "/settings" : "/login"}
            title={user ? user.name : "Sign In"}
            className="inline-flex h-8 w-8 items-center justify-center rounded border border-[#252B38] bg-[#141923] text-[#929AAA] hover:text-[#F3F4F8]"
          >
            <UserIcon className="h-3.5 w-3.5" />
          </Link>
        </div>
      </header>

      {/* MAIN IDE BODY */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        <div className="hidden sm:flex">
          <WorkspaceSidebar
            activeTab={sidebarTab}
            onSelectTab={setSidebarTab}
            collapsed={sidebarCollapsed}
            onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
            files={files}
            activeFileId={activeFile?.id ?? ""}
            onSelectFile={setActiveFileId}
            onAddFile={handleAddFile}
            onDeleteFile={handleDeleteFile}
            projects={projects}
            currentProjectId={projectId}
            onLoadProject={handleLoadProject}
            snippets={snippets}
            onLoadSnippet={handleLoadSnippet}
            examples={EXAMPLE_PROGRAMS}
            onLoadExample={handleLoadExample}
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
          />
        </div>

        {/* EDITOR + RESIZABLE TERMINAL */}
        <div
          ref={splitContainerRef}
          className={`flex min-w-0 flex-1 overflow-hidden ${
            layout === "bottom" ? "flex-col" : "flex-col md:flex-row"
          }`}
        >
          {/* Editor Pane */}
          <div
            style={
              layout === "bottom"
                ? { height: `${splitRatio}%` }
                : { width: `${splitRatio}%` }
            }
            className="flex min-h-0 min-w-0 flex-col overflow-hidden"
          >
            {/* File Tabs Bar */}
            <div className="flex h-9 shrink-0 items-center justify-between border-b border-[#252B38] bg-[#0D1017] px-2">
              <div className="flex items-center gap-1 overflow-x-auto">
                {files.map((f) => {
                  const active = f.id === activeFile?.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setActiveFileId(f.id)}
                      className={`rounded px-2.5 py-1 font-mono text-xs transition-colors cursor-pointer ${
                        active
                          ? "bg-[#141923] text-[#F3F4F8] border border-[#252B38]"
                          : "text-[#929AAA] hover:text-[#F3F4F8] border border-transparent"
                      }`}
                    >
                      {f.filename}
                    </button>
                  );
                })}
              </div>

              <div className="hidden items-center gap-3 pr-2 font-mono text-[11px] text-[#929AAA] sm:flex">
                <span>{currentMeta.runtimeLabel}</span>
                <span>UTF-8</span>
              </div>
            </div>

            <div className="min-h-0 flex-1">
              <CodeEditor
                value={activeFile?.sourceCode ?? ""}
                language={currentMeta.monacoId}
                theme={settings.theme}
                fontSize={settings.editorFontSize}
                tabSize={settings.tabSize}
                wordWrap={settings.wordWrap}
                minimap={settings.minimap}
                onChange={handleCodeChange}
                onRunShortcut={handleRun}
                onSaveShortcut={handleSaveProject}
                onEditorReady={(ed) => {
                  editorRef.current = ed;
                }}
              />
            </div>
          </div>

          {/* Drag Splitter */}
          <div
            role="separator"
            aria-orientation={layout === "bottom" ? "horizontal" : "vertical"}
            onMouseDown={() => {
              isResizingRef.current = true;
            }}
            className={
              layout === "bottom"
                ? "h-1.5 shrink-0 cursor-row-resize border-y border-[#252B38] bg-[#10131B] hover:bg-[#8B7CFF]/40 transition-colors"
                : "w-1.5 shrink-0 cursor-col-resize border-x border-[#252B38] bg-[#10131B] hover:bg-[#8B7CFF]/40 transition-colors"
            }
          />

          {/* Output / Terminal Pane */}
          <div className="min-h-0 min-w-0 flex-1 overflow-hidden">
            <TerminalPanel
              result={result}
              executionError={executionError}
              isRunning={isRunning}
              stdin={stdin}
              onStdinChange={setStdin}
              onClear={() => {
                setResult(null);
                setExecutionError(null);
              }}
              layout={layout}
              onToggleLayout={() =>
                setLayout((prev) => (prev === "bottom" ? "right" : "bottom"))
              }
            />
          </div>
        </div>
      </div>

      {/* STATUS BAR */}
      <footer className="flex h-6 shrink-0 items-center justify-between border-t border-[#252B38] bg-[#10131B] px-3 font-mono text-[11px] text-[#929AAA]">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#8B7CFF]" />
            <span>{currentMeta.name}</span>
          </span>
          <span className="hidden sm:inline">Tab: {settings.tabSize}</span>
          <span className="hidden md:inline">
            Ctrl+Enter: Run · Ctrl+S: Save
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span>Docker Isolated Runtime</span>
        </div>
      </footer>

      <ConfirmationDialog
        open={resetConfirmOpen}
        onClose={() => setResetConfirmOpen(false)}
        onConfirm={handleResetConfirm}
        title="Reset editor buffer?"
        message="This will replace the active file contents with the default language template and clear the current output pane."
        confirmLabel="Reset Buffer"
        destructive
      />
    </div>
  );
}

export default function PlaygroundPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-[#090B10]">
          <LoadingState label="Loading CodeForge Playground..." />
        </div>
      }
    >
      <PlaygroundWorkspaceInner />
    </Suspense>
  );
}
