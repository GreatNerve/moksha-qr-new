"use client";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, ScanLine, XCircle } from "lucide-react";
import type { DrawerState } from "@/hooks/useQrScanner";
import { cn } from "@/lib/utils";
import { isVipMode } from "@/constant/config";

interface ScannerDrawerProps {
  state: DrawerState;
  countdown: number;
  onClose: () => void;
}

export function ScannerDrawer({
  state,
  countdown,
  onClose,
}: ScannerDrawerProps) {
  const entry =
    state?.type === "success" || state?.type === "already_scanned"
      ? state.entry
      : null;
  const isSuccess = state?.type === "success";
  const isAlreadyScanned = state?.type === "already_scanned";

  return (
    <Sheet open={state !== null} onOpenChange={onClose}>
      <SheetContent
        side="bottom"
        style={{
          background: "#1e1108",
          borderTopWidth: 1,
          borderRightWidth: 0,
          borderBottomWidth: 0,
          borderLeftWidth: 0,
          borderStyle: "solid",
          borderColor: "rgba(103,80,51,0.35)",
          borderRadius: "16px 16px 0 0",
          zIndex: 50,
          padding: "24px 20px",
          paddingBottom: "calc(env(safe-area-inset-bottom, 16px) + 24px)",
        }}
      >
        <SheetHeader className="mb-5">
          <SheetTitle className="flex items-center justify-between text-[#FDF8CD]">
            <div className="flex items-center gap-2">
              {isSuccess && (
                <Badge className="bg-green-600 text-white border-0 text-sm px-3 py-1 flex items-center gap-1.5">
                  <CheckCircle className="w-3.5 h-3.5" strokeWidth={2} /> Valid
                  Entry
                </Badge>
              )}
              {isAlreadyScanned && (
                <Badge
                  variant="destructive"
                  className="text-sm px-3 py-1 flex items-center gap-1.5"
                >
                  <ScanLine className="w-3.5 h-3.5" strokeWidth={2} /> Already
                  Scanned
                </Badge>
              )}
              {state?.type === "invalid" && (
                <Badge
                  variant="destructive"
                  className="text-sm px-3 py-1 flex items-center gap-1.5"
                >
                  <XCircle className="w-3.5 h-3.5" strokeWidth={2} /> Invalid QR
                </Badge>
              )}
            </div>
            <span className="text-xs tabular-nums text-[#FDF8CD]/35">
              {countdown}s
            </span>
          </SheetTitle>
        </SheetHeader>

        <div className="space-y-4 pb-2">
          {state?.type === "invalid" && (
            <div
              className="rounded-lg p-4 text-center"
              style={{
                background: "rgba(51,28,29,0.5)",
                border: "1px solid rgba(196,122,130,0.3)",
              }}
            >
              <p className="text-sm text-[#e08a90]">{state.reason}</p>
            </div>
          )}

          {entry && (
            <>
              <div className="flex justify-center">
                {isVipMode && (
                  <>
                    {entry.photoDataUrl ? (
                      <img
                        src={entry.photoDataUrl}
                        alt="Photo"
                        className="h-36 w-36 rounded-full object-cover"
                        style={{
                          borderWidth: 3,
                          borderStyle: "solid",
                          borderColor: isSuccess
                            ? "rgba(34,197,94,0.7)"
                            : "rgba(239,68,68,0.6)",
                          boxShadow: isSuccess
                            ? "0 0 20px rgba(34,197,94,0.25)"
                            : "0 0 20px rgba(239,68,68,0.2)",
                        }}
                      />
                    ) : (
                      <div
                        className="h-36 w-36 rounded-full flex items-center justify-center text-4xl font-bold text-[#FDF8CD]"
                        style={{
                          background: isSuccess
                            ? "rgba(34,197,94,0.15)"
                            : "rgba(239,68,68,0.15)",
                          border: `2px solid ${isSuccess ? "rgba(34,197,94,0.4)" : "rgba(239,68,68,0.4)"}`,
                          boxShadow: isSuccess
                            ? "0 0 20px rgba(34,197,94,0.2)"
                            : "0 0 20px rgba(239,68,68,0.15)",
                        }}
                      >
                        {entry.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </>
                )}
              </div>

              <div className="text-center">
                <p className="font-bold text-xl text-[#FDF8CD]">{entry.name}</p>
                <p className="text-sm text-[#FDF8CD]/50 mt-0.5">
                  {entry.email}
                </p>
              </div>

              <div
                className={cn(
                  "grid",
                  entry.rollNo ? "grid-cols-2" : "grid-cols-1",
                  "gap-4",
                )}
              >
                <InfoCard
                  label="Valid Date"
                  value={new Date(entry.validDate).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                />
                {entry.rollNo && (
                  <InfoCard label="Roll No" value={entry.rollNo} />
                )}
                {isAlreadyScanned && state.scannedAt && (
                  <InfoCard
                    label="Last Scanned At"
                    value={new Date(state.scannedAt).toLocaleString("en-IN")}
                    colSpan
                    danger
                  />
                )}
              </div>
            </>
          )}

          <button
            onClick={onClose}
            className="w-full py-3 text-sm tracking-widest uppercase text-[#FDF8CD] border-none cursor-pointer"
            style={{
              background:
                "linear-gradient(135deg, #331C1D 0%, #675033 50%, #466269 100%)",
              clipPath:
                "polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px))",
            }}
          >
            Scan Next
          </button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function InfoCard({
  label,
  value,
  colSpan,
  danger,
}: {
  label: string;
  value: string;
  colSpan?: boolean;
  danger?: boolean;
}) {
  return (
    <div
      className={`rounded-lg p-4 ${colSpan ? "col-span-2" : ""}`}
      style={{
        background: danger ? "rgba(51,28,29,0.5)" : "rgba(103,80,51,0.15)",
        border: `1px solid ${danger ? "rgba(196,122,130,0.3)" : "rgba(103,80,51,0.2)"}`,
      }}
    >
      <p
        className="text-[10px] uppercase tracking-wider mb-1.5"
        style={{ color: danger ? "#c47a82" : "rgba(253,248,205,0.35)" }}
      >
        {label}
      </p>
      <p
        className="font-semibold text-sm"
        style={{ color: danger ? "#e08a90" : "#FDF8CD" }}
      >
        {value}
      </p>
    </div>
  );
}
