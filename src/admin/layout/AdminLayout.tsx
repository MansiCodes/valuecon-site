import { useState, type ReactNode } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { FiActivity, FiBox, FiExternalLink, FiFileText, FiGrid, FiShoppingBag, FiUsers } from "react-icons/fi";
import { authApi } from "../../api/client";
import { brand } from "../../data/brand";
import { useShop } from "../../shop/shopStore";
import { PERMISSIONS, ROLE_LABEL, type Permission } from "../access/permissions";
import { PasswordModal } from "../features/account/PasswordModal";
import { usePermissions } from "../hooks/usePermissions";
import { AccountMenu } from "./AccountMenu";

const NAV: { to: string; label: string; icon: ReactNode; permission: Permission; end?: boolean }[] = [
  { to: "/admin", label: "Overview", icon: <FiGrid />, permission: PERMISSIONS.DASHBOARD_VIEW, end: true },
  { to: "/admin/orders", label: "Orders", icon: <FiShoppingBag />, permission: PERMISSIONS.ORDERS_VIEW },
  { to: "/admin/products", label: "Products", icon: <FiBox />, permission: PERMISSIONS.PRODUCTS_VIEW },
  { to: "/admin/customers", label: "Customers", icon: <FiUsers />, permission: PERMISSIONS.CUSTOMERS_VIEW },
  { to: "/admin/visitors", label: "Visitors", icon: <FiActivity />, permission: PERMISSIONS.VISITORS_VIEW },
  { to: "/admin/policies", label: "Policies", icon: <FiFileText />, permission: PERMISSIONS.POLICIES_MANAGE },
];

export function AdminLayout() {
  const shop = useShop();
  const { user, can } = usePermissions();
  const [passwordOpen, setPasswordOpen] = useState(false);
  const roleLabel = user?.role ? ROLE_LABEL[user.role] : "Staff";

  return (
    <div className="adm">
      <aside className="adm-side">
        <Link to="/admin" className="adm-side__brand">
          <img src={brand.logo} alt="VALUECON" />
          <span>{roleLabel}</span>
        </Link>
        <nav className="adm-side__nav" aria-label="Admin">
          {NAV.filter((n) => can(n.permission)).map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end}>
              {n.icon}
              <span>{n.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="adm-side__foot">
          <Link to="/" className="adm-side__link">
            <FiExternalLink /> <span>View store</span>
          </Link>
          <AccountMenu onChangePassword={() => setPasswordOpen(true)} onLogout={() => shop.logout()} />
        </div>
      </aside>
      <main className="adm-main">
        <Outlet />
      </main>
      {passwordOpen ? (
        <PasswordModal
          title="Change your password"
          askCurrent
          onSubmit={(next, current) => authApi.staffChangePassword(current, next)}
          onClose={() => setPasswordOpen(false)}
        />
      ) : null}
    </div>
  );
}
