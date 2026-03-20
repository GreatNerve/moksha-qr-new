import { useMutation } from "@tanstack/react-query";
import type { DrawerState } from "./useQrScanner";

async function postScan(token: string): Promise<{ status: number; json: any }> {
  const res = await fetch("/api/qr/scan", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token }),
  });
  return { status: res.status, json: await res.json() };
}

export function useScanQr({
  onResult,
  onError,
  onSettled,
}: {
  onResult: (state: DrawerState) => void;
  onError: () => void;
  onSettled: () => void;
}) {
  return useMutation({
    mutationFn: postScan,
    onSuccess: ({ status, json }) => {
      if (status === 409) {
        onResult({ type: "already_scanned", entry: json.error.entry, scannedAt: json.error.scannedAt });
      } else if (status >= 200 && status < 300) {
        onResult({ type: "success", entry: json.data.entry });
      } else {
        onResult({ type: "invalid", reason: json.message ?? "Invalid QR code" });
      }
    },
    onError,
    onSettled,
  });
}