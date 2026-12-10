"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Check,
  Code2,
  Copy,
  Edit3,
  Plus,
  Search,
  Terminal,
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
import { ConfirmationDialog, Modal } from "@/components/ui/Overlay";
import { EmptyState, LoadingState, useToast } from "@/components/ui/Feedback";
import { LANGUAGE_LIST } from "@/lib/languages";
import { formatRelativeTime } from "@/lib/utils";
import { snippetService } from "@/services/apiClient";
import { LanguageId, Snippet } from "@/types";

export default function SnippetsPage() {
  const { notify } = useToast();

  const [loading, setLoading] = useState(true);
  const [snippets, setSnippets] = useState<Snippet[]>([]);
  const [search, setSearch] = useState("");
  const [langFilter, setLangFilter] = useState<LanguageId | "all">("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [editorModalOpen, setEditorModalOpen] = useState(false);
  const [editingSnippet, setEditingSnippet] = useState<Snippet | null>(null);
  const [formTitle, setFormTitle] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formLanguage, setFormLanguage] = useState<LanguageId>("python");
  const [formTags, setFormTags] = useState("");
  const [formCode, setFormCode] = useState("");

  const [deleteTarget, setDeleteTarget] = useState<Snippet | null>(null);

  useEffect(() => {
    let active = true;
    snippetService.list().then((res) => {
      if (!active) return;
      setSnippets(res.items);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    return snippets.filter((s) => {
      if (langFilter !== "all" && s.language !== langFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        const matches =
          s.title.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q) ||
          s.tags.some((t) => t.toLowerCase().includes(q));
        if (!matches) return false;
      }
      return true;
    });
  }, [snippets, langFilter, search]);

  const openCreateModal = () => {
    setEditingSnippet(null);
    setFormTitle("");
    setFormDescription("");
    setFormLanguage("python");
    setFormTags("");
    setFormCode("");
    setEditorModalOpen(true);
  };

  const openEditModal = (snip: Snippet) => {
    setEditingSnippet(snip);
    setFormTitle(snip.title);
    setFormDescription(snip.description);
    setFormLanguage(snip.language);
    setFormTags(snip.tags.join(", "));
    setFormCode(snip.sourceCode);
    setEditorModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formCode.trim()) return;
    const tags = formTags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    if (editingSnippet) {
      const updated = await snippetService.update(editingSnippet.id, {
        title: formTitle.trim(),
        description: formDescription.trim(),
        language: formLanguage,
        sourceCode: formCode,
        tags,
      });
      if (updated) {
        setSnippets((prev) =>
          prev.map((s) => (s.id === updated.id ? updated : s))
        );
      }
      notify({ variant: "success", title: "Snippet updated" });
    } else {
      const created = await snippetService.create({
        title: formTitle.trim(),
        description: formDescription.trim(),
        language: formLanguage,
        sourceCode: formCode,
        tags,
      });
      setSnippets((prev) => [created, ...prev]);
      notify({ variant: "success", title: "Snippet saved" });
    }
    setEditorModalOpen(false);
  };

  const handleCopy = async (snip: Snippet) => {
    await navigator.clipboard.writeText(snip.sourceCode);
    setCopiedId(snip.id);
    setTimeout(() => setCopiedId(null), 1600);
    notify({ variant: "info", title: "Copied code to clipboard" });
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await snippetService.remove(deleteTarget.id);
    setSnippets((prev) => prev.filter((s) => s.id !== deleteTarget.id));
    setDeleteTarget(null);
    notify({ variant: "info", title: "Snippet deleted" });
  };

  return (
    <AppShell>
      <PageHeader
        title="Code Snippets"
        description="Save reusable algorithms, boilerplate, and utilities to load into the compiler."
        actions={
          <PrimaryButton
            size="sm"
            leftIcon={<Plus className="h-3.5 w-3.5" />}
            onClick={openCreateModal}
          >
            New Snippet
          </PrimaryButton>
        }
      />

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#929AAA]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, description, or tag..."
            className="h-9 w-full rounded border border-[#252B38] bg-[#10131B] pl-9 pr-3 text-xs text-[#F3F4F8] placeholder:text-[#929AAA]/60 focus:border-[#8B7CFF] focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter snippets by language"
          value={langFilter}
          onChange={(e) => setLangFilter(e.target.value as LanguageId | "all")}
          className="h-9 rounded border border-[#252B38] bg-[#10131B] px-3 text-xs text-[#F3F4F8]"
        >
          <option value="all">All Languages</option>
          {LANGUAGE_LIST.map((l) => (
            <option key={l.id} value={l.id}>
              {l.name}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-5">
        {loading ? (
          <LoadingState label="Loading snippet library..." />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<Code2 className="h-5 w-5" />}
            title="No snippets found"
            description="Create a reusable code snippet or adjust your search filter."
            action={
              <PrimaryButton size="sm" onClick={openCreateModal}>
                Create Snippet
              </PrimaryButton>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {filtered.map((snip) => (
              <div
                key={snip.id}
                className="flex flex-col justify-between rounded-md border border-[#252B38] bg-[#10131B] p-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-[#F3F4F8]">
                        {snip.title}
                      </h3>
                      <p className="mt-1 text-xs text-[#929AAA]">
                        {snip.description}
                      </p>
                    </div>
                    <LanguageBadge language={snip.language} />
                  </div>

                  <pre className="mt-3 max-h-40 overflow-auto rounded border border-[#252B38] bg-[#0D1017] p-3 font-mono text-[11px] leading-relaxed text-[#F3F4F8]">
                    {snip.sourceCode}
                  </pre>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      {snip.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded border border-[#252B38] bg-[#141923] px-2 py-0.5 font-mono text-[10px] text-[#929AAA]"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                    <span className="text-[11px] text-[#929AAA]">
                      {formatRelativeTime(snip.createdAt)}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#252B38] pt-3">
                  <div className="flex items-center gap-1">
                    <IconButton
                      label="Copy snippet"
                      onClick={() => handleCopy(snip)}
                    >
                      {copiedId === snip.id ? (
                        <Check className="h-3.5 w-3.5 text-[#35C98A]" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </IconButton>
                    <IconButton
                      label="Edit snippet"
                      onClick={() => openEditModal(snip)}
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </IconButton>
                    <IconButton
                      label="Delete snippet"
                      variant="danger"
                      onClick={() => setDeleteTarget(snip)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </IconButton>
                  </div>

                  <Link href={`/playground?snippet=${snip.id}`}>
                    <SecondaryButton
                      size="sm"
                      leftIcon={<Terminal className="h-3.5 w-3.5" />}
                    >
                      Open in Compiler
                    </SecondaryButton>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal
        open={editorModalOpen}
        onClose={() => setEditorModalOpen(false)}
        title={editingSnippet ? "Edit Snippet" : "Save Code Snippet"}
        maxWidth="max-w-xl"
        footer={
          <>
            <SecondaryButton
              size="sm"
              onClick={() => setEditorModalOpen(false)}
            >
              Cancel
            </SecondaryButton>
            <PrimaryButton size="sm" onClick={handleSave}>
              {editingSnippet ? "Update Snippet" : "Save Snippet"}
            </PrimaryButton>
          </>
        }
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#F3F4F8]">
                Name
              </label>
              <input
                type="text"
                required
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                placeholder="e.g. Quickselect K-th Element"
                className="w-full rounded border border-[#252B38] bg-[#090B10] px-3 py-2 text-xs text-[#F3F4F8] focus:border-[#8B7CFF] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#F3F4F8]">
                Language
              </label>
              <select
                value={formLanguage}
                onChange={(e) => setFormLanguage(e.target.value as LanguageId)}
                className="w-full rounded border border-[#252B38] bg-[#090B10] px-3 py-2 text-xs text-[#F3F4F8]"
              >
                {LANGUAGE_LIST.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#F3F4F8]">
              Description
            </label>
            <input
              type="text"
              value={formDescription}
              onChange={(e) => setFormDescription(e.target.value)}
              placeholder="Short summary of what this snippet does"
              className="w-full rounded border border-[#252B38] bg-[#090B10] px-3 py-2 text-xs text-[#F3F4F8] focus:border-[#8B7CFF] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#F3F4F8]">
              Tags (comma separated)
            </label>
            <input
              type="text"
              value={formTags}
              onChange={(e) => setFormTags(e.target.value)}
              placeholder="algorithms, sorting, utility"
              className="w-full rounded border border-[#252B38] bg-[#090B10] px-3 py-2 text-xs text-[#F3F4F8] focus:border-[#8B7CFF] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#F3F4F8]">
              Source Code
            </label>
            <textarea
              rows={7}
              required
              value={formCode}
              onChange={(e) => setFormCode(e.target.value)}
              spellCheck={false}
              className="w-full rounded border border-[#252B38] bg-[#0D1017] p-3 font-mono text-xs text-[#F3F4F8] focus:border-[#8B7CFF] focus:outline-none"
            />
          </div>
        </form>
      </Modal>

      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete snippet?"
        message={`Remove "${deleteTarget?.title}" from your snippet library?`}
        confirmLabel="Delete"
        destructive
      />
    </AppShell>
  );
}
