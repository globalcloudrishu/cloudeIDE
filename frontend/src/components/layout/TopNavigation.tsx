"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { Logo } from "./Logo";
import { PrimaryButton } from "@/components/ui/Button";

const NAV_LINKS = [
  { href: "/playground", label: "Playground" },
  { href: "/#features", label: "Features" },
  { href: "/#languages", label: "Languages" },
  { href: "/docs", label: "Documentation" },
  { href: "/#pricing", label: "Pricing" },
];

export function TopNavigation() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#252B38] bg-[#090B10]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-8">
          <Logo href="/" />
          <nav
            aria-label="Primary"
            className="hidden items-center gap-6 md:flex"
          >
            {NAV_LINKS.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="text-xs font-medium text-[#929AAA] transition-colors hover:text-[#F3F4F8]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/login"
            className="px-3 py-1.5 text-xs font-medium text-[#929AAA] transition-colors hover:text-[#F3F4F8]"
          >
            Sign In
          </Link>
          <Link href="/playground">
            <PrimaryButton size="sm">Start Coding</PrimaryButton>
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          className="inline-flex h-8 w-8 items-center justify-center rounded border border-[#252B38] bg-[#10131B] text-[#929AAA] hover:text-[#F3F4F8] md:hidden cursor-pointer"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#252B38] bg-[#0D1017] px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-3">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="text-sm font-medium text-[#929AAA] hover:text-[#F3F4F8]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="mt-4 flex items-center gap-3 border-t border-[#252B38] pt-4">
            <Link
              href="/login"
              onClick={() => setMobileOpen(false)}
              className="flex-1 rounded border border-[#252B38] bg-[#141923] py-2 text-center text-xs font-medium text-[#F3F4F8]"
            >
              Sign In
            </Link>
            <Link
              href="/playground"
              onClick={() => setMobileOpen(false)}
              className="flex-1"
            >
              <PrimaryButton size="sm" className="w-full">
                Start Coding
              </PrimaryButton>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
