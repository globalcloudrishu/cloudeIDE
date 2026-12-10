"use client";

import React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  size?: "sm" | "md" | "lg";
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const SIZE_CLASSES: Record<"sm" | "md" | "lg", string> = {
  sm: "h-8 px-3 text-xs gap-1.5",
  md: "h-9 px-3.5 text-sm gap-2",
  lg: "h-10 px-4 text-sm gap-2",
};

export const PrimaryButton = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      className,
      disabled,
      loading = false,
      size = "md",
      leftIcon,
      rightIcon,
      type = "button",
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        className={cn(
          "inline-flex items-center justify-center rounded font-medium transition-colors duration-150",
          "bg-[#8B7CFF] text-[#090B10] hover:bg-[#9C8FFF] active:bg-[#7A6AF0]",
          "disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer",
          SIZE_CLASSES[size],
          className
        )}
        {...props}
      >
        {loading ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" />
        ) : (
          leftIcon && <span className="shrink-0">{leftIcon}</span>
        )}
        <span>{children}</span>
        {!loading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
      </button>
    );
  }
);
PrimaryButton.displayName = "PrimaryButton";

export const SecondaryButton = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      className,
      disabled,
      loading = false,
      size = "md",
      leftIcon,
      rightIcon,
      type = "button",
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        className={cn(
          "inline-flex items-center justify-center rounded font-medium transition-colors duration-150",
          "bg-[#141923] text-[#F3F4F8] border border-[#252B38] hover:bg-[#1B2230] hover:border-[#343C4E]",
          "disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer",
          SIZE_CLASSES[size],
          className
        )}
        {...props}
      >
        {loading ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0 text-[#929AAA]" />
        ) : (
          leftIcon && <span className="shrink-0 text-[#929AAA]">{leftIcon}</span>
        )}
        <span>{children}</span>
        {!loading && rightIcon && (
          <span className="shrink-0 text-[#929AAA]">{rightIcon}</span>
        )}
      </button>
    );
  }
);
SecondaryButton.displayName = "SecondaryButton";

export interface IconButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  size?: "sm" | "md";
  variant?: "ghost" | "subtle" | "danger";
}

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      children,
      className,
      label,
      size = "md",
      variant = "subtle",
      type = "button",
      ...props
    },
    ref
  ) => {
    const sizeCls = size === "sm" ? "h-7 w-7" : "h-8 w-8";
    const variantCls =
      variant === "ghost"
        ? "text-[#929AAA] hover:text-[#F3F4F8] hover:bg-[#141923]"
        : variant === "danger"
          ? "text-[#929AAA] hover:text-[#F16B76] hover:bg-[#F16B76]/10 border border-transparent hover:border-[#F16B76]/30"
          : "text-[#929AAA] hover:text-[#F3F4F8] bg-[#141923] border border-[#252B38] hover:border-[#343C4E]";

    return (
      <button
        ref={ref}
        type={type}
        aria-label={label}
        title={label}
        className={cn(
          "inline-flex items-center justify-center rounded transition-colors duration-150 cursor-pointer",
          "disabled:opacity-40 disabled:cursor-not-allowed",
          sizeCls,
          variantCls,
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);
IconButton.displayName = "IconButton";
