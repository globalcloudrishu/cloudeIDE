"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Code2,
  FileCode2,
  Files,
  FolderGit2,
  Plus,
  Settings,
  Trash2,
} from "lucide-react";
import {
  ExampleProgram,
  Project,
  ProjectFile,
  Snippet,
  UserSettings,
} from "@/types";
import { cn } from "@/lib/utils";
import { LanguageBadge } from "@/components/ui/Badge";

export type WorkspacePanelTab =
  | "explorer"
  | "projects"
  | "snippets"
  | "examples"
  | "settings";

export function WorkspaceSidebar({
  activeTab,
  onSelectTab,
  collapsed,
  onToggleCollapse,
  files,
  activeFileId,
  onSelectFile,
  onAddFile,
  onDeleteFile,
  projects,
  currentProjectId,
  onLoadProject,
  snippets,
  onLoadSnippet,
  examples,
  onLoadExample,
  settings,
  onUpdateSettings,
}: {
  activeTab: WorkspacePanelTab;
  onSelectTab: (tab: WorkspacePanelTab) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  files: ProjectFile[];
  activeFileId: string;
  onSelectFile: (fileId: string) => void;
  onAddFile: (filename: string) => void;
  onDeleteFile: (fileId: string) => void;
  projects: Project[];
  currentProjectId: string | null;
  onLoadProject: (project: Project) => void;
  snippets: Snippet[];
  onLoadSnippet: (snippet: Snippet) => void;
  examples: ExampleProgram[];
  onLoadExample: (example: ExampleProgram) => void;
  settings: UserSettings;
  onUpdateSettings: (next: UserSettings) => void;
}) {
  const [newFilename, setNewFilename] = useState("");
  const [addingFile, setAddingFile] = useState(false);

  const railItems: Array<{
    id: WorkspacePanelTab;
    label: string;
    icon: React.ReactNode;
  }> = [
    { id: "explorer", label: "File Explorer", icon: <Files className="h-4 w-4" /> },
    { id: "projects", label: "My Projects", icon: <FolderGit2 className="h-4 w-4" /> },
    { id: "snippets", label: "Snippets", icon: <Code2 className="h-4 w-4" /> },
    { id: "examples", label: "Examples", icon: <BookOpen className="h-4 w-4" /> },
    { id: "settings", label: "Settings", icon: <Settings className="h-4 w-4" /> },
  ];

  const handleCreateFile = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newFilename.trim();
    if (!trimmed) return;
    onAddFile(trimmed);
    setNewFilename("");
    setAddingFile(false);
  };

  return (
    <div className="flex h-full shrink-0 border-r border-[#252B38] bg-[#0D1017]">
      {/* Activity Rail */}
      <div className="flex w-11 flex-col items-center justify-between border-r border-[#252B38] bg-[#090B10] py-2">
        <div className="flex flex-col items-center gap-1">
          {railItems.map((item) => {
            const active = !collapsed && activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                title={item.label}
                aria-label={item.label}
                onClick={() => {
                  if (active) {
                    onToggleCollapse();
                  } else {
                    if (collapsed) onToggleCollapse();
                    onSelectTab(item.id);
                  }
                }}
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded transition-colors cursor-pointer",
                  active
                    ? "bg-[#141923] text-[#8B7CFF] border border-[#252B38]"
                    : "text-[#929AAA] hover:text-[#F3F4F8] hover:bg-[#141923]/60"
                )}
              >
                {item.icon}
              </button>
            );
          })}
        </div>
      </div>

      {/* Side Drawer */}
      {!collapsed && (
        <div className="flex w-60 flex-col bg-[#0D1017] overflow-hidden">
          <div className="flex h-10 shrink-0 items-center justify-between border-b border-[#252B38] px-3">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#929AAA]">
              {railItems.find((r) => r.id === activeTab)?.label}
            </span>
            {activeTab === "explorer" && (
              <button
                type="button"
                onClick={() => setAddingFile((prev) => !prev)}
                title="New file"
                aria-label="New file"
                className="rounded p-1 text-[#929AAA] hover:bg-[#141923] hover:text-[#F3F4F8] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-2">
            {activeTab === "explorer" && (
              <div className="space-y-1">
                {addingFile && (
                  <form onSubmit={handleCreateFile} className="mb-2 flex gap-1">
                    <input
                      type="text"
                      value={newFilename}
                      onChange={(e) => setNewFilename(e.target.value)}
                      placeholder="helper.py"
                      autoFocus
                      className="min-w-0 flex-1 rounded border border-[#8B7CFF] bg-[#090B10] px-2 py-1 font-mono text-xs text-[#F3F4F8] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="rounded bg-[#8B7CFF] px-2 py-1 text-[11px] font-medium text-[#090B10] cursor-pointer"
                    >
                      Add
                    </button>
                  </form>
                )}

                {files.map((file) => {
                  const active = file.id === activeFileId;
                  return (
                    <div
                      key={file.id}
                      className={cn(
                        "group flex items-center justify-between rounded px-2 py-1.5 text-xs transition-colors",
                        active
                          ? "bg-[#141923] text-[#F3F4F8] border border-[#252B38]"
                          : "text-[#929AAA] hover:bg-[#141923]/60 hover:text-[#F3F4F8] border border-transparent"
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectFile(file.id)}
                        className="flex min-w-0 flex-1 items-center gap-2 text-left cursor-pointer"
                      >
                        <FileCode2 className="h-3.5 w-3.5 shrink-0 text-[#5B9DFF]" />
                        <span className="truncate font-mono text-xs">
                          {file.filename}
                        </span>
                      </button>
                      {files.length > 1 && (
                        <button
                          type="button"
                          onClick={() => onDeleteFile(file.id)}
                          aria-label={`Delete ${file.filename}`}
                          className="opacity-0 group-hover:opacity-100 text-[#929AAA] hover:text-[#F16B76] cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {activeTab === "projects" && (
              <div className="space-y-1.5">
                {projects.map((proj) => {
                  const active = proj.id === currentProjectId;
                  return (
                    <button
                      key={proj.id}
                      type="button"
                      onClick={() => onLoadProject(proj)}
                      className={cn(
                        "flex w-full flex-col gap-1.5 rounded border p-2.5 text-left transition-colors cursor-pointer",
                        active
                          ? "border-[#8B7CFF]/50 bg-[#141923]"
                          : "border-[#252B38] bg-[#10131B] hover:border-[#343C4E]"
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-medium text-[#F3F4F8]">
                          {proj.name}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <LanguageBadge language={proj.language} />
                        <span className="font-mono text-[10px] text-[#929AAA]">
                          {proj.files.length} file
                          {proj.files.length === 1 ? "" : "s"}
                        </span>
                      </div>
                    </button>
                  );
                })}
                <Link
                  href="/projects"
                  className="block pt-2 text-center text-[11px] font-medium text-[#8B7CFF] hover:underline"
                >
                  Manage all projects →
                </Link>
              </div>
            )}

            {activeTab === "snippets" && (
              <div className="space-y-1.5">
                {snippets.map((snip) => (
                  <button
                    key={snip.id}
                    type="button"
                    onClick={() => onLoadSnippet(snip)}
                    className="flex w-full flex-col gap-1 rounded border border-[#252B38] bg-[#10131B] p-2.5 text-left transition-colors hover:border-[#343C4E] cursor-pointer"
                  >
                    <span className="truncate text-xs font-medium text-[#F3F4F8]">
                      {snip.title}
                    </span>
                    <span className="line-clamp-2 text-[11px] text-[#929AAA]">
                      {snip.description}
                    </span>
                    <div className="pt-1">
                      <LanguageBadge language={snip.language} />
                    </div>
                  </button>
                ))}
              </div>
            )}

            {activeTab === "examples" && (
              <div className="space-y-1.5">
                {examples.map((ex) => (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() => onLoadExample(ex)}
                    className="flex w-full flex-col gap-1 rounded border border-[#252B38] bg-[#10131B] p-2.5 text-left transition-colors hover:border-[#343C4E] cursor-pointer"
                  >
                    <span className="truncate text-xs font-medium text-[#F3F4F8]">
                      {ex.title}
                    </span>
                    <span className="text-[10px] text-[#929AAA]">
                      {ex.category}
                    </span>
                    <div className="pt-1">
                      <LanguageBadge language={ex.language} />
                    </div>
                  </button>
                ))}
              </div>
            )}

            {activeTab === "settings" && (
              <div className="space-y-4 p-1 text-xs">
                <div>
                  <label className="mb-1.5 block text-[11px] text-[#929AAA]">
                    Editor Theme
                  </label>
                  <select
                    value={settings.theme}
                    onChange={(e) =>
                      onUpdateSettings({
                        ...settings,
                        theme: e.target.value as UserSettings["theme"],
                      })
                    }
                    className="w-full rounded border border-[#252B38] bg-[#141923] px-2 py-1.5 text-xs text-[#F3F4F8]"
                  >
                    <option value="codeforge-dark">CodeForge Dark</option>
                    <option value="vs-dark">VS Dark</option>
                    <option value="hc-black">High Contrast</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] text-[#929AAA]">
                    Font Size ({settings.editorFontSize}px)
                  </label>
                  <input
                    type="range"
                    min={11}
                    max={20}
                    value={settings.editorFontSize}
                    onChange={(e) =>
                      onUpdateSettings({
                        ...settings,
                        editorFontSize: Number(e.target.value),
                      })
                    }
                    className="w-full accent-[#8B7CFF]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] text-[#929AAA]">
                    Tab Size
                  </label>
                  <select
                    value={settings.tabSize}
                    onChange={(e) =>
                      onUpdateSettings({
                        ...settings,
                        tabSize: Number(e.target.value),
                      })
                    }
                    className="w-full rounded border border-[#252B38] bg-[#141923] px-2 py-1.5 text-xs text-[#F3F4F8]"
                  >
                    <option value={2}>2 spaces</option>
                    <option value={4}>4 spaces</option>
                  </select>
                </div>

                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-[#929AAA]">Word Wrap</span>
                  <input
                    type="checkbox"
                    checked={settings.wordWrap}
                    onChange={(e) =>
                      onUpdateSettings({
                        ...settings,
                        wordWrap: e.target.checked,
                      })
                    }
                    className="accent-[#8B7CFF]"
                  />
                </label>

                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-[#929AAA]">Minimap</span>
                  <input
                    type="checkbox"
                    checked={settings.minimap}
                    onChange={(e) =>
                      onUpdateSettings({
                        ...settings,
                        minimap: e.target.checked,
                      })
                    }
                    className="accent-[#8B7CFF]"
                  />
                </label>

                <Link
                  href="/settings"
                  className="block border-t border-[#252B38] pt-3 text-[11px] font-medium text-[#8B7CFF] hover:underline"
                >
                  Open full settings →
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
