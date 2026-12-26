import type { ReactNode } from "react";

export function Kpi({
  label,
  value,
  hint,
  icon,
  tone,
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  icon?: ReactNode;
  tone?: "good" | "warn" | "bad";
}) {
  return (
    <div className={`adm-kpi ${tone ? `adm-kpi--${tone}` : ""}`}>
      <div className="adm-kpi__top">
        <span>{label}</span>
        {icon ? <i aria-hidden="true">{icon}</i> : null}
      </div>
      <strong>{value}</strong>
      {hint ? <small>{hint}</small> : null}
    </div>
  );
}
