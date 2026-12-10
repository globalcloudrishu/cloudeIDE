"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Play, Terminal } from "lucide-react";
import { LanguageId } from "@/types";
import { cn } from "@/lib/utils";

interface PreviewSnippet {
  id: LanguageId;
  filename: string;
  runtime: string;
  accent: string;
  lines: Array<{ num: number; tokens: Array<{ text: string; cls: string }> }>;
  output: string[];
  durationMs: number;
}

const PREVIEW_SNIPPETS: PreviewSnippet[] = [
  {
    id: "python",
    filename: "rate_limiter.py",
    runtime: "python:3.12-slim",
    accent: "#5B9DFF",
    durationMs: 38,
    lines: [
      {
        num: 1,
        tokens: [
          { text: "from ", cls: "text-[#8B7CFF]" },
          { text: "dataclasses ", cls: "text-[#F3F4F8]" },
          { text: "import ", cls: "text-[#8B7CFF]" },
          { text: "dataclass", cls: "text-[#5B9DFF]" },
        ],
      },
      { num: 2, tokens: [{ text: "", cls: "" }] },
      {
        num: 3,
        tokens: [{ text: "@dataclass(frozen=True)", cls: "text-[#E9B45D]" }],
      },
      {
        num: 4,
        tokens: [
          { text: "class ", cls: "text-[#8B7CFF]" },
          { text: "Quota", cls: "text-[#35C98A]" },
          { text: ":", cls: "text-[#929AAA]" },
        ],
      },
      {
        num: 5,
        tokens: [
          { text: "    limit", cls: "text-[#F3F4F8]" },
          { text: ": ", cls: "text-[#929AAA]" },
          { text: "int", cls: "text-[#5B9DFF]" },
          { text: " = ", cls: "text-[#929AAA]" },
          { text: "100", cls: "text-[#E9B45D]" },
        ],
      },
      {
        num: 6,
        tokens: [
          { text: "    window_sec", cls: "text-[#F3F4F8]" },
          { text: ": ", cls: "text-[#929AAA]" },
          { text: "int", cls: "text-[#5B9DFF]" },
          { text: " = ", cls: "text-[#929AAA]" },
          { text: "60", cls: "text-[#E9B45D]" },
        ],
      },
      { num: 7, tokens: [{ text: "", cls: "" }] },
      {
        num: 8,
        tokens: [
          { text: "def ", cls: "text-[#8B7CFF]" },
          { text: "evaluate", cls: "text-[#5B9DFF]" },
          { text: "(used: ", cls: "text-[#F3F4F8]" },
          { text: "int", cls: "text-[#5B9DFF]" },
          { text: ", q: ", cls: "text-[#F3F4F8]" },
          { text: "Quota", cls: "text-[#35C98A]" },
          { text: ") -> ", cls: "text-[#929AAA]" },
          { text: "str", cls: "text-[#5B9DFF]" },
          { text: ":", cls: "text-[#929AAA]" },
        ],
      },
      {
        num: 9,
        tokens: [
          { text: "    rem = max(", cls: "text-[#F3F4F8]" },
          { text: "0", cls: "text-[#E9B45D]" },
          { text: ", q.limit - used)", cls: "text-[#F3F4F8]" },
        ],
      },
      {
        num: 10,
        tokens: [
          { text: "    return ", cls: "text-[#8B7CFF]" },
          { text: 'f"ALLOWED remaining={rem}/{q.limit}"', cls: "text-[#35C98A]" },
        ],
      },
      { num: 11, tokens: [{ text: "", cls: "" }] },
      {
        num: 12,
        tokens: [
          { text: "print", cls: "text-[#5B9DFF]" },
          { text: "(evaluate(", cls: "text-[#F3F4F8]" },
          { text: "24", cls: "text-[#E9B45D]" },
          { text: ", Quota()))", cls: "text-[#F3F4F8]" },
        ],
      },
    ],
    output: [
      "ALLOWED remaining=76/100",
      "Process exited with code 0 (38 ms)",
    ],
  },
  {
    id: "cpp",
    filename: "matrix_norm.cpp",
    runtime: "g++ 13 (-O2 -std=c++20)",
    accent: "#8B7CFF",
    durationMs: 142,
    lines: [
      {
        num: 1,
        tokens: [
          { text: "#include ", cls: "text-[#8B7CFF]" },
          { text: "<iostream>", cls: "text-[#35C98A]" },
        ],
      },
      {
        num: 2,
        tokens: [
          { text: "#include ", cls: "text-[#8B7CFF]" },
          { text: "<vector>", cls: "text-[#35C98A]" },
        ],
      },
      { num: 3, tokens: [{ text: "", cls: "" }] },
      {
        num: 4,
        tokens: [
          { text: "int ", cls: "text-[#5B9DFF]" },
          { text: "main", cls: "text-[#F3F4F8]" },
          { text: "() {", cls: "text-[#929AAA]" },
        ],
      },
      {
        num: 5,
        tokens: [
          { text: "    std::vector<", cls: "text-[#F3F4F8]" },
          { text: "int", cls: "text-[#5B9DFF]" },
          { text: "> vals = {", cls: "text-[#F3F4F8]" },
          { text: "12, 24, 36, 48", cls: "text-[#E9B45D]" },
          { text: "};", cls: "text-[#929AAA]" },
        ],
      },
      {
        num: 6,
        tokens: [
          { text: "    int ", cls: "text-[#5B9DFF]" },
          { text: "total = ", cls: "text-[#F3F4F8]" },
          { text: "0", cls: "text-[#E9B45D]" },
          { text: ";", cls: "text-[#929AAA]" },
        ],
      },
      {
        num: 7,
        tokens: [
          { text: "    for ", cls: "text-[#8B7CFF]" },
          { text: "(int v : vals) total += v;", cls: "text-[#F3F4F8]" },
        ],
      },
      {
        num: 8,
        tokens: [
          { text: '    std::cout << "Checksum: " << total << "\\n";', cls: "text-[#35C98A]" },
        ],
      },
      {
        num: 9,
        tokens: [
          { text: "    return ", cls: "text-[#8B7CFF]" },
          { text: "0", cls: "text-[#E9B45D]" },
          { text: ";", cls: "text-[#929AAA]" },
        ],
      },
      { num: 10, tokens: [{ text: "}", cls: "text-[#929AAA]" }] },
    ],
    output: [
      "Compiled with g++ -O2 -std=c++20",
      "Checksum: 120",
      "Process exited with code 0 (142 ms)",
    ],
  },
  {
    id: "javascript",
    filename: "worker_pool.js",
    runtime: "node:20-alpine",
    accent: "#35C98A",
    durationMs: 29,
    lines: [
      {
        num: 1,
        tokens: [
          { text: "const ", cls: "text-[#8B7CFF]" },
          { text: "workers = [", cls: "text-[#F3F4F8]" },
          { text: '"w-01", "w-02", "w-03"', cls: "text-[#35C98A]" },
          { text: "];", cls: "text-[#929AAA]" },
        ],
      },
      {
        num: 2,
        tokens: [
          { text: "const ", cls: "text-[#8B7CFF]" },
          { text: "queueDepth = ", cls: "text-[#F3F4F8]" },
          { text: "0", cls: "text-[#E9B45D]" },
          { text: ";", cls: "text-[#929AAA]" },
        ],
      },
      { num: 3, tokens: [{ text: "", cls: "" }] },
      {
        num: 4,
        tokens: [
          { text: "console.", cls: "text-[#F3F4F8]" },
          { text: "log", cls: "text-[#5B9DFF]" },
          { text: "(JSON.", cls: "text-[#F3F4F8]" },
          { text: "stringify", cls: "text-[#5B9DFF]" },
          { text: "({", cls: "text-[#929AAA]" },
        ],
      },
      {
        num: 5,
        tokens: [
          { text: "  activeWorkers: workers.length,", cls: "text-[#F3F4F8]" },
        ],
      },
      {
        num: 6,
        tokens: [{ text: "  queueDepth,", cls: "text-[#F3F4F8]" }],
      },
      {
        num: 7,
        tokens: [
          { text: '  isolation: "non-root / net=none"', cls: "text-[#35C98A]" },
        ],
      },
      {
        num: 8,
        tokens: [{ text: "}, null, 2));", cls: "text-[#929AAA]" }],
      },
    ],
    output: [
      '{ "activeWorkers": 3, "queueDepth": 0, "isolation": "non-root / net=none" }',
      "Process exited with code 0 (29 ms)",
    ],
  },
];

export function HeroEditorPreview() {
  const [activeId, setActiveId] = useState<LanguageId>("python");
  const [hasSimulated, setHasSimulated] = useState(true);

  const snippet =
    PREVIEW_SNIPPETS.find((s) => s.id === activeId) ?? PREVIEW_SNIPPETS[0];

  return (
    <div className="overflow-hidden rounded-md border border-[#252B38] bg-[#0D1017]">
      {/* Window Header */}
      <div className="flex items-center justify-between border-b border-[#252B38] bg-[#10131B] px-3 py-2">
        <div className="flex items-center gap-1.5">
          {PREVIEW_SNIPPETS.map((tab) => {
            const active = tab.id === activeId;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveId(tab.id);
                  setHasSimulated(true);
                }}
                className={cn(
                  "flex items-center gap-1.5 rounded px-2.5 py-1 font-mono text-[11px] transition-colors cursor-pointer",
                  active
                    ? "bg-[#141923] text-[#F3F4F8] border border-[#252B38]"
                    : "text-[#929AAA] hover:text-[#F3F4F8] border border-transparent"
                )}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: tab.accent }}
                />
                <span>{tab.filename}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden font-mono text-[10px] text-[#929AAA] sm:inline">
            {snippet.runtime}
          </span>
          <button
            type="button"
            onClick={() => setHasSimulated(true)}
            className="inline-flex items-center gap-1 rounded bg-[#8B7CFF] px-2.5 py-1 text-[11px] font-medium text-[#090B10] transition-colors hover:bg-[#9C8FFF] cursor-pointer"
          >
            <Play className="h-3 w-3 fill-current" />
            <span>Preview</span>
          </button>
        </div>
      </div>

      {/* Code Area */}
      <div className="border-b border-[#252B38] bg-[#0D1017] px-2 py-3 font-mono text-[12px] leading-6 overflow-x-auto">
        {snippet.lines.map((line) => (
          <div key={line.num} className="flex min-w-max px-2 hover:bg-[#141923]/50">
            <span className="w-7 shrink-0 select-none pr-3 text-right text-[#929AAA]/45">
              {line.num}
            </span>
            <span className="whitespace-pre">
              {line.tokens.map((tok, i) => (
                <span key={i} className={tok.cls}>
                  {tok.text}
                </span>
              ))}
            </span>
          </div>
        ))}
      </div>

      {/* Simulated Output Pane */}
      <div className="bg-[#090B10] px-4 py-3">
        <div className="mb-2 flex items-center justify-between text-[11px]">
          <div className="flex items-center gap-1.5 text-[#929AAA]">
            <Terminal className="h-3.5 w-3.5 text-[#5B9DFF]" />
            <span className="font-medium text-[#F3F4F8]">Simulated Output</span>
            <span className="rounded border border-[#252B38] bg-[#141923] px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-[#929AAA]">
              Preview
            </span>
          </div>
          <Link
            href={`/playground?lang=${snippet.id}`}
            className="inline-flex items-center gap-1 font-medium text-[#8B7CFF] hover:text-[#9C8FFF]"
          >
            <span>Run live</span>
            <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>

        {hasSimulated && (
          <div className="space-y-1 font-mono text-xs">
            {snippet.output.map((row, idx) => (
              <div
                key={idx}
                className={
                  idx === snippet.output.length - 1
                    ? "text-[#35C98A]"
                    : "text-[#F3F4F8]"
                }
              >
                {row}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
