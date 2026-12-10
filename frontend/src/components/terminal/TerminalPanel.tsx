"use client";

import React, { useState } from "react";
import {
  Check,
  Copy,
  Eraser,
  PanelBottom,
  PanelRight,
  TerminalSquare,
} from "lucide-react";
import { ExecutionRecord } from "@/types";
import { cn, formatDurationMs } from "@/lib/utils";
import { StatusIndicator } from "@/components/ui/Badge";
import { IconButton } from "@/components/ui/Button";
import { OutputViewer } from "./OutputViewer";

export type TerminalTab = "output" | "input" | "errors" | "details";

export function TerminalPanel({
  result,
  executionError,
  isRunning,
  stdin,
  onStdinChange,
  onClear,
  layout,
  onToggleLayout,
}: {
  result: ExecutionRecord | null;
  executionError: string | null;
  isRunning: boolean;
  stdin: string;
  onStdinChange: (val: string) => void;
  onClear: () => void;
  layout: "bottom" | "right";
  onToggleLayout: () => void;
}) {
  const [activeTab, setActiveTab] = useState<TerminalTab>("output");
  const [copied, setCopied] = useState(false);

  const hasErrors = Boolean(result?.stderr?.trim()) || Boolean(executionError);

  const handleCopy = async () => {
    const text =
      activeTab === "errors"
        ? result?.stderr || executionError || ""
        : result?.stdout || "";
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const tabs: Array<{ id: TerminalTab; label: string; badge?: boolean }> = [
    { id: "output", label: "Output" },
    { id: "input", label: "Input" },
    { id: "errors", label: "Errors", badge: hasErrors },
    { id: "details", label: "Execution Details" },
  ];

  return (
    <div className="flex h-full flex-col bg-[#090B10]">
      {/* Terminal Header */}
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-[#252B38] bg-[#10131B] px-3">
        <div className="flex items-center gap-1 overflow-x-auto">
          <TerminalSquare className="mr-1.5 h-3.5 w-3.5 shrink-0 text-[#929AAA]" />
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex items-center gap-1.5 whitespace-nowrap rounded px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer",
                  active
                    ? "bg-[#141923] text-[#F3F4F8] border border-[#252B38]"
                    : "text-[#929AAA] hover:text-[#F3F4F8] border border-transparent"
                )}
              >
                <span>{tab.label}</span>
                {tab.badge && (
                  <span className="h-1.5 w-1.5 rounded-full bg-[#F16B76]" />
                )}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0 pl-2">
          {result && !isRunning && (
            <div className="hidden items-center gap-2 sm:flex">
              <StatusIndicator status={result.status} />
              <span className="font-mono text-[11px] text-[#929AAA]">
                {formatDurationMs(result.executionTimeMs)}
              </span>
            </div>
          )}

          <IconButton
            label="Copy output"
            size="sm"
            variant="ghost"
            onClick={handleCopy}
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-[#35C98A]" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
          </IconButton>

          <IconButton
            label="Clear output"
            size="sm"
            variant="ghost"
            onClick={onClear}
          >
            <Eraser className="h-3.5 w-3.5" />
          </IconButton>

          <IconButton
            label={
              layout === "bottom"
                ? "Dock output to right"
                : "Dock output to bottom"
            }
            size="sm"
            variant="ghost"
            onClick={onToggleLayout}
            className="hidden md:inline-flex"
          >
            {layout === "bottom" ? (
              <PanelRight className="h-3.5 w-3.5" />
            ) : (
              <PanelBottom className="h-3.5 w-3.5" />
            )}
          </IconButton>
        </div>
      </div>

      {/* Terminal Body */}
      <div className="min-h-0 flex-1 overflow-hidden">
        {activeTab === "input" ? (
          <div className="flex h-full flex-col p-3">
            <label
              htmlFor="stdin-input"
              className="mb-1.5 flex items-center justify-between text-[11px] font-medium text-[#929AAA]"
            >
              <span>Standard Input (STDIN)</span>
              <span className="font-mono text-[10px]">
                Passed via pipe to container process
              </span>
            </label>
            <textarea
              id="stdin-input"
              value={stdin}
              onChange={(e) => onStdinChange(e.target.value)}
              placeholder="Enter program input lines here before clicking Run..."
              spellCheck={false}
              className="min-h-0 flex-1 resize-none rounded border border-[#252B38] bg-[#0D1017] p-3 font-mono text-xs text-[#F3F4F8] placeholder:text-[#929AAA]/50 focus:border-[#8B7CFF] focus:outline-none"
            />
          </div>
        ) : (
          <OutputViewer
            result={result}
            executionError={executionError}
            isRunning={isRunning}
            mode={
              activeTab === "errors"
                ? "stderr"
                : activeTab === "details"
                  ? "details"
                  : "stdout"
            }
          />
        )}
      </div>
    </div>
  );
}
