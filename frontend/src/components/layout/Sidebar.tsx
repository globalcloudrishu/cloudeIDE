"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Code2,
  FolderGit2,
  History,
  LayoutDashboard,
  Library,
  Settings,
  ShieldAlert,
  Terminal,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo";

export interface SidebarLink {
  href: string;
  label: string;
  icon: React.ReactNode;
}

const PRIMARY_ITEMS: SidebarLink[] = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: <LayoutDashboard className="h-4 w-4" />,
  },
  {
    href: "/playground",
    label: "Playground",
    icon: <Terminal className="h-4 w-4" />,
  },
  {
    href: "/projects",
    label: "My Projects",
    icon: <FolderGit2 className="h-4 w-4" />,
  },
  {
    href: "/snippets",
    label: "Code Snippets",
    icon: <Code2 className="h-4 w-4" />,
  },
  {
    href: "/history",
    label: "Execution History",
    icon: <History className="h-4 w-4" />,
  },
  {
    href: "/examples",
    label: "Explore Examples",
    icon: <Library className="h-4 w-4" />,
  },
];

const SECONDARY_ITEMS: SidebarLink[] = [
  {
    href: "/docs",
    label: "Documentation",
    icon: <BookOpen className="h-4 w-4" />,
  },
  {
    href: "/settings",
    label: "Settings",
    icon: <Settings className="h-4 w-4" />,
  },
  {
    href: "/admin",
    label: "Admin",
    icon: <ShieldAlert className="h-4 w-4" />,
  },
];

export function Sidebar({
  mobileOpen,
  onCloseMobile,
}: {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}) {
  const pathname = usePathname();

  const renderLinks = (items: SidebarLink[]) =>
    items.map((item) => {
      const active =
        pathname === item.href ||
        (item.href !== "/" && pathname.startsWith(item.href + "/"));
      return (
        <Link
          key={item.href}
          href={item.href}
          onClick={onCloseMobile}
          className={cn(
            "flex items-center gap-2.5 rounded px-2.5 py-2 text-xs font-medium transition-colors",
            active
              ? "bg-[#141923] text-[#F3F4F8] border border-[#252B38]"
              : "text-[#929AAA] hover:bg-[#141923]/60 hover:text-[#F3F4F8] border border-transparent"
          )}
        >
          <span className={active ? "text-[#8B7CFF]" : "text-[#929AAA]"}>
            {item.icon}
          </span>
          <span>{item.label}</span>
        </Link>
      );
    });

  const content = (
    <div className="flex h-full flex-col justify-between bg-[#0D1017] border-r border-[#252B38] w-60">
      <div>
        <div className="flex h-14 items-center justify-between border-b border-[#252B38] px-4">
          <Logo href="/" />
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close sidebar"
              className="rounded p-1 text-[#929AAA] hover:text-[#F3F4F8] lg:hidden cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="px-3 py-4">
          <p className="mb-2 px-2.5 text-[10px] font-semibold uppercase tracking-wider text-[#929AAA]/70">
            Workspace
          </p>
          <nav className="space-y-0.5">{renderLinks(PRIMARY_ITEMS)}</nav>

          <p className="mb-2 mt-6 px-2.5 text-[10px] font-semibold uppercase tracking-wider text-[#929AAA]/70">
            System
          </p>
          <nav className="space-y-0.5">{renderLinks(SECONDARY_ITEMS)}</nav>
        </div>
      </div>

      <div className="border-t border-[#252B38] p-3">
        <div className="rounded border border-[#252B38] bg-[#10131B] px-3 py-2.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-medium text-[#F3F4F8]">Sandbox Engine</span>
            <span className="font-mono text-[10px] text-[#8B7CFF]">v1.0</span>
          </div>
          <p className="mt-1 text-[11px] text-[#929AAA]">
            Isolated Docker containers
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0">{content}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#090B10]/80"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full">{content}</div>
        </div>
      )}
    </>
  );
}
