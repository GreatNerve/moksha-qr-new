"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export type QrEntryStatus =
  | "PENDING"
  | "SELFIE_SENT"
  | "SELFIE_DONE"
  | "QR_SENT"
  | "SCANNED"
  | "EXPIRED";

export interface QrEntryRow {
  id: string;
  name: string;
  email: string;
  rollNo: string | null;
  departmentName: string | null;
  validDate: string;
  status: QrEntryStatus;
  photoDataUrl: string | null;
  qrToken: string;
  mailSent: boolean;
  mailSentAt: string | null;
  selfieMailSentAt: string | null;
  scanned: boolean;
  scannedAt: string | null;
  addedByName: string;
  createdAt: string;
}

export interface QrStats {
  total: number;
  scanned: number;
  qrSent: number;
  selfieDone: number;
  pending: number;
  expired: number;
  departments: string[];
}

export interface QrPaginatedResult {
  entries: QrEntryRow[];
  total: number;
  totalPages: number;
  page: number;
  pageSize: number;
  stats: QrStats;
}

export interface QrFilters {
  page: number;
  pageSize: number;
  search: string;
  status: QrEntryStatus | "ALL";
  department: string;
}

const QR_KEY = "qr-entries";

function buildUrl(date: Date, filters: QrFilters): string {
  const dateStr = date.toISOString().slice(0, 10);
  const params = new URLSearchParams({ date: dateStr });
  params.set("page", String(filters.page));
  params.set("pageSize", String(filters.pageSize));
  if (filters.search.trim()) params.set("search", filters.search.trim());
  if (filters.status !== "ALL") params.set("status", filters.status);
  if (filters.department !== "ALL") params.set("department", filters.department);
  return `/api/qr?${params.toString()}`;
}

export function useQrEntries(date: Date, filters: QrFilters) {
  return useQuery({
    queryKey: [QR_KEY, date.toISOString().slice(0, 10), filters],
    queryFn: async (): Promise<QrPaginatedResult> => {
      const res = await fetch(buildUrl(date, filters));
      const json = await res.json();
      if (!res.ok) throw new Error(json.message ?? "Failed to fetch");
      return json.data as QrPaginatedResult;
    },
    staleTime: 0,
    placeholderData: (prev) => prev,
  });
}

export function useCreateQrEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: {
      name: string;
      email: string;
      rollNo?: string;
      departmentId?: string;
      departmentName?: string;
      departmentCode?: string;
      validDate: string;
    }) => {
      const res = await fetch("/api/qr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message ?? "Failed to create");
      return json.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [QR_KEY] });
      toast.success("QR entry created");
    },
    onError: (e: Error) => toast.error(e.message ?? "Failed to create"),
  });
}

export function useBulkSendSelfieMail() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (entryIds: string[]) => {
      const res = await fetch("/api/qr/send-selfie", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entryIds }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message ?? "Failed");
      return json.data as { successful: number; failed: number };
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: [QR_KEY] });
      toast.success(`Selfie mail sent to ${data.successful}${data.failed > 0 ? `, ${data.failed} failed` : ""}`);
    },
    onError: (e: Error) => toast.error(e.message ?? "Failed to send"),
  });
}

export function useBulkSendQrMail() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (entryIds: string[]) => {
      const res = await fetch("/api/qr/send-qr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entryIds }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message ?? "Failed");
      return json.data as { successful: number; failed: number };
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: [QR_KEY] });
      toast.success(`QR sent to ${data.successful}${data.failed > 0 ? `, ${data.failed} failed` : ""}`);
    },
    onError: (e: Error) => toast.error(e.message ?? "Failed to send QR"),
  });
}

export function useSendAllSelfieMails() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (date: string) => {
      const res = await fetch(`/api/qr/send-selfie/all?date=${date}`, {
        method: "POST",
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message ?? "Failed");
      return json.data as { successful: number; failed: number };
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: [QR_KEY] });
      toast.success(`Selfie mail sent to ${data.successful}${data.failed > 0 ? `, ${data.failed} failed` : ""}`);
    },
    onError: (e: Error) => toast.error(e.message ?? "Failed to send"),
  });
}

export function useSendAllQrMails() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (date: string) => {
      const res = await fetch(`/api/qr/send-qr/all?date=${date}`, {
        method: "POST",
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message ?? "Failed");
      return json.data as { successful: number; failed: number };
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: [QR_KEY] });
      toast.success(`QR sent to ${data.successful}${data.failed > 0 ? `, ${data.failed} failed` : ""}`);
    },
    onError: (e: Error) => toast.error(e.message ?? "Failed to send QR"),
  });
}

export function useInvalidateQrEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ entryId, action }: { entryId: string; action: "invalidate" | "revalidate" }) => {
      const res = await fetch(`/api/qr/${entryId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message ?? "Failed");
      return json.data;
    },
    onSuccess: (_, { action }) => {
      qc.invalidateQueries({ queryKey: [QR_KEY] });
      toast.success(action === "invalidate" ? "QR invalidated" : "QR revalidated");
    },
    onError: (e: Error) => toast.error(e.message ?? "Failed"),
  });
}

export function useDeleteQrEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (entryId: string) => {
      const res = await fetch(`/api/qr/${entryId}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message ?? "Failed");
      return json.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [QR_KEY] });
      toast.success("Entry deleted");
    },
    onError: (e: Error) => toast.error(e.message ?? "Failed"),
  });
}

export function useDepartments() {
  return useQuery({
    queryKey: ["departments"],
    queryFn: async () => {
      const res = await fetch("/api/departments");
      const json = await res.json();
      if (!res.ok) throw new Error(json.message ?? "Failed");
      return json.data.departments as { id: string; name: string; code: string }[];
    },
    staleTime: 60000,
  });
}


export function useBulkInvalidateQr() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (entryIds: string[]) => {
      const res = await fetch("/api/qr/bulk-action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entryIds, action: "invalidate" }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message ?? "Failed");
      return json.data as { count: number };
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: [QR_KEY] });
      toast.success(`${data.count} entries invalidated`);
    },
    onError: (e: Error) => toast.error(e.message ?? "Failed to invalidate"),
  });
}
 
export function useBulkRevalidateQr() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (entryIds: string[]) => {
      const res = await fetch("/api/qr/bulk-action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entryIds, action: "revalidate" }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message ?? "Failed");
      return json.data as { count: number };
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: [QR_KEY] });
      toast.success(`${data.count} entries revalidated`);
    },
    onError: (e: Error) => toast.error(e.message ?? "Failed to revalidate"),
  });
}