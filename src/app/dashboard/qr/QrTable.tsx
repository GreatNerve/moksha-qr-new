"use client";

import { useState, useCallback, useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Mail,
  QrCode,
  Image as ImageIcon,
  ShieldOff,
  ShieldCheck,
  Trash2,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  XCircle,
  Loader2,
  Eye,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  type QrEntryRow,
  type QrEntryStatus,
  useBulkSendSelfieMail,
  useBulkSendQrMail,
  useInvalidateQrEntry,
  useDeleteQrEntry,
  useBulkInvalidateQr,
  useBulkRevalidateQr,
} from "@/hooks/useQrEntries";
import { isVipMode } from "@/constant/config";


const STATUS_BADGE: Record<QrEntryStatus, { label: string; className: string }> = {
  PENDING: { label: "Pending", className: "bg-gray-50 text-gray-600 border-gray-200" },
  SELFIE_SENT: { label: "Selfie Sent", className: "bg-blue-50 text-blue-700 border-blue-200" },
  SELFIE_DONE: { label: "Selfie Done", className: "bg-purple-50 text-purple-700 border-purple-200" },
  QR_SENT: { label: "QR Sent", className: "bg-yellow-50 text-yellow-700 border-yellow-200" },
  SCANNED: { label: "Scanned", className: "bg-green-50 text-green-700 border-green-200" },
  EXPIRED: { label: "Invalidated", className: "bg-red-50 text-red-600 border-red-200" },
};

interface QrTableProps {
  entries: QrEntryRow[];
  total: number;
  totalPages: number;
  page: number;
  isLoading: boolean;
  isFetching: boolean;
  isSuperAdmin: boolean;
  onPageChange: (page: number) => void;
}

function fmtDate(iso: string | null) {
  if (!iso) return null;
  return new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function SentIcon({ sent, sentAt, label }: { sent: boolean; sentAt: string | null; label: string }) {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          {sent ? (
            <CheckCircle className="h-3.5 w-3.5 text-green-500 cursor-default" />
          ) : (
            <XCircle className="h-3.5 w-3.5 text-muted-foreground/35 cursor-default" />
          )}
        </TooltipTrigger>
        <TooltipContent>
          {sent ? `${label} sent${sentAt ? ` · ${fmtDate(sentAt)}` : ""}` : `${label} not sent`}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

export function QrTable({
  entries,
  total,
  totalPages,
  page,
  isLoading,
  isFetching,
  isSuperAdmin,
  onPageChange,
}: QrTableProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [photoEntry, setPhotoEntry] = useState<QrEntryRow | null>(null);
  const [qrEntry, setQrEntry] = useState<QrEntryRow | null>(null);
  const [actionTarget, setActionTarget] = useState<{
    entry: QrEntryRow;
    action: "invalidate" | "revalidate" | "delete";
  } | null>(null);
  const [bulkActionConfirm, setBulkActionConfirm] = useState<"invalidate" | "revalidate" | null>(null);

  const sendSelfieMail = useBulkSendSelfieMail();
  const sendQrMail = useBulkSendQrMail();
  const invalidateQr = useInvalidateQrEntry();
  const deleteQr = useDeleteQrEntry();
  const bulkInvalidate = useBulkInvalidateQr();
  const bulkRevalidate = useBulkRevalidateQr();

  const selectedIds = useMemo(() => Array.from(selected), [selected]);

  const allPageSelected = useMemo(
    () => entries.length > 0 && entries.every((e) => selected.has(e.id)),
    [entries, selected]
  );

  const somePageSelected = useMemo(
    () => entries.some((e) => selected.has(e.id)),
    [entries, selected]
  );

  const toggleSelect = useCallback((id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }, []);

  const toggleAll = useCallback(() => {
    const allIds = entries.map((e) => e.id);
    if (allPageSelected) {
      setSelected((prev) => {
        const next = new Set(prev);
        allIds.forEach((id) => next.delete(id));
        return next;
      });
    } else {
      setSelected((prev) => {
        const next = new Set(prev);
        allIds.forEach((id) => next.add(id));
        return next;
      });
    }
  }, [entries, allPageSelected]);

  const clearSelected = useCallback(() => setSelected(new Set()), []);

  const handleSendSelfieMail = useCallback(() => {
    sendSelfieMail.mutate(selectedIds, { onSuccess: clearSelected });
  }, [sendSelfieMail, selectedIds, clearSelected]);

  const handleSendQrMail = useCallback(() => {
    sendQrMail.mutate(selectedIds, { onSuccess: clearSelected });
  }, [sendQrMail, selectedIds, clearSelected]);

  const handleBulkInvalidate = useCallback(() => {
    setBulkActionConfirm("invalidate");
  }, []);

  const handleBulkRevalidate = useCallback(() => {
    setBulkActionConfirm("revalidate");
  }, []);

  const handleBulkConfirm = useCallback(() => {
    if (!bulkActionConfirm) return;
    if (bulkActionConfirm === "invalidate") {
      bulkInvalidate.mutate(selectedIds, { onSuccess: () => { clearSelected(); setBulkActionConfirm(null); } });
    } else {
      bulkRevalidate.mutate(selectedIds, { onSuccess: () => { clearSelected(); setBulkActionConfirm(null); } });
    }
  }, [bulkActionConfirm, bulkInvalidate, bulkRevalidate, selectedIds, clearSelected]);

  const handleConfirmAction = useCallback(async () => {
    if (!actionTarget) return;
    const { entry, action } = actionTarget;
    if (action === "delete") {
      deleteQr.mutate(entry.id, { onSuccess: () => setActionTarget(null) });
    } else {
      invalidateQr.mutate({ entryId: entry.id, action }, { onSuccess: () => setActionTarget(null) });
    }
  }, [actionTarget, deleteQr, invalidateQr]);

  const handleSetActionTarget = useCallback(
    (entry: QrEntryRow, action: "invalidate" | "revalidate" | "delete") => {
      setActionTarget({ entry, action });
    },
    []
  );

  const handlePrevPage = useCallback(() => onPageChange(page - 1), [onPageChange, page]);
  const handleNextPage = useCallback(() => onPageChange(page + 1), [onPageChange, page]);

  const isActing = invalidateQr.isPending || deleteQr.isPending;

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full rounded-md" />
        ))}
      </div>
    );
  }

  return (
    <>
      {selected.size > 0 && isSuperAdmin && (
        <div className="flex items-center gap-2 py-2 px-3 bg-blue-50 border border-blue-200 rounded-md flex-wrap">
          <span className="text-xs text-blue-700 font-medium">{selected.size} selected</span>
          { isVipMode && (
          <Button
            size="sm"
            variant="outline"
            onClick={handleSendSelfieMail}
            disabled={sendSelfieMail.isPending}
            className="h-7 text-xs"
          >
            <Mail className="h-3.5 w-3.5 mr-1" />
            {sendSelfieMail.isPending ? "Sending..." : "Selfie Mail"}
          </Button>
          )}
          <Button
            size="sm"
            onClick={handleSendQrMail}
            disabled={sendQrMail.isPending}
            className="h-7 text-xs"
          >
            <QrCode className="h-3.5 w-3.5 mr-1" />
            {sendQrMail.isPending ? "Sending..." : "Send QR"}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={handleBulkInvalidate}
            disabled={bulkInvalidate.isPending}
            className="h-7 text-xs border-red-200 text-red-600 hover:bg-red-50"
          >
            <ShieldOff className="h-3.5 w-3.5 mr-1" />
            {bulkInvalidate.isPending ? "Invalidating..." : "Invalidate"}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={handleBulkRevalidate}
            disabled={bulkRevalidate.isPending}
            className="h-7 text-xs border-green-200 text-green-600 hover:bg-green-50"
          >
            <ShieldCheck className="h-3.5 w-3.5 mr-1" />
            {bulkRevalidate.isPending ? "Revalidating..." : "Revalidate"}
          </Button>
          <Button size="sm" variant="ghost" onClick={clearSelected} className="text-xs h-7">
            Clear
          </Button>
        </div>
      )}

      {entries.length === 0 ? (
        <div className="rounded-md border py-12 text-center text-sm text-muted-foreground">
          No entries found.
        </div>
      ) : (
        <div className="rounded-md border relative">
          {isFetching && !isLoading && (
            <div className="absolute top-2 right-2 z-10">
              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
            </div>
          )}

          <div className="hidden md:block overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  {isSuperAdmin && (
                    <TableHead className="w-10">
                      <Checkbox
                        checked={allPageSelected}
                        ref={(el) => {
                          if (el)
                            (el as HTMLButtonElement).dataset.state =
                              somePageSelected && !allPageSelected
                                ? "indeterminate"
                                : allPageSelected
                                  ? "checked"
                                  : "unchecked";
                        }}
                        onCheckedChange={toggleAll}
                      />
                    </TableHead>
                  )}
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Roll No</TableHead>
                  <TableHead>Dept</TableHead>
                  <TableHead>Status</TableHead>
                  { isVipMode && (
                  <TableHead>Photo</TableHead>
                    )}
                  <TableHead className="text-center w-14">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span className="cursor-default text-xs">S.Mail</span>
                      </TooltipTrigger>
                      <TooltipContent>Selfie mail sent</TooltipContent>
                    </Tooltip>
                  </TableHead>
                  <TableHead className="text-center w-14">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span className="cursor-default text-xs">QR Mail</span>
                      </TooltipTrigger>
                      <TooltipContent>QR mail sent</TooltipContent>
                    </Tooltip>
                  </TableHead>
                  <TableHead>Added By</TableHead>
                  {isSuperAdmin && <TableHead>QR</TableHead>}
                  {isSuperAdmin && <TableHead>Actions</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {entries.map((entry) => {
                  const s = STATUS_BADGE[entry.status];
                  return (
                    <TableRow key={entry.id} className={entry.status === "EXPIRED" ? "opacity-50" : ""}>
                      {isSuperAdmin && (
                        <TableCell>
                          <Checkbox
                            checked={selected.has(entry.id)}
                            onCheckedChange={() => toggleSelect(entry.id)}
                          />
                        </TableCell>
                      )}
                      <TableCell className="font-medium">{entry.name}</TableCell>
                      <TableCell className="text-sm">{entry.email}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{entry.rollNo ?? "-"}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{entry.departmentName ?? "-"}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={s.className}>{s.label}</Badge>
                      </TableCell>
                      {isVipMode && (
                      <TableCell>
                        {entry.photoDataUrl ? (
                          <button onClick={() => setPhotoEntry(entry)}>
                            <img
                              src={entry.photoDataUrl}
                              alt="selfie"
                              className="h-8 w-8 rounded-full object-cover border cursor-pointer hover:opacity-80"
                            />
                          </button>
                        ) : (
                          <ImageIcon className="h-4 w-4 text-muted-foreground/40" />
                        )}
                      </TableCell>
                      )}
                      <TableCell className="text-center">
                        <SentIcon sent={!!entry.selfieMailSentAt} sentAt={entry.selfieMailSentAt} label="Selfie mail" />
                      </TableCell>
                      <TableCell className="text-center">
                        <SentIcon sent={entry.mailSent} sentAt={entry.mailSentAt} label="QR mail" />
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{entry.addedByName}</TableCell>
                      {isSuperAdmin && (
                        <TableCell>
                          {entry.status === "QR_SENT" || entry.status === "SCANNED" ? (
                            <button
                              onClick={() => setQrEntry(entry)}
                              className="text-xs text-primary underline hover:opacity-75"
                            >
                              View QR
                            </button>
                          ) : (
                            <span className="text-xs text-muted-foreground">-</span>
                          )}
                        </TableCell>
                      )}
                      {isSuperAdmin && (
                        <TableCell>
                          <div className="flex items-center gap-1">
                            {entry.status !== "EXPIRED" ? (
                              <Button
                                variant="outline"
                                size="icon"
                                className="h-7 w-7 border-red-200 text-red-600 hover:bg-red-50"
                                title="Invalidate"
                                onClick={() => handleSetActionTarget(entry, "invalidate")}
                                disabled={isActing}
                              >
                                <ShieldOff className="h-3.5 w-3.5" />
                              </Button>
                            ) : (
                              <Button
                                variant="outline"
                                size="icon"
                                className="h-7 w-7 border-green-200 text-green-600 hover:bg-green-50"
                                title="Revalidate"
                                onClick={() => handleSetActionTarget(entry, "revalidate")}
                                disabled={isActing}
                              >
                                <ShieldCheck className="h-3.5 w-3.5" />
                              </Button>
                            )}
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-7 w-7 border-red-200 text-red-600 hover:bg-red-50"
                              title="Delete"
                              onClick={() => handleSetActionTarget(entry, "delete")}
                              disabled={isActing}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </TableCell>
                      )}
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          <div className="flex flex-col gap-3 md:hidden p-3">
            {entries.map((entry) => {
              const s = STATUS_BADGE[entry.status];
              return (
                <div
                  key={entry.id}
                  className={`rounded-lg border bg-card p-4 space-y-3 ${entry.status === "EXPIRED" ? "opacity-50" : ""}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm truncate">{entry.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{entry.email}</p>
                    </div>
                    {isSuperAdmin && (
                      <Checkbox
                        checked={selected.has(entry.id)}
                        onCheckedChange={() => toggleSelect(entry.id)}
                      />
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="outline" className={`text-xs ${s.className}`}>{s.label}</Badge>
                    {isVipMode && (
                  <>
                    {entry.photoDataUrl ? (
                      <button onClick={() => setPhotoEntry(entry)}>
                        <img
                          src={entry.photoDataUrl}
                          alt="selfie"
                          className="h-10 w-10 rounded-full object-cover border cursor-pointer hover:opacity-80"
                          />
                      </button>
                    ) : (
                      <ImageIcon className="h-5 w-5 text-muted-foreground/40" />
                    )}
                    </>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {entry.rollNo && (
                      <>
                        <div className="font-medium text-muted-foreground">Roll No</div>
                        <div className="text-right">{entry.rollNo}</div>
                      </>
                    )}
                    {entry.departmentName && (
                      <>
                        <div className="font-medium text-muted-foreground">Department</div>
                        <div className="text-right text-primary">{entry.departmentName}</div>
                      </>
                    )}
                    <div className="font-medium text-muted-foreground">Added By</div>
                    <div className="text-right">{entry.addedByName}</div>
                  </div>

                  <div className="flex items-center gap-4 pt-1 border-t text-xs">
                    <div className="flex items-center gap-2">
                      <SentIcon sent={!!entry.selfieMailSentAt} sentAt={entry.selfieMailSentAt} label="Selfie" />
                      <span className="text-muted-foreground">Selfie</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <SentIcon sent={entry.mailSent} sentAt={entry.mailSentAt} label="QR" />
                      <span className="text-muted-foreground">QR</span>
                    </div>
                  </div>

                  {isSuperAdmin && (
                    <div className="flex gap-2 pt-1 border-t">
                      {(entry.status === "QR_SENT" || entry.status === "SCANNED") && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-8 flex-1 text-xs"
                          onClick={() => setQrEntry(entry)}
                          disabled={isActing}
                        >
                          <Eye className="h-3.5 w-3.5 mr-1" />
                          View QR
                        </Button>
                      )}
                      <div className="flex items-center gap-1">
                        {entry.status !== "EXPIRED" ? (
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-7 w-7 border-red-200 text-red-600 hover:bg-red-50"
                            onClick={() => handleSetActionTarget(entry, "invalidate")}
                            disabled={isActing}
                          >
                            <ShieldOff className="h-3.5 w-3.5" />
                          </Button>
                        ) : (
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-7 w-7 border-green-200 text-green-600 hover:bg-green-50"
                            onClick={() => handleSetActionTarget(entry, "revalidate")}
                            disabled={isActing}
                          >
                            <ShieldCheck className="h-3.5 w-3.5" />
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-7 w-7 border-red-200 text-red-600 hover:bg-red-50"
                          onClick={() => handleSetActionTarget(entry, "delete")}
                          disabled={isActing}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="border-t px-3 md:px-4 py-2.5 flex items-center justify-between gap-2 md:gap-4 flex-wrap">
            <p className="text-xs text-muted-foreground">
              {total} result{total !== 1 ? "s" : ""}
            </p>
            <div className="flex items-center gap-1 md:gap-2">
              <p className="text-xs text-muted-foreground whitespace-nowrap">
                Page {page} of {totalPages}
              </p>
              <Button
                variant="outline"
                size="icon"
                className="h-7 w-7"
                onClick={handlePrevPage}
                disabled={page <= 1 || isFetching}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-7 w-7"
                onClick={handleNextPage}
                disabled={page >= totalPages || isFetching}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}

      <Dialog open={!!photoEntry} onOpenChange={() => setPhotoEntry(null)}>
        <DialogContent className="sm:max-w-[320px]">
          <DialogHeader>
            <DialogTitle>{photoEntry?.name}</DialogTitle>
          </DialogHeader>
          {photoEntry?.photoDataUrl && (
            <div className="flex flex-col items-center gap-3 py-2">
              <img
                src={photoEntry.photoDataUrl}
                alt="Selfie"
                className="w-48 h-48 md:h-64 md:w-64 rounded-full object-cover border shadow"
              />
              <p className="text-sm text-muted-foreground text-center">{photoEntry.email}</p>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {isSuperAdmin && (
        <Dialog open={!!qrEntry} onOpenChange={() => setQrEntry(null)}>
          <DialogContent className="sm:max-w-[320px] md:max-w-[400px]">
            <DialogHeader>
              <DialogTitle>QR Code — {qrEntry?.name}</DialogTitle>
            </DialogHeader>
            {qrEntry && (
              <div className="flex flex-col items-center gap-3 py-2">
                <div className="p-4 bg-white rounded-md border">
                  <QRCodeSVG
                    value={qrEntry.qrToken}
                    className="h-48 w-48 md:h-64 md:w-64"
                    level="H"
                    bgColor="#ffffff"
                    fgColor="#110b06"
                  />
                </div>
                <p className="text-xs text-muted-foreground text-center">{qrEntry.email}</p>
              </div>
            )}
          </DialogContent>
        </Dialog>
      )}

      <AlertDialog open={!!bulkActionConfirm} onOpenChange={() => setBulkActionConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {bulkActionConfirm === "invalidate" ? "Bulk Invalidate" : "Bulk Revalidate"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {bulkActionConfirm === "invalidate"
                ? `Invalidate ${selected.size} selected entr${selected.size === 1 ? "y" : "ies"}? They will no longer be scannable.`
                : `Revalidate ${selected.size} selected entr${selected.size === 1 ? "y" : "ies"}? Their scan status will be reset.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={bulkInvalidate.isPending || bulkRevalidate.isPending}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleBulkConfirm}
              disabled={bulkInvalidate.isPending || bulkRevalidate.isPending}
              className={bulkActionConfirm === "invalidate" ? "bg-red-600 hover:bg-red-700" : ""}
            >
              {bulkInvalidate.isPending || bulkRevalidate.isPending
                ? "Processing..."
                : bulkActionConfirm === "invalidate" ? "Invalidate All" : "Revalidate All"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={!!actionTarget} onOpenChange={() => setActionTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {actionTarget?.action === "invalidate" && "Invalidate QR Entry"}
              {actionTarget?.action === "revalidate" && "Revalidate QR Entry"}
              {actionTarget?.action === "delete" && "Delete QR Entry"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {actionTarget?.action === "invalidate" && (
                <>Invalidate QR for <span className="font-semibold">{actionTarget.entry.name}</span>? This prevents scanning.</>
              )}
              {actionTarget?.action === "revalidate" && (
                <>Revalidate QR for <span className="font-semibold">{actionTarget.entry.name}</span>? This generates a new token and resets scan status.</>
              )}
              {actionTarget?.action === "delete" && (
                <>Permanently delete <span className="font-semibold">{actionTarget.entry.name}</span>? This cannot be undone.</>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isActing}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmAction}
              disabled={isActing}
              className={actionTarget?.action !== "revalidate" ? "bg-red-600 hover:bg-red-700" : ""}
            >
              {isActing ? "Processing..." : "Confirm"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}