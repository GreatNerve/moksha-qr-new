"use client";

import { CheckCircle, Loader2, ShieldX } from "lucide-react";
import { signIn } from "next-auth/react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";

type Stage = "loading" | "error" | "success";

function QrLoginContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const rawToken = searchParams.get("token");
  const attempted = useRef(false);
  const [stage, setStage] = useState<Stage>("loading");
  const [errorMsg, setErrorMsg] = useState("Invalid or expired QR code");

  useEffect(() => {
    if (!rawToken || attempted.current) return;
    attempted.current = true;

    signIn("credentials-qr", { token: rawToken, redirect: false })
      .then((res) => {
        if (res?.ok) {
          setStage("success");
          router.replace("/scanner");
        } else {
          setErrorMsg(
            res?.error === "CredentialsSignin"
              ? "This QR code is invalid or your account does not have scanner access."
              : res?.error === "AccessDenied"
              ? "Your account is blocked or does not have scanner access."
              : "Sign in failed. Please try again."
          );
          setStage("error");
        }
      })
      .catch(() => {
        setErrorMsg("Network error. Please check your connection and try again.");
        setStage("error");
      });
  }, [rawToken, router]);

  if (!rawToken) {
    return <ErrorScreen message="No token found in QR code." />;
  }

  if (stage === "error") {
    return <ErrorScreen message={errorMsg} />;
  }

  if (stage === "success") {
    return (
      <Screen>
        <CheckCircle
          className="mx-auto mb-3"
          style={{ color: "#22c55e", width: 40, height: 40 }}
          strokeWidth={1.5}
        />
        <p className="font-semibold text-base" style={{ color: "#FDF8CD" }}>
          Signed in successfully
        </p>
        <p className="text-sm mt-1" style={{ color: "rgba(253,248,205,0.45)" }}>
          Redirecting to scanner...
        </p>
      </Screen>
    );
  }

  return (
    <Screen>
      <Loader2
        className="mx-auto mb-3 animate-spin"
        style={{ color: "rgba(253,248,205,0.5)", width: 36, height: 36 }}
        strokeWidth={1.5}
      />
      <p className="font-semibold text-base" style={{ color: "#FDF8CD" }}>
        Signing you in
      </p>
      <p className="text-sm mt-1" style={{ color: "rgba(253,248,205,0.4)" }}>
        Please wait
      </p>
    </Screen>
  );
}

function Screen({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="relative flex min-h-screen flex-col items-center justify-center gap-6 px-4"
      style={{ background: "#110b06" }}
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(ellipse 75% 50% at 50% 0%, rgba(103,80,51,0.15) 0%, transparent 58%)" }}
      />
      <Image
        src="/moksha_logo_hero.png"
        alt="Moksha 2026"
        width={1469}
        height={651}
        className="relative z-10 w-40 object-contain opacity-90"
        style={{ filter: "drop-shadow(0 0 24px rgba(103,80,51,0.5))" }}
        priority
      />
      <div
        className="relative z-10 w-full max-w-sm p-8 text-center"
        style={{
          background: "linear-gradient(155deg, #1e1108 0%, #160d07 55%, #120c06 100%)",
          border: "1px solid rgba(103,80,51,0.4)",
          borderRadius: 4,
        }}
      >
        {children}
      </div>
    </div>
  );
}

function ErrorScreen({ message }: { message: string }) {
  return (
    <Screen>
      <ShieldX
        className="mx-auto mb-3"
        style={{ color: "#c47a82", width: 40, height: 40 }}
        strokeWidth={1.5}
      />
      <p className="font-semibold text-base" style={{ color: "#c47a82" }}>
        Access Denied
      </p>
      <p className="text-sm mt-2 leading-relaxed" style={{ color: "rgba(253,248,205,0.45)" }}>
        {message}
      </p>
      <a
        href="/admin/login"
        className="inline-block mt-5 text-xs tracking-widest uppercase py-2.5 px-6"
        style={{
          background: "linear-gradient(135deg, #331C1D 0%, #675033 50%, #466269 100%)",
          color: "#FDF8CD",
          textDecoration: "none",
          clipPath: "polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px))",
        }}
      >
        Go to Login
      </a>
    </Screen>
  );
}

export default function QrLoginPage() {
  return (
    <Suspense>
      <QrLoginContent />
    </Suspense>
  );
}