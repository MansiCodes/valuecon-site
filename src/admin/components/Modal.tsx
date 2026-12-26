import { useEffect, type FormEvent, type ReactNode } from "react";
import { FiX } from "react-icons/fi";

/** Dialog shell. When `onSubmit` is given the panel is a <form>. */
export function Modal({
  title,
  onClose,
  busy = false,
  onSubmit,
  footer,
  children,
  size = "lg",
}: {
  title: string;
  onClose: () => void;
  busy?: boolean;
  onSubmit?: (e: FormEvent) => void;
  footer?: ReactNode;
  children: ReactNode;
  size?: "sm" | "lg";
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !busy && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [busy, onClose]);

  const body = (
    <>
      <header className="adm-modal__head">
        <h2>{title}</h2>
        <button type="button" className="adm-icon-btn" aria-label="Close" onClick={onClose} disabled={busy}>
          <FiX />
        </button>
      </header>
      {children}
      {footer ? <footer className="adm-modal__foot">{footer}</footer> : null}
    </>
  );

  const panelClass = `adm-modal__panel ${size === "sm" ? "adm-modal__panel--sm" : ""}`;
  return (
    <div className="adm-modal" role="dialog" aria-modal="true" aria-label={title}>
      <button type="button" className="adm-modal__backdrop" aria-label="Close" onClick={() => !busy && onClose()} />
      {onSubmit ? (
        <form className={panelClass} onSubmit={onSubmit}>
          {body}
        </form>
      ) : (
        <div className={panelClass}>{body}</div>
      )}
    </div>
  );
}
