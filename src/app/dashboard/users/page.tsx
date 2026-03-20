import { Suspense } from "react";
import { auth } from "@/auth/auth";
import { notFound } from "next/navigation";
import { hasPermission } from "@/lib/permissions";
import { Skeleton } from "@/components/ui/skeleton";
import { UsersPageClient } from "./UsersPageClient";

function LoadingSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-12 w-full" />
    </div>
  );
}

export default async function UsersPage() {
  const session = await auth();
  const user = session?.user;

  if (!user?.id) return notFound();

  const canViewUsers = hasPermission(user, "USER", "VIEW");
  if (!canViewUsers) return notFound();

  const isSuperAdmin = user.role === "SUPER_ADMIN";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Users Management</h1>
          <p className="text-muted-foreground">
            Manage user accounts and permissions
          </p>
        </div>
      </div>

      <Suspense fallback={<LoadingSkeleton />}>
        <UsersPageClient isSuperAdmin={isSuperAdmin} />
      </Suspense>
    </div>
  );
}