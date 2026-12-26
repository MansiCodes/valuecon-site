import { useEffect } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { AccessGate } from "./access/AccessGate";
import { PERMISSIONS } from "./access/permissions";
import { RequirePermission } from "./access/RequirePermission";
import { AdminLayout } from "./layout/AdminLayout";
import { CustomerDetailPage } from "./pages/CustomerDetailPage";
import { CustomersPage } from "./pages/CustomersPage";
import { OrdersPage } from "./pages/OrdersPage";
import { OverviewPage } from "./pages/OverviewPage";
import { PoliciesPage } from "./pages/PoliciesPage";
import { ProductsPage } from "./pages/ProductsPage";
import { VisitorsPage } from "./pages/VisitorsPage";
import "./Admin.css";

const { DASHBOARD_VIEW, ORDERS_VIEW, PRODUCTS_VIEW, CUSTOMERS_VIEW, VISITORS_VIEW, POLICIES_MANAGE } = PERMISSIONS;

export default function AdminApp() {
  useEffect(() => {
    document.title = "VALUECON · Admin";
    return () => {
      document.title = "VALUECON";
    };
  }, []);

  return (
    <AccessGate>
      <Routes>
        <Route element={<AdminLayout />}>
          <Route index element={<RequirePermission permission={DASHBOARD_VIEW}><OverviewPage /></RequirePermission>} />
          <Route path="orders" element={<RequirePermission permission={ORDERS_VIEW}><OrdersPage /></RequirePermission>} />
          <Route path="products" element={<RequirePermission permission={PRODUCTS_VIEW}><ProductsPage /></RequirePermission>} />
          <Route path="customers" element={<RequirePermission permission={CUSTOMERS_VIEW}><CustomersPage /></RequirePermission>} />
          <Route
            path="customers/:id"
            element={<RequirePermission permission={CUSTOMERS_VIEW}><CustomerDetailPage /></RequirePermission>}
          />
          <Route path="visitors" element={<RequirePermission permission={VISITORS_VIEW}><VisitorsPage /></RequirePermission>} />
          <Route path="policies" element={<RequirePermission permission={POLICIES_MANAGE}><PoliciesPage /></RequirePermission>} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
      </Routes>
    </AccessGate>
  );
}
