"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertCircle, ArrowRight } from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { PrimaryButton } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Feedback";
import { authService } from "@/services/apiClient";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { notify } = useToast();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    const res = await authService.login(values.email, values.password);
    if (!res.ok) {
      setServerError(
        res.status === 0
          ? "Authentication service is offline. Start the FastAPI backend on port 8000."
          : res.error
      );
      return;
    }

    notify({
      variant: "success",
      title: "Signed in",
      description: `Welcome back, ${res.data.user.name}.`,
    });
    router.push("/dashboard");
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-[#090B10] px-4 py-12 text-[#F3F4F8]">
      <div className="mx-auto w-full max-w-sm">
        <div className="mb-8 flex justify-center">
          <Logo href="/" />
        </div>

        <div className="rounded-md border border-[#252B38] bg-[#10131B] p-6">
          <h1 className="text-lg font-semibold text-[#F3F4F8]">
            Sign in to CodeForge
          </h1>
          <p className="mt-1 text-xs text-[#929AAA]">
            Access your saved projects, snippets, and execution logs.
          </p>

          {serverError && (
            <div className="mt-4 flex items-start gap-2 rounded border border-[#F16B76]/30 bg-[#F16B76]/10 p-3 text-xs text-[#F16B76]">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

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
                autoComplete="email"
                placeholder="developer@company.com"
                {...register("email")}
                className="w-full rounded border border-[#252B38] bg-[#090B10] px-3 py-2 text-xs text-[#F3F4F8] placeholder:text-[#929AAA]/50 focus:border-[#8B7CFF] focus:outline-none"
              />
              {errors.email && (
                <p className="mt-1 text-[11px] text-[#F16B76]">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="text-xs font-medium text-[#F3F4F8]"
                >
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-[11px] text-[#8B7CFF] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                {...register("password")}
                className="w-full rounded border border-[#252B38] bg-[#090B10] px-3 py-2 text-xs text-[#F3F4F8] placeholder:text-[#929AAA]/50 focus:border-[#8B7CFF] focus:outline-none"
              />
              {errors.password && (
                <p className="mt-1 text-[11px] text-[#F16B76]">
                  {errors.password.message}
                </p>
              )}
            </div>

            <PrimaryButton
              type="submit"
              loading={isSubmitting}
              className="w-full"
              rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
            >
              Sign In
            </PrimaryButton>
          </form>

          <p className="mt-5 border-t border-[#252B38] pt-4 text-center text-xs text-[#929AAA]">
            New to CodeForge?{" "}
            <Link
              href="/register"
              className="font-medium text-[#8B7CFF] hover:underline"
            >
              Create an account
            </Link>
          </p>
        </div>

        <p className="mt-4 text-center text-[11px] text-[#929AAA]">
          Or continue directly to the{" "}
          <Link href="/playground" className="text-[#F3F4F8] hover:underline">
            Compiler Playground
          </Link>
        </p>
      </div>
    </div>
  );
}
