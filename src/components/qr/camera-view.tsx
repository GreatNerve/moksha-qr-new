"use client";

import { Camera, Loader2, RefreshCw, Upload } from "lucide-react";
import { FACE_DETECTION_ENABLED } from "@/hooks/useCamera";

interface CameraViewProps {
  stage: "camera" | "capturing";
  flash: "green" | "red" | null;
  faceDetected: boolean;
  onCapture: () => void;
}

export function CameraView({ stage, flash, faceDetected, onCapture }: CameraViewProps) {
  const captureAllowed = !FACE_DETECTION_ENABLED || faceDetected;

  const guideColor =
    flash === "green" ? "#22c55e"
    : flash === "red" ? "#ef4444"
    : FACE_DETECTION_ENABLED && faceDetected ? "#22c55e"
    : "rgba(253,248,205,0.5)";

  const flashBg =
    flash === "green" ? "rgba(34,197,94,0.15)"
    : flash === "red" ? "rgba(239,68,68,0.15)"
    : "transparent";

  const hasGlow = (FACE_DETECTION_ENABLED && faceDetected) || flash !== null;

  return (
    <>
      <div
        className="absolute inset-0 pointer-events-none transition-colors duration-300"
        style={{ background: flashBg }}
      />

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
        className="absolute pointer-events-none transition-all duration-300"
        style={{
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -54%)",
          width: "min(220px, 58vw)",
          height: "min(290px, 76vw)",
          borderRadius: "50%",
          border: `2px solid ${guideColor}`,
          boxShadow: hasGlow ? `0 0 28px ${guideColor}55, inset 0 0 20px ${guideColor}18` : "none",
        }}
      />

      <p
        className="absolute pointer-events-none text-[10px] tracking-[0.2em] uppercase whitespace-nowrap transition-colors duration-300 mt-4 md:mt-6"
        style={{
          top: "calc(50% + min(125px, 33vw) + 8px)",
          left: "50%",
          transform: "translateX(-50%)",
          color: FACE_DETECTION_ENABLED
            ? faceDetected ? "#22c55e" : "rgba(253,248,205,0.4)"
            : "rgba(253,248,205,0.4)",
        }}
      >
        {stage === "capturing"
          ? "Processing..."
          : FACE_DETECTION_ENABLED && !faceDetected
          ? "Align your face in the oval"
          : "Align your face in the oval"}
      </p>

      <div
        className="absolute bottom-0 left-0 right-0 flex flex-col items-center px-6 z-20"
        style={{
          paddingTop: 12,
          paddingBottom: "calc(env(safe-area-inset-bottom, 16px) + 20px)",
          background: "linear-gradient(to top, rgba(17,11,6,0.92) 0%, transparent 100%)",
        }}
      >
        {stage === "camera" && (
          <button
            onClick={onCapture}
            disabled={!captureAllowed}
            className="w-full max-w-xs py-4 text-sm font-bold tracking-widest uppercase flex items-center justify-center gap-2 transition-all duration-300 border-none"
            style={{
              background: captureAllowed
                ? "linear-gradient(135deg, #331C1D 0%, #675033 50%, #466269 100%)"
                : "rgba(253,248,205,0.07)",
              clipPath: captureAllowed
                ? "polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 14px 100%, 0 calc(100% - 14px))"
                : "none",
              color: captureAllowed ? "#FDF8CD" : "rgba(253,248,205,0.3)",
              borderRadius: captureAllowed ? 0 : 3,
              cursor: captureAllowed ? "pointer" : "not-allowed",
              outline: captureAllowed ? "none" : "1px solid rgba(103,80,51,0.2)",
            }}
          >
            <Camera className="w-4 h-4" strokeWidth={2} />
            {FACE_DETECTION_ENABLED && !faceDetected ? "Detecting Face..." : "Capture Photo"}
          </button>
        )}

        {stage === "capturing" && (
          <div className="w-full max-w-xs py-4 text-sm tracking-widest uppercase flex items-center justify-center gap-2 text-[#FDF8CD]/50">
            <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2} />
            Processing...
          </div>
        )}
      </div>
    </>
  );
}

interface PreviewViewProps {
  captured: string;
  isUploading: boolean;
  error: string | null;
  onRetake: () => void;
  onSubmit: () => void;
}

export function PreviewView({ captured, isUploading, error, onRetake, onSubmit }: PreviewViewProps) {
  return (
    <>
      <img
        src={captured}
        alt="Preview"
        className="absolute inset-0 w-full h-full object-cover"
        style={{ transform: "scaleX(-1)" }}
      />

      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: "rgba(17,11,6,0.4)" }}
      />

      {error && (
        <div
          className="absolute left-4 right-4 px-4 py-2.5 text-xs text-center text-[#c47a82] rounded z-20"
          style={{
            bottom: "calc(env(safe-area-inset-bottom, 16px) + 90px)",
            background: "rgba(51,28,29,0.95)",
            border: "1px solid rgba(196,122,130,0.4)",
          }}
        >
          {error}
        </div>
      )}

      <div
        className="absolute bottom-0 left-0 right-0 flex flex-col items-center px-6 z-20"
        style={{
          paddingTop: 12,
          paddingBottom: "calc(env(safe-area-inset-bottom, 16px) + 20px)",
          background: "linear-gradient(to top, rgba(17,11,6,0.92) 0%, transparent 100%)",
        }}
      >
        <div className="flex gap-2.5 w-full max-w-xs">
          <button
            onClick={onRetake}
            disabled={isUploading}
            className="flex-1 py-3 text-xs font-semibold tracking-widest uppercase flex items-center justify-center gap-1.5 rounded border-none transition-opacity"
            style={{
              background: "rgba(253,248,205,0.06)",
              border: "1px solid rgba(103,80,51,0.4)",
              color: isUploading ? "rgba(253,248,205,0.3)" : "rgba(253,248,205,0.7)",
              cursor: isUploading ? "not-allowed" : "pointer",
            }}
          >
            <RefreshCw className="w-3.5 h-3.5" strokeWidth={2} />
            Retake
          </button>

          <button
            onClick={onSubmit}
            disabled={isUploading}
            className="flex-[2] py-3 text-xs font-bold tracking-widest uppercase flex items-center justify-center gap-1.5 text-[#FDF8CD] border-none"
            style={{
              background: isUploading
                ? "rgba(103,80,51,0.35)"
                : "linear-gradient(135deg, #331C1D 0%, #675033 50%, #466269 100%)",
              clipPath: isUploading
                ? "none"
                : "polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px))",
              borderRadius: isUploading ? 3 : 0,
              cursor: isUploading ? "not-allowed" : "pointer",
            }}
          >
            {isUploading ? (
              <><Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={2} />Uploading...</>
            ) : (
              <><Upload className="w-3.5 h-3.5" strokeWidth={2} />Submit Photo</>
            )}
          </button>
        </div>
      </div>
    </>
  );
}