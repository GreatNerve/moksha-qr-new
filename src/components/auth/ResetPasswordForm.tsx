"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import React from "react";
import { ResetPasswordInput, ResetPasswordSchema } from "@/schemas/auth.schema";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

const ResetPasswordForm = () => {
  const params = useSearchParams();
  const tokenFromUrl = params.get("token") || "";

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
    setValue,
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(ResetPasswordSchema),
    defaultValues: { password: "", email: "", token: tokenFromUrl },
    mode: "onBlur",
  });

  React.useEffect(() => {
    if (tokenFromUrl) setValue("token", tokenFromUrl);
  }, [tokenFromUrl, setValue]);

  const [serverError, setServerError] = React.useState<string | null>(null);
  const [serverMessage, setServerMessage] = React.useState<string | null>(null);
  const [done, setDone] = React.useState(false);

  const onSubmit = async (values: ResetPasswordInput) => {
    setServerError(null);
    setServerMessage(null);

    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: values.token,
          password: values.password,
          email: values.email,
        }),
      });

      const resp = await res.json();

      if (!res.ok || !resp.success) {
        if (resp.message.search("token")) {
          setError("token", { type: "server", message: resp.message });
        }
        setServerError(resp.message);
        return;
      }

      setServerMessage(resp.message ?? "Your password has been reset.");
      setDone(true);
    } catch (error) {
      setServerError("Network error. Please try again.");
    }
  };

  if (!tokenFromUrl) {
    return (
      <section className="w-full relative z-0 min-h-screen flex items-center justify-center py-10 pt-24">
        <Image
          src="/login/bg.png"
          alt="background image"
          fill
          priority
          sizes="100vw"
          className="absolute inset-0 -z-10 object-cover"
        />
        <div
          className="bg-[#00000073] w-120 pt-6 pb-6 px-10"
        >
          <h1 className="text-[#BE2D77] text-[20px] text-center font-microgramma mb-3">
            The link is missing a token. Please request a new reset link.
          </h1>
          <div className="mt-4 text-center">
            <Link
              href="/forgot-password"
              className="underline text-white font-microgramma text-[18px]"
            >
              Request new link
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="w-full relative z-0 min-h-screen flex items-center justify-center py-10 pt-24">
        <Image
          src="/login/bg.png"
          alt="background image"
          fill
          priority
          sizes="100vw"
          className="absolute inset-0 -z-10 object-cover"
        />

        <div
          className="bg-[#00000073] w-120 min-h-75 pt-4 pb-8 px-10"
          style={{
            border: "1.5px solid",
            borderImage:
              "linear-gradient(180deg, #08697B 48.48%, #BE2D77 100%) 1",
            borderRadius: "20px",
          }}
        >
          <form onSubmit={handleSubmit(onSubmit)}>
            <h1 className="text-[#BE2D77] text-[36px] text-center font-microgramma mb-3">
              Reset Password
            </h1>

            <input type="hidden" {...register("token")} />

            <div className="flex flex-col gap-1.5 mt-4">
              <label htmlFor="email" className="text-white font-microgramma text-sm">
                Email
              </label>
              <input
                type="email"
                id="email"
                {...register("email")}
                placeholder="Enter your email..."
                className="bg-white rounded-[9px] h-11.25 px-3 text-base font-poppins"
              />
              {errors.email?.message && (
                <p className="text-xs text-red-600 font-microgramma">
                  {errors.email.message}
                </p>
              )}
            </div>
            <div className="flex flex-col gap-1.5 mt-4">
              <label htmlFor="password" className="text-white font-microgramma text-sm">
                Password
              </label>
              <input
                type="password"
                id="password"
                {...register("password")}
                placeholder="Enter your password..."
                className="bg-white rounded-[9px] h-11.25 px-3 text-base font-poppins"
              />
              {errors.password?.message && (
                <p className="text-xs text-red-600 font-microgramma">
                  {errors.password.message}
                </p>
              )}
            </div>

            {errors.token?.message && (
              <div className="rounded-md border border-red-200 bg-red-50 p-2 text-sm text-red-700 mt-3">
                {errors.token.message}
              </div>
            )}
            {serverError && (
              <div className="rounded-md border border-red-200 bg-red-50 p-2 text-sm text-red-700 mt-3">
                {serverError}
              </div>
            )}
            {serverMessage && (
              <div className="rounded-md border border-green-200 bg-green-50 p-2 text-sm text-green-700 mt-3">
                {serverMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-[#BE2D77] text-white font-bold text-[22px] font-poppins uppercase w-full h-13.75 rounded-[9px] mt-5"
            >
              {isSubmitting ? "Updating..." : "Update password"}
            </button>
          </form>

          {done ? (
            <p className="font-poppins text-white text-[15px] font-bold text-center mt-6">
              You can now{" "}
              <a
                href="/login"
                onClick={async (e) => {
                  e.preventDefault();
                  window.location.href = "/login";
                }}
                className="text-[#08697B] underline px-1"
              >
                login
              </a>
              with your new password.
            </p>
          ) : (
            <p className="font-poppins text-white text-[15px] font-bold text-center mt-6">
              Remember your password?{" "}
              <Link
                href="/login"
                className="text-[#08697B] uppercase underline px-1"
              >
                Back to login
              </Link>
            </p>
          )}
        </div>
      </section>
    </>
  );
};

export default ResetPasswordForm;