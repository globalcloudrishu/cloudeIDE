"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import { AlertCircle, CheckCircle2, Info, Loader2, X } from "lucide-react";
import { cn } from "@/lib/utils";

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-md border border-dashed border-[#252B38] bg-[#10131B]/60 px-6 py-12 text-center",
        className
      )}
    >
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded border border-[#252B38] bg-[#141923] text-[#929AAA]">
        {icon}
      </div>
      <h3 className="text-sm font-medium text-[#F3F4F8]">{title}</h3>
      <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#929AAA]">
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function LoadingState({
  label = "Loading...",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-center gap-2.5 py-12 text-xs text-[#929AAA]",
        className
      )}
    >
      <Loader2 className="h-4 w-4 animate-spin text-[#8B7CFF]" />
      <span>{label}</span>
    </div>
  );
}

type ToastVariant = "success" | "error" | "info" | "warning";

interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  notify: (toast: Omit<ToastItem, "id">) => void;
}

const ToastContext = createContext<ToastContextValue>({
  notify: () => undefined,
});

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const notify = useCallback(
    (toast: Omit<ToastItem, "id">) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      setTimeout(() => {
        dismiss(id);
      }, 4200);
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ notify }}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
      >
        {toasts.map((item) => (
          <ToastNotification
            key={item.id}
            toast={item}
            onClose={() => dismiss(item.id)}
          />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function ToastNotification({
  toast,
  onClose,
}: {
  toast: ToastItem;
  onClose: () => void;
}) {
  const icon =
    toast.variant === "success" ? (
      <CheckCircle2 className="h-4 w-4 text-[#35C98A]" />
    ) : toast.variant === "error" ? (
      <AlertCircle className="h-4 w-4 text-[#F16B76]" />
    ) : toast.variant === "warning" ? (
      <AlertCircle className="h-4 w-4 text-[#E9B45D]" />
    ) : (
      <Info className="h-4 w-4 text-[#5B9DFF]" />
    );

  return (
    <div
      role="status"
      className="pointer-events-auto flex items-start gap-3 rounded-md border border-[#252B38] bg-[#141923] p-3 text-left shadow-lg"
    >
      <div className="mt-0.5 shrink-0">{icon}</div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-[#F3F4F8]">{toast.title}</p>
        {toast.description && (
          <p className="mt-0.5 text-xs text-[#929AAA]">{toast.description}</p>
        )}
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Dismiss notification"
        className="text-[#929AAA] hover:text-[#F3F4F8] cursor-pointer"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
