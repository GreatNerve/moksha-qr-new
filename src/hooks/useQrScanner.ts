import { useRef, useState, useCallback, useEffect } from "react";
import jsQR from "jsqr";

const SCAN_INTERVAL_MS = 150;
const MAX_SCAN_SIZE = 640;

export type ScanEntry = {
  id: string;
  name: string;
  email: string;
  rollNo?: string | null;
  issuerRole: string;
  departmentName?: string | null;
  validDate: string;
  scannedAt?: string | null;
  photoDataUrl?: string | null;
};

export type DrawerState =
  | { type: "success"; entry: ScanEntry }
  | { type: "already_scanned"; entry: ScanEntry; scannedAt: string }
  | { type: "invalid"; reason: string }
  | null;

export function isHttps() {
  return (
    typeof window !== "undefined" &&
    (window.location.protocol === "https:" ||
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1")
  );
}

export function useQrScanner(onToken: (token: string) => void) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const animRef = useRef<number>(0);
  const lastScanTimeRef = useRef<number>(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const onTokenRef = useRef(onToken);
  const tickRef = useRef<() => void>(() => {});

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [needsHttps, setNeedsHttps] = useState(false);

  useEffect(() => {
    onTokenRef.current = onToken;
  }, [onToken]);

  useEffect(() => {
    tickRef.current = () => {
      const video = videoRef.current;
      if (!video || video.readyState < video.HAVE_ENOUGH_DATA) {
        animRef.current = requestAnimationFrame(tickRef.current);
        return;
      }

      const now = performance.now();
      if (now - lastScanTimeRef.current < SCAN_INTERVAL_MS) {
        animRef.current = requestAnimationFrame(tickRef.current);
        return;
      }
      lastScanTimeRef.current = now;

      const vw = video.videoWidth;
      const vh = video.videoHeight;
      if (!vw || !vh) {
        animRef.current = requestAnimationFrame(tickRef.current);
        return;
      }

      const scale = Math.min(1, MAX_SCAN_SIZE / Math.max(vw, vh));
      const w = Math.round(vw * scale);
      const h = Math.round(vh * scale);

      if (!canvasRef.current) {
        canvasRef.current = document.createElement("canvas");
      }
      const canvas = canvasRef.current;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        ctxRef.current = canvas.getContext("2d", { willReadFrequently: true });
      }
      const ctx = ctxRef.current;
      if (!ctx) {
        animRef.current = requestAnimationFrame(tickRef.current);
        return;
      }

      ctx.drawImage(video, 0, 0, w, h);
      const imageData = ctx.getImageData(0, 0, w, h);
      const code = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: "attemptBoth",
      });
      if (code?.data) onTokenRef.current(code.data);

      animRef.current = requestAnimationFrame(tickRef.current);
    };
  });

  useEffect(() => {
    if (cameraActive) {
      animRef.current = requestAnimationFrame(tickRef.current);
    }
    return () => cancelAnimationFrame(animRef.current);
  }, [cameraActive]);

  const start = useCallback(async () => {
    setCameraError(null);
    setNeedsHttps(false);

    if (!isHttps()) {
      setNeedsHttps(true);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: 1280 },
          height: { ideal: 720 },
          advanced: [{ focusMode: "continuous" } as MediaTrackConstraintSet],
        },
        audio: false,
      });
      const video = videoRef.current;
      if (!video) return;
      video.srcObject = stream;
      video.setAttribute("playsinline", "true");
      await video.play();
      setCameraActive(true);
    } catch (e: unknown) {
      const err = e as { name?: string };
      if (err?.name === "NotAllowedError")
        setCameraError("Camera permission denied. Please allow camera access in your browser settings.");
      else if (err?.name === "NotFoundError")
        setCameraError("No camera found on this device.");
      else
        setCameraError("Could not access camera. Try reloading the page.");
    }
  }, []);

  const stop = useCallback(() => {
    const video = videoRef.current;
    if (video?.srcObject) {
      (video.srcObject as MediaStream).getTracks().forEach((t) => t.stop());
      video.srcObject = null;
    }
    cancelAnimationFrame(animRef.current);
    setCameraActive(false);
  }, []);

  useEffect(() => () => stop(), [stop]);

  return { videoRef, cameraActive, cameraError, needsHttps, start, stop };
}