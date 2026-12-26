/** Pill-style single choice (period pickers, chart metric toggles). */
export function Segmented<T extends string | number>({
  value,
  options,
  onChange,
  label,
  small,
}: {
  value: T;
  options: readonly (readonly [T, string])[];
  onChange: (value: T) => void;
  label: string;
  small?: boolean;
}) {
  return (
    <div className={`adm-seg ${small ? "adm-seg--sm" : ""}`} role="group" aria-label={label}>
      {options.map(([v, text]) => (
        <button key={String(v)} type="button" className={value === v ? "is-on" : undefined} onClick={() => onChange(v)}>
          {text}
        </button>
      ))}
    </div>
  );
}

const PERIODS = [
  [7, "7 days"],
  [30, "30 days"],
  [90, "90 days"],
  [365, "1 year"],
] as const;

export function PeriodSelect({ value, onChange }: { value: number; onChange: (days: number) => void }) {
  return <Segmented label="Period" value={value} options={PERIODS} onChange={onChange} />;
}
