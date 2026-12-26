import { useCallback } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";
import { adminApi } from "../../api/client";
import { ROLE_LABEL } from "../access/permissions";
import { DeviceIcon, StatusBadge } from "../components/Badges";
import { Card } from "../components/Card";
import { Kpi } from "../components/Kpi";
import { PageHead } from "../components/PageHead";
import { ProductChip } from "../components/ProductChip";
import { Empty, ErrorBox, Loading } from "../components/States";
import { AccountControls } from "../features/customers/AccountControls";
import { useAdminData } from "../hooks/useAdminData";
import { pageLabel, productTitle } from "../lib/catalogue";
import { customerLabel, dateTime, inr, num, timeAgo } from "../lib/format";

export function CustomerDetailPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const load = useCallback(() => adminApi.user(id), [id]);
  const { data, setData, error, loading, reload } = useAdminData(load);

  if (loading && !data) return <Loading />;
  if (error || !data) return <ErrorBox message={error || "Customer not found"} onRetry={reload} />;

  const c = data.customer;

  return (
    <>
      <Link to="/admin/customers" className="adm-back">
        <FiArrowLeft /> All customers
      </Link>
      <PageHead
        title={customerLabel(c)}
        subtitle={[c.email, c.phone].filter(Boolean).join(" · ") || "No contact details"}
        actions={
          <AccountControls
            customer={c}
            onChange={(customer) => setData((d) => d && { ...d, customer })}
            onDeleted={() => navigate("/admin/customers")}
          />
        }
      />

      <div className="adm-tags">
        <span className={`adm-badge adm-badge--role-${c.role}`}>{ROLE_LABEL[c.role]}</span>
        {c.blocked ? <span className="adm-badge adm-badge--cancelled">Blocked</span> : null}
        {c.hasPassword ? <span className="adm-badge adm-badge--paid">Password sign-in</span> : null}
        <span>Joined {dateTime(c.createdAt)}</span>
        <span>Last seen {timeAgo(c.lastSeenAt)}</span>
      </div>

      <div className="adm-kpis adm-kpis--4">
        <Kpi label="Orders" value={num(c.ordersCount)} hint={c.lastOrderAt ? `last ${timeAgo(c.lastOrderAt)}` : "no orders yet"} />
        <Kpi label="Total spent" value={inr(c.totalSpent)} tone={c.totalSpent ? "good" : undefined} />
        <Kpi label="Page views" value={num(data.visitCount)} hint="while signed in" />
        <Kpi label="Bag / Wishlist" value={`${num(c.cartCount)} / ${num(c.wishlistCount)}`} />
      </div>

      <div className="adm-grid-2 adm-grid-2--wide">
        <Card title={`Order history (${data.orders.length})`}>
          {data.orders.length ? (
            <ul className="adm-orders">
              {data.orders.map((o) => (
                <li key={o.orderId}>
                  <div className="adm-orders__head">
                    <strong>{o.orderId}</strong>
                    <StatusBadge status={o.status || "placed"} />
                    <span>{dateTime(o.at)}</span>
                    <b>{o.total ? inr(o.total) : "On request"}</b>
                  </div>
                  <small>{o.items.map((l) => `${productTitle(l.productId)} × ${l.qty}`).join(" · ")}</small>
                  {o.address ? (
                    <small>
                      Deliver to {o.address.name}, {o.address.city} {o.address.pincode}
                    </small>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : (
            <Empty>No orders yet.</Empty>
          )}
        </Card>

        <Card title={`Visit history (${num(data.visitCount)})`}>
          {data.visits.length ? (
            <ul className="adm-visits">
              {data.visits.map((v, i) => (
                <li key={`${v.at}-${i}`}>
                  <i aria-hidden="true">
                    <DeviceIcon device={v.device} />
                  </i>
                  <div>
                    <strong>{pageLabel(v.path)}</strong>
                    <small>
                      {v.browser} · {dateTime(v.at)}
                      {v.referrer ? ` · from ${v.referrer}` : ""}
                    </small>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>No visits recorded while signed in.</Empty>
          )}
        </Card>
      </div>

      <div className="adm-grid-3">
        <Card title="Recently viewed">
          {data.recentViews.length ? (
            <ul className="adm-pchips">
              {data.recentViews.map((r) => (
                <ProductChip key={r.productId} id={r.productId} extra={timeAgo(r.at)} />
              ))}
            </ul>
          ) : (
            <Empty>Nothing viewed yet.</Empty>
          )}
        </Card>
        <Card title="In bag">
          {data.cart.length ? (
            <ul className="adm-pchips">
              {data.cart.map((l) => (
                <ProductChip key={l.productId} id={l.productId} extra={`Qty ${l.qty}`} />
              ))}
            </ul>
          ) : (
            <Empty>Bag is empty.</Empty>
          )}
        </Card>
        <Card title="Wishlist">
          {data.wishlist.length ? (
            <ul className="adm-pchips">
              {data.wishlist.map((pid) => (
                <ProductChip key={pid} id={pid} />
              ))}
            </ul>
          ) : (
            <Empty>Wishlist is empty.</Empty>
          )}
        </Card>
      </div>

      <Card title="Saved addresses">
        {data.addresses.length ? (
          <div className="adm-addresses">
            {data.addresses.map((a, i) => (
              <div key={`${a.line1}-${i}`} className="adm-address">
                <strong>
                  {a.label || "Address"} {a.isDefault ? <span className="adm-badge adm-badge--paid">Default</span> : null}
                </strong>
                <p>
                  {a.name} · {a.phone}
                  <br />
                  {[a.line1, a.area, a.landmark].filter(Boolean).join(", ")}
                  <br />
                  {a.city}, {a.state} {a.pincode}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <Empty>No saved addresses.</Empty>
        )}
      </Card>
    </>
  );
}
