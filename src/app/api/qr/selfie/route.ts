import { NextRequest, NextResponse } from "next/server";
import { handleSelfieUpload } from "@/servies/qr.service";
import { verifySelfieToken } from "@/lib/qr-token";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const token = formData.get("token") as string | null;
    const file = formData.get("photo") as File | null;

    if (!token || !file) {
      return NextResponse.json({ success: false, message: "Missing token or photo" }, { status: 400 });
    }

    const verify = verifySelfieToken(token);
    if (!verify.valid) {
      return NextResponse.json({ success: false, message: "Invalid or expired link" }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const imageBuffer = Buffer.from(arrayBuffer);

    await handleSelfieUpload({ selfieToken: token, imageBuffer });

    return NextResponse.json({ success: true, message: "Photo uploaded. Your QR pass will be emailed shortly." });
  } catch (e: any) {
    return NextResponse.json({ success: false, message: e?.message ?? "Upload failed" }, { status: 500 });
  }
}