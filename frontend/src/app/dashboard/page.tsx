"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  Code2,
  FolderGit2,
  FolderPlus,
  Play,
  Terminal,
} from "lucide-react";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/ui/PageHeader";
import { PrimaryButton, SecondaryButton } from "@/components/ui/Button";
import { LanguageBadge, StatusIndicator } from "@/components/ui/Badge";
import { DataTable, ColumnDef } from "@/components/ui/DataTable";
import { EmptyState, LoadingState, useToast } from "@/components/ui/Feedback";
import { Modal } from "@/components/ui/Overlay";
import { LANGUAGE_LIST, getLanguageMeta } from "@/lib/languages";
import { formatDurationMs, formatRelativeTime } from "@/lib/utils";
import {
  executionService,
  projectService,
  snippetService,
} from "@/services/apiClient";
import {
  ActivityEvent,
  ExecutionRecord,
  LanguageId,
  Project,
} from "@/types";
import { INITIAL_ACTIVITIES } from "@/services/mockData";

export default function DashboardPage() {
  const router = useRouter();
  const { notify } = useToast();

  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState<Project[]>([]);
  const [executions, setExecutions] = useState<ExecutionRecord[]>([]);
  const [snippetCount, setSnippetCount] = useState(0);

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");
  const [newProjectLang, setNewProjectLang] = useState<LanguageId>("python");
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      const [projRes, execRes, snipRes] = await Promise.all([
        projectService.list(),
        executionService.list(),
        snippetService.list(),
      ]);
      if (!active) return;
      setProjects(projRes.items);
      setExecutions(execRes.items);
      setSnippetCount(snipRes.items.length);
      setLoading(false);
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const favoriteLanguages = useMemo(() => {
    const counts = new Map<LanguageId, number>();
    for (const proj of projects) {
      counts.set(proj.language, (counts.get(proj.language) ?? 0) + 1);
    }
    for (const ex of executions) {
      counts.set(ex.language, (counts.get(ex.language) ?? 0) + 1);
    }
    return LANGUAGE_LIST.map((lang) => ({
      id: lang.id,
      name: lang.name,
      count: counts.get(lang.id) ?? 0,
      color: lang.accentColor,
    })).sort((a, b) => b.count - a.count);
  }, [projects, executions]);

  const activities = useMemo<ActivityEvent[]>(() => {
    if (executions.length === 0) return INITIAL_ACTIVITIES;
    return executions.slice(0, 5).map((ex) => ({
      id: ex.id,
      type: "execution",
      language: ex.language,
      status: ex.status,
      message: `${getLanguageMeta(ex.language).name} execution ${
        ex.status === "completed"
          ? "completed"
          : ex.status === "compile_error"
            ? "failed compilation"
            : "exited with errors"
      }${ex.projectName ? ` (${ex.projectName})` : ""}.`,
      timestamp: ex.createdAt,
    }));
  }, [executions]);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newProjectName.trim();
    if (!trimmed) return;
    setCreating(true);
    const created = await projectService.create({
      name: trimmed,
      language: newProjectLang,
    });
    setCreating(false);
    setCreateModalOpen(false);
    setNewProjectName("");
    notify({
      variant: "success",
      title: "Project created",
      description: `Opening ${created.name} in playground.`,
    });
    router.push(`/playground?project=${created.id}`);
  };

  const projectColumns: ColumnDef<Project>[] = [
    {
      key: "name",
      header: "Project",
      render: (proj) => (
        <div className="flex items-center gap-2.5">
          <FolderGit2 className="h-4 w-4 text-[#8B7CFF] shrink-0" />
          <span className="font-medium text-[#F3F4F8]">{proj.name}</span>
        </div>
      ),
    },
    {
      key: "language",
      header: "Language",
      render: (proj) => <LanguageBadge language={proj.language} />,
    },
    {
      key: "executions",
      header: "Executions",
      align: "right",
      render: (proj) => (
        <span className="font-mono text-[#929AAA]">
          {proj.executionCount}
        </span>
      ),
    },
    {
      key: "updated",
      header: "Last Modified",
      align: "right",
      render: (proj) => (
        <span className="text-[#929AAA]">
          {formatRelativeTime(proj.updatedAt)}
        </span>
      ),
    },
    {
      key: "action",
      header: "",
      align: "right",
      render: (proj) => (
        <Link
          href={`/playground?project=${proj.id}`}
          onClick={(e) => e.stopPropagation()}
          className="inline-flex items-center gap-1 text-xs font-medium text-[#8B7CFF] hover:underline"
        >
          <span>Open</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      ),
    },
  ];

  return (
    <AppShell>
      <PageHeader
        title="Welcome back."
        description="Continue where you left off."
        actions={
          <>
            <SecondaryButton
              size="sm"
              leftIcon={<FolderPlus className="h-3.5 w-3.5" />}
              onClick={() => setCreateModalOpen(true)}
            >
              Create Project
            </SecondaryButton>
            <Link href="/playground">
              <PrimaryButton
                size="sm"
                leftIcon={<Terminal className="h-3.5 w-3.5" />}
              >
                New Playground
              </PrimaryButton>
            </Link>
          </>
        }
      />

      {loading ? (
        <LoadingState label="Loading developer workspace..." />
      ) : (
        <div className="mt-6 space-y-6">
          {/* KPI ROW */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-md border border-[#252B38] bg-[#10131B] p-4">
              <div className="flex items-center justify-between text-xs text-[#929AAA]">
                <span>Total Projects</span>
                <FolderGit2 className="h-4 w-4 text-[#8B7CFF]" />
              </div>
              <p className="mt-2 font-mono text-2xl font-semibold text-[#F3F4F8]">
                {projects.length}
              </p>
              <p className="mt-1 text-[11px] text-[#929AAA]">
                Active workspace repositories
              </p>
            </div>

            <div className="rounded-md border border-[#252B38] bg-[#10131B] p-4">
              <div className="flex items-center justify-between text-xs text-[#929AAA]">
                <span>Total Executions</span>
                <Play className="h-4 w-4 text-[#35C98A]" />
              </div>
              <p className="mt-2 font-mono text-2xl font-semibold text-[#F3F4F8]">
                {executions.length}
              </p>
              <p className="mt-1 text-[11px] text-[#929AAA]">
                {executions.filter((e) => e.status === "completed").length}{" "}
                completed runs
              </p>
            </div>

            <div className="rounded-md border border-[#252B38] bg-[#10131B] p-4">
              <div className="flex items-center justify-between text-xs text-[#929AAA]">
                <span>Saved Snippets</span>
                <Code2 className="h-4 w-4 text-[#5B9DFF]" />
              </div>
              <p className="mt-2 font-mono text-2xl font-semibold text-[#F3F4F8]">
                {snippetCount}
              </p>
              <p className="mt-1 text-[11px] text-[#929AAA]">
                Reusable templates
              </p>
            </div>

            <div className="rounded-md border border-[#252B38] bg-[#10131B] p-4">
              <div className="flex items-center justify-between text-xs text-[#929AAA]">
                <span>Top Language</span>
                <Activity className="h-4 w-4 text-[#E9B45D]" />
              </div>
              <div className="mt-2">
                {favoriteLanguages[0] ? (
                  <LanguageBadge
                    language={favoriteLanguages[0].id}
                    showVersion
                  />
                ) : (
                  <span className="font-mono text-sm text-[#929AAA]">—</span>
                )}
              </div>
              <p className="mt-2 text-[11px] text-[#929AAA]">
                Based on projects & runs
              </p>
            </div>
          </div>

          {/* QUICK ACTIONS STRIP */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <Link
              href="/playground"
              className="flex items-center justify-between rounded-md border border-[#252B38] bg-[#10131B] px-4 py-3.5 transition-colors hover:border-[#8B7CFF]/50 hover:bg-[#141923]"
            >
              <div className="flex items-center gap-3">
                <Terminal className="h-4 w-4 text-[#8B7CFF]" />
                <div>
                  <p className="text-xs font-semibold text-[#F3F4F8]">
                    New Playground
                  </p>
                  <p className="text-[11px] text-[#929AAA]">
                    Launch clean Monaco compiler buffer
                  </p>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 text-[#929AAA]" />
            </Link>

            <button
              type="button"
              onClick={() => setCreateModalOpen(true)}
              className="flex items-center justify-between rounded-md border border-[#252B38] bg-[#10131B] px-4 py-3.5 text-left transition-colors hover:border-[#5B9DFF]/50 hover:bg-[#141923] cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <FolderPlus className="h-4 w-4 text-[#5B9DFF]" />
                <div>
                  <p className="text-xs font-semibold text-[#F3F4F8]">
                    Create Project
                  </p>
                  <p className="text-[11px] text-[#929AAA]">
                    Initialize a persisted code workspace
                  </p>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 text-[#929AAA]" />
            </button>

            <Link
              href="/examples"
              className="flex items-center justify-between rounded-md border border-[#252B38] bg-[#10131B] px-4 py-3.5 transition-colors hover:border-[#35C98A]/50 hover:bg-[#141923]"
            >
              <div className="flex items-center gap-3">
                <BookOpen className="h-4 w-4 text-[#35C98A]" />
                <div>
                  <p className="text-xs font-semibold text-[#F3F4F8]">
                    Explore Examples
                  </p>
                  <p className="text-[11px] text-[#929AAA]">
                    Algorithms, data structures & OOP
                  </p>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 text-[#929AAA]" />
            </Link>
          </div>

          {/* RECENT PROJECTS + LANGUAGE USAGE */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[#F3F4F8]">
                  Recent Projects
                </h2>
                <Link
                  href="/projects"
                  className="text-xs font-medium text-[#8B7CFF] hover:underline"
                >
                  View all
                </Link>
              </div>
              <DataTable
                data={projects.slice(0, 5)}
                columns={projectColumns}
                rowKey={(p) => p.id}
                onRowClick={(p) => router.push(`/playground?project=${p.id}`)}
                emptyState={
                  <EmptyState
                    icon={<FolderGit2 className="h-5 w-5" />}
                    title="No projects yet"
                    description="Create a project to save source files and track execution counts."
                    action={
                      <PrimaryButton
                        size="sm"
                        onClick={() => setCreateModalOpen(true)}
                      >
                        Create Project
                      </PrimaryButton>
                    }
                  />
                }
              />
            </div>

            <div className="lg:col-span-4">
              <h2 className="mb-3 text-sm font-semibold text-[#F3F4F8]">
                Favorite Languages
              </h2>
              <div className="rounded-md border border-[#252B38] bg-[#10131B] p-4">
                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={favoriteLanguages}>
                      <XAxis
                        dataKey="name"
                        stroke="#929AAA"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        stroke="#929AAA"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                        allowDecimals={false}
                      />
                      <RechartsTooltip
                        contentStyle={{
                          backgroundColor: "#141923",
                          border: "1px solid #252B38",
                          borderRadius: "4px",
                          fontSize: "12px",
                          color: "#F3F4F8",
                        }}
                      />
                      <Bar dataKey="count" fill="#8B7CFF" radius={[3, 3, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>

          {/* RECENT ACTIVITY */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#F3F4F8]">
                Recent Activity
              </h2>
              <Link
                href="/history"
                className="text-xs font-medium text-[#8B7CFF] hover:underline"
              >
                Execution history
              </Link>
            </div>
            <div className="divide-y divide-[#252B38] rounded-md border border-[#252B38] bg-[#10131B]">
              {activities.map((act) => (
                <div
                  key={act.id}
                  className="flex flex-col justify-between gap-2 px-4 py-3 sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-3">
                    <LanguageBadge language={act.language} />
                    <span className="text-xs text-[#F3F4F8]">
                      {act.message}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    {act.status && <StatusIndicator status={act.status} />}
                    <span className="font-mono text-[11px] text-[#929AAA]">
                      {formatRelativeTime(act.timestamp)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* LATEST EXECUTION SNAPSHOT */}
          {executions[0] && (
            <div className="rounded-md border border-[#252B38] bg-[#10131B] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-semibold text-[#F3F4F8]">
                    Last Run
                  </span>
                  <LanguageBadge language={executions[0].language} />
                  <StatusIndicator status={executions[0].status} />
                </div>
                <span className="font-mono text-[11px] text-[#929AAA]">
                  {formatDurationMs(executions[0].executionTimeMs)} ·{" "}
                  {formatRelativeTime(executions[0].createdAt)}
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      <Modal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="Create New Project"
        description="Initialize a workspace project with a starter source file."
        footer={
          <>
            <SecondaryButton
              size="sm"
              onClick={() => setCreateModalOpen(false)}
            >
              Cancel
            </SecondaryButton>
            <PrimaryButton
              size="sm"
              loading={creating}
              onClick={handleCreateProject}
            >
              Create & Open
            </PrimaryButton>
          </>
        }
      >
        <form onSubmit={handleCreateProject} className="space-y-4">
          <div>
            <label
              htmlFor="proj-name"
              className="mb-1.5 block text-xs font-medium text-[#F3F4F8]"
            >
              Project Name
            </label>
            <input
              id="proj-name"
              type="text"
              required
              value={newProjectName}
              onChange={(e) => setNewProjectName(e.target.value)}
              placeholder="e.g. binary-tree-traversal"
              className="w-full rounded border border-[#252B38] bg-[#090B10] px-3 py-2 text-xs text-[#F3F4F8] focus:border-[#8B7CFF] focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="proj-lang"
              className="mb-1.5 block text-xs font-medium text-[#F3F4F8]"
            >
              Programming Language
            </label>
            <select
              id="proj-lang"
              value={newProjectLang}
              onChange={(e) => setNewProjectLang(e.target.value as LanguageId)}
              className="w-full rounded border border-[#252B38] bg-[#090B10] px-3 py-2 text-xs text-[#F3F4F8] focus:border-[#8B7CFF] focus:outline-none"
            >
              {LANGUAGE_LIST.map((lang) => (
                <option key={lang.id} value={lang.id}>
                  {lang.name} ({lang.version})
                </option>
              ))}
            </select>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
