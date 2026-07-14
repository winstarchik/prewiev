export const roleCodes = ["SUPER_ADMIN", "ADMIN", "ORDER_MANAGER", "CUSTOMER"] as const;
export type RoleCode = (typeof roleCodes)[number];

export const permissions = [
  "catalog:read",
  "catalog:write",
  "catalog:publish",
  "inventory:write",
  "orders:read",
  "orders:write",
  "payments:refund",
  "payments:configure",
  "roles:write",
] as const;
export type Permission = (typeof permissions)[number];

const rolePermissions: Readonly<Record<RoleCode, ReadonlySet<Permission>>> = {
  SUPER_ADMIN: new Set(permissions),
  ADMIN: new Set([
    "catalog:read",
    "catalog:write",
    "catalog:publish",
    "inventory:write",
    "orders:read",
    "orders:write",
  ]),
  ORDER_MANAGER: new Set(["catalog:read", "orders:read", "orders:write"]),
  CUSTOMER: new Set(["catalog:read"]),
};

export function hasPermission(roles: readonly RoleCode[], permission: Permission): boolean {
  return roles.some((role) => rolePermissions[role].has(permission));
}

export function requirePermission(roles: readonly RoleCode[], permission: Permission): void {
  if (!hasPermission(roles, permission)) {
    throw new Error("FORBIDDEN");
  }
}
