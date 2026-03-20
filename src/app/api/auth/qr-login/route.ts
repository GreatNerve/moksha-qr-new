import { NextRequest, NextResponse } from "next/server";
import { decodeToken } from "@/lib/hashidUtils";
import { prisma } from "@/servies/db.service";

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token");

  if (!token) {
    return NextResponse.redirect(new URL("/admin/login?error=InvalidToken", request.url));
  }

  const userId = decodeToken(token);

  if (!userId) {
    return NextResponse.redirect(new URL("/admin/login?error=InvalidToken", request.url));
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, role: true },
  });

  if (!user) {
    return NextResponse.redirect(new URL("/admin/login?error=InvalidToken", request.url));
  }

  if (user.role !== "SCANNER") {
    return NextResponse.redirect(new URL("/admin/login?error=AccessDenied", request.url));
  }

  return NextResponse.redirect(new URL(`/auth/qr-login/confirm?token=${token}`, request.url));
}