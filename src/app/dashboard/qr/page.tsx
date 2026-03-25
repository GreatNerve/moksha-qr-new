import { auth } from "@/auth/auth";
import { hasPermission } from "@/lib/permissions";
import { notFound } from "next/navigation";
import { QrDashboardClient } from "./QrDashboardClient";
import { isVipMode } from "@/constant/config";

export default async function QrDashboardPage() {
  const session = await auth();
  const user = session?.user;
  if (!user?.id) return notFound();
  if (!hasPermission(user, "QR", "VIEW")) return notFound();

  const canCreate = hasPermission(user, "QR", "CREATE");
  const isSuperAdmin = user.role === "SUPER_ADMIN";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{isVipMode ? "VIP QR Management" : "QR Management"}</h1>
        <p className="text-muted-foreground">Manage and issue QR entry passes</p>
      </div>
      <QrDashboardClient canCreate={canCreate} isSuperAdmin={isSuperAdmin} />
    </div>
  );
}