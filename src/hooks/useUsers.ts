"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export interface UserData {
  id: string;
  name: string | null;
  email: string;
  role: "BLOCKED" | "SCANNER" | "ADMIN" | "SUPER_ADMIN";
  image: string | null;
  emailVerified: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface UsersResponse {
  users: UserData[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

interface ApiError {
  message: string;
  errors?: Array<{ field?: string; message: string; code?: string }>;
  statusCode?: number;
}

async function getUsers(params?: {
  page?: number;
  limit?: number;
  search?: string;
  role?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}): Promise<UsersResponse> {
  const searchParams = new URLSearchParams();
  if (params?.page) searchParams.set("page", params.page.toString());
  if (params?.limit) searchParams.set("limit", params.limit.toString());
  if (params?.search) searchParams.set("search", params.search);
  if (params?.role) searchParams.set("role", params.role);
  if (params?.sortBy) searchParams.set("sortBy", params.sortBy);
  if (params?.sortOrder) searchParams.set("sortOrder", params.sortOrder);

  const response = await fetch(`/api/users?${searchParams.toString()}`);
  const result = await response.json();

  if (!response.ok) {
    const error: ApiError = {
      message: result.message || "Failed to fetch users",
      errors: result.errors || [],
      statusCode: response.status,
    };
    throw error;
  }

  return result.data;
}

async function createUser(data: {
  name: string;
  email: string;
  password: string;
  role: "BLOCKED" | "SCANNER" | "ADMIN";
}): Promise<UserData> {
  const response = await fetch("/api/users", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const result = await response.json();
  if (!response.ok) {
    const error: ApiError = {
      message: result.message || "Failed to create user",
      errors: result.errors || [],
      statusCode: response.status,
    };
    throw error;
  }
  return result.data.user;
}

async function updateUserRole(userId: string, role: string): Promise<UserData> {
  const response = await fetch(`/api/users/${userId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ role }),
  });
  const result = await response.json();
  if (!response.ok) {
    const error: ApiError = {
      message: result.message || "Failed to update user role",
      errors: result.errors || [],
      statusCode: response.status,
    };
    throw error;
  }
  return result.data.user;
}

async function deleteUser(userId: string): Promise<void> {
  const response = await fetch(`/api/users/${userId}`, { method: "DELETE" });
  const result = await response.json();
  if (!response.ok) {
    const error: ApiError = {
      message: result.message || "Failed to delete user",
      errors: result.errors || [],
      statusCode: response.status,
    };
    throw error;
  }
}

const USERS_KEY = ["users"];

export function useUsers(params?: {
  page?: number;
  limit?: number;
  search?: string;
  role?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}) {
  return useQuery({
    queryKey: [...USERS_KEY, params],
    queryFn: () => getUsers(params),
    staleTime: 0,
  });
}

export function useCreateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: USERS_KEY });
      toast.success("User created successfully");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to create user");
    },
  });
}

export function useUpdateUserRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: string }) =>
      updateUserRole(userId, role),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: USERS_KEY });
      toast.success("Role updated successfully");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to update role");
    },
  });
}

export function useDeleteUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: USERS_KEY });
      toast.success("User deleted successfully");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to delete user");
    },
  });
}