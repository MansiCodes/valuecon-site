import { Link } from "react-router-dom";
import type { AdminCustomerRef } from "../../api/client";
import { PERMISSIONS } from "../access/permissions";
import { usePermissions } from "../hooks/usePermissions";
import { customerLabel } from "../lib/format";

/** Customer name that links to their profile when the viewer may open it. */
export function CustomerLink({ customer }: { customer: AdminCustomerRef }) {
  const { can } = usePermissions();
  const label = customerLabel(customer);
  if (!customer.id || !can(PERMISSIONS.CUSTOMERS_VIEW)) return <span>{label}</span>;
  return (
    <Link className="adm-link" to={`/admin/customers/${customer.id}`}>
      {label}
    </Link>
  );
}
