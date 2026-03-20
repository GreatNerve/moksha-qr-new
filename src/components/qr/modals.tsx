"use client";

import { CheckCircle, ShieldAlert, ShieldOff, Camera, AlertTriangle, X, RefreshCw, ExternalLink } from "lucide-react";
import type { PermissionState } from "@/hooks/useCamera";

const RULES = [
  { Icon: AlertTriangle, color: "text-[#c47a82]", text: "Your QR pass is valid for ONE-TIME USE ONLY. It becomes permanently invalid after the first scan at the entry gate." },
  { Icon: Camera, color: "text-[#FDF8CD]", text: "Take a clear selfie with your face fully visible and well-lit. Unclear photos may result in entry being denied." },
  { Icon: ShieldOff, color: "text-[#c47a82]", text: "Sharing, reselling, or misusing this QR pass may result in a permanent ban from Moksha festival." },
  { Icon: ShieldAlert, color: "text-[#FDF8CD]/60", text: "This link is strictly personal and non-transferable. Do not share it with anyone else." },
];

export function RulesModal({ onAccept, onClose }: { onAccept: () => void; onClose: () => void }) {
  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center"
      style={{ background: "rgba(0,0,0,0.78)", backdropFilter: "blur(5px)" }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-t-2xl"
        style={{
          background: "linear-gradient(155deg, #1e1108 0%, #160d07 100%)",
          borderTop: "1px solid rgba(103,80,51,0.5)",
          padding: "24px 20px calc(env(safe-area-inset-bottom, 16px) + 20px)",
        }}
      >
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="w-5 h-5 text-[#c47a82]" strokeWidth={1.5} />
            <span className="text-sm font-bold text-[#FDF8CD] tracking-wide">Important Notice</span>
          </div>
          <button onClick={onClose} className="p-1 text-[#FDF8CD]/40 hover:text-[#FDF8CD]/70 transition-colors border-none bg-transparent cursor-pointer">
            <X className="w-[18px] h-[18px]" strokeWidth={2} />
          </button>
        </div>

        <div className="flex flex-col gap-3.5 mb-6">
          {RULES.map(({ Icon, color, text }, i) => (
            <div key={i} className="flex gap-2.5 items-start">
              <Icon className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${color}`} strokeWidth={2} />
              <p className="text-xs text-[#FDF8CD]/65 leading-relaxed m-0">{text}</p>
            </div>
          ))}
        </div>

        <button
          onClick={onAccept}
          className="w-full py-[15px] text-sm font-bold tracking-[0.12em] uppercase text-[#FDF8CD] flex items-center justify-center gap-2 border-none cursor-pointer"
          style={{
            background: "linear-gradient(135deg, #331C1D 0%, #675033 50%, #466269 100%)",
            clipPath: "polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 14px 100%, 0 calc(100% - 14px))",
          }}
        >
          <CheckCircle className="w-4 h-4" strokeWidth={2} />
          I Understand — Open Camera
        </button>
      </div>
    </div>
  );
}

const PERMISSION_GUIDES: Partial<Record<PermissionState, { title: string; lines: string[]; action?: "open_chrome" }>> = {
  inapp_browser: {
    title: "Open in Chrome or Safari",
    lines: [
      "Camera access is blocked in email and social media apps.",
      "Tap the button below or open this link in Chrome or Safari to take your selfie.",
    ],
    action: "open_chrome",
  },
  denied: {
    title: "Camera Access Blocked",
    lines: [
      "Tap the lock icon in your browser address bar",
      "Set Camera → Allow, then refresh the page",
      "iPhone: Settings → Safari → Camera → Allow",
      "Android: Settings → Apps → Chrome → Permissions → Camera → Allow",
    ],
  },
  unavailable: {
    title: "No Camera Found",
    lines: ["Your device does not have a usable camera.", "Open this link on a phone with a front camera."],
  },
  needs_https: {
    title: "Secure Connection Required",
    lines: ["Camera access requires HTTPS.", "Open this link via https:// or tap it directly from your email."],
  },
};

export function PermissionGuide({ state, onRetry }: { state: PermissionState; onRetry: () => void }) {
  const info = PERMISSION_GUIDES[state];
  if (!info) return null;

  const handleOpenChrome = () => {
    const url = window.location.href;
    const isAndroid = /Android/i.test(navigator.userAgent);
    if (isAndroid) {
      window.location.href = `intent://${url.replace(/^https?:\/\//, "")}#Intent;scheme=https;package=com.android.chrome;end`;
    } else {
      window.location.href = url.replace(/^https?:/, "googlechrome:");
    }
    setTimeout(() => {
      window.open(url, "_blank");
    }, 1000);
  };

  return (
    <div className="mt-4 rounded p-4 text-left" style={{ background: "rgba(51,28,29,0.6)", border: "1px solid rgba(196,122,130,0.3)" }}>
      <div className="flex items-center gap-2 mb-2.5">
        <ShieldAlert className="w-4 h-4 text-[#c47a82] shrink-0" strokeWidth={1.5} />
        <p className="m-0 text-sm font-bold text-[#c47a82]">{info.title}</p>
      </div>
      {info.lines.map((l, i) => (
        <p key={i} className="text-xs text-[#FDF8CD]/55 leading-relaxed my-1">{l}</p>
      ))}

      {info.action === "open_chrome" ? (
        <button
          onClick={handleOpenChrome}
          className="mt-3.5 w-full py-2.5 text-xs font-semibold tracking-widest uppercase text-[#FDF8CD] rounded flex items-center justify-center gap-1.5 cursor-pointer border-none"
          style={{ background: "rgba(103,80,51,0.3)", border: "1px solid rgba(103,80,51,0.6)" }}
        >
          <ExternalLink className="w-3.5 h-3.5" strokeWidth={2} />
          Open in Chrome
        </button>
      ) : state !== "unavailable" ? (
        <button
          onClick={onRetry}
          className="mt-3.5 w-full py-2.5 text-xs font-semibold tracking-widest uppercase text-[#FDF8CD] rounded flex items-center justify-center gap-1.5 cursor-pointer border-none"
          style={{ background: "rgba(103,80,51,0.2)", border: "1px solid rgba(103,80,51,0.5)" }}
        >
          <RefreshCw className="w-3.5 h-3.5" strokeWidth={2} />
          Retry
        </button>
      ) : null}
    </div>
  );
}