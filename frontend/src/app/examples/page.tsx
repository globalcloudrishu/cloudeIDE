"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Library, Terminal } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/ui/PageHeader";
import { PrimaryButton } from "@/components/ui/Button";
import { LanguageBadge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/Feedback";
import { EXAMPLE_PROGRAMS } from "@/services/mockData";
import { ExampleProgram, LanguageId } from "@/types";
import { LANGUAGE_LIST } from "@/lib/languages";
import { cn } from "@/lib/utils";

const CATEGORIES: Array<ExampleProgram["category"] | "All"> = [
  "All",
  "Beginner Programs",
  "Data Structures",
  "Algorithms",
  "Mathematics",
  "String Operations",
  "File Handling",
  "Object-Oriented Programming",
];

export default function ExamplesPage() {
  const [selectedCategory, setSelectedCategory] = useState<
    ExampleProgram["category"] | "All"
  >("All");
  const [selectedLang, setSelectedLang] = useState<LanguageId | "all">("all");

  const filtered = useMemo(() => {
    return EXAMPLE_PROGRAMS.filter((ex) => {
      if (selectedCategory !== "All" && ex.category !== selectedCategory) {
        return false;
      }
      if (selectedLang !== "all" && ex.language !== selectedLang) return false;
      return true;
    });
  }, [selectedCategory, selectedLang]);

  return (
    <AppShell>
      <PageHeader
        title="Explore Examples"
        description="Curated, ready-to-run programs across core algorithms, data structures, and language idioms."
      />

      <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={cn(
                  "rounded px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                  active
                    ? "bg-[#8B7CFF] text-[#090B10]"
                    : "border border-[#252B38] bg-[#10131B] text-[#929AAA] hover:text-[#F3F4F8]"
                )}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <select
          aria-label="Filter examples by language"
          value={selectedLang}
          onChange={(e) =>
            setSelectedLang(e.target.value as LanguageId | "all")
          }
          className="h-9 rounded border border-[#252B38] bg-[#10131B] px-3 text-xs text-[#F3F4F8] shrink-0"
        >
          <option value="all">All Languages</option>
          {LANGUAGE_LIST.map((l) => (
            <option key={l.id} value={l.id}>
              {l.name}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-6">
        {filtered.length === 0 ? (
          <EmptyState
            icon={<Library className="h-5 w-5" />}
            title="No examples match this filter"
            description="Select another category or show all languages."
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {filtered.map((ex) => (
              <div
                key={ex.id}
                className="flex flex-col justify-between rounded-md border border-[#252B38] bg-[#10131B] p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[#8B7CFF]">
                        {ex.category} · {ex.difficulty}
                      </span>
                      <h2 className="mt-1 text-base font-semibold text-[#F3F4F8]">
                        {ex.title}
                      </h2>
                    </div>
                    <LanguageBadge language={ex.language} showVersion />
                  </div>

                  <p className="mt-2 text-xs leading-relaxed text-[#929AAA]">
                    {ex.description}
                  </p>

                  <pre className="mt-4 max-h-52 overflow-auto rounded border border-[#252B38] bg-[#0D1017] p-3 font-mono text-[11px] leading-relaxed text-[#F3F4F8]">
                    {ex.sourceCode}
                  </pre>

                  <div className="mt-3 rounded border border-[#252B38] bg-[#090B10] p-3">
                    <div className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#929AAA]">
                      <Terminal className="h-3 w-3 text-[#35C98A]" />
                      <span>Expected Output</span>
                    </div>
                    <pre className="whitespace-pre-wrap font-mono text-[11px] text-[#35C98A]">
                      {ex.expectedOutput}
                    </pre>
                  </div>
                </div>

                <div className="mt-4 flex justify-end border-t border-[#252B38] pt-3">
                  <Link href={`/playground?example=${ex.id}`}>
                    <PrimaryButton
                      size="sm"
                      rightIcon={<ArrowUpRight className="h-3.5 w-3.5" />}
                    >
                      Open in Playground
                    </PrimaryButton>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
