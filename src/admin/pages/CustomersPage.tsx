import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiDownload } from "react-icons/fi";
import { adminApi, type AdminCustomer } from "../../api/client";
import { ROLE_LABEL } from "../access/permissions";
import { RoleBadge } from "../components/Badges";
import { Card } from "../components/Card";
import { PageHead } from "../components/PageHead";
import { Empty, ErrorBox, Loading } from "../components/States";
import { FilterChips, SearchBox, Toolbar } from "../components/Toolbar";
import { useAdminData } from "../hooks/useAdminData";
import { downloadCsv } from "../lib/csv";
import { customerLabel, inr, num, shortDate, timeAgo, todayStamp } from "../lib/format";
import { SIGN_IN_LABEL } from "../lib/labels";

type Filter = "all" | "buyers" | "cart" | "admins" | "blocked";

const FILTERS: { key: Filter; label: string; test: (c: AdminCustomer) => boolean }[] = [
  { key: "all", label: "All", test: () => true },
  { key: "buyers", label: "Buyers", test: (c) => c.ordersCount > 0 },
  { key: "cart", label: "Items in bag", test: (c) => c.cartCount > 0 },
  { key: "admins", label: "Superadmins", test: (c) => c.role === "superadmin" },
  { key: "blocked", label: "Blocked", test: (c) => c.blocked },
];

export function CustomersPage() {
  const navigate = useNavigate();
  const { data, error, loading, reload } = useAdminData(adminApi.users);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const users = data?.users || [];
  const needle = q.trim().toLowerCase();
  const { test } = FILTERS.find((f) => f.key === filter) || FILTERS[0];
  const rows = users.filter((c) => test(c) && (!needle || `${c.name} ${c.email} ${c.phone}`.toLowerCase().includes(needle)));
  const open = (c: AdminCustomer) => navigate(`/admin/customers/${c.id}`);

  const exportCsv = () =>
    downloadCsv(`valuecon-customers-${todayStamp()}.csv`, [
      ["Name", "Email", "Phone", "Role", "Orders", "Total spent (INR)", "Bag items", "Wishlist", "Last seen", "Joined"],
      ...rows.map((c) => [
        c.name,
        c.email,
        c.phone,
        ROLE_LABEL[c.role],
        c.ordersCount,
        c.totalSpent,
        c.cartCount,
        c.wishlistCount,
        c.lastSeenAt || "",
        c.createdAt,
      ]),
    ]);

  return (
    <>
      <PageHead
        title="Customers"
        subtitle={`${num(users.length)} registered accounts`}
        actions={
          <button type="button" className="adm-btn" onClick={exportCsv} disabled={!rows.length}>
            <FiDownload /> Export CSV
          </button>
        }
      />
      {error ? <ErrorBox message={error} onRetry={reload} /> : null}
      <Card>
        <Toolbar>
          <SearchBox value={q} onChange={setQ} placeholder="Search name, email or phone…" />
        </Toolbar>
        <FilterChips
          value={filter}
          onChange={setFilter}
          options={FILTERS.map((f) => ({ key: f.key, label: f.label, count: users.filter(f.test).length }))}
        />

        {loading && !data ? (
          <Loading />
        ) : rows.length ? (
          <div className="adm-table-wrap">
            <table className="adm-table adm-table--click">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Signed in with</th>
                  <th>Orders</th>
                  <th>Spent</th>
                  <th>Bag / Wishlist</th>
                  <th>Last seen</th>
                  <th>Joined</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((c) => (
                  <tr key={c.id} onClick={() => open(c)} tabIndex={0} onKeyDown={(e) => e.key === "Enter" && open(c)}>
                    <td>
                      <div className="adm-user">
                        <span className="adm-avatar">{customerLabel(c).slice(0, 1).toUpperCase()}</span>
                        <div>
                          <strong>
                            {customerLabel(c)}
                            <RoleBadge role={c.role} />
                            {c.blocked ? <span className="adm-badge adm-badge--cancelled">Blocked</span> : null}
                          </strong>
                          <small>{[c.email, c.phone].filter(Boolean).join(" · ")}</small>
                        </div>
                      </div>
                    </td>
                    <td>{c.hasPassword ? "Password" : SIGN_IN_LABEL[c.signIn]}</td>
                    <td>{num(c.ordersCount)}</td>
                    <td>{c.totalSpent ? inr(c.totalSpent) : "—"}</td>
                    <td>
                      {num(c.cartCount)} / {num(c.wishlistCount)}
                    </td>
                    <td>{timeAgo(c.lastSeenAt)}</td>
                    <td>{shortDate(c.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty>{users.length ? "No customers match these filters." : "No customers yet."}</Empty>
        )}
      </Card>
    </>
  );
}
