import { FiMonitor, FiSmartphone, FiTablet } from "react-icons/fi";
import type { Role } from "../../api/client";
import { ROLE_LABEL } from "../access/permissions";
import { ORDER_STATUS_LABEL } from "../lib/labels";

export function StatusBadge({ status }: { status: string }) {
  return <span className={`adm-badge adm-badge--${status}`}>{ORDER_STATUS_LABEL[status] || status}</span>;
}

export function RoleBadge({ role }: { role: Role }) {
  if (role === "user") return null;
  return <span className={`adm-badge adm-badge--role-${role}`}>{ROLE_LABEL[role]}</span>;
}

export function DeviceIcon({ device }: { device: string }) {
  if (device === "mobile") return <FiSmartphone />;
  if (device === "tablet") return <FiTablet />;
  return <FiMonitor />;
}
