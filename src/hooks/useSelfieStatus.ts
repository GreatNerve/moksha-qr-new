import { useQuery } from "@tanstack/react-query";

export interface SelfieStatusData {
  valid: boolean;
  alreadyUploaded: boolean;
  name: string;
}

export function useSelfieStatus(token: string) {
  return useQuery<SelfieStatusData>({
    queryKey: ["selfie-status", token],
    queryFn: async () => {
      const res = await fetch(`/api/qr/selfie/status?token=${encodeURIComponent(token)}`);
      const json = await res.json();
      if (!json.valid) throw new Error("Invalid token");
      return json as SelfieStatusData;
    },
    enabled: !!token,
    retry: false,
  });
}