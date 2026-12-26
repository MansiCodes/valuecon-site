import type { ReactNode } from "react";
import { usePermissions } from "../hooks/usePermissions";
import type { Permission } from "./permissions";

/** Renders children only when the signed-in staff member has the permission. */
export function Can({ permission, children, fallback = null }: { permission: Permission; children: ReactNode; fallback?: ReactNode }) {
  const { can } = usePermissions();
  return <>{can(permission) ? children : fallback}</>;
}
