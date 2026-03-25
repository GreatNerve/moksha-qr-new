"use client";

import { useState, useCallback, useRef, Suspense, useEffect } from "react";
import Image from "next/image";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useQrScanner } from "@/hooks/useQrScanner";
import { ScannerOverlay } from "@/components/qr/scanner-overlay";
import { ScannerDrawer } from "@/components/qr/scanner-drawer";
import { useScanQr } from "@/hooks/useScanQr";
import { hasPermission } from "@/lib/permissions";
import type { DrawerState } from "@/hooks/useQrScanner";
import { ScanQrCode, ShieldCheck, Wifi, AlertTriangle, Loader2, ShieldX } from "lucide-react";
import { isVipMode } from "@/constant/config";

const AUTO_CLOSE_SECONDS = 7;

function InstructionsScreen({
  needsHttps,
  cameraError,
}: {
  needsHttps: boolean;
  cameraError: string | null;
}) {
  const hasError = needsHttps || cameraError;

  return (
    <div className="flex flex-col items-center justify-center flex-1 px-8 gap-6 text-center">
      {hasError ? (
        <div
          className="w-full rounded-xl p-5 flex flex-col items-center gap-3"
          style={{ background: "rgba(51,28,29,0.6)", border: "1px solid rgba(196,122,130,0.3)" }}
        >
          <AlertTriangle className="w-8 h-8 text-[#e08a90]" />
          <p className="text-sm text-[#e08a90] leading-relaxed">
            {needsHttps
              ? "Camera requires a secure connection (HTTPS). Please open this page over HTTPS."
              : cameraError}
          </p>
        </div>
      ) : (
        <>
          <div
            className="w-24 h-24 rounded-full flex items-center justify-center"
            style={{
              background: "rgba(103,80,51,0.15)",
              border: "1px solid rgba(103,80,51,0.35)",
              boxShadow: "0 0 40px rgba(103,80,51,0.2)",
            }}
          >
            <ScanQrCode className="w-10 h-10 text-[#FDF8CD]/60" />
          </div>

          <div className="space-y-1">
            <p className="text-[#FDF8CD] font-semibold text-base">Ready to Scan</p>
            <p className="text-[#FDF8CD]/40 text-sm leading-relaxed">
              Tap <span className="text-[#FDF8CD]/70 font-medium">Start Scanner</span> below to
              activate your camera and begin scanning entry QR codes.
            </p>
          </div>

          <div className="w-full space-y-2.5 max-w-md">
            {[
              { icon: ShieldCheck, text: "Allow camera permission when prompted" },
              { icon: ScanQrCode, text: "Point camera at the attendee's QR code" },
              { icon: Wifi, text: "Result appears instantly on screen" },
            ].map(({ icon: Icon, text }, i) => (
              <div
                key={i}
                className="flex items-center gap-3 rounded-lg px-4 py-3 text-left"
                style={{
                  background: "rgba(103,80,51,0.1)",
                  border: "1px solid rgba(103,80,51,0.2)",
                }}
              >
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
                  style={{ background: "rgba(103,80,51,0.25)" }}
                >
                  <Icon className="w-3.5 h-3.5 text-[#FDF8CD]/60" />
                </div>
                <p className="text-xs text-[#FDF8CD]/55 leading-snug">{text}</p>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function AccessDeniedScreen({ reason }: { reason: "unauthenticated" | "unauthorized" }) {
  const router = useRouter();

  return (
    <div
      className="relative flex flex-col items-center justify-center"
      style={{ width: "100vw", height: "100dvh", background: "#110b06" }}
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(ellipse 75% 50% at 50% 0%, rgba(103,80,51,0.12) 0%, transparent 60%)" }}
      />

      <div className="relative z-10 flex flex-col items-center px-8 text-center gap-5 max-w-sm w-full">
        <Image
          src="/moksha_logo_hero.png"
          alt="Moksha 2026"
          width={1469}
          height={651}
          style={{ width: 140, height: "auto", opacity: 0.85, filter: "drop-shadow(0 0 16px rgba(103,80,51,0.5))" }}
          priority
        />

        <div
          className="w-full rounded p-5 flex flex-col items-center gap-3"
          style={{ background: "linear-gradient(155deg, #1e1108 0%, #160d07 100%)", border: "1px solid rgba(196,122,130,0.35)" }}
        >
          <ShieldX className="w-9 h-9 text-[#c47a82]" strokeWidth={1.5} />
          <p className="font-bold text-[#c47a82] text-base">
            {reason === "unauthenticated" ? "Login Required" : "Access Denied"}
          </p>
          <p className="text-sm text-[#FDF8CD]/50 leading-relaxed">
            {reason === "unauthenticated"
              ? "You need to log in to access the QR scanner."
              : "Your account does not have permission to use the QR scanner. Contact an administrator."}
          </p>
        </div>

        {reason === "unauthenticated" && (
          <button
            onClick={() => router.push(`/admin/login?error=SessionRequired&callbackUrl=/scanner`)}
            className="w-full py-4 text-sm font-bold tracking-widest uppercase text-[#FDF8CD] border-none cursor-pointer"
            style={{
              background: "linear-gradient(135deg, #331C1D 0%, #675033 50%, #466269 100%)",
              clipPath: "polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 14px 100%, 0 calc(100% - 14px))",
            }}
          >
            Go to Login
          </button>
        )}
      </div>
    </div>
  );
}

function ScannerContent() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const processingRef = useRef(false);
  const lastTokenRef = useRef<string>("");
  const autoCloseRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  const [flash, setFlash] = useState<"green" | "red" | null>(null);
  const [drawerState, setDrawerState] = useState<DrawerState>(null);
  const [countdown, setCountdown] = useState(AUTO_CLOSE_SECONDS);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace(`/admin/login?error=SessionRequired&callbackUrl=/scanner`);
    }
  }, [status, router]);

  const initAudio = useCallback(async () => {
    if (typeof window === "undefined") return;
    if (audioCtxRef.current) return;
    const Ctx = (window as any).AudioContext || (window as any).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    audioCtxRef.current = ctx;
    const gain = ctx.createGain();
    gain.gain.value = 0.06;
    gain.connect(ctx.destination);
    gainRef.current = gain;
    try {
      await ctx.resume();
    } catch {}
  }, []);

  const playTone = useCallback((freq: number, duration = 150, type: OscillatorType = "sine") => {
    const ctx = audioCtxRef.current;
    const gain = gainRef.current;
    if (!ctx || !gain) return;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    osc.connect(gain);
    osc.start();
    osc.stop(ctx.currentTime + duration / 1000);
    osc.onended = () => {
      try {
        osc.disconnect();
      } catch {}
    };
  }, []);

  const vibrate = useCallback((pattern: number | number[]) => {
    if (typeof window === "undefined") return;
    const v = (navigator as any)?.vibrate;
    if (!v) return;
    try {
      v.call(navigator, pattern);
    } catch {}
  }, []);

  const triggerFlash = useCallback((color: "green" | "red") => {
    setFlash(color);
    setTimeout(() => setFlash(null), 800);
  }, []);

  const handleDrawerClose = useCallback(() => {
    if (autoCloseRef.current) clearTimeout(autoCloseRef.current);
    if (countdownRef.current) clearInterval(countdownRef.current);
    setDrawerState(null);
    setCountdown(AUTO_CLOSE_SECONDS);
    processingRef.current = false;
    lastTokenRef.current = "";
  }, []);

  const openDrawer = useCallback(
    (state: DrawerState) => {
      setDrawerState(state);
      setCountdown(AUTO_CLOSE_SECONDS);
      if (countdownRef.current) clearInterval(countdownRef.current);
      if (autoCloseRef.current) clearTimeout(autoCloseRef.current);
      let remaining = AUTO_CLOSE_SECONDS;
      countdownRef.current = setInterval(() => {
        remaining -= 1;
        setCountdown(remaining);
        if (remaining <= 0 && countdownRef.current) clearInterval(countdownRef.current);
      }, 1000);
      autoCloseRef.current = setTimeout(handleDrawerClose, AUTO_CLOSE_SECONDS * 1000);
    },
    [handleDrawerClose]
  );

  const scanMutation = useScanQr({
    onResult: (state) => {
      triggerFlash(state?.type === "success" ? "green" : "red");
      openDrawer(state);
      initAudio();
      if (state?.type === "success") {
        playTone(1000, 120, "sine");
        vibrate(120);
      } else {
        playTone(320, 220, "sawtooth");
        vibrate([100, 40, 100]);
      }
    },
    onError: () => {
      triggerFlash("red");
      openDrawer({ type: "invalid", reason: "Network error. Try again." });
      initAudio();
      playTone(200, 360, "sawtooth");
      vibrate(300);
    },
    onSettled: () => {
      setTimeout(() => {
        processingRef.current = false;
        lastTokenRef.current = "";
      }, 3000);
    },
  });

  const handleToken = useCallback(
    (token: string) => {
      if (processingRef.current || token === lastTokenRef.current) return;
      processingRef.current = true;
      lastTokenRef.current = token;
      scanMutation.mutate(token);
    },
    [scanMutation]
  );

  const { videoRef, cameraActive, cameraError, needsHttps, start, stop } = useQrScanner(handleToken);

  if (status === "loading") {
    return (
      <div
        className="flex items-center justify-center"
        style={{ width: "100vw", height: "100dvh", background: "#110b06" }}
      >
        <Loader2 className="w-8 h-8 text-[#FDF8CD]/30 animate-spin" strokeWidth={1.5} />
      </div>
    );
  }

  if (status === "unauthenticated") {
    return <AccessDeniedScreen reason="unauthenticated" />;
  }

  const canScan = hasPermission(session?.user ?? null, "QR", "SCAN");
  if (!canScan) {
    return <AccessDeniedScreen reason="unauthorized" />;
  }

  const flashBg =
    flash === "green"
      ? "rgba(34,197,94,0.18)"
      : flash === "red"
      ? "rgba(239,68,68,0.18)"
      : "transparent";

  return (
    <div
      className="relative overflow-hidden flex flex-col"
      style={{ width: "100vw", height: "100dvh", background: "#110b06" }}
    >
      <video
        ref={videoRef}
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover"
        style={{ display: cameraActive ? "block" : "none" }}
      />

      <div
        className="absolute inset-0 pointer-events-none transition-colors duration-300"
        style={{ background: cameraActive ? flashBg : "transparent" }}
      />

      {cameraActive && (
        <ScannerOverlay flash={flash} needsHttps={needsHttps} cameraError={cameraError} />
      )}

      <div className="absolute top-0 left-0 right-0 flex flex-col items-center pt-8 pointer-events-none z-10">
        <Image
          src="/moksha_logo_hero.png"
          alt="Moksha 2026"
          width={1469}
          height={651}
          className="w-32 object-contain"
          style={{
            opacity: cameraActive ? 0.7 : 0.95,
            filter: "drop-shadow(0 0 20px rgba(103,80,51,0.6))",
          }}
          priority
        />
        <p className="mt-1 text-[9px] tracking-[0.4em] uppercase text-[#FDF8CD]/30">
          {isVipMode ? "VIP QR SCANNER" : "ENTRY QR SCANNER"}
        </p>
      </div>

      {!cameraActive && (
        <div
          className="absolute inset-0 flex flex-col z-10"
          style={{ paddingTop: 100, paddingBottom: 110 }}
        >
          <InstructionsScreen needsHttps={needsHttps} cameraError={cameraError} />
        </div>
      )}

      <div
        className="absolute bottom-0 left-0 right-0 flex flex-col items-center gap-3 px-6 z-20"
        style={{
          paddingBottom: "calc(env(safe-area-inset-bottom, 16px) + 24px)",
          paddingTop: 12,
        }}
      >
        {!cameraActive ? (
          <button
            onClick={async () => {
              start();
              await initAudio();
              playTone(600, 90, "sine");
              vibrate(50);
            }}
            className="w-full max-w-xs py-4 text-sm tracking-widest uppercase text-[#FDF8CD] border-none cursor-pointer"
            style={{
              background: "linear-gradient(135deg, #331C1D 0%, #675033 50%, #466269 100%)",
              clipPath: "polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 14px 100%, 0 calc(100% - 14px))",
            }}
          >
            Start Scanner
          </button>
        ) : (
          <button
            onClick={stop}
            className="w-full max-w-xs py-3 text-xs tracking-widest uppercase text-[#FDF8CD]/40 rounded cursor-pointer"
            style={{
              background: "rgba(253,248,205,0.05)",
              border: "1px solid rgba(103,80,51,0.35)",
            }}
          >
            Stop Camera
          </button>
        )}
      </div>

      <ScannerDrawer
        state={drawerState}
        countdown={countdown}
        onClose={handleDrawerClose}
      />
    </div>
  );
}

export default function ScannerPage() {
  return (
    <Suspense>
      <ScannerContent />
    </Suspense>
  );
}