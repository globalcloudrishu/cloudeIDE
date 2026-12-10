"use client";

import React, { useEffect, useRef, useState } from "react";
import { ChevronDown, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { PrimaryButton, SecondaryButton } from "./Button";

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  maxWidth = "max-w-lg",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidth?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#090B10]/80 p-4 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={cn(
          "w-full rounded-md border border-[#252B38] bg-[#10131B] shadow-2xl",
          maxWidth
        )}
      >
        <div className="flex items-start justify-between border-b border-[#252B38] px-5 py-4">
          <div>
            <h2
              id="modal-title"
              className="text-sm font-semibold text-[#F3F4F8]"
            >
              {title}
            </h2>
            {description && (
              <p className="mt-1 text-xs text-[#929AAA]">{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded p-1 text-[#929AAA] hover:bg-[#141923] hover:text-[#F3F4F8] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="px-5 py-4">{children}</div>
        {footer && (
          <div className="flex items-center justify-end gap-2 border-t border-[#252B38] bg-[#0D1017] px-5 py-3 rounded-b-md">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export function ConfirmationDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  destructive = false,
  loading = false,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  loading?: boolean;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      maxWidth="max-w-md"
      footer={
        <>
          <SecondaryButton size="sm" onClick={onClose} disabled={loading}>
            {cancelLabel}
          </SecondaryButton>
          {destructive ? (
            <button
              type="button"
              disabled={loading}
              onClick={onConfirm}
              className="inline-flex h-8 items-center justify-center rounded bg-[#F16B76] px-3 text-xs font-medium text-[#090B10] transition-colors hover:bg-[#F5858E] disabled:opacity-50 cursor-pointer"
            >
              {confirmLabel}
            </button>
          ) : (
            <PrimaryButton size="sm" onClick={onConfirm} loading={loading}>
              {confirmLabel}
            </PrimaryButton>
          )}
        </>
      }
    >
      <p className="text-xs leading-relaxed text-[#929AAA]">{message}</p>
    </Modal>
  );
}

export interface DropdownOption<T extends string> {
  value: T;
  label: string;
  meta?: string;
}

export function Dropdown<T extends string>({
  value,
  options,
  onChange,
  label,
  className,
  disabled = false,
}: {
  value: T;
  options: DropdownOption<T>[];
  onChange: (value: T) => void;
  label?: string;
  className?: string;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selected = options.find((opt) => opt.value === value) ?? options[0];

  return (
    <div ref={containerRef} className={cn("relative inline-block", className)}>
      <button
        type="button"
        disabled={disabled}
        aria-label={label ?? "Select option"}
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="flex h-8 w-full items-center justify-between gap-2 rounded border border-[#252B38] bg-[#141923] px-2.5 text-xs font-medium text-[#F3F4F8] transition-colors hover:border-[#343C4E] disabled:opacity-50 cursor-pointer"
      >
        <span className="truncate">{selected?.label}</span>
        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#929AAA]" />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute left-0 z-40 mt-1 min-w-[180px] w-full rounded border border-[#252B38] bg-[#141923] py-1 shadow-xl"
        >
          {options.map((option) => {
            const active = option.value === value;
            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full items-center justify-between px-3 py-1.5 text-left text-xs transition-colors cursor-pointer",
                  active
                    ? "bg-[#8B7CFF]/15 text-[#F3F4F8]"
                    : "text-[#929AAA] hover:bg-[#1B2230] hover:text-[#F3F4F8]"
                )}
              >
                <span>{option.label}</span>
                {option.meta && (
                  <span className="font-mono text-[10px] text-[#929AAA]">
                    {option.meta}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function Tooltip({
  content,
  children,
  side = "top",
}: {
  content: string;
  children: React.ReactNode;
  side?: "top" | "bottom";
}) {
  return (
    <span className="group relative inline-flex">
      {children}
      <span
        role="tooltip"
        className={cn(
          "pointer-events-none absolute left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded border border-[#252B38] bg-[#141923] px-2 py-1 text-[11px] font-medium text-[#F3F4F8] opacity-0 transition-opacity duration-150 group-hover:opacity-100",
          side === "top" ? "bottom-full mb-1.5" : "top-full mt-1.5"
        )}
      >
        {content}
      </span>
    </span>
  );
}
