"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { UserPlus } from "lucide-react";
import { CreateUserModal } from "./CreateUserModal";
import { UsersList } from "./UsersListTable";

interface UsersPageClientProps {
  isSuperAdmin: boolean;
}

export function UsersPageClient({ isSuperAdmin }: UsersPageClientProps) {
  const [createOpen, setCreateOpen] = useState(false);

  return (
    <div className="space-y-4">
      {isSuperAdmin && (
        <div className="flex justify-end">
          <Button onClick={() => setCreateOpen(true)} className="flex items-center gap-2">
            <UserPlus className="h-4 w-4" />
            Create User
          </Button>
        </div>
      )}

      <UsersList />

      {isSuperAdmin && (
        <CreateUserModal
          open={createOpen}
          onClose={() => setCreateOpen(false)}
        />
      )}
    </div>
  );
}