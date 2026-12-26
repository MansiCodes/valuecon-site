import { useState, type FormEvent } from "react";
import { authApi, type ApiUser } from "../api/client";
import { hasRealPhone } from "./profile";
import "./AuthModal.css";

type Props = {
  user: ApiUser;
  requirePhone?: boolean;
  onClose: () => void;
  onSaved: (user: ApiUser) => void;
};

/** Mounted only while open, so each opening starts from the saved profile. */
export function ProfileModal({ user, requirePhone, onClose, onSaved }: Props) {
  const [name, setName] = useState(user.name || "");
  const [phone, setPhone] = useState(hasRealPhone(user) ? user.phone : "");
  const [email, setEmail] = useState(user.email || "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const digits = phone.replace(/\D/g, "");
    if (requirePhone && digits.length < 10) {
      setErr("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (phone.trim() && digits.length < 10) {
      setErr("Mobile number must be at least 10 digits.");
      return;
    }
    setBusy(true);
    setErr("");
    try {
      const { user: updated } = await authApi.updateProfile({
        name: name.trim(),
        phone: digits ? digits : undefined,
        email: email.trim() || undefined,
      });
      onSaved(updated);
      onClose();
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : "Could not save profile");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-modal" role="dialog" aria-modal="true" aria-label="Edit profile">
      <button type="button" className="auth-modal__backdrop" aria-label="Close" onClick={onClose} />
      <div className="auth-modal__panel">
        <header>
          <h2>{requirePhone ? "Complete your profile" : "Edit profile"}</h2>
          <p>
            {requirePhone
              ? "Add your name and mobile number so we can share order & delivery updates."
              : "Update your name, mobile number, or email address."}
          </p>
          <button type="button" className="auth-modal__x" aria-label="Close" onClick={onClose}>
            ×
          </button>
        </header>

        <form onSubmit={submit}>
          <label htmlFor="vc-prof-name">Full name</label>
          <input
            id="vc-prof-name"
            type="text"
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <label htmlFor="vc-prof-phone">Mobile number {requirePhone ? "*" : ""}</label>
          <input
            id="vc-prof-phone"
            type="tel"
            inputMode="tel"
            placeholder="10-digit mobile number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required={requirePhone}
          />

          <label htmlFor="vc-prof-email">Email</label>
          <input
            id="vc-prof-email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          {err ? <p className="auth-modal__err">{err}</p> : null}

          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? "Saving…" : "Save details"}
          </button>
        </form>
      </div>
    </div>
  );
}
