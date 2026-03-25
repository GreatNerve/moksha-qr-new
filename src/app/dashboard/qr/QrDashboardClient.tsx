"use client";

import { useState, useCallback } from "react";
import {
  useQrEntries,
  useBulkSendSelfieMail,
  useBulkSendQrMail,
  useSendAllSelfieMails,
  useSendAllQrMails,
  type QrFilters,
  type QrEntryStatus,
} from "@/hooks/useQrEntries";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { QrTable } from "./QrTable";
import { CreateQrModal } from "./CreateQrModal";
import { QrCsvUploadModal } from "./QrCsvUploadModal";
import { QrImportModal } from "./QrImportModal";
import { Plus, Upload, Download, FileUp, Mail, QrCode } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { format } from "date-fns";
import { isVipMode } from "@/constant/config";

interface QrDashboardClientProps {
  canCreate: boolean;
  isSuperAdmin: boolean;
}

const ALL_STATUSES: { value: QrEntryStatus | "ALL"; label: string }[] = [
  { value: "ALL", label: "All statuses" },
  { value: "PENDING", label: "Pending" },
  { value: "SELFIE_SENT", label: "Selfie Sent" },
  { value: "SELFIE_DONE", label: "Selfie Done" },
  { value: "QR_SENT", label: "QR Sent" },
  { value: "SCANNED", label: "Scanned" },
  { value: "EXPIRED", label: "Invalidated" },
];

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

function todayStr() {
  return format(new Date(), "yyyy-MM-dd");
}

export function QrDashboardClient({
  canCreate,
  isSuperAdmin,
}: QrDashboardClientProps) {
  const [date, setDate] = useState(todayStr());
  const [createOpen, setCreateOpen] = useState(false);
  const [csvOpen, setCsvOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);

  const [filters, setFilters] = useState<QrFilters>({
    page: 1,
    pageSize: 25,
    search: "",
    status: "ALL",
    department: "ALL",
  });

  const updateFilter = useCallback(
    <K extends keyof QrFilters>(key: K, value: QrFilters[K]) => {
      setFilters((prev) => ({
        ...prev,
        [key]: value,
        page: key === "page" ? (value as number) : 1,
      }));
    },
    [],
  );

  const { data, isLoading, isFetching } = useQrEntries(new Date(date), filters);
  const sendSelfieMail = useBulkSendSelfieMail();
  const sendQrMail = useBulkSendQrMail();
  const sendAllSelfieMails = useSendAllSelfieMails();
  const sendAllQrMails = useSendAllQrMails();

  const stats = data?.stats;

  const handleSendAllSelfieMail = () => {
    sendAllSelfieMails.mutate(date);
  };

  const handleSendAllQrMail = () => {
    sendAllQrMails.mutate(date);
  };

  const handleExport = () => {
    window.open(`/api/qr/export?date=${date}`, "_blank");
  };

  if (!isSuperAdmin && !canCreate) {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 justify-between">
          <div className="flex items-center gap-2 flex-wrap">
            <Input
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setFilters((f) => ({ ...f, page: 1 }));
              }}
              className="w-44"
            />
            {stats && (
              <div className="hidden sm:flex items-center gap-3 text-sm text-muted-foreground">
                <span>{stats.total} total</span>
                <span>·</span>
                <span className="text-green-600">{stats.scanned} scanned</span>
                <span>·</span>
                <span className="text-yellow-600">{stats.qrSent} QR sent</span>
                <span>·</span>
                <span className="text-purple-600">
                  {stats.selfieDone} selfie done
                </span>
                <span>·</span>
                <span>{stats.pending} pending</span>
                {stats.expired > 0 && (
                  <>
                    <span>·</span>
                    <span className="text-red-500">
                      {stats.expired} invalidated
                    </span>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {stats && (
          <div className="sm:hidden flex gap-3 text-sm text-muted-foreground flex-wrap">
            <span>{stats.total} total</span>
            <span className="text-green-600">{stats.scanned} scanned</span>
            <span className="text-yellow-600">{stats.qrSent} QR sent</span>
            <span className="text-purple-600">
              {stats.selfieDone} selfie done
            </span>
            <span>{stats.pending} pending</span>
            {stats.expired > 0 && (
              <span className="text-red-500">{stats.expired} invalidated</span>
            )}
          </div>
        )}

        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative flex-1 min-w-[180px]">
            <Input
              placeholder="Search name, email, roll no..."
              value={filters.search}
              onChange={(e) => updateFilter("search", e.target.value)}
              className="pl-3"
            />
          </div>

          <Select
            value={filters.status}
            onValueChange={(v) =>
              updateFilter("status", v as QrEntryStatus | "ALL")
            }
          >
            <SelectTrigger className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ALL_STATUSES.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {stats && stats.departments.length > 0 && (
            <Select
              value={filters.department}
              onValueChange={(v) => updateFilter("department", v)}
            >
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All departments</SelectItem>
                {stats.departments.map((d) => (
                  <SelectItem key={d} value={d}>
                    {d}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          <Select
            value={String(filters.pageSize)}
            onValueChange={(v) => updateFilter("pageSize", Number(v))}
          >
            <SelectTrigger className="w-20">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PAGE_SIZE_OPTIONS.map((n) => (
                <SelectItem key={n} value={String(n)}>
                  {n} rows
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <QrTable
          entries={data?.entries ?? []}
          total={data?.total ?? 0}
          totalPages={data?.totalPages ?? 1}
          page={filters.page}
          isLoading={isLoading}
          isFetching={isFetching}
          isSuperAdmin={isSuperAdmin}
          onPageChange={(p) => updateFilter("page", p)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 justify-between">
        <div className="flex items-center gap-2 flex-wrap">
          <Input
            type="date"
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              setFilters((f) => ({ ...f, page: 1 }));
            }}
            className="w-44"
          />
          {stats && (
            <div className="hidden sm:flex items-center gap-3 text-sm text-muted-foreground">
              <span>{stats.total} total</span>
              <span>·</span>
              <span className="text-green-600">{stats.scanned} scanned</span>
              <span>·</span>
              <span className="text-yellow-600">{stats.qrSent} QR sent</span>
              <span>·</span>
              <span className="text-purple-600">
                {stats.selfieDone} selfie done
              </span>
              <span>·</span>
              <span>{stats.pending} pending</span>
              {stats.expired > 0 && (
                <>
                  <span>·</span>
                  <span className="text-red-500">
                    {stats.expired} invalidated
                  </span>
                </>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {isSuperAdmin && (
            <>
              {isVipMode && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleSendAllSelfieMail}
                  disabled={sendAllSelfieMails.isPending}
                  title="Send selfie mail to all who haven't received it"
                >
                  <Mail className="h-4 w-4 mr-1" />
                  {sendAllSelfieMails.isPending
                    ? "Sending..."
                    : "Send All Selfie Mails"}
                </Button>
              )}
              <Button
                size="sm"
                variant="outline"
                onClick={handleSendAllQrMail}
                disabled={sendAllQrMails.isPending}
                title="Send QR mail to all with selfie done but QR not yet sent"
              >
                <QrCode className="h-4 w-4 mr-1" />
                {sendAllQrMails.isPending ? "Sending..." : "Send All QR Mails"}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setCsvOpen(true)}
              >
                <Upload className="h-4 w-4 mr-1" />
                CSV Upload
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setImportOpen(true)}
              >
                <FileUp className="h-4 w-4 mr-1" />
                Import ZIP
              </Button>
              <Button size="sm" onClick={() => setCreateOpen(true)}>
                <Plus className="h-4 w-4 mr-1" />
                Add Entry
              </Button>
            </>
          )}
          <Button size="sm" variant="outline" onClick={handleExport}>
            <Download className="h-4 w-4 mr-1" />
            Export ZIP
          </Button>
        </div>
      </div>

      {stats && (
        <div className="sm:hidden flex gap-3 text-sm text-muted-foreground flex-wrap">
          <span>{stats.total} total</span>
          <span className="text-green-600">{stats.scanned} scanned</span>
          <span className="text-yellow-600">{stats.qrSent} QR sent</span>
          <span className="text-purple-600">
            {stats.selfieDone} selfie done
          </span>
          <span>{stats.pending} pending</span>
          {stats.expired > 0 && (
            <span className="text-red-500">{stats.expired} invalidated</span>
          )}
        </div>
      )}

      <div className="flex items-center gap-2 flex-wrap">
        <div className="relative flex-1 min-w-[180px]">
          <Input
            placeholder="Search name, email, roll no..."
            value={filters.search}
            onChange={(e) => updateFilter("search", e.target.value)}
            className="pl-3"
          />
        </div>

        <Select
          value={filters.status}
          onValueChange={(v) =>
            updateFilter("status", v as QrEntryStatus | "ALL")
          }
        >
          <SelectTrigger className="w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ALL_STATUSES.map((s) => (
              <SelectItem key={s.value} value={s.value}>
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {stats && stats.departments.length > 0 && (
          <Select
            value={filters.department}
            onValueChange={(v) => updateFilter("department", v)}
          >
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All departments</SelectItem>
              {stats.departments.map((d) => (
                <SelectItem key={d} value={d}>
                  {d}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        <Select
          value={String(filters.pageSize)}
          onValueChange={(v) => updateFilter("pageSize", Number(v))}
        >
          <SelectTrigger className="w-20">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PAGE_SIZE_OPTIONS.map((n) => (
              <SelectItem key={n} value={String(n)}>
                {n} rows
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <QrTable
        entries={data?.entries ?? []}
        total={data?.total ?? 0}
        totalPages={data?.totalPages ?? 1}
        page={filters.page}
        isLoading={isLoading}
        isFetching={isFetching}
        isSuperAdmin={isSuperAdmin}
        onPageChange={(p) => updateFilter("page", p)}
      />

      {isSuperAdmin && (
        <>
          <CreateQrModal
            open={createOpen}
            onClose={() => setCreateOpen(false)}
            defaultDate={date}
          />
          <QrCsvUploadModal
            open={csvOpen}
            onClose={() => setCsvOpen(false)}
            validDate={date}
          />
          <QrImportModal
            open={importOpen}
            onClose={() => setImportOpen(false)}
          />
        </>
      )}
    </div>
  );
}
