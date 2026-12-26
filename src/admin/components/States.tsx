import type { ReactNode } from "react";

export function Empty({ children }: { children: ReactNode }) {
  return <p className="adm-empty">{children}</p>;
}

export function Loading() {
  return (
    <div className="adm-loading" role="status">
      <span />
      Loading…
    </div>
  );
}

export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="adm-error" role="alert">
      <span>{message}</span>
      {onRetry ? (
        <button type="button" className="adm-btn adm-btn--sm" onClick={onRetry}>
          Retry
        </button>
      ) : null}
    </div>
  );
}
