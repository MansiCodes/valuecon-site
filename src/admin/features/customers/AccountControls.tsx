import { useState } from "react";
import { FiKey, FiShield, FiSlash, FiTrash2 } from "react-icons/fi";
import { adminApi, type AdminCustomer } from "../../../api/client";
import { PERMISSIONS } from "../../access/permissions";
import { ErrorBox } from "../../components/States";
import { usePermissions } from "../../hooks/usePermissions";
import { customerLabel } from "../../lib/format";
import { PasswordModal } from "../account/PasswordModal";

/**
 * Superadmin access, block, password and delete actions for one account.
 * Mirrors the server's canManageAccount(): nobody edits their own account.
 */
export function AccountControls({
  customer: c,
  onChange,
  onDeleted,
}: {
  customer: AdminCustomer;
  onChange: (c: AdminCustomer) => void;
  onDeleted: () => void;
}) {
  const { user, can } = usePermissions();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [passwordOpen, setPasswordOpen] = useState(false);

  if (c.id === user?.id) return <span className="adm-badge adm-badge--role-superadmin">This is you</span>;

  const canStaff = can(PERMISSIONS.STAFF_MANAGE);
  const canManage = can(PERMISSIONS.CUSTOMERS_MANAGE);
  if (!canStaff && !canManage) return null;

  const name = customerLabel(c);
  const isAdmin = c.role === "superadmin";

  const run = async (confirmMsg: string, fn: () => Promise<void>) => {
    if (!window.confirm(confirmMsg)) return;
    setBusy(true);
    setError("");
    try {
      await fn();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const toggleAdmin = () =>
    run(
      isAdmin
        ? `Remove superadmin access from ${name}? They become a normal customer.`
        : `Make ${name} a superadmin? They will have full control of the dashboard.`,
      async () => onChange((await adminApi.updateUser(c.id, { role: isAdmin ? "user" : "superadmin" })).customer)
    );

  const toggleBlock = () =>
    run(c.blocked ? `Unblock ${name}?` : `Block ${name}? They’ll be signed out and can’t use their account.`, async () => {
      onChange((await adminApi.updateUser(c.id, { blocked: !c.blocked })).customer);
    });

  const remove = () =>
    run(`Permanently delete ${name} and their order history? This can’t be undone.`, async () => {
      await adminApi.deleteUser(c.id);
      onDeleted();
    });

  return (
    <>
      {canStaff ? (
        <button type="button" className="adm-btn" disabled={busy} onClick={toggleAdmin}>
          <FiShield /> {isAdmin ? "Remove superadmin" : "Make superadmin"}
        </button>
      ) : null}
      {canStaff && isAdmin && c.email ? (
        <button type="button" className="adm-btn" disabled={busy} onClick={() => setPasswordOpen(true)}>
          <FiKey /> {c.hasPassword ? "Reset password" : "Set password"}
        </button>
      ) : null}
      {canManage ? (
        <>
          <button type="button" className="adm-btn" disabled={busy} onClick={toggleBlock}>
            <FiSlash /> {c.blocked ? "Unblock" : "Block"}
          </button>
          <button type="button" className="adm-btn adm-btn--danger" disabled={busy} onClick={remove}>
            <FiTrash2 /> Delete
          </button>
        </>
      ) : null}
      {error ? <ErrorBox message={error} /> : null}
      {passwordOpen ? (
        <PasswordModal
          title={`${c.hasPassword ? "Reset" : "Set"} password for ${name}`}
          intro={`${name} will sign in to the dashboard at /admin with ${c.email} and this password.`}
          onSubmit={async (pw) => {
            await adminApi.setStaffPassword(c.id, pw);
            onChange({ ...c, hasPassword: true });
          }}
          onClose={() => setPasswordOpen(false)}
        />
      ) : null}
    </>
  );
}
