"use client";

import { mapAuthError } from "@/app/(public)/(auth)/admin/login/errorMap";
import { LoginInput, LoginSchema } from "@/schemas/auth.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn } from "next-auth/react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import React from "react";
import { useForm } from "react-hook-form";
import "./LoginForm.css";

const EMBERS = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  left: `${8 + i * 6.5}%`,
  bottom: `${4 + (i % 5) * 7}%`,
  color: i % 3 === 0 ? "#675033" : i % 3 === 1 ? "#FDF8CD" : "#466269",
  dur: `${3.2 + (i % 5) * 0.8}s`,
  delay: `${(i * 0.6) % 4}s`,
  size: i % 4 === 0 ? 3 : 2,
}));

const LoginForm = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";
  const errorParam = searchParams.get("error");

  const [serverError, setServerError] = React.useState<string | null>(null);
  const [serverMessage, setServerMessage] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (errorParam) {
      setServerError(mapAuthError(errorParam));
    }
  }, [errorParam]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<LoginInput>({
    resolver: zodResolver(LoginSchema),
    defaultValues: { email: "", password: "" },
    mode: "onBlur",
  });

  const onSubmit = async (values: LoginInput) => {
    setServerError(null);
    setServerMessage(null);

    const res = await signIn("credentials", {
      email: values.email,
      password: values.password,
      redirect: false,
      callbackUrl,
    });

    if (res?.error) {
      const friendly = mapAuthError(res.error);
      if (res.error === "CredentialsSignin") {
        setError("email", { type: "server", message: " " });
        setError("password", { type: "server", message: "Invalid credentials" });
      }
      setServerError(friendly);
      return;
    }

    if (res?.ok) {
      router.push(callbackUrl);
      return;
    }

    setServerError("Sign-in failed. Please try again.");
  };

  return (
    <section
      style={{
        fontFamily: "var(--font-rumble-brave), serif",
        position: "relative",
        display: "flex",
        minHeight: "100vh",
        width: "100%",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        padding: "40px 0",
        background: "#110b06",
      }}
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: `
            radial-gradient(ellipse 75% 50% at 50% 0%, rgba(103,80,51,0.15) 0%, transparent 58%),
            radial-gradient(ellipse 55% 40% at 50% 100%, rgba(51,28,29,0.22) 0%, transparent 55%),
            radial-gradient(ellipse 100% 90% at 50% 50%, #110b06 50%, #0c0804 100%)
          `,
        }}
      />

      <div
        className="pointer-events-none absolute inset-0"
        style={{
          opacity: 0.038,
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          backgroundSize: "180px 180px",
        }}
      />

      {EMBERS.map((e) => (
        <span
          key={e.id}
          className="ember-float"
          style={{
            position: "absolute",
            pointerEvents: "none",
            borderRadius: "9999px",
            left: e.left,
            bottom: e.bottom,
            width: e.size,
            height: e.size,
            background: e.color,
            animationDuration: e.dur,
            animationDelay: e.delay,
          }}
        />
      ))}

      <div
        className="login-card-anim"
        style={{
          position: "relative",
          zIndex: 10,
          width: "100%",
          maxWidth: 480,
          padding: "0 20px",
        }}
      >
        <div
          style={{
            position: "relative",
            padding: "1px",
            background:
              "linear-gradient(145deg, rgba(103,80,51,0.75) 0%, rgba(253,248,205,0.12) 35%, rgba(70,98,105,0.35) 65%, rgba(103,80,51,0.65) 100%)",
            clipPath:
              "polygon(0 0, calc(100% - 20px) 0, 100% 20px, 100% 100%, 20px 100%, 0 calc(100% - 20px))",
          }}
        >
          <div
            style={{
              position: "relative",
              padding: "32px 40px 40px",
              background:
                "linear-gradient(155deg, #1e1108 0%, #160d07 55%, #120c06 100%)",
              clipPath:
                "polygon(0 0, calc(100% - 20px) 0, 100% 20px, 100% 100%, 20px 100%, 0 calc(100% - 20px))",
            }}
          >
            <span
              style={{
                pointerEvents: "none",
                position: "absolute",
                left: 0,
                top: 0,
                height: 40,
                width: 40,
                background:
                  "linear-gradient(135deg, rgba(103,80,51,0.55) 0%, transparent 65%)",
              }}
            />
            <span
              style={{
                pointerEvents: "none",
                position: "absolute",
                bottom: 0,
                right: 0,
                height: 40,
                width: 40,
                background:
                  "linear-gradient(315deg, rgba(70,98,105,0.45) 0%, transparent 65%)",
              }}
            />

            <div style={{ marginBottom: 4, display: "flex", justifyContent: "center" }}>
              <Image
                src="/moksha_logo_hero.png"
                alt="Moksha 2026"
                width={1469}
                height={651}
                style={{
                  width: 208,
                  height: "auto",
                  objectFit: "contain",
                  opacity: 0.95,
                  filter:
                    "drop-shadow(0 0 22px rgba(103,80,51,0.45)) drop-shadow(0 2px 8px rgba(0,0,0,0.6))",
                }}
                priority
              />
            </div>

            <div
              style={{
                marginBottom: 28,
                display: "flex",
                alignItems: "center",
                gap: 12,
              }}
            >
              <div
                style={{
                  height: 1,
                  flex: 1,
                  background:
                    "linear-gradient(90deg, transparent, rgba(103,80,51,0.55), rgba(253,248,205,0.15), rgba(103,80,51,0.55), transparent)",
                }}
              />
              <div
                style={{
                  height: 7,
                  width: 7,
                  flexShrink: 0,
                  transform: "rotate(45deg)",
                  background: "linear-gradient(135deg, #675033, #FDF8CD)",
                }}
              />
              <div
                style={{
                  height: 1,
                  flex: 1,
                  background:
                    "linear-gradient(90deg, transparent, rgba(103,80,51,0.55), rgba(253,248,205,0.15), rgba(103,80,51,0.55), transparent)",
                }}
              />
            </div>

            <form onSubmit={handleSubmit(onSubmit)}>
              {serverError && (
                <div
                  style={{
                    marginBottom: 20,
                    padding: "10px 16px",
                    fontSize: 9.5,
                    letterSpacing: "0.15em",
                    textTransform: "uppercase",
                    background: "rgba(51,28,29,0.3)",
                    border: "1px solid rgba(51,28,29,0.45)",
                    borderLeft: "3px solid #331C1D",
                    color: "#c47a82",
                  }}
                >
                  {serverError}
                </div>
              )}

              {serverMessage && (
                <div
                  style={{
                    marginBottom: 20,
                    padding: "10px 16px",
                    fontSize: 9.5,
                    letterSpacing: "0.15em",
                    textTransform: "uppercase",
                    background: "rgba(35,47,47,0.3)",
                    border: "1px solid rgba(70,98,105,0.4)",
                    borderLeft: "3px solid #466269",
                    color: "#7ab8bf",
                  }}
                >
                  {serverMessage}
                </div>
              )}

              <div style={{ marginBottom: 20 }}>
                <label
                  htmlFor="email"
                  style={{
                    display: "block",
                    marginBottom: 8,
                    fontSize: 10,
                    letterSpacing: "0.28em",
                    textTransform: "uppercase",
                    color: "rgba(253,248,205,0.45)",
                  }}
                >
                  Email Address
                </label>
                <input
                  type="email"
                  id="email"
                  {...register("email")}
                  placeholder="your@email.com"
                  className="login-input"
                  style={{
                    display: "block",
                    width: "100%",
                    padding: "12px 16px",
                    fontSize: 14,
                    fontFamily: "inherit",
                    borderRadius: 3,
                    border: "1px solid rgba(103,80,51,0.3)",
                    background: "rgba(253,248,205,0.04)",
                    color: "#FDF8CD",
                    transition: "all 0.2s",
                    boxSizing: "border-box",
                  }}
                />
                {errors.email?.message && errors.email.message.trim() && (
                  <p
                    style={{
                      marginTop: 6,
                      fontSize: 9,
                      letterSpacing: "0.18em",
                      textTransform: "uppercase",
                      color: "#c47a82",
                    }}
                  >
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div style={{ marginBottom: 4 }}>
                <label
                  htmlFor="password"
                  style={{
                    display: "block",
                    marginBottom: 8,
                    fontSize: 10,
                    letterSpacing: "0.28em",
                    textTransform: "uppercase",
                    color: "rgba(253,248,205,0.45)",
                  }}
                >
                  Password
                </label>
                <input
                  type="password"
                  id="password"
                  {...register("password")}
                  placeholder="••••••••••••"
                  className="login-input"
                  style={{
                    display: "block",
                    width: "100%",
                    padding: "12px 16px",
                    fontSize: 14,
                    fontFamily: "inherit",
                    borderRadius: 3,
                    border: "1px solid rgba(103,80,51,0.3)",
                    background: "rgba(253,248,205,0.04)",
                    color: "#FDF8CD",
                    transition: "all 0.2s",
                    boxSizing: "border-box",
                  }}
                />
                {errors.password?.message && (
                  <p
                    style={{
                      marginTop: 6,
                      fontSize: 9,
                      letterSpacing: "0.18em",
                      textTransform: "uppercase",
                      color: "#c47a82",
                    }}
                  >
                    {errors.password.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="sign-btn"
                style={{
                  position: "relative",
                  marginTop: 32,
                  width: "100%",
                  overflow: "hidden",
                  padding: "15px 0",
                  fontSize: 13,
                  letterSpacing: "0.3em",
                  textTransform: "uppercase",
                  color: "#fff",
                  border: "none",
                  cursor: isSubmitting ? "not-allowed" : "pointer",
                  opacity: isSubmitting ? 0.5 : 1,
                  transition: "all 0.2s",
                  background:
                    "linear-gradient(135deg, #331C1D 0%, #675033 50%, #466269 100%)",
                  clipPath:
                    "polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 14px 100%, 0 calc(100% - 14px))",
                }}
              >
                <span className="shimmer" style={{ position: "absolute", inset: 0, pointerEvents: "none" }} />
                <span style={{ position: "relative", zIndex: 10 }}>
                  {isSubmitting ? "Entering..." : "Sign In"}
                </span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LoginForm;