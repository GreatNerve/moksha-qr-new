import { Role } from "@prisma/client";
import { User } from "next-auth";

const ValidPermissions = [
  "VIEW",
  "CREATE",
  "UPDATE",
  "DELETE",
  "VIEW:OWN",
  "UPDATE:OWN",
  "DELETE:OWN",
  "SCAN",
] as const;
type PermissionType = (typeof ValidPermissions)[number];

const ValidResources = ["DASHBOARD", "USER", "AUTH", "EMAIL", "QR"] as const;
type ResourceType = (typeof ValidResources)[number];

type ResourceDataTypeMap = {
  DASHBOARD: undefined;
  USER: { userId?: string };
  AUTH: undefined;
  EMAIL: { email?: string };
  QR: { email?: string };
};

type GetResourceData<T extends ResourceType> = ResourceDataTypeMap[T];

type ResourceChecker<T extends ResourceType> = (
  user: User,
  resource?: GetResourceData<T>
) => boolean;

type ResourcePermissions<T extends ResourceType> = {
  [K in PermissionType]?: boolean | ResourceChecker<T>;
};

type Permission = {
  [R in Role]: {
    [T in ResourceType]?: ResourcePermissions<T>;
  };
};

const ValidRoles: Role[] = [Role.SCANNER, Role.ADMIN, Role.SUPER_ADMIN, Role.BLOCKED];

const permissions: Permission = {
  [Role.BLOCKED]: {},
  [Role.ADMIN]: {
    DASHBOARD: { VIEW: true },
    AUTH: { VIEW: true, CREATE: true, UPDATE: true, DELETE: true },
    QR: { VIEW: true, SCAN: true },
  },
  [Role.SUPER_ADMIN]: {
    DASHBOARD: { VIEW: true },
    AUTH: { VIEW: true, CREATE: true, UPDATE: true, DELETE: true },
    USER: { VIEW: true, CREATE: true, UPDATE: true, DELETE: true },
    QR: { VIEW: true, CREATE: true, UPDATE: true, DELETE: true, SCAN: true },
    EMAIL: { VIEW: true, CREATE: true, UPDATE: true, DELETE: true },
  },
  [Role.SCANNER]: {
    QR: { SCAN: true },
    AUTH: { VIEW: true, CREATE: true, UPDATE: true, DELETE: true },
  },
};

function hasValidRole(role?: string | Role): role is Role {
  return !!role && ValidRoles.includes(role as Role);
}
function isValidResource(r: string): r is ResourceType {
  return (ValidResources as readonly string[]).includes(r);
}
function isValidPermission(p: string): p is PermissionType {
  return (ValidPermissions as readonly string[]).includes(p);
}

export function hasPermission<T extends ResourceType>(
  user: User | null | undefined,
  resource: T,
  permission: PermissionType,
  resourceData?: GetResourceData<T>
): boolean {
  if (!user?.role) return false;
  if (!hasValidRole(user.role)) return false;
  if (!isValidResource(resource)) return false;
  if (!isValidPermission(permission)) return false;

  const rolePermissions = permissions[user.role];
  if (!rolePermissions) return false;

  const resourcePermissions = rolePermissions[resource];
  if (resourcePermissions === undefined) return false;

  const permissionCheck = resourcePermissions[permission];
  if (permissionCheck === undefined) return false;

  if (typeof permissionCheck === "function") {
    return permissionCheck(user, resourceData);
  }

  return permissionCheck === true;
}

export function getUserPermissions(role: Role) {
  return permissions[role] || {};
}

export function isUserBlocked(user: User): boolean {
  return user?.role === Role.BLOCKED;
}

export { ValidRoles, ValidPermissions };
export type {
  PermissionType,
  ResourceDataTypeMap,
  ResourceChecker,
  ResourcePermissions,
  Permission,
  ResourceType,
};