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

const registerSchema = z
  .object({
    name: z.string().min(2, "Name must be at least 2 characters."),
    email: z.string().email("Enter a valid email address."),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .regex(/[A-Z]/, "Include at least one uppercase letter.")
      .regex(/[0-9]/, "Include at least one number."),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const { notify } = useToast();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    const res = await authService.register(
      values.name,
      values.email,
      values.password
    );
    if (!res.ok) {
      setServerError(
        res.status === 0
          ? "Registration service is offline. Start the FastAPI backend on port 8000."
          : res.error
      );
      return;
    }

    notify({
      variant: "success",
      title: "Account created",
      description: "Your CodeForge workspace is ready.",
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
            Create your account
          </h1>
          <p className="mt-1 text-xs text-[#929AAA]">
            Write. Run. Build. Repeat.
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
                htmlFor="name"
                className="mb-1.5 block text-xs font-medium text-[#F3F4F8]"
              >
                Full Name
              </label>
              <input
                id="name"
                type="text"
                placeholder="Alex Mercer"
                {...register("name")}
                className="w-full rounded border border-[#252B38] bg-[#090B10] px-3 py-2 text-xs text-[#F3F4F8] focus:border-[#8B7CFF] focus:outline-none"
              />
              {errors.name && (
                <p className="mt-1 text-[11px] text-[#F16B76]">
                  {errors.name.message}
                </p>
              )}
            </div>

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
                placeholder="alex@codeforge.dev"
                {...register("email")}
                className="w-full rounded border border-[#252B38] bg-[#090B10] px-3 py-2 text-xs text-[#F3F4F8] focus:border-[#8B7CFF] focus:outline-none"
              />
              {errors.email && (
                <p className="mt-1 text-[11px] text-[#F16B76]">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-xs font-medium text-[#F3F4F8]"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                placeholder="Min 8 chars, 1 uppercase, 1 digit"
                {...register("password")}
                className="w-full rounded border border-[#252B38] bg-[#090B10] px-3 py-2 text-xs text-[#F3F4F8] focus:border-[#8B7CFF] focus:outline-none"
              />
              {errors.password && (
                <p className="mt-1 text-[11px] text-[#F16B76]">
                  {errors.password.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-1.5 block text-xs font-medium text-[#F3F4F8]"
              >
                Confirm Password
              </label>
              <input
                id="confirmPassword"
                type="password"
                placeholder="Repeat password"
                {...register("confirmPassword")}
                className="w-full rounded border border-[#252B38] bg-[#090B10] px-3 py-2 text-xs text-[#F3F4F8] focus:border-[#8B7CFF] focus:outline-none"
              />
              {errors.confirmPassword && (
                <p className="mt-1 text-[11px] text-[#F16B76]">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            <PrimaryButton
              type="submit"
              loading={isSubmitting}
              className="w-full"
              rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
            >
              Create Account
            </PrimaryButton>
          </form>

          <p className="mt-5 border-t border-[#252B38] pt-4 text-center text-xs text-[#929AAA]">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-medium text-[#8B7CFF] hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
