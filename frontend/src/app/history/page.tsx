"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Eye, History, Terminal } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/ui/PageHeader";
import { LanguageBadge, StatusIndicator } from "@/components/ui/Badge";
import { SecondaryButton } from "@/components/ui/Button";
import { ColumnDef, DataTable } from "@/components/ui/DataTable";
import { EmptyState, LoadingState } from "@/components/ui/Feedback";
import { Modal } from "@/components/ui/Overlay";
import { LANGUAGE_LIST } from "@/lib/languages";
import { formatDurationMs, formatTimestamp } from "@/lib/utils";
import { executionService } from "@/services/apiClient";
import { ExecutionRecord, LanguageId } from "@/types";

export default function ExecutionHistoryPage() {
  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState<ExecutionRecord[]>([]);

  const [langFilter, setLangFilter] = useState<LanguageId | "all">("all");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "successful" | "failed"
  >("all");
  const [dateRange, setDateRange] = useState<"all" | "24h" | "7d" | "30d">(
    "all"
  );
  const [referenceNow, setReferenceNow] = useState<number>(0);

  const [selected, setSelected] = useState<ExecutionRecord | null>(null);

  useEffect(() => {
    let active = true;
    executionService.list().then((res) => {
      if (!active) return;
      setRecords(res.items);
      setReferenceNow(Date.now());
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    return records.filter((rec) => {
      if (langFilter !== "all" && rec.language !== langFilter) return false;
      if (statusFilter === "successful" && rec.status !== "completed") {
        return false;
      }
      if (statusFilter === "failed" && rec.status === "completed") {
        return false;
      }
      if (dateRange !== "all" && referenceNow > 0) {
        const ageMs = referenceNow - new Date(rec.createdAt).getTime();
        const limitMs =
          dateRange === "24h"
            ? 86400000
            : dateRange === "7d"
              ? 7 * 86400000
              : 30 * 86400000;
        if (ageMs > limitMs) return false;
      }
      return true;
    });
  }, [records, langFilter, statusFilter, dateRange, referenceNow]);

  const columns: ColumnDef<ExecutionRecord>[] = [
    {
      key: "id",
      header: "Execution ID",
      render: (rec) => (
        <span className="font-mono text-xs text-[#F3F4F8]">{rec.id}</span>
      ),
    },
    {
      key: "project",
      header: "Project",
      render: (rec) => (
        <span className="text-xs font-medium text-[#F3F4F8]">
          {rec.projectName ?? "Scratchpad"}
        </span>
      ),
    },
    {
      key: "language",
      header: "Language",
      render: (rec) => <LanguageBadge language={rec.language} />,
    },
    {
      key: "status",
      header: "Status",
      render: (rec) => <StatusIndicator status={rec.status} />,
    },
    {
      key: "duration",
      header: "Duration",
      align: "right",
      render: (rec) => (
        <span className="font-mono text-xs text-[#929AAA]">
          {formatDurationMs(rec.executionTimeMs)}
        </span>
      ),
    },
    {
      key: "timestamp",
      header: "Timestamp",
      align: "right",
      render: (rec) => (
        <span className="font-mono text-[11px] text-[#929AAA]">
          {formatTimestamp(rec.createdAt)}
        </span>
      ),
    },
    {
      key: "inspect",
      header: "",
      align: "right",
      render: (rec) => (
        <SecondaryButton
          size="sm"
          leftIcon={<Eye className="h-3 w-3" />}
          onClick={(e) => {
            e.stopPropagation();
            setSelected(rec);
          }}
        >
          Inspect
        </SecondaryButton>
      ),
    },
  ];

  return (
    <AppShell>
      <PageHeader
        title="Execution History"
        description="Audit past compiler runs, inspect stdout/stderr diagnostics, and review execution latencies."
      />

      <div className="mt-5 flex flex-wrap items-center gap-2">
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
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(
              e.target.value as "all" | "successful" | "failed"
            )
          }
          className="h-9 rounded border border-[#252B38] bg-[#10131B] px-3 text-xs text-[#F3F4F8]"
        >
          <option value="all">All Statuses</option>
          <option value="successful">Successful Only</option>
          <option value="failed">Failed / Errors</option>
        </select>

        <select
          aria-label="Filter by date range"
          value={dateRange}
          onChange={(e) =>
            setDateRange(e.target.value as "all" | "24h" | "7d" | "30d")
          }
          className="h-9 rounded border border-[#252B38] bg-[#10131B] px-3 text-xs text-[#F3F4F8]"
        >
          <option value="all">All Time</option>
          <option value="24h">Last 24 Hours</option>
          <option value="7d">Last 7 Days</option>
          <option value="30d">Last 30 Days</option>
        </select>
      </div>

      <div className="mt-5">
        {loading ? (
          <LoadingState label="Loading execution records..." />
        ) : (
          <DataTable
            data={filtered}
            columns={columns}
            rowKey={(r) => r.id}
            onRowClick={(r) => setSelected(r)}
            emptyState={
              <EmptyState
                icon={<History className="h-5 w-5" />}
                title="No execution records match"
                description="Run a program in the Playground or relax your filters to inspect previous runs."
                action={
                  <Link href="/playground">
                    <SecondaryButton
                      size="sm"
                      leftIcon={<Terminal className="h-3.5 w-3.5" />}
                    >
                      Open Playground
                    </SecondaryButton>
                  </Link>
                }
              />
            }
          />
        )}
      </div>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `Execution ${selected.id}` : "Execution Details"}
        description={
          selected
            ? `${selected.projectName ?? "Scratchpad"} · ${formatTimestamp(
                selected.createdAt
              )}`
            : undefined
        }
        maxWidth="max-w-2xl"
        footer={
          selected && (
            <>
              {selected.projectId && (
                <Link href={`/playground?project=${selected.projectId}`}>
                  <SecondaryButton size="sm">Open Project</SecondaryButton>
                </Link>
              )}
              <SecondaryButton size="sm" onClick={() => setSelected(null)}>
                Close
              </SecondaryButton>
            </>
          )
        }
      >
        {selected && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <LanguageBadge language={selected.language} showVersion />
              <StatusIndicator status={selected.status} />
              <span className="font-mono text-xs text-[#929AAA]">
                Exit: {selected.exitCode ?? "—"}
              </span>
              <span className="font-mono text-xs text-[#929AAA]">
                Duration: {formatDurationMs(selected.executionTimeMs)}
              </span>
            </div>

            {selected.stdout && (
              <div>
                <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-[#929AAA]">
                  Standard Output (stdout)
                </p>
                <pre className="max-h-44 overflow-auto rounded border border-[#252B38] bg-[#090B10] p-3 font-mono text-xs text-[#F3F4F8]">
                  {selected.stdout}
                </pre>
              </div>
            )}

            {selected.stderr && (
              <div>
                <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-[#F16B76]">
                  Standard Error / Compiler Output (stderr)
                </p>
                <pre className="max-h-44 overflow-auto rounded border border-[#F16B76]/30 bg-[#F16B76]/10 p-3 font-mono text-xs text-[#F16B76]">
                  {selected.stderr}
                </pre>
              </div>
            )}

            <div>
              <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-[#929AAA]">
                Submitted Source
              </p>
              <pre className="max-h-48 overflow-auto rounded border border-[#252B38] bg-[#0D1017] p-3 font-mono text-[11px] text-[#929AAA]">
                {selected.sourceCode}
              </pre>
            </div>
          </div>
        )}
      </Modal>
    </AppShell>
  );
}
