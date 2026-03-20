import { useMutation } from "@tanstack/react-query";

export function useSelfieUpload(token: string) {
  return useMutation({
    mutationFn: async (blob: Blob) => {
      const fd = new FormData();
      fd.append("token", token);
      fd.append("photo", blob, "selfie.jpg");
      const res = await fetch("/api/qr/selfie", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message ?? "Upload failed");
      return json;
    },
  });
}