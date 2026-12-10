"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Copy,
  Edit3,
  FolderGit2,
  FolderPlus,
  Search,
  Trash2,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/ui/PageHeader";
import {
  IconButton,
  PrimaryButton,
  SecondaryButton,
} from "@/components/ui/Button";
import { LanguageBadge } from "@/components/ui/Badge";
import { ColumnDef, DataTable } from "@/components/ui/DataTable";
import { ConfirmationDialog, Modal } from "@/components/ui/Overlay";
import { EmptyState, LoadingState, useToast } from "@/components/ui/Feedback";
import { LANGUAGE_LIST } from "@/lib/languages";
import { formatTimestamp } from "@/lib/utils";
import { projectService } from "@/services/apiClient";
import { LanguageId, Project } from "@/types";

export default function ProjectsPage() {
  const router = useRouter();
  const { notify } = useToast();

  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState<Project[]>([]);
  const [search, setSearch] = useState("");
  const [langFilter, setLangFilter] = useState<LanguageId | "all">("all");
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");

  const [createOpen, setCreateOpen] = useState(false);
  const [createName, setCreateName] = useState("");
  const [createLang, setCreateLang] = useState<LanguageId>("python");

  const [renameTarget, setRenameTarget] = useState<Project | null>(null);
  const [renameValue, setRenameValue] = useState("");

  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);

  useEffect(() => {
    let active = true;
    projectService.list().then((res) => {
      if (!active) return;
      setProjects(res.items);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    return projects
      .filter((p) => {
        if (langFilter !== "all" && p.language !== langFilter) return false;
        if (search && !p.name.toLowerCase().includes(search.toLowerCase())) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        const diff =
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
        return sortOrder === "desc" ? diff : -diff;
      });
  }, [projects, langFilter, search, sortOrder]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createName.trim()) return;
    const created = await projectService.create({
      name: createName.trim(),
      language: createLang,
    });
    setProjects((prev) => [created, ...prev]);
    setCreateOpen(false);
    setCreateName("");
    notify({
      variant: "success",
      title: "Project created",
      description: created.name,
    });
  };

  const handleRename = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!renameTarget || !renameValue.trim()) return;
    const updated = await projectService.update(renameTarget.id, {
      name: renameValue.trim(),
    });
    if (updated) {
      setProjects((prev) =>
        prev.map((p) => (p.id === updated.id ? updated : p))
      );
      notify({
        variant: "success",
        title: "Project renamed",
        description: updated.name,
      });
    }
    setRenameTarget(null);
  };

  const handleDuplicate = async (proj: Project) => {
    const duplicated = await projectService.create({
      name: `${proj.name}-copy`,
      language: proj.language,
      sourceCode: proj.files[0]?.sourceCode,
    });
    setProjects((prev) => [duplicated, ...prev]);
    notify({
      variant: "success",
      title: "Project duplicated",
      description: duplicated.name,
    });
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await projectService.remove(deleteTarget.id);
    setProjects((prev) => prev.filter((p) => p.id !== deleteTarget.id));
    notify({
      variant: "info",
      title: "Project deleted",
      description: deleteTarget.name,
    });
    setDeleteTarget(null);
  };

  const columns: ColumnDef<Project>[] = [
    {
      key: "name",
      header: "Project Title",
      render: (p) => (
        <div>
          <p className="font-medium text-[#F3F4F8]">{p.name}</p>
          <p className="font-mono text-[10px] text-[#929AAA]">{p.id}</p>
        </div>
      ),
    },
    {
      key: "language",
      header: "Language",
      render: (p) => <LanguageBadge language={p.language} showVersion />,
    },
    {
      key: "files",
      header: "Files",
      render: (p) => (
        <span className="font-mono text-xs text-[#929AAA]">
          {p.files.map((f) => f.filename).join(", ")}
        </span>
      ),
    },
    {
      key: "updatedAt",
      header: "Last Updated",
      render: (p) => (
        <span className="font-mono text-[11px] text-[#929AAA]">
          {formatTimestamp(p.updatedAt)}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (p) => (
        <div
          className="inline-flex items-center gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          <Link href={`/playground?project=${p.id}`}>
            <SecondaryButton size="sm">Open</SecondaryButton>
          </Link>
          <IconButton
            label="Rename project"
            onClick={() => {
              setRenameTarget(p);
              setRenameValue(p.name);
            }}
          >
            <Edit3 className="h-3.5 w-3.5" />
          </IconButton>
          <IconButton
            label="Duplicate project"
            onClick={() => handleDuplicate(p)}
          >
            <Copy className="h-3.5 w-3.5" />
          </IconButton>
          <IconButton
            label="Delete project"
            variant="danger"
            onClick={() => setDeleteTarget(p)}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </IconButton>
        </div>
      ),
    },
  ];

  return (
    <AppShell>
      <PageHeader
        title="My Projects"
        description="Create, organize, duplicate, and open persisted compiler workspaces."
        actions={
          <PrimaryButton
            size="sm"
            leftIcon={<FolderPlus className="h-3.5 w-3.5" />}
            onClick={() => setCreateOpen(true)}
          >
            Create Project
          </PrimaryButton>
        }
      />

      {/* FILTERS */}
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#929AAA]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects by title..."
            className="h-9 w-full rounded border border-[#252B38] bg-[#10131B] pl-9 pr-3 text-xs text-[#F3F4F8] placeholder:text-[#929AAA]/60 focus:border-[#8B7CFF] focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label="Filter by language"
            value={langFilter}
            onChange={(e) =>
              setLangFilter(e.target.value as LanguageId | "all")
            }
            className="h-9 rounded border border-[#252B38] bg-[#10131B] px-3 text-xs text-[#F3F4F8]"
          >
            <option value="all">All Languages</option>
            {LANGUAGE_LIST.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort by last modified"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as "desc" | "asc")}
            className="h-9 rounded border border-[#252B38] bg-[#10131B] px-3 text-xs text-[#F3F4F8]"
          >
            <option value="desc">Newest Modified</option>
            <option value="asc">Oldest Modified</option>
          </select>
        </div>
      </div>

      <div className="mt-5">
        {loading ? (
          <LoadingState label="Loading projects..." />
        ) : (
          <DataTable
            data={filtered}
            columns={columns}
            rowKey={(p) => p.id}
            onRowClick={(p) => router.push(`/playground?project=${p.id}`)}
            emptyState={
              <EmptyState
                icon={<FolderGit2 className="h-5 w-5" />}
                title="No matching projects"
                description="Try clearing your filter or create a new project."
                action={
                  <PrimaryButton size="sm" onClick={() => setCreateOpen(true)}>
                    Create Project
                  </PrimaryButton>
                }
              />
            }
          />
        )}
      </div>

      {/* CREATE MODAL */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Project"
        footer={
          <>
            <SecondaryButton size="sm" onClick={() => setCreateOpen(false)}>
              Cancel
            </SecondaryButton>
            <PrimaryButton size="sm" onClick={handleCreate}>
              Create Project
            </PrimaryButton>
          </>
        }
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#F3F4F8]">
              Project Title
            </label>
            <input
              type="text"
              required
              value={createName}
              onChange={(e) => setCreateName(e.target.value)}
              placeholder="e.g. graph-bfs-solver"
              className="w-full rounded border border-[#252B38] bg-[#090B10] px-3 py-2 text-xs text-[#F3F4F8] focus:border-[#8B7CFF] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#F3F4F8]">
              Language
            </label>
            <select
              value={createLang}
              onChange={(e) => setCreateLang(e.target.value as LanguageId)}
              className="w-full rounded border border-[#252B38] bg-[#090B10] px-3 py-2 text-xs text-[#F3F4F8]"
            >
              {LANGUAGE_LIST.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name} ({l.version})
                </option>
              ))}
            </select>
          </div>
        </form>
      </Modal>

      {/* RENAME MODAL */}
      <Modal
        open={Boolean(renameTarget)}
        onClose={() => setRenameTarget(null)}
        title="Rename Project"
        footer={
          <>
            <SecondaryButton size="sm" onClick={() => setRenameTarget(null)}>
              Cancel
            </SecondaryButton>
            <PrimaryButton size="sm" onClick={handleRename}>
              Save Name
            </PrimaryButton>
          </>
        }
      >
        <form onSubmit={handleRename}>
          <label className="mb-1.5 block text-xs font-medium text-[#F3F4F8]">
            New Project Title
          </label>
          <input
            type="text"
            required
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            className="w-full rounded border border-[#252B38] bg-[#090B10] px-3 py-2 text-xs text-[#F3F4F8] focus:border-[#8B7CFF] focus:outline-none"
          />
        </form>
      </Modal>

      {/* DELETE CONFIRMATION */}
      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete project permanently?"
        message={`Are you sure you want to delete "${deleteTarget?.name}" and all associated source files? This action cannot be undone.`}
        confirmLabel="Delete Project"
        destructive
      />
    </AppShell>
  );
}
