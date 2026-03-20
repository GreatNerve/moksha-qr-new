"use client";

import { ShieldAlert } from "lucide-react";

interface ScannerOverlayProps {
  flash: "green" | "red" | null;
  needsHttps: boolean;
  cameraError: string | null;
}

export function ScannerOverlay({ flash, needsHttps, cameraError }: ScannerOverlayProps) {
  const guideColor =
    flash === "green" ? "#22c55e"
    : flash === "red" ? "#ef4444"
    : "rgba(253,248,205,0.75)";

  const corners = [
    { top: 0, left: 0, borderRightColor: "transparent" as const, borderBottomColor: "transparent" as const },
    { top: 0, right: 0, borderLeftColor: "transparent" as const, borderBottomColor: "transparent" as const },
    { bottom: 0, left: 0, borderRightColor: "transparent" as const, borderTopColor: "transparent" as const },
    { bottom: 0, right: 0, borderLeftColor: "transparent" as const, borderTopColor: "transparent" as const },
  ];

  return (
    <>
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `
            linear-gradient(to bottom, rgba(17,11,6,0.72) 0%, transparent 28%),
            linear-gradient(to top, rgba(17,11,6,0.72) 0%, transparent 28%),
            linear-gradient(to right, rgba(17,11,6,0.72) 0%, transparent 22%),
            linear-gradient(to left, rgba(17,11,6,0.72) 0%, transparent 22%)
          `,
        }}
      />

      <div
        className="absolute pointer-events-none"
        style={{
          top: "50%", left: "50%",
          transform: "translate(-50%, -50%)",
          width: "min(260px, 65vw)",
          height: "min(260px, 65vw)",
        }}
      >
        {corners.map((style, i) => (
          <div
            key={i}
            className="absolute w-7 h-7"
            style={{
              borderTopWidth: 3, borderRightWidth: 3, borderBottomWidth: 3, borderLeftWidth: 3,
              borderStyle: "solid",
              borderTopColor: guideColor, borderRightColor: guideColor,
              borderBottomColor: guideColor, borderLeftColor: guideColor,
              transition: "border-color 0.2s, box-shadow 0.2s",
              boxShadow: flash ? `0 0 10px ${guideColor}` : "none",
              ...style,
            }}
          />
        ))}
        <div
          className="absolute inset-0"
          style={{
            borderWidth: 1, borderStyle: "solid",
            borderColor: flash ? guideColor : "rgba(253,248,205,0.12)",
            transition: "border-color 0.2s",
          }}
        />
      </div>

      <p
        className="absolute pointer-events-none text-[10px] tracking-widest uppercase whitespace-nowrap"
        style={{
          top: "calc(50% + min(148px, 36vw) + 16px)",
          left: "50%", transform: "translateX(-50%)",
          color: "rgba(253,248,205,0.4)",
        }}
      >
        Align QR code in the frame
      </p>

      {needsHttps && (
        <div
          className="absolute left-4 right-4 py-4 px-4 text-center rounded z-20"
          style={{
            top: "50%", transform: "translateY(-50%)",
            background: "rgba(51,28,29,0.95)",
            border: "1px solid rgba(196,122,130,0.4)",
          }}
        >
          <ShieldAlert className="mx-auto mb-2 h-7 w-7 text-[#c47a82]" strokeWidth={1.5} />
          <p className="text-sm font-medium mb-1 text-[#c47a82]">HTTPS Required</p>
          <p className="text-xs leading-relaxed text-[#FDF8CD]/50">
            Camera access requires a secure connection. Open via{" "}
            <span className="text-[#FDF8CD]">https://</span> or use{" "}
            <span className="text-[#FDF8CD]">localhost</span>.
          </p>
        </div>
      )}

      {cameraError && !needsHttps && (
        <div
          className="absolute left-4 right-4 py-3 px-4 text-xs text-center text-[#c47a82] rounded z-20"
          style={{
            top: "50%", transform: "translateY(-50%)",
            background: "rgba(51,28,29,0.9)",
            border: "1px solid rgba(196,122,130,0.4)",
          }}
        >
          {cameraError}
        </div>
      )}
    </>
  );
}