import type { ReactNode } from "react";
import { FiSearch } from "react-icons/fi";

export function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <label className="adm-search">
      <FiSearch aria-hidden="true" />
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
    </label>
  );
}

export function Toolbar({ children }: { children: ReactNode }) {
  return <div className="adm-toolbar">{children}</div>;
}

/** Filter chips with a count bubble. */
export function FilterChips<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { key: T; label: string; count: number }[];
  onChange: (key: T) => void;
}) {
  return (
    <div className="adm-chips">
      {options.map((o) => (
        <button key={o.key} type="button" className={value === o.key ? "is-on" : undefined} onClick={() => onChange(o.key)}>
          {o.label}
          <span>{o.count}</span>
        </button>
      ))}
    </div>
  );
}
