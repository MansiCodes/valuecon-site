import type { ReactNode } from "react";
import { FiLock } from "react-icons/fi";
import { usePermissions } from "../hooks/usePermissions";
import type { Permission } from "./permissions";

/** Route-level guard: shows a "no access" panel instead of the page. */
export function RequirePermission({ permission, children }: { permission: Permission; children: ReactNode }) {
  const { can } = usePermissions();
  if (can(permission)) return <>{children}</>;
  return (
    <div className="adm-noaccess" role="alert">
      <FiLock aria-hidden="true" />
      <h2>You don’t have access to this page</h2>
      <p>Ask a superadmin to change your role if you need it.</p>
    </div>
  );
}
