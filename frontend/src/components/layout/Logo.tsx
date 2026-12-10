import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function CodeForgeMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("h-5 w-5 shrink-0", className)}
    >
      <rect
        x="1.5"
        y="1.5"
        width="21"
        height="21"
        rx="4"
        fill="#141923"
        stroke="#252B38"
        strokeWidth="1.5"
      />
      <path
        d="M9.5 8L6 12L9.5 16"
        stroke="#8B7CFF"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.5 8L18 12L14.5 16"
        stroke="#5B9DFF"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13 7L11 17"
        stroke="#F3F4F8"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Logo({
  href = "/",
  compact = false,
  className,
}: {
  href?: string;
  compact?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center gap-2.5 text-[#F3F4F8] transition-opacity hover:opacity-90",
        className
      )}
    >
      <CodeForgeMark />
      {!compact && (
        <span className="text-sm font-semibold tracking-[0.12em] text-[#F3F4F8]">
          CODEFORGE
        </span>
      )}
    </Link>
  );
}
