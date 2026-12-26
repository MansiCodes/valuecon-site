import { useCallback } from "react";
import { useShop } from "../../shop/shopStore";
import { can as userCan, type Permission } from "../access/permissions";

/** Current user plus a `can(permission)` checker bound to them. */
export function usePermissions() {
  const { user } = useShop();
  const can = useCallback((permission: Permission) => userCan(user, permission), [user]);
  return { user, can };
}
