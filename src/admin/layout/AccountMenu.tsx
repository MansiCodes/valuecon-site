import { useEffect, useRef, useState } from "react";
import { FiChevronUp, FiKey, FiLogOut } from "react-icons/fi";
import { ROLE_LABEL } from "../access/permissions";
import { usePermissions } from "../hooks/usePermissions";
import { customerLabel } from "../lib/format";

/** Sidebar profile button; opens upward with the role, change password and logout. */
export function AccountMenu({ onChangePassword, onLogout }: { onChangePassword: () => void; onLogout: () => void }) {
  const { user } = usePermissions();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!user) return null;
  const name = customerLabel(user);
  const choose = (fn: () => void) => () => {
    setOpen(false);
    fn();
  };

  return (
    <div className="adm-account" ref={ref}>
      {open ? (
        <div className="adm-account__menu" role="menu">
          {user.role ? <span className={`adm-badge adm-badge--role-${user.role}`}>{ROLE_LABEL[user.role]}</span> : null}
          <button type="button" role="menuitem" onClick={choose(onChangePassword)}>
            <FiKey /> Change password
          </button>
          <button type="button" role="menuitem" className="is-danger" onClick={choose(onLogout)}>
            <FiLogOut /> Logout
          </button>
        </div>
      ) : null}
      <button
        type="button"
        className="adm-account__trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="adm-avatar">{name.slice(0, 1).toUpperCase()}</span>
        <span className="adm-account__who">
          <strong>{name}</strong>
          <small>{user.email || user.phone}</small>
        </span>
        <FiChevronUp className={`adm-account__chev ${open ? "is-open" : ""}`} aria-hidden="true" />
      </button>
    </div>
  );
}
