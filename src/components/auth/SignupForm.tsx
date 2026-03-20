"use client";

import { signIn } from "next-auth/react";
import { RegisterInput, RegisterSchema } from "@/schemas/auth.schema";
import Image from "next/image";
import Link from "next/link";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSearchParams } from "next/navigation";

const SignUpForm = () => {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<RegisterInput>({
    resolver: zodResolver(RegisterSchema),
    defaultValues: { name: "", email: "", password: "" },
    mode: "onBlur",
  });
  const [serverError, setServerError] = useState<string | null>(null);
  const [serverMessage, setServerMessage] = useState<string | null>(null);

  const onSubmit = async (values: RegisterInput) => {
    setServerError(null);
    setServerMessage(null);

    const payload = {
      name: values.name?.trim(),
      email: values.email,
      password: values.password,
    };

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const resp = await res.json();

      if (!res.ok || !resp.success) {
        if (resp.code === "USER_EXISTS") {
          setError("email", {
            type: "server",
            message: "An account with this email already exists",
          });
        } else {
          setServerError(resp.message || "Registration failed");
        }
        return;
      }

      setServerMessage(resp.message ?? "Registration successful!");

      // For auto-login
      const signInResult = await signIn("credentials", {
        email: payload.email,
        password: payload.password,
        redirect: false,
        redirectTo: callbackUrl,
      });

      if (signInResult?.ok) {
        window.location.href = signInResult.url || "/";
        return;
      } else if (signInResult?.error) {
        setServerMessage(
          "Account created. Please verify your email before logging in."
        );
        window.location.href = callbackUrl;
      }
    } catch (error) {
      setServerError("Network error. Please try again.");
    }
  };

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
        >
          <form onSubmit={handleSubmit(onSubmit)}>
            <h1 className="text-[#BE2D77] text-[48px] text-center font-microgramma">
              SIGN-UP
            </h1>
            <p className="text-white font-poppins text-[14px] uppercase text-center mb-6">
              PLEASE FILL the FORM TO CREATE AN ACCOUNT
            </p>

            <div className="flex flex-col gap-1.5 mt-4">
              <label htmlFor="name" className="text-white font-microgramma text-sm">
                Name
              </label>
              <input
                type="text"
                id="name"
                {...register("name")}
                placeholder="Enter your name..."
                className="bg-white rounded-[9px] h-11.25 px-3 text-base font-poppins"
                autoComplete="name"
              />
            </div>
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
                autoComplete="email"
              />
            </div>
            <div className="flex flex-col gap-1.5 mt-4">
              <label htmlFor="password" className="text-white font-microgramma text-sm">
                Password
              </label>
              <input
                type="password"
                id="password"
                {...register("password")}
                placeholder="********"
                className="bg-white rounded-[9px] h-11.25 px-3 text-base font-poppins"
                autoComplete="new-password"
              />
              {errors.password?.message && (
                <p className="text-xs text-red-600 font-microgramma mt-0.5">
                  {errors.password.message}
                </p>
              )}
            </div>

            {serverError && (
              <div className="rounded-md border border-red-200 bg-red-50 p-2 text-sm text-red-700 font-microgramma mt-3">
                {serverError}
              </div>
            )}
            {serverMessage && (
              <div className="rounded-md border border-green-200 bg-green-50 p-2 text-sm text-green-700 font-microgramma mt-3">
                {serverMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-[#BE2D77] text-white font-bold text-[22px] font-poppins uppercase w-full h-13.75 rounded-[9px] mt-5"
            >
              {isSubmitting ? "Creating account..." : "Sign Up"}
            </button>
          </form>
          {/* <div className="flex items-center gap-2 mt-4">
            <div className="h-[1px] flex-1 bg-white opacity-50"></div>
            <span className="text-white font-poppins text-[13px] font-bold uppercase">
              Or
            </span>
            <div className="h-[1px] flex-1 bg-white opacity-50"></div>
          </div>
          <button
            className="bg-white text-black font-regular text-[18px] font-poppins uppercase w-full h-[55px] rounded-[9px] mt-4"
            onClick={() => signIn("google", { callbackUrl: "/" })}
            type="button"
          >
            <Image
              src="/login/google-icon.png"
              alt="google icon"
              width={24}
              height={24}
              className="inline-block mr-3 mb-1"
            />
            Continue with Google
          </button>

          <p className="font-poppins text-white text-[15px] font-bold text-center mt-6 uppercase">
            Already have an account?{" "}
            <Link
              href="/login"
              className="text-[#08697B] uppercase underline px-1"
            >
              LOG IN
            </Link>
          </p> */}
        </div>
      </section>
    </>
  );
};

export default SignUpForm;