"use client";

import { useState, useCallback, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import { useSelfieStatus } from "@/hooks/useSelfieStatus";
import { useSelfieUpload } from "@/hooks/useSelfieUpload";
import { useCamera, getRulesAccepted, setRulesAccepted } from "@/hooks/useCamera";
import { RulesModal } from "@/components/qr/modals";
import { CheckingScreen, ErrorScreen, AlreadyDoneScreen, IdleView, DoneOverlay } from "@/components/qr/screens";
import { CameraView, PreviewView } from "@/components/qr/camera-view";

type Stage = "idle" | "camera" | "capturing" | "preview" | "uploading" | "done";

function SelfieContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const [stage, setStage] = useState<Stage>("idle");
  const [captured, setCaptured] = useState<string | null>(null);
  const [flash, setFlash] = useState<"green" | "red" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showRules, setShowRules] = useState(false);

  const statusQuery = useSelfieStatus(token);
  const uploadMutation = useSelfieUpload(token);
  const camera = useCamera();

  useEffect(() => {
    if (statusQuery.data && !statusQuery.data.alreadyUploaded && !getRulesAccepted()) {
      setShowRules(true);
    }
  }, [statusQuery.data]);

  const triggerFlash = useCallback((color: "green" | "red") => {
    setFlash(color);
    setTimeout(() => setFlash(null), 700);
  }, []);

  const handleOpenCamera = useCallback(async () => {
    setError(null);
    const ok = await camera.start();
    if (ok) setStage("camera");
  }, [camera]);

  const handleRulesAccept = useCallback(() => {
    setRulesAccepted();
    setShowRules(false);
    handleOpenCamera();
  }, [handleOpenCamera]);

  const handleCapture = useCallback(() => {
    setStage("capturing");
    const dataUrl = camera.captureFrame();
    if (!dataUrl) { setStage("camera"); return; }
    triggerFlash("green");
    setCaptured(dataUrl);
    setStage("preview");
  }, [camera, triggerFlash]);

  const handleRetake = useCallback(() => {
    setCaptured(null);
    setError(null);
    setFlash(null);
    setStage("idle");
    setTimeout(() => handleOpenCamera(), 80);
  }, [handleOpenCamera]);

  const handleSubmit = useCallback(async () => {
    if (!captured) return;
    setStage("uploading");
    const blob = await (await fetch(captured)).blob();
    uploadMutation.mutate(blob, {
      onSuccess: () => setStage("done"),
      onError: (e: any) => {
        setError(e.message ?? "Upload failed. Please try again.");
        setStage("preview");
      },
    });
  }, [captured, uploadMutation]);

  const handleOpenCameraClick = useCallback(() => {
    if (getRulesAccepted()) {
      handleOpenCamera();
    } else {
      setShowRules(true);
    }
  }, [handleOpenCamera]);

  if (!token) return <ErrorScreen message="No token found in this link." />;
  if (statusQuery.isLoading) return <CheckingScreen />;
  if (statusQuery.isError) return <ErrorScreen />;
  if (statusQuery.data?.alreadyUploaded) return <AlreadyDoneScreen name={statusQuery.data.name} />;

  const isLive = stage === "camera" || stage === "capturing";
  const isFullscreen = isLive || stage === "preview" || stage === "uploading" || stage === "done";

  return (
    <>
      <div className="relative overflow-hidden" style={{ width: "100vw", height: "100dvh", background: "#110b06" }}>
        <video
          ref={camera.videoRef}
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
          style={{ display: isLive ? "block" : "none", transform: "scaleX(-1)" }}
        />

        <div
          className="absolute top-0 left-0 right-0 flex flex-col items-center pointer-events-none z-10"
          style={{ paddingTop: "calc(env(safe-area-inset-top, 0px) + 12px)" }}
        >
          <Image
            src="/moksha_logo_hero.png"
            alt="Moksha 2026"
            width={1469}
            height={651}
            style={{
              width: isFullscreen ? 110 : 160,
              height: "auto",
              display: "block",
              opacity: isLive ? 0.65 : 0.9,
              filter: "drop-shadow(0 0 16px rgba(103,80,51,0.6))",
              transition: "width 0.3s, opacity 0.3s",
            }}
            priority
          />
          <p className="mt-1 text-[9px] tracking-[0.4em] uppercase text-[#FDF8CD]/28">
            Selfie Upload
          </p>
        </div>

        {!isFullscreen && (
          <IdleView
            name={statusQuery.data?.name}
            permission={camera.permission}
            error={camera.cameraError ?? error}
            onOpenCamera={handleOpenCameraClick}
          />
        )}

        {isLive && (
          <CameraView
            stage={stage as "camera" | "capturing"}
            flash={flash}
            faceDetected={camera.faceDetected}
            onCapture={handleCapture}
          />
        )}

        {(stage === "preview" || stage === "uploading") && captured && (
          <PreviewView
            captured={captured}
            isUploading={stage === "uploading"}
            error={error}
            onRetake={handleRetake}
            onSubmit={handleSubmit}
          />
        )}

        {stage === "done" && <DoneOverlay />}
      </div>

      {showRules && <RulesModal onAccept={handleRulesAccept} onClose={() => setShowRules(false)} />}
    </>
  );
}

export default function SelfiePage() {
  return (
    <Suspense>
      <SelfieContent />
    </Suspense>
  );
}