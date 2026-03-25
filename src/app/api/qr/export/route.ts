import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth/auth";
import { hasPermission } from "@/lib/permissions";
import { getExportDataForDate } from "@/servies/qr.service";
import JSZip from "jszip";
import Papa from "papaparse";
import { isVipMode } from "@/constant/config";

export async function GET(req: NextRequest) {
  const session = await auth();
  const user = session?.user;
  if (!user?.id) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  if (!hasPermission(user, "QR", "VIEW")) return NextResponse.json({ message: "Forbidden" }, { status: 403 });

  try {
    const dateStr = req.nextUrl.searchParams.get("date");
    if (!dateStr) {
      return NextResponse.json({ message: "Date parameter required" }, { status: 400 });
    }

    const date = new Date(dateStr);

    if (isNaN(date.getTime())) {
      return NextResponse.json({ message: "Invalid date format" }, { status: 400 });
    }

    const exportData = await getExportDataForDate(date);

    if (exportData.length === 0) {
      return NextResponse.json({ message: "No entries found for this date" }, { status: 404 });
    }

    const csv = Papa.unparse(exportData);

    const zip = new JSZip();
    zip.file("entries.csv", csv);

    for (const entry of exportData) {
      if (entry.photoBase64) {
        const ext = entry.photoMimeType?.split("/")[1] ?? "jpg";
        zip.folder("photos")?.file(`${entry.id}.${ext}`, entry.photoBase64, { base64: true });
      }
    }

    const zipBuffer = await zip.generateAsync({ type: "arraybuffer" });
    const filename = isVipMode ? `vip-entries-${dateStr}.zip` : `entries-${dateStr}.zip`;

    return new NextResponse(zipBuffer, {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (e: any) {
    return NextResponse.json({ success: false, message: e?.message ?? "Export failed" }, { status: 500 });
  }
}