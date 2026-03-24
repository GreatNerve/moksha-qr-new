"use client";

import { useState, useCallback } from "react";
import { useUsers, useUpdateUserRole, useDeleteUser, UserData } from "@/hooks/useUsers";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { QrCode, Search, Trash2, Loader2 } from "lucide-react";
import { QrLoginModal } from "./QrLoginModal";
import { toast } from "sonner";

const ROLES = [
  { value: "BLOCKED", label: "Blocked" },
  { value: "SCANNER", label: "Scanner" },
  { value: "ADMIN", label: "Admin" },
  { value: "SUPER_ADMIN", label: "Super Admin" },
];

function getRoleBadgeVariant(role: string): "default" | "secondary" | "destructive" | "outline" {
  switch (role) {
    case "SUPER_ADMIN": return "default";
    case "ADMIN": return "secondary";
    case "SCANNER": return "outline";
    case "BLOCKED": return "destructive";
    default: return "outline";
  }
}

export function UsersList() {
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<UserData | null>(null);
  const [qrUser, setQrUser] = useState<{
    id: string;
    name: string | null;
    email: string;
    role: string;
    token: string;
  } | null>(null);
  const [loadingQrId, setLoadingQrId] = useState<string | null>(null);

  const { data, isLoading } = useUsers({
    page: 1,
    limit: 100,
    sortBy: "createdAt",
    sortOrder: "desc",
  });

  const updateRole = useUpdateUserRole();
  const deleteUser = useDeleteUser();

  const handleRoleChange = useCallback((user: UserData, newRole: string) => {
    updateRole.mutate({ userId: user.id, role: newRole });
  }, [updateRole]);

  const handleDelete = useCallback(() => {
    if (!deleteTarget) return;
    deleteUser.mutate(deleteTarget.id, {
      onSuccess: () => setDeleteTarget(null),
    });
  }, [deleteTarget, deleteUser]);

  const handleShowQr = useCallback(async (user: UserData) => {
    setLoadingQrId(user.id);
    try {
      const res = await fetch(`/api/users/${user.id}/qr-token`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.message ?? "Failed to generate token");
      setQrUser({ id: user.id, name: user.name, email: user.email, role: user.role, token: json.data.token });
    } catch (e: any) {
      toast.error(e.message ?? "Failed to generate QR token");
    } finally {
      setLoadingQrId(null);
    }
  }, []);

  const allUsers = data?.users ?? [];
  const filtered = search.trim()
    ? allUsers.filter(
        (u) =>
          (u.name ?? "").toLowerCase().includes(search.toLowerCase()) ||
          u.email.toLowerCase().includes(search.toLowerCase()) ||
          u.role.toLowerCase().includes(search.toLowerCase())
      )
    : allUsers;

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-14 w-full rounded-md" />
        ))}
      </div>
    );
  }

  return (
    <>
      <div className="space-y-4">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search name, email or role..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-md border py-12 text-center text-sm text-muted-foreground">
            No users found.
          </div>
        ) : (
          <>
            <div className="hidden md:block rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Verified</TableHead>
                    <TableHead>Joined</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">
                        {user.name || <span className="italic text-muted-foreground">No name</span>}
                      </TableCell>
                      <TableCell className="text-sm">{user.email}</TableCell>
                      <TableCell>
                        <Badge variant={getRoleBadgeVariant(user.role)}>{user.role}</Badge>
                      </TableCell>
                      <TableCell>
                        {user.emailVerified ? (
                          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Verified</Badge>
                        ) : (
                          <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">Pending</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(user.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-2">
                          <Select
                            value={user.role}
                            onValueChange={(newRole) => handleRoleChange(user, newRole)}
                            disabled={updateRole.isPending}
                          >
                            <SelectTrigger className="h-8 w-[120px] text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {ROLES.map((r) => (
                                <SelectItem key={r.value} value={r.value} className="text-xs">{r.label}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>

                          {user.role === "SCANNER" && (
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => handleShowQr(user)}
                              disabled={loadingQrId === user.id}
                              title="QR Login"
                            >
                              {loadingQrId === user.id
                                ? <Loader2 className="h-4 w-4 animate-spin" />
                                : <QrCode className="h-4 w-4" />}
                            </Button>
                          )}

                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8 border-red-200 text-red-600 hover:bg-red-50 hover:border-red-400"
                            onClick={() => setDeleteTarget(user)}
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <div className="border-t px-4 py-3 text-xs text-muted-foreground">
                Showing {filtered.length} of {allUsers.length} users
              </div>
            </div>

            <div className="flex flex-col gap-3 md:hidden">
              {filtered.map((user) => (
                <div key={user.id} className="rounded-lg border bg-card p-4 shadow-sm space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-medium text-sm truncate">
                        {user.name || <span className="italic text-muted-foreground">No name</span>}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                    </div>
                    <Badge variant={getRoleBadgeVariant(user.role)} className="text-xs shrink-0">{user.role}</Badge>
                  </div>

                  <div className="flex items-center gap-2">
                    {user.emailVerified ? (
                      <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 text-xs">Verified</Badge>
                    ) : (
                      <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200 text-xs">Pending</Badge>
                    )}
                    <span className="text-xs text-muted-foreground">·</span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(user.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <Select
                      value={user.role}
                      onValueChange={(newRole) => handleRoleChange(user, newRole)}
                      disabled={updateRole.isPending}
                    >
                      <SelectTrigger className="h-8 flex-1 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {ROLES.map((r) => (
                          <SelectItem key={r.value} value={r.value} className="text-xs">{r.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    {user.role === "SCANNER" && (
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8 shrink-0"
                        onClick={() => handleShowQr(user)}
                        disabled={loadingQrId === user.id}
                      >
                        {loadingQrId === user.id
                          ? <Loader2 className="h-4 w-4 animate-spin" />
                          : <QrCode className="h-4 w-4" />}
                      </Button>
                    )}

                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8 shrink-0 border-red-200 text-red-600 hover:bg-red-50"
                      onClick={() => setDeleteTarget(user)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
              <p className="text-xs text-muted-foreground text-center pb-2">
                Showing {filtered.length} of {allUsers.length} users
              </p>
            </div>
          </>
        )}
      </div>

      <AlertDialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete User</AlertDialogTitle>
            <AlertDialogDescription>
              Permanently delete{" "}
              <span className="font-semibold">{deleteTarget?.name || deleteTarget?.email}</span>
              ? This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteUser.isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleteUser.isPending}
              className="bg-red-600 hover:bg-red-700"
            >
              {deleteUser.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <QrLoginModal open={!!qrUser} onClose={() => setQrUser(null)} user={qrUser} />
    </>
  );
}