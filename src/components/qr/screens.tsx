"use client";

import Image from "next/image";
import { CheckCircle, AlertCircle, Loader2, Camera } from "lucide-react";
import { PermissionGuide } from "./modals";
import type { PermissionState } from "@/hooks/useCamera";

function Logo({ size = 170 }: { size?: number }) {
  return (
    <div className="text-center mb-6">
      <Image
        src="/moksha_logo_hero.png"
        alt="Moksha 2026"
        width={1469}
        height={651}
        style={{ width: size, height: "auto", display: "inline-block", opacity: 0.9, filter: "drop-shadow(0 0 20px rgba(103,80,51,0.5))" }}
        priority
      />
    </div>
  );
}

function Wrapper({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center px-5 py-8" style={{ background: "#110b06" }}>
      <div className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(ellipse 75% 50% at 50% 0%, rgba(103,80,51,0.15) 0%, transparent 58%)" }} />
      <div className="relative z-10 w-full max-w-[360px]">{children}</div>
    </div>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded text-center px-6 py-7" style={{ background: "linear-gradient(155deg, #1e1108 0%, #160d07 55%, #120c06 100%)", border: "1px solid rgba(103,80,51,0.4)" }}>
      {children}
    </div>
  );
}

export function CheckingScreen() {
  return (
    <Wrapper>
      <Logo />
      <Card>
        <Loader2 className="w-8 h-8 mx-auto mb-3 animate-spin text-[#FDF8CD]/40" strokeWidth={1.5} />
        <p className="text-sm text-[#FDF8CD]/40 tracking-widest m-0">Verifying link...</p>
      </Card>
    </Wrapper>
  );
}

export function ErrorScreen({ message }: { message?: string }) {
  return (
    <Wrapper>
      <Logo />
      <Card>
        <AlertCircle className="w-9 h-9 mx-auto mb-3 text-[#c47a82]" strokeWidth={1.5} />
        <p className="font-bold text-[#c47a82] text-base mb-1.5 m-0">Invalid Link</p>
        <p className="text-sm text-[#FDF8CD]/50 leading-relaxed m-0">{message ?? "This link is invalid or has expired."}</p>
      </Card>
    </Wrapper>
  );
}

export function AlreadyDoneScreen({ name }: { name?: string }) {
  return (
    <Wrapper>
      <Logo />
      <Card>
        <CheckCircle className="w-10 h-10 mx-auto mb-3.5 text-green-500" strokeWidth={1.5} />
        <p className="font-bold text-[#FDF8CD] text-base mb-2 m-0">Already Submitted{name ? `, ${name}` : ""}</p>
        <p className="text-sm text-[#FDF8CD]/50 leading-relaxed m-0">Your photo has already been submitted. Check your email for your QR pass.</p>
      </Card>
    </Wrapper>
  );
}

export function DoneOverlay() {
  return (
    <div className="absolute inset-0 z-30 flex flex-col items-center justify-center px-6" style={{ background: "rgba(17,11,6,0.95)" }}>
      <div className="w-full max-w-[360px] rounded text-center px-6 py-8" style={{ background: "linear-gradient(155deg, #1e1108 0%, #160d07 55%, #120c06 100%)", border: "1px solid rgba(103,80,51,0.4)" }}>
        <CheckCircle className="w-11 h-11 mx-auto mb-4 text-green-500" strokeWidth={1.5} />
        <p className="font-bold text-[#FDF8CD] text-lg mb-2 m-0">Photo Uploaded!</p>
        <p className="text-sm text-[#FDF8CD]/50 leading-relaxed m-0">Your QR entry pass will be emailed to you shortly.</p>
      </div>
    </div>
  );
}

interface IdleViewProps {
  name?: string;
  permission: PermissionState;
  error: string | null;
  onOpenCamera: () => void;
}

export function IdleView({ name, permission, error, onOpenCamera }: IdleViewProps) {
  const showGuide = permission === "denied" || permission === "unavailable" || permission === "needs_https";

  return (
    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center px-6" style={{ paddingTop: 100, paddingBottom: 120 }}>
      <div className="w-full max-w-[360px] rounded text-center px-6 py-7" style={{ background: "linear-gradient(155deg, #1e1108 0%, #160d07 55%, #120c06 100%)", border: "1px solid rgba(103,80,51,0.4)" }}>
        <Camera className="w-9 h-9 mx-auto mb-3.5 text-[#675033]" strokeWidth={1.5} />
        {name && <p className="font-bold text-[#FDF8CD] text-lg mb-1.5 m-0">Hi, {name}</p>}
        <p className="text-sm text-[#FDF8CD]/50 leading-relaxed mb-6 m-0">
          Take a clear selfie to receive your Moksha 2026 entry QR pass.
        </p>
        <button
          onClick={onOpenCamera}
          className="w-full py-[15px] text-sm font-bold tracking-[0.12em] uppercase text-[#FDF8CD] flex items-center justify-center gap-2 border-none cursor-pointer"
          style={{
            background: "linear-gradient(135deg, #331C1D 0%, #675033 50%, #466269 100%)",
            clipPath: "polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 14px 100%, 0 calc(100% - 14px))",
          }}
        >
          <Camera className="w-4 h-4" strokeWidth={2} />
          Open Camera
        </button>
        {showGuide && <PermissionGuide state={permission} onRetry={onOpenCamera} />}
        {error && !showGuide && <p className="mt-3 text-xs text-[#c47a82] text-center">{error}</p>}
      </div>
    </div>
  );
}