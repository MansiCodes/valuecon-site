import { useState, type FormEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { FiLock, FiShield } from "react-icons/fi";
import { authApi, setToken } from "../../api/client";
import { useShop } from "../../shop/shopStore";
import { Loading } from "../components/States";
import { usePermissions } from "../hooks/usePermissions";
import { PERMISSIONS } from "./permissions";

function GateCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="adm-gate">
      <div className="adm-gate__card">
        <FiShield className="adm-gate__icon" aria-hidden="true" />
        <h1>{title}</h1>
        {children}
      </div>
    </div>
  );
}

function StaffSignIn() {
  const shop = useShop();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { token } = await authApi.staffLogin(email.trim(), password);
      setToken(token);
      await shop.refresh();
    } catch (err) {
      setError((err as Error).message || "Could not sign in");
      setBusy(false);
    }
  };

  return (
    <GateCard title="Staff sign in">
      <p>Sign in with your staff email and password to open the dashboard.</p>
      <form className="adm-gate__form" onSubmit={submit}>
        <label className="adm-field">
          <span>Email</span>
          <input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
        </label>
        <label className="adm-field">
          <span>Password</span>
          <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        {error ? (
          <p className="adm-form-error" role="alert">
            {error}
          </p>
        ) : null}
        <button type="submit" className="adm-btn adm-btn--primary adm-btn--block" disabled={busy}>
          <FiLock /> {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
      <div className="adm-gate__alt">
        <button type="button" className="adm-link" onClick={() => shop.requireAuth()}>
          Use WhatsApp / email OTP or Google instead
        </button>
        <Link className="adm-link" to="/">
          Back to store
        </Link>
      </div>
    </GateCard>
  );
}

/** Lets the dashboard render only for signed-in staff with dashboard access. */
export function AccessGate({ children }: { children: ReactNode }) {
  const shop = useShop();
  const { user, can } = usePermissions();

  if (shop.loading) return <Loading />;
  if (!user) return <StaffSignIn />;

  if (!can(PERMISSIONS.DASHBOARD_VIEW)) {
    return (
      <GateCard title="Access denied">
        <p>
          <strong>{user.email || user.phone}</strong> is a customer account and can’t open the staff dashboard.
        </p>
        <div className="adm-gate__actions">
          <Link className="adm-btn adm-btn--primary" to="/">
            Back to store
          </Link>
          <button type="button" className="adm-btn" onClick={() => shop.logout()}>
            Switch account
          </button>
        </div>
      </GateCard>
    );
  }

  return <>{children}</>;
}
