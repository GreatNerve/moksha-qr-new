"use client";

import { User } from "next-auth";
import { useSession } from "next-auth/react";

type UseUserResult = {
  user: User | null;
  status: "loading" | "authenticated" | "unauthenticated";
  isLoading: boolean;
};

export function useUser(): UseUserResult {
  const { data: session, status } = useSession();

  return {
    user: session?.user ?? null,
    status,
    isLoading: status === "loading",
  };
}
