"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertCircle } from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { PrimaryButton } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Feedback";
import { authService } from "@/services/apiClient";

const schema = z.object({
  token: z.string().min(6, "Enter the password reset token."),
  newPassword: z.string().min(8, "New password must be at least 8 characters."),
});

type Values = z.infer<typeof schema>;

export default function ResetPasswordPage() {
  const router = useRouter();
  const { notify } = useToast();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: Values) => {
    setServerError(null);
    const res = await authService.resetPassword(
      values.token,
      values.newPassword
    );
    if (!res.ok) {
      setServerError(
        res.status === 0
          ? "Backend API unreachable. Start FastAPI on port 8000."
          : res.error
      );
      return;
    }
    notify({
      variant: "success",
      title: "Password updated",
      description: "You can now sign in with your new password.",
    });
    router.push("/login");
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-[#090B10] px-4 py-12 text-[#F3F4F8]">
      <div className="mx-auto w-full max-w-sm">
        <div className="mb-8 flex justify-center">
          <Logo href="/" />
        </div>

        <div className="rounded-md border border-[#252B38] bg-[#10131B] p-6">
          <h1 className="text-lg font-semibold text-[#F3F4F8]">
            Set new password
          </h1>
          <p className="mt-1 text-xs text-[#929AAA]">
            Provide your reset token and choose a strong password.
          </p>

          {serverError && (
            <div className="mt-4 flex items-start gap-2 rounded border border-[#F16B76]/30 bg-[#F16B76]/10 p-3 text-xs text-[#F16B76]">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#F3F4F8]">
                Reset Token
              </label>
              <input
                type="text"
                {...register("token")}
                className="w-full rounded border border-[#252B38] bg-[#090B10] px-3 py-2 font-mono text-xs text-[#F3F4F8] focus:border-[#8B7CFF] focus:outline-none"
              />
              {errors.token && (
                <p className="mt-1 text-[11px] text-[#F16B76]">
                  {errors.token.message}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#F3F4F8]">
                New Password
              </label>
              <input
                type="password"
                {...register("newPassword")}
                className="w-full rounded border border-[#252B38] bg-[#090B10] px-3 py-2 text-xs text-[#F3F4F8] focus:border-[#8B7CFF] focus:outline-none"
              />
              {errors.newPassword && (
                <p className="mt-1 text-[11px] text-[#F16B76]">
                  {errors.newPassword.message}
                </p>
              )}
            </div>

            <PrimaryButton
              type="submit"
              loading={isSubmitting}
              className="w-full"
            >
              Update Password
            </PrimaryButton>
          </form>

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
