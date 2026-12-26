import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiActivity,
  FiClock,
  FiMessageSquare,
  FiPercent,
  FiShoppingBag,
  FiShoppingCart,
  FiTrendingUp,
  FiUserPlus,
  FiUsers,
  FiZap,
} from "react-icons/fi";
import { adminApi } from "../../api/client";
import { Can } from "../access/Can";
import { PERMISSIONS } from "../access/permissions";
import { StatusBadge } from "../components/Badges";
import { BarChart } from "../components/BarChart";
import { Card } from "../components/Card";
import { CustomerLink } from "../components/CustomerLink";
import { Kpi } from "../components/Kpi";
import { PageHead } from "../components/PageHead";
import { RankList } from "../components/RankList";
import { PeriodSelect, Segmented } from "../components/Segmented";
import { Empty, ErrorBox, Loading } from "../components/States";
import { useAdminData } from "../hooks/useAdminData";
import { productTitle } from "../lib/catalogue";
import { inr, num, percent, shortDate, timeAgo } from "../lib/format";
import { ORDER_STATUS_LABEL } from "../lib/labels";

const METRICS = [
  ["revenue", "Revenue"],
  ["orders", "Orders"],
  ["visits", "Visits"],
] as const;

export function OverviewPage() {
  const [days, setDays] = useState(30);
  const [metric, setMetric] = useState<(typeof METRICS)[number][0]>("revenue");
  const load = useCallback(() => adminApi.stats(days), [days]);
  const { data, error, loading, reload } = useAdminData(load);

  const t = data?.totals;
  const statusTotal = data ? Object.values(data.statusBreakdown).reduce((a, b) => a + b, 0) : 0;

  return (
    <>
      <PageHead
        title="Dashboard"
        subtitle="Sales, customers and store traffic at a glance."
        actions={<PeriodSelect value={days} onChange={setDays} />}
      />
      {error ? <ErrorBox message={error} onRetry={reload} /> : null}
      {loading && !data ? <Loading /> : null}
      {data && t ? (
        <>
          <div className="adm-kpis">
            <Kpi label="Revenue" value={inr(t.revenue)} hint={`${num(t.paidOrders)} paid orders`} icon={<FiTrendingUp />} tone="good" />
            <Kpi label="Orders" value={num(t.orders)} hint={`${num(t.enquiries)} enquiries`} icon={<FiShoppingBag />} />
            <Kpi label="Avg. order value" value={inr(t.avgOrderValue)} icon={<FiActivity />} />
            <Kpi
              label="Pending fulfilment"
              value={num(t.pendingOrders)}
              hint={
                <Can permission={PERMISSIONS.ORDERS_VIEW}>
                  <Link to="/admin/orders">Manage orders →</Link>
                </Can>
              }
              icon={<FiClock />}
              tone={t.pendingOrders ? "warn" : undefined}
            />
            <Kpi label="Customers" value={num(t.customers)} hint={`+${num(t.newCustomers)} new`} icon={<FiUsers />} />
            <Kpi label="Visitors" value={num(t.visitors)} hint={`${num(t.visits)} page views`} icon={<FiUserPlus />} />
            <Kpi label="Live now" value={num(t.liveVisitors)} hint="active in last 5 min" icon={<FiZap />} tone="good" />
            <Kpi label="Conversion" value={`${t.conversionRate}%`} hint="orders ÷ visitors" icon={<FiPercent />} />
            <Kpi
              label="Abandoned carts"
              value={num(t.abandonedCarts)}
              hint="items left in bag"
              icon={<FiShoppingCart />}
              tone={t.abandonedCarts ? "warn" : undefined}
            />
            <Kpi label="Enquiries" value={num(t.enquiries)} hint="price-on-request orders" icon={<FiMessageSquare />} />
          </div>

          <Card title="Performance" actions={<Segmented small label="Chart metric" value={metric} options={METRICS} onChange={setMetric} />}>
            <BarChart
              data={data.series.map((d) => ({ label: shortDate(d.date), value: d[metric] }))}
              format={metric === "revenue" ? inr : num}
              height={220}
            />
          </Card>

          <div className="adm-grid-2">
            <Card
              title="Recent orders"
              actions={
                <Can permission={PERMISSIONS.ORDERS_VIEW}>
                  <Link className="adm-link" to="/admin/orders">
                    View all
                  </Link>
                </Can>
              }
            >
              {data.recentOrders.length ? (
                <div className="adm-table-wrap">
                  <table className="adm-table">
                    <thead>
                      <tr>
                        <th>Order</th>
                        <th>Customer</th>
                        <th>Total</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.recentOrders.map((o) => (
                        <tr key={o.orderId}>
                          <td>
                            <strong>{o.orderId}</strong>
                            <small>{timeAgo(o.at)}</small>
                          </td>
                          <td>
                            <CustomerLink customer={o.customer} />
                          </td>
                          <td>{o.total ? inr(o.total) : "On request"}</td>
                          <td>
                            <StatusBadge status={o.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <Empty>No orders yet.</Empty>
              )}
            </Card>

            <Card title="Order status (all time)">
              <RankList
                empty="No orders yet."
                rows={Object.entries(data.statusBreakdown)
                  .sort((a, b) => b[1] - a[1])
                  .map(([status, count]) => ({
                    key: status,
                    label: ORDER_STATUS_LABEL[status] || status,
                    value: count,
                    sub: `${percent(count, statusTotal)} of orders`,
                  }))}
              />
            </Card>
          </div>

          <div className="adm-grid-3">
            <Card title="Top selling products">
              <RankList
                empty="No sales in this period."
                rows={data.topProducts.map((p) => ({
                  key: p.productId,
                  label: productTitle(p.productId),
                  value: p.qty,
                  sub: `${num(p.orders)} orders`,
                }))}
              />
            </Card>
            <Card title="Most wishlisted">
              <RankList
                empty="Nothing wishlisted yet."
                rows={data.topWishlisted.map((p) => ({ key: p.productId, label: productTitle(p.productId), value: p.count }))}
              />
            </Card>
            <Card title="Abandoned carts">
              {data.abandonedCarts.length ? (
                <ul className="adm-list">
                  {data.abandonedCarts.map((c) => (
                    <li key={c.customer.id}>
                      <CustomerLink customer={c.customer} />
                      <small>
                        {c.items.reduce((n, l) => n + l.qty, 0)} items · {productTitle(c.items[0].productId)}
                        {c.items.length > 1 ? ` +${c.items.length - 1} more` : ""} · {timeAgo(c.updatedAt)}
                      </small>
                    </li>
                  ))}
                </ul>
              ) : (
                <Empty>No abandoned carts.</Empty>
              )}
            </Card>
          </div>
        </>
      ) : null}
    </>
  );
}
