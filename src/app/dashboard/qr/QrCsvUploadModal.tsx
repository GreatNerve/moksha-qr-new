"use client";

import { useState } from "react";
import Papa from "papaparse";
import { useDropzone } from "react-dropzone";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { UploadCloud, X } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

interface CsvRow {
  name: string;
  email: string;
  rollNo?: string;
  departmentName?: string;
  departmentCode?: string;
  _status: "pending" | "created" | "duplicate" | "error";
  _error?: string;
}

interface QrCsvUploadModalProps {
  open: boolean;
  onClose: () => void;
  validDate: string;
}

export function QrCsvUploadModal({ open, onClose, validDate }: QrCsvUploadModalProps) {
  const [rows, setRows] = useState<CsvRow[]>([]);
  const [uploading, setUploading] = useState(false);
  const [done, setDone] = useState(false);
  const qc = useQueryClient();

  const onDrop = (files: File[]) => {
    if (!files.length) return;
    Papa.parse<Record<string, string>>(files[0], {
      header: true,
      skipEmptyLines: true,
      complete: (result) => {
        const parsed: CsvRow[] = result.data.map((row) => ({
          name: row["name"] ?? row["Name"] ?? "",
          email: row["email"] ?? row["Email"] ?? "",
          rollNo: row["rollNo"] ?? row["Roll No"] ?? undefined,
          departmentName: row["departmentName"] ?? row["Department"] ?? undefined,
          departmentCode: row["departmentCode"] ?? row["Dept Code"] ?? undefined,
          issuerRole: row["issuerRole"] ?? row["Role"] ?? "OTHER",
          _status: "pending",
        }));
        setRows(parsed);
        setDone(false);
      },
    });
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { "text/csv": [".csv"] },
    onDrop,
    multiple: false,
  });

  const handleUpload = async () => {
    setUploading(true);
    try {
      const res = await fetch("/api/qr/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rows: rows.map(({ _status, _error, ...r }) => r),
          validDate,
        }),
      });
      const json = await res.json();
      if (!res.ok) { toast.error(json.message ?? "Upload failed"); return; }

      const results: { email: string; status: string; error?: string }[] = json.data.results;
      const resultMap = new Map(results.map((r) => [r.email, r]));

      setRows((prev) =>
        prev.map((r) => {
          const result = resultMap.get(r.email);
          return { ...r, _status: (result?.status as CsvRow["_status"]) ?? "error", _error: result?.error };
        })
      );

      qc.invalidateQueries({ queryKey: ["qr-entries"] });
      toast.success(`Uploaded: ${results.filter((r) => r.status === "created").length} created`);
      setDone(true);
    } catch {
      toast.error("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleClose = () => {
    setRows([]);
    setDone(false);
    onClose();
  };

  const statusBadge = (s: CsvRow["_status"]) => {
    if (s === "created") return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Created</Badge>;
    if (s === "duplicate") return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">Duplicate</Badge>;
    if (s === "error") return <Badge variant="destructive">Error</Badge>;
    return <Badge variant="outline">Pending</Badge>;
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-3xl max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Bulk Upload QR Entries</DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-auto space-y-4 py-2">
          {rows.length === 0 ? (
            <div>
              <div
                {...getRootProps()}
                className={`border-dashed border-2 rounded-md p-8 text-center cursor-pointer transition-colors ${isDragActive ? "border-primary bg-primary/5" : "border-muted-foreground/30"}`}
              >
                <input {...getInputProps()} />
                <UploadCloud className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  {isDragActive ? "Drop CSV here" : "Drag & drop a CSV or click to select"}
                </p>
              </div>
              <div className="mt-3 rounded-md bg-muted p-3 text-xs text-muted-foreground space-y-1">
                <p className="font-medium">Expected CSV columns:</p>
                <p>name, email, rollNo (optional), departmentName (optional)</p>
              </div>
            </div>
          ) : (
            <div className="rounded-md border overflow-hidden">
              <table className="w-full text-xs">
                <thead className="bg-muted">
                  <tr>
                    <th className="px-3 py-2 text-left">Name</th>
                    <th className="px-3 py-2 text-left">Email</th>
                    <th className="px-3 py-2 text-left">Roll No</th>
                    <th className="px-3 py-2 text-left">Dept</th>
                    <th className="px-3 py-2 text-left">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, i) => (
                    <tr key={i} className="border-t">
                      <td className="px-3 py-2">{row.name}</td>
                      <td className="px-3 py-2">{row.email}</td>
                      <td className="px-3 py-2 text-muted-foreground">{row.rollNo ?? "-"}</td>
                      <td className="px-3 py-2 text-muted-foreground">{row.departmentName ?? "-"}</td>
                      <td className="px-3 py-2">
                        {statusBadge(row._status)}
                        {row._error && <p className="text-destructive text-xs mt-0.5">{row._error}</p>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <DialogFooter className="pt-2">
          {rows.length > 0 && (
            <Button variant="outline" onClick={() => { setRows([]); setDone(false); }}>
              <X className="h-4 w-4 mr-1" /> Clear
            </Button>
          )}
          <Button type="button" variant="outline" onClick={handleClose}>Close</Button>
          {rows.length > 0 && !done && (
            <Button onClick={handleUpload} disabled={uploading}>
              {uploading ? "Uploading..." : `Upload ${rows.filter((r) => r._status === "pending").length} rows`}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}