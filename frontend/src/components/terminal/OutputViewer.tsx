"use client";

import React from "react";
import { AlertTriangle, Terminal } from "lucide-react";
import { ExecutionRecord } from "@/types";
import { formatDurationMs, formatTimestamp } from "@/lib/utils";
import { StatusIndicator } from "@/components/ui/Badge";
import { getLanguageMeta } from "@/lib/languages";

export function OutputViewer({
  result,
  executionError,
  isRunning,
  mode,
}: {
  result: ExecutionRecord | null;
  executionError: string | null;
  isRunning: boolean;
  mode: "stdout" | "stderr" | "details";
}) {
  if (isRunning) {
    return (
      <div className="flex h-full flex-col justify-center gap-2 px-4 py-6 font-mono text-xs text-[#929AAA]">
        <div className="flex items-center gap-2 text-[#5B9DFF]">
          <span className="h-2 w-2 rounded-full bg-[#5B9DFF] animate-pulse" />
          <span>Provisioning isolated container and executing program...</span>
        </div>
        <p className="text-[11px] text-[#929AAA]/70">
          Enforcing non-root UID, network isolation, CPU/memory quotas, and timeout bounds.
        </p>
      </div>
    );
  }

  if (executionError && mode !== "details") {
    return (
      <div className="p-4">
        <div className="rounded border border-[#F16B76]/35 bg-[#F16B76]/10 p-3.5">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#F16B76]" />
            <div>
              <p className="text-xs font-semibold text-[#F16B76]">
                Remote Execution Unavailable
              </p>
              <p className="mt-1 font-mono text-xs leading-relaxed text-[#F3F4F8]">
                {executionError}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="flex h-full flex-col items-center justify-center px-4 py-8 text-center">
        <div className="mb-2.5 flex h-9 w-9 items-center justify-center rounded border border-[#252B38] bg-[#141923] text-[#929AAA]">
          <Terminal className="h-4 w-4" />
        </div>
        <p className="text-xs font-medium text-[#F3F4F8]">
          No execution output yet
        </p>
        <p className="mt-1 text-[11px] text-[#929AAA]">
          Press <kbd className="rounded border border-[#252B38] bg-[#141923] px-1.5 py-0.5 font-mono text-[10px] text-[#F3F4F8]">Ctrl/Cmd + Enter</kbd> or click Run to execute remotely.
        </p>
      </div>
    );
  }

  if (mode === "stdout") {
    return (
      <div className="h-full overflow-auto p-4 font-mono text-xs leading-relaxed">
        {result.stdout ? (
          <pre className="whitespace-pre-wrap break-words text-[#F3F4F8]">
            {result.stdout}
          </pre>
        ) : (
          <p className="text-[#929AAA] italic">
            Process produced no output on standard output (stdout).
          </p>
        )}
      </div>
    );
  }

  if (mode === "stderr") {
    return (
      <div className="h-full overflow-auto p-4 font-mono text-xs leading-relaxed">
        {result.stderr ? (
          <pre className="whitespace-pre-wrap break-words text-[#F16B76]">
            {result.stderr}
          </pre>
        ) : (
          <p className="text-[#929AAA]">
            No compiler diagnostics or standard error output.
          </p>
        )}
      </div>
    );
  }

  const meta = getLanguageMeta(result.language);

  return (
    <div className="h-full overflow-auto p-4">
      <dl className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
        <div className="rounded border border-[#252B38] bg-[#10131B] p-3">
          <dt className="text-[11px] text-[#929AAA]">Execution ID</dt>
          <dd className="mt-1 font-mono text-[#F3F4F8] truncate">{result.id}</dd>
        </div>
        <div className="rounded border border-[#252B38] bg-[#10131B] p-3">
          <dt className="text-[11px] text-[#929AAA]">Status</dt>
          <dd className="mt-1">
            <StatusIndicator status={result.status} />
          </dd>
        </div>
        <div className="rounded border border-[#252B38] bg-[#10131B] p-3">
          <dt className="text-[11px] text-[#929AAA]">Exit Code</dt>
          <dd
            className={`mt-1 font-mono font-semibold ${
              result.exitCode === 0 ? "text-[#35C98A]" : "text-[#F16B76]"
            }`}
          >
            {result.exitCode ?? "—"}
          </dd>
        </div>
        <div className="rounded border border-[#252B38] bg-[#10131B] p-3">
          <dt className="text-[11px] text-[#929AAA]">Duration</dt>
          <dd className="mt-1 font-mono text-[#F3F4F8]">
            {formatDurationMs(result.executionTimeMs)}
          </dd>
        </div>
        <div className="rounded border border-[#252B38] bg-[#10131B] p-3">
          <dt className="text-[11px] text-[#929AAA]">Runtime Image</dt>
          <dd className="mt-1 font-mono text-[#F3F4F8] truncate">
            {meta.dockerImage}
          </dd>
        </div>
        <div className="rounded border border-[#252B38] bg-[#10131B] p-3">
          <dt className="text-[11px] text-[#929AAA]">Executed At</dt>
          <dd className="mt-1 font-mono text-[11px] text-[#F3F4F8]">
            {formatTimestamp(result.createdAt)}
          </dd>
        </div>
      </dl>
    </div>
  );
}
