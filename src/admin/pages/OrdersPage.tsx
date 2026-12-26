import { Fragment, useMemo, useState } from "react";
import { FiChevronDown, FiDownload, FiRefreshCw } from "react-icons/fi";
import { adminApi, type AdminOrder } from "../../api/client";
import { PERMISSIONS } from "../access/permissions";
import { StatusBadge } from "../components/Badges";
import { Card } from "../components/Card";
import { CustomerLink } from "../components/CustomerLink";
import { PageHead } from "../components/PageHead";
import { Empty, ErrorBox, Loading } from "../components/States";
import { FilterChips, SearchBox, Toolbar } from "../components/Toolbar";
import { OrderDetail } from "../features/orders/OrderDetail";
import { useAdminData } from "../hooks/useAdminData";
import { usePermissions } from "../hooks/usePermissions";
import { productTitle } from "../lib/catalogue";
import { downloadCsv } from "../lib/csv";
import { dateTime, inr, num, todayStamp } from "../lib/format";
import { ORDER_STATUS_LABEL } from "../lib/labels";

function matches(o: AdminOrder, q: string) {
  if (!q) return true;
  const hay = [
    o.orderId,
    o.paymentId,
    o.customer.name,
    o.customer.email,
    o.customer.phone,
    o.address?.city,
    o.address?.pincode,
    ...o.items.map((l) => productTitle(l.productId)),
  ]
    .join(" ")
    .toLowerCase();
  return hay.includes(q.toLowerCase());
}

export function OrdersPage() {
  const { can } = usePermissions();
  const canUpdate = can(PERMISSIONS.ORDERS_UPDATE);
  const { data, setData, error, loading, reload } = useAdminData(adminApi.orders);
  const [status, setStatus] = useState("all");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [saving, setSaving] = useState<string | null>(null);
  const [actionError, setActionError] = useState("");

  const orders = useMemo(() => data?.orders || [], [data]);
  const statuses = useMemo(() => data?.statuses || [], [data]);
  const counts = useMemo(() => {
    const m: Record<string, number> = {};
    for (const o of orders) m[o.status] = (m[o.status] || 0) + 1;
    return m;
  }, [orders]);
  const filtered = orders.filter((o) => (status === "all" || o.status === status) && matches(o, q.trim()));

  const replaceOrder = (updated: AdminOrder) =>
    setData((d) => d && { ...d, orders: d.orders.map((x) => (x.orderId === updated.orderId ? updated : x)) });

  const changeStatus = async (o: AdminOrder, next: string) => {
    setSaving(o.orderId);
    setActionError("");
    try {
      replaceOrder((await adminApi.updateOrder(o.orderId, { status: next })).order);
    } catch (err) {
      setActionError((err as Error).message);
    } finally {
      setSaving(null);
    }
  };

  const exportCsv = () =>
    downloadCsv(`valuecon-orders-${todayStamp()}.csv`, [
      ["Order ID", "Date", "Customer", "Email", "Phone", "Items", "Qty", "Total (INR)", "Status", "Payment ID", "City", "Pincode"],
      ...filtered.map((o) => [
        o.orderId,
        new Date(o.at).toISOString(),
        o.customer.name,
        o.customer.email,
        o.customer.phone,
        o.items.map((l) => `${productTitle(l.productId)} x${l.qty}`).join("; "),
        o.totalQty,
        o.total || 0,
        o.status,
        o.paymentId || "",
        o.address?.city || "",
        o.address?.pincode || "",
      ]),
    ]);

  return (
    <>
      <PageHead
        title="Orders"
        subtitle={`${num(orders.length)} orders across all customers`}
        actions={
          <>
            <button type="button" className="adm-btn" onClick={reload}>
              <FiRefreshCw /> Refresh
            </button>
            <button type="button" className="adm-btn" onClick={exportCsv} disabled={!filtered.length}>
              <FiDownload /> Export CSV
            </button>
          </>
        }
      />
      {error ? <ErrorBox message={error} onRetry={reload} /> : null}
      {actionError ? <ErrorBox message={actionError} /> : null}

      <Card>
        <Toolbar>
          <SearchBox value={q} onChange={setQ} placeholder="Search order ID, customer, product, city…" />
        </Toolbar>
        <FilterChips
          value={status}
          onChange={setStatus}
          options={[
            { key: "all", label: "All", count: orders.length },
            ...statuses.map((s) => ({ key: s, label: ORDER_STATUS_LABEL[s] || s, count: counts[s] || 0 })),
          ]}
        />

        {loading && !data ? (
          <Loading />
        ) : filtered.length ? (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th />
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((o) => (
                  <Fragment key={o.orderId}>
                    <tr className={open === o.orderId ? "is-open" : undefined}>
                      <td>
                        <button
                          type="button"
                          className="adm-icon-btn"
                          aria-label="Order details"
                          aria-expanded={open === o.orderId}
                          onClick={() => setOpen(open === o.orderId ? null : o.orderId)}
                        >
                          <FiChevronDown />
                        </button>
                      </td>
                      <td>
                        <strong>{o.orderId}</strong>
                        <small>{dateTime(o.at)}</small>
                      </td>
                      <td>
                        <CustomerLink customer={o.customer} />
                        <small>{o.customer.phone || o.customer.email}</small>
                      </td>
                      <td>
                        {productTitle(o.items[0]?.productId || "")}
                        <small>
                          {o.totalQty} units{o.items.length > 1 ? ` · ${o.items.length} products` : ""}
                        </small>
                      </td>
                      <td>
                        <strong>{o.total ? inr(o.total) : "On request"}</strong>
                        <small>{o.paymentId ? "Paid online" : "Offline / enquiry"}</small>
                      </td>
                      <td>
                        {canUpdate ? (
                          <select
                            className={`adm-status-select adm-badge--${o.status}`}
                            value={o.status}
                            disabled={saving === o.orderId}
                            onChange={(e) => changeStatus(o, e.target.value)}
                            aria-label={`Status for ${o.orderId}`}
                          >
                            {statuses.map((s) => (
                              <option key={s} value={s}>
                                {ORDER_STATUS_LABEL[s] || s}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <StatusBadge status={o.status} />
                        )}
                      </td>
                    </tr>
                    {open === o.orderId ? (
                      <tr className="adm-detail-row">
                        <td colSpan={6}>
                          <OrderDetail order={o} statuses={statuses} onUpdated={replaceOrder} />
                        </td>
                      </tr>
                    ) : null}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty>{orders.length ? "No orders match these filters." : "No orders yet."}</Empty>
        )}
      </Card>
    </>
  );
}
