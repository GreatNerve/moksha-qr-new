import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth/auth";
import { hasPermission } from "@/lib/permissions";
import { importQrEntries } from "@/servies/qr.service";
import { QrEntryStatus } from "@prisma/client";
import JSZip from "jszip";
import Papa from "papaparse";

export async function POST(req: NextRequest) {
  const session = await auth();
  const user = session?.user;
  if (!user?.id) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  if (!hasPermission(user, "QR", "CREATE")) return NextResponse.json({ message: "Forbidden" }, { status: 403 });

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    if (!file) return NextResponse.json({ message: "No file provided" }, { status: 400 });

    const arrayBuffer = await file.arrayBuffer();
    const zip = await JSZip.loadAsync(arrayBuffer);

    const csvFile = Object.values(zip.files).find((f) => f.name.endsWith(".csv") && !f.dir);
    if (!csvFile) return NextResponse.json({ message: "No CSV found in ZIP" }, { status: 400 });

    const csvText = await csvFile.async("text");
    const parsed = Papa.parse<Record<string, string>>(csvText, { header: true, skipEmptyLines: true });

    const photoMap = new Map<string, string>();
    for (const [name, zipEntry] of Object.entries(zip.files)) {
      if (name.startsWith("photos/") && !zipEntry.dir) {
        const id = name.replace("photos/", "").replace(/\.[^.]+$/, "");
        const base64 = await zipEntry.async("base64");
        photoMap.set(id, base64);
      }
    }

    const rows = parsed.data.map((row) => ({
      id: row.id,
      name: row.name,
      email: row.email,
      rollNo: row.rollNo || undefined,
      departmentName: row.departmentName || undefined,
      departmentCode: row.departmentCode || undefined,
      validDate: row.validDate,
      photoBase64: photoMap.get(row.id) || undefined,
      photoMimeType: row.photoMimeType || undefined,
      status: (row.status as QrEntryStatus) || undefined,
      scanned: row.scanned === "true",
      scannedAt: row.scannedAt || undefined,
      mailSent: row.mailSent === "true",
      mailSentAt: row.mailSentAt || undefined,
      selfieMailSentAt: row.selfieMailSentAt || undefined,
    }));

    const results = await importQrEntries({ rows, addedByName: user.name ?? user.email ?? "Unknown" });

    const imported = results.filter((r) => r.status === "imported").length;
    const errors = results.filter((r) => r.status === "error").length;

    return NextResponse.json({
      success: true,
      message: `Imported ${imported} entries, ${errors} errors`,
      results,
    });
  } catch (e: any) {
    return NextResponse.json({ success: false, message: e?.message ?? "Import failed" }, { status: 500 });
  }
}