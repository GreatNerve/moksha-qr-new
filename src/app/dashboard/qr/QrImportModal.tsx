"use client";

import { useState } from "react";
import { useDropzone } from "react-dropzone";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { UploadCloud, CheckCircle, XCircle, Copy } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

interface ImportResult {
  message: string;
  imported: number;
  duplicates: number;
  errors: number;
}

interface QrImportModalProps {
  open: boolean;
  onClose: () => void;
}

export function QrImportModal({ open, onClose }: QrImportModalProps) {
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);
  const qc = useQueryClient();

  const onDrop = async (files: File[]) => {
    if (!files.length) return;
    setUploading(true);
    setResult(null);

    const formData = new FormData();
    formData.append("file", files[0]);

    try {
      const res = await fetch("/api/qr/import", { method: "POST", body: formData });
      const json = await res.json();
      if (!res.ok) { toast.error(json.message ?? "Import failed"); return; }

      const imported = json.results?.filter((r: { status: string }) => r.status === "imported").length ?? 0;
      const duplicates = json.results?.filter((r: { status: string }) => r.status === "duplicate").length ?? 0;
      const errors = json.results?.filter((r: { status: string }) => r.status === "error").length ?? 0;

      setResult({ message: json.message, imported, duplicates, errors });
      qc.invalidateQueries({ queryKey: ["qr-entries"] });
      toast.success(`${imported} imported${duplicates > 0 ? ` · ${duplicates} duplicate${duplicates > 1 ? "s" : ""}` : ""}${errors > 0 ? ` · ${errors} error${errors > 1 ? "s" : ""}` : ""}`);
    } catch {
      toast.error("Import failed");
    } finally {
      setUploading(false);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { "application/zip": [".zip"] },
    onDrop,
    multiple: false,
    disabled: uploading,
  });

  const handleClose = () => {
    setResult(null);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>Import QR Entries from ZIP</DialogTitle>
        </DialogHeader>

        <div className="py-2 space-y-4">
          {!result ? (
            <div
              {...getRootProps()}
              className={`border-dashed border-2 rounded-md p-8 text-center cursor-pointer transition-colors ${isDragActive ? "border-primary bg-primary/5" : "border-muted-foreground/30"} ${uploading ? "opacity-50 pointer-events-none" : ""}`}
            >
              <input {...getInputProps()} />
              <UploadCloud className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                {uploading ? "Importing..." : isDragActive ? "Drop ZIP here" : "Drag & drop export ZIP or click"}
              </p>
              <p className="text-xs text-muted-foreground mt-1">Departments created automatically if missing</p>
            </div>
          ) : (
            <div className="rounded-md border p-4 space-y-4">
              <div className="space-y-2">
                {result.imported > 0 && (
                  <div className="flex items-center gap-2 text-sm text-green-700">
                    <CheckCircle className="h-4 w-4 shrink-0" />
                    <span>{result.imported} imported successfully</span>
                  </div>
                )}
                {result.duplicates > 0 && (
                  <div className="flex items-center gap-2 text-sm text-yellow-700">
                    <Copy className="h-4 w-4 shrink-0" />
                    <span>{result.duplicates} duplicate{result.duplicates > 1 ? "s" : ""} skipped (already exist for that date)</span>
                  </div>
                )}
                {result.errors > 0 && (
                  <div className="flex items-center gap-2 text-sm text-destructive">
                    <XCircle className="h-4 w-4 shrink-0" />
                    <span>{result.errors} error{result.errors > 1 ? "s" : ""} — check console</span>
                  </div>
                )}
              </div>
              {result.imported === 0 && result.duplicates > 0 && result.errors === 0 && (
                <p className="text-xs text-muted-foreground">All entries already exist — nothing was imported.</p>
              )}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>Close</Button>
          {result && (
            <Button onClick={() => setResult(null)}>Import Another</Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}