import type { ApiUser, Role } from "../../api/client";

/** Mirrors server/src/rbac.js — the server is the authority, this only drives what the UI shows. */
export const PERMISSIONS = {
  DASHBOARD_VIEW: "dashboard:view",
  ORDERS_VIEW: "orders:view",
  ORDERS_UPDATE: "orders:update",
  PRODUCTS_VIEW: "products:view",
  PRODUCTS_WRITE: "products:write",
  PRODUCTS_DELETE: "products:delete",
  CUSTOMERS_VIEW: "customers:view",
  CUSTOMERS_MANAGE: "customers:manage",
  STAFF_MANAGE: "staff:manage",
  VISITORS_VIEW: "visitors:view",
  POLICIES_MANAGE: "policies:manage",
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export const ROLE_LABEL: Record<Role, string> = {
  user: "Customer",
  superadmin: "Superadmin",
};

export const isStaff = (user: Pick<ApiUser, "role"> | null | undefined) => !!user?.role && user.role !== "user";

export function can(user: Pick<ApiUser, "permissions"> | null | undefined, permission: Permission) {
  return !!user?.permissions?.includes(permission);
}

export const canAll = (user: Pick<ApiUser, "permissions"> | null | undefined, permissions: Permission[]) =>
  permissions.every((p) => can(user, p));
