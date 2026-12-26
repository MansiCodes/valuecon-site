import type { ReactNode } from "react";
import { num } from "../lib/format";
import { Empty } from "./States";

export type RankRow = { key: string; label: ReactNode; value: number; sub?: ReactNode };

export function RankList({ rows, format = num, empty = "No data yet" }: { rows: RankRow[]; format?: (n: number) => string; empty?: string }) {
  if (!rows.length) return <Empty>{empty}</Empty>;
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="adm-rank">
      {rows.map((r) => (
        <li key={r.key}>
          <div className="adm-rank__row">
            <span className="adm-rank__label">{r.label}</span>
            <strong>{format(r.value)}</strong>
          </div>
          {r.sub ? <small>{r.sub}</small> : null}
          <div className="adm-rank__track">
            <div style={{ width: `${(r.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
