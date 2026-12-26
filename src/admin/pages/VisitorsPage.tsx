import { useCallback, useEffect, useState } from "react";
import { FiEye, FiLogIn, FiRefreshCw, FiUsers, FiZap } from "react-icons/fi";
import { adminApi } from "../../api/client";
import { DeviceIcon } from "../components/Badges";
import { BarChart } from "../components/BarChart";
import { Card } from "../components/Card";
import { CustomerLink } from "../components/CustomerLink";
import { Kpi } from "../components/Kpi";
import { PageHead } from "../components/PageHead";
import { RankList } from "../components/RankList";
import { PeriodSelect, Segmented } from "../components/Segmented";
import { Empty, ErrorBox, Loading } from "../components/States";
import { useAdminData } from "../hooks/useAdminData";
import { pageLabel, productTitle } from "../lib/catalogue";
import { capitalize, num, percent, shortDate, timeAgo } from "../lib/format";

const METRICS = [
  ["visits", "Page views"],
  ["visitors", "Unique visitors"],
] as const;

export function VisitorsPage() {
  const [days, setDays] = useState(30);
  const [metric, setMetric] = useState<(typeof METRICS)[number][0]>("visits");
  const load = useCallback(() => adminApi.visits(days), [days]);
  const { data, error, loading, reload } = useAdminData(load);

  useEffect(() => {
    const t = window.setInterval(() => void reload(), 60_000);
    return () => window.clearInterval(t);
  }, [reload]);

  const t = data?.totals;
  const deviceTotal = data ? data.devices.reduce((n, d) => n + d.count, 0) : 0;

  return (
    <>
      <PageHead
        title="Visitors"
        subtitle="Who is visiting the store, what they look at and where they come from. Refreshes every minute."
        actions={
          <>
            <PeriodSelect value={days} onChange={setDays} />
            <button type="button" className="adm-btn" onClick={reload} aria-label="Refresh">
              <FiRefreshCw />
            </button>
          </>
        }
      />
      {error ? <ErrorBox message={error} onRetry={reload} /> : null}
      {loading && !data ? <Loading /> : null}
      {data && t ? (
        <>
          <div className="adm-kpis adm-kpis--5">
            <Kpi label="Page views" value={num(t.visits)} icon={<FiEye />} />
            <Kpi label="Unique visitors" value={num(t.visitors)} icon={<FiUsers />} />
            <Kpi label="Views per visitor" value={t.visitors ? (t.visits / t.visitors).toFixed(1) : "0"} icon={<FiEye />} />
            <Kpi label="Signed-in visitors" value={num(t.signedIn)} icon={<FiLogIn />} />
            <Kpi label="Live now" value={num(t.liveVisitors)} hint="active in last 5 min" icon={<FiZap />} tone="good" />
          </div>

          <Card title="Traffic" actions={<Segmented small label="Chart metric" value={metric} options={METRICS} onChange={setMetric} />}>
            <BarChart data={data.series.map((d) => ({ label: shortDate(d.date), value: d[metric] }))} height={220} />
          </Card>

          <div className="adm-grid-3">
            <Card title="Top pages">
              <RankList
                rows={data.pages.map((p) => ({ key: p.path, label: pageLabel(p.path), value: p.views, sub: `${num(p.visitors)} visitors` }))}
              />
            </Card>
            <Card title="Most viewed products">
              <RankList rows={data.products.map((p) => ({ key: p.slug, label: productTitle(p.slug), value: p.views }))} />
            </Card>
            <Card title="Traffic sources">
              <RankList
                empty="All visits so far are direct (no external referrer)."
                rows={data.referrers.map((r) => ({ key: r.referrer, label: r.referrer, value: r.count }))}
              />
            </Card>
          </div>

          <div className="adm-grid-3">
            <Card title="Devices">
              <RankList
                rows={data.devices.map((d) => ({
                  key: d.device,
                  label: (
                    <span className="adm-inline-icon">
                      <DeviceIcon device={d.device} /> {capitalize(d.device)}
                    </span>
                  ),
                  value: d.count,
                  sub: percent(d.count, deviceTotal),
                }))}
              />
            </Card>
            <Card title="Browsers">
              <RankList rows={data.browsers.map((b) => ({ key: b.browser, label: b.browser, value: b.count }))} />
            </Card>
            <Card title="Busiest hours (IST)">
              <BarChart data={data.hours.map((value, h) => ({ label: `${h}h`, value }))} height={160} />
            </Card>
          </div>

          <Card title="Live visit feed">
            {data.recent.length ? (
              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>When</th>
                      <th>Visitor</th>
                      <th>Page</th>
                      <th>Device</th>
                      <th>Source</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recent.map((v, i) => (
                      <tr key={`${v.at}-${i}`}>
                        <td>{timeAgo(v.at)}</td>
                        <td>
                          {v.customer ? (
                            <CustomerLink customer={v.customer} />
                          ) : (
                            <span className="adm-muted">Guest · {v.visitorId?.slice(0, 6)}</span>
                          )}
                        </td>
                        <td>{pageLabel(v.path)}</td>
                        <td>
                          <span className="adm-inline-icon">
                            <DeviceIcon device={v.device} /> {v.browser}
                          </span>
                        </td>
                        <td>{v.referrer || <span className="adm-muted">Direct</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <Empty>No visits recorded yet. Visits are logged as people browse the store.</Empty>
            )}
          </Card>
        </>
      ) : null}
    </>
  );
}
