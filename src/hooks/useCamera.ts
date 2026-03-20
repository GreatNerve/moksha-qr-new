import { useRef, useState, useCallback, useEffect } from "react";

export const FACE_DETECTION_ENABLED = process.env.NEXT_PUBLIC_FACE_DETECTION_ENABLED === "true";

export type PermissionState =
  | "unknown"
  | "granted"
  | "denied"
  | "unavailable"
  | "needs_https"
  | "inapp_browser";

const RULES_ACCEPTED_KEY = "moksha_rules_accepted";
const RULES_EXPIRY_HOURS = 12;

export function getRulesAccepted(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const raw = localStorage.getItem(RULES_ACCEPTED_KEY);
    if (!raw) return false;
    const { expiresAt } = JSON.parse(raw);
    if (Date.now() > expiresAt) {
      localStorage.removeItem(RULES_ACCEPTED_KEY);
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function setRulesAccepted() {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(
      RULES_ACCEPTED_KEY,
      JSON.stringify({ expiresAt: Date.now() + RULES_EXPIRY_HOURS * 60 * 60 * 1000 })
    );
  } catch {}
}

function isInAppBrowser(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  return (
    ua.includes("FBAN") ||
    ua.includes("FBAV") ||
    ua.includes("Instagram") ||
    ua.includes("Twitter") ||
    ua.includes("LinkedInApp") ||
    ua.includes("GSA") ||
    (ua.includes("wv") && ua.includes("Android")) ||
    (ua.includes("CriOS") && !ua.includes("Safari"))
  );
}

export function useCamera() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const faceapiRef = useRef<any>(null);
  const faceCheckRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [permission, setPermission] = useState<PermissionState>("unknown");
  const [faceDetected, setFaceDetected] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  useEffect(() => {
    if (!FACE_DETECTION_ENABLED) return;
    import("face-api.js")
      .then(async (fa) => {
        await fa.nets.tinyFaceDetector.loadFromUri("/models");
        faceapiRef.current = fa;
      })
      .catch(() => {});
  }, []);

  const stopStream = useCallback(() => {
    if (faceCheckRef.current) { clearInterval(faceCheckRef.current); faceCheckRef.current = null; }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setFaceDetected(false);
  }, []);

  useEffect(() => () => stopStream(), [stopStream]);

  const startFaceLoop = useCallback(() => {
    if (!FACE_DETECTION_ENABLED || !faceapiRef.current) { setFaceDetected(true); return; }
    if (faceCheckRef.current) clearInterval(faceCheckRef.current);
    faceCheckRef.current = setInterval(async () => {
      const video = videoRef.current;
      if (!video || video.readyState < 2) return;
      const canvas = document.createElement("canvas");
      canvas.width = 320;
      canvas.height = Math.round((video.videoHeight / video.videoWidth) * 320);
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      try {
        const dets = await faceapiRef.current.detectAllFaces(
          canvas,
          new faceapiRef.current.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.2 })
        );
        setFaceDetected(dets.length > 0);
      } catch { setFaceDetected(true); }
    }, 500);
  }, []);

  const start = useCallback(async (): Promise<boolean> => {
    setCameraError(null);
    setPermission("unknown");

    if (isInAppBrowser()) {
      setPermission("inapp_browser");
      return false;
    }

    if (
      typeof window !== "undefined" &&
      window.location.protocol !== "https:" &&
      window.location.hostname !== "localhost" &&
      window.location.hostname !== "127.0.0.1"
    ) {
      setPermission("needs_https");
      return false;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setPermission("unavailable");
      return false;
    }

    try {
      if (navigator.permissions) {
        try {
          const status = await navigator.permissions.query({ name: "camera" as PermissionName });
          if (status.state === "denied") {
            setPermission("denied");
            return false;
          }
        } catch {}
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 640 } },
        audio: false,
      });
      streamRef.current = stream;
      const video = videoRef.current;
      if (!video) return false;

      video.srcObject = stream;
      video.setAttribute("playsinline", "true");
      video.muted = true;

      await new Promise<void>((resolve) => {
        const done = () => {
          video.removeEventListener("loadedmetadata", done);
          video.removeEventListener("canplay", done);
          resolve();
        };
        video.addEventListener("loadedmetadata", done);
        video.addEventListener("canplay", done);
        if (video.readyState >= 2) resolve();
      });

      try { await video.play(); } catch {}

      setPermission("granted");
      if (!FACE_DETECTION_ENABLED) setFaceDetected(true);
      else startFaceLoop();
      return true;
    } catch (e: any) {
      stopStream();
      if (e?.name === "NotAllowedError" || e?.name === "PermissionDeniedError") {
        setPermission("denied");
      } else if (e?.name === "NotFoundError" || e?.name === "DevicesNotFoundError") {
        setPermission("unavailable");
      } else if (e?.name === "NotReadableError" || e?.name === "TrackStartError") {
        setCameraError("Camera is in use by another app. Close other apps and try again.");
      } else if (e?.name === "OverconstrainedError") {
        setCameraError("Camera settings not supported. Try reloading the page.");
      } else {
        setCameraError("Could not start camera. Try reloading the page.");
      }
      return false;
    }
  }, [startFaceLoop, stopStream]);

  const captureFrame = useCallback((): string | null => {
    const video = videoRef.current;
    if (!video || video.readyState < 2) return null;
    if (faceCheckRef.current) { clearInterval(faceCheckRef.current); faceCheckRef.current = null; }
    const scale = Math.min(1, 640 / Math.max(video.videoWidth, video.videoHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.88);
    stopStream();
    return dataUrl;
  }, [stopStream]);

  return { videoRef, permission, faceDetected, cameraError, start, captureFrame, stopStream };
}