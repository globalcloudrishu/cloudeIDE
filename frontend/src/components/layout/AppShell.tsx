"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, Menu, Terminal, User as UserIcon } from "lucide-react";
import { Sidebar } from "./Sidebar";
import { Logo } from "./Logo";
import { PrimaryButton } from "@/components/ui/Button";
import { authService, getStoredUser } from "@/services/apiClient";
import { User } from "@/types";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const router = useRouter();

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      setUser(getStoredUser());
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  const handleLogout = () => {
    authService.logout();
    setUser(null);
    router.push("/login");
  };

  return (
    <div className="flex min-h-screen bg-[#090B10] text-[#F3F4F8]">
      <Sidebar
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center justify-between border-b border-[#252B38] bg-[#0D1017] px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation sidebar"
              className="inline-flex h-8 w-8 items-center justify-center rounded border border-[#252B38] bg-[#141923] text-[#929AAA] hover:text-[#F3F4F8] lg:hidden cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="lg:hidden">
              <Logo href="/" />
            </div>
            <span className="hidden text-xs text-[#929AAA] lg:inline">
              Write. Run. Build. Repeat.
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/playground">
              <PrimaryButton
                size="sm"
                leftIcon={<Terminal className="h-3.5 w-3.5" />}
              >
                New Playground
              </PrimaryButton>
            </Link>

            {user ? (
              <div className="flex items-center gap-2 rounded border border-[#252B38] bg-[#141923] px-2.5 py-1">
                <UserIcon className="h-3.5 w-3.5 text-[#8B7CFF]" />
                <span className="hidden text-xs font-medium text-[#F3F4F8] sm:inline">
                  {user.name}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Sign out"
                  aria-label="Sign out"
                  className="ml-1 text-[#929AAA] hover:text-[#F16B76] cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="rounded border border-[#252B38] bg-[#141923] px-3 py-1.5 text-xs font-medium text-[#F3F4F8] hover:border-[#343C4E]"
              >
                Sign In
              </Link>
            )}
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
