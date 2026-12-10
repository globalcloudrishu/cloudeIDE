"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { PrimaryButton } from "@/components/ui/Button";
import { authService } from "@/services/apiClient";

const schema = z.object({
  email: z.string().email("Enter a valid email address."),
});

type Values = z.infer<typeof schema>;

export default function ForgotPasswordPage() {
  const [sentMessage, setSentMessage] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: Values) => {
    setServerError(null);
    const res = await authService.requestPasswordReset(values.email);
    if (!res.ok) {
      setServerError(
        res.status === 0
          ? "Backend API unreachable. Start FastAPI on port 8000."
          : res.error
      );
      return;
    }
    setSentMessage(res.data.message);
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-[#090B10] px-4 py-12 text-[#F3F4F8]">
      <div className="mx-auto w-full max-w-sm">
        <div className="mb-8 flex justify-center">
          <Logo href="/" />
        </div>

        <div className="rounded-md border border-[#252B38] bg-[#10131B] p-6">
          <h1 className="text-lg font-semibold text-[#F3F4F8]">
            Reset your password
          </h1>
          <p className="mt-1 text-xs text-[#929AAA]">
            Enter the email linked to your CodeForge account.
          </p>

          {serverError && (
            <div className="mt-4 flex items-start gap-2 rounded border border-[#F16B76]/30 bg-[#F16B76]/10 p-3 text-xs text-[#F16B76]">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          {sentMessage ? (
            <div className="mt-5 rounded border border-[#35C98A]/30 bg-[#35C98A]/10 p-4 text-xs text-[#35C98A]">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <p className="font-medium">Reset instructions issued</p>
                  <p className="mt-1 text-[#F3F4F8]">{sentMessage}</p>
                </div>
              </div>
              <Link
                href="/reset-password"
                className="mt-3 inline-block font-medium text-[#8B7CFF] hover:underline"
              >
                Enter reset token →
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-xs font-medium text-[#F3F4F8]"
                >
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  {...register("email")}
                  placeholder="alex@codeforge.dev"
                  className="w-full rounded border border-[#252B38] bg-[#090B10] px-3 py-2 text-xs text-[#F3F4F8] focus:border-[#8B7CFF] focus:outline-none"
                />
                {errors.email && (
                  <p className="mt-1 text-[11px] text-[#F16B76]">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <PrimaryButton
                type="submit"
                loading={isSubmitting}
                className="w-full"
              >
                Send Reset Token
              </PrimaryButton>
            </form>
          )}

          <p className="mt-5 border-t border-[#252B38] pt-4 text-center text-xs text-[#929AAA]">
            <Link href="/login" className="text-[#8B7CFF] hover:underline">
              Back to Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
