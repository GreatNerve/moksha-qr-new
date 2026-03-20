"use client";

import { QRCodeSVG } from "qrcode.react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { QrCode } from "lucide-react";

interface QrLoginModalProps {
  open: boolean;
  onClose: () => void;
  user: {
    id: string;
    name: string | null;
    email: string;
    role: string;
    token: string;
  } | null;
}

export function QrLoginModal({ open, onClose, user }: QrLoginModalProps) {
  if (!user) return null;

  const qrUrl = `${process.env.NEXT_PUBLIC_BASE_URL}/qr-login?token=${user.token}`;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[320px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <QrCode className="h-5 w-5" />
            Scanner QR Login
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-col items-center gap-4 py-2">
          <div className="flex flex-col items-center gap-1 text-center">
            <p className="text-sm font-medium">{user.name || "No name"}</p>
            <p className="text-xs text-muted-foreground">{user.email}</p>
            <Badge variant="outline" className="mt-1 text-xs">{user.role}</Badge>
          </div>

          <div className="rounded-md border p-4 bg-white">
            <QRCodeSVG
              value={qrUrl}
              size={200}
              bgColor="#ffffff"
              fgColor="#110b06"
              level="H"
            />
          </div>

          <p className="text-center text-xs text-muted-foreground px-2">
            Scan to instantly log in as this scanner.
          </p>
          <p className="max-w-[200px] break-words text-center text-xs text-muted-foreground">
            {qrUrl}
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}