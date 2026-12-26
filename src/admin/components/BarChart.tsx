import { num } from "../lib/format";

export function BarChart({
  data,
  format = num,
  height = 180,
}: {
  data: { label: string; value: number }[];
  format?: (n: number) => string;
  height?: number;
}) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const every = Math.ceil(data.length / 10);
  return (
    <div className="adm-chart" style={{ height }}>
      <div className="adm-chart__bars">
        {data.map((d, i) => (
          <div key={`${d.label}-${i}`} className="adm-chart__col" title={`${d.label}: ${format(d.value)}`}>
            <div className="adm-chart__bar" style={{ height: `${(d.value / max) * 100}%` }} />
            <span className="adm-chart__x">{i % every === 0 ? d.label : ""}</span>
          </div>
        ))}
      </div>
      <span className="adm-chart__max">{format(max)}</span>
    </div>
  );
}
