"use client";

import React from "react";
import { getLanguageMeta } from "@/lib/languages";
import { cn, getStatusLabel } from "@/lib/utils";
import { ExecutionStatus, LanguageId } from "@/types";

export function LanguageBadge({
  language,
  showVersion = false,
  className,
}: {
  language: LanguageId;
  showVersion?: boolean;
  className?: string;
}) {
  const meta = getLanguageMeta(language);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded border border-[#252B38] bg-[#10131B] px-2 py-0.5 text-xs font-medium text-[#F3F4F8]",
        className
      )}
    >
      <span
        className="h-1.5 w-1.5 rounded-full shrink-0"
        style={{ backgroundColor: meta.accentColor }}
      />
      <span className="font-mono text-[11px]">{meta.name}</span>
      {showVersion && (
        <span className="text-[11px] text-[#929AAA] font-normal">
          {meta.version}
        </span>
      )}
    </span>
  );
}

export function StatusIndicator({
  status,
  label,
  className,
}: {
  status: ExecutionStatus | "online" | "degraded" | "offline";
  label?: string;
  className?: string;
}) {
  let dotClass = "bg-[#929AAA]";
  let textClass = "text-[#929AAA]";
  let borderClass = "border-[#252B38] bg-[#10131B]";
  let defaultLabel = "";

  switch (status) {
    case "completed":
    case "online":
      dotClass = "bg-[#35C98A]";
      textClass = "text-[#35C98A]";
      borderClass = "border-[#35C98A]/25 bg-[#35C98A]/10";
      defaultLabel = status === "online" ? "Operational" : getStatusLabel(status);
      break;
    case "running":
    case "queued":
      dotClass = "bg-[#5B9DFF] animate-pulse";
      textClass = "text-[#5B9DFF]";
      borderClass = "border-[#5B9DFF]/25 bg-[#5B9DFF]/10";
      defaultLabel = getStatusLabel(status);
      break;
    case "timeout":
    case "degraded":
      dotClass = "bg-[#E9B45D]";
      textClass = "text-[#E9B45D]";
      borderClass = "border-[#E9B45D]/25 bg-[#E9B45D]/10";
      defaultLabel = status === "degraded" ? "Degraded" : getStatusLabel(status);
      break;
    case "failed":
    case "compile_error":
    case "offline":
      dotClass = "bg-[#F16B76]";
      textClass = "text-[#F16B76]";
      borderClass = "border-[#F16B76]/25 bg-[#F16B76]/10";
      defaultLabel = status === "offline" ? "Offline" : getStatusLabel(status);
      break;
  }

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-xs font-medium",
        borderClass,
        textClass,
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", dotClass)} />
      <span>{label ?? defaultLabel}</span>
    </span>
  );
}
