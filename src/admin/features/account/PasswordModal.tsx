import { useState, type FormEvent } from "react";
import { Modal } from "../../components/Modal";
import { MIN_PASSWORD_LENGTH, passwordProblem } from "./password";

/**
 * Password form used both for "change my password" (askCurrent) and
 * "set a staff member's password" (superadmin).
 */
export function PasswordModal({
  title,
  intro,
  askCurrent = false,
  submitLabel = "Save password",
  onSubmit,
  onClose,
}: {
  title: string;
  intro?: string;
  askCurrent?: boolean;
  submitLabel?: string;
  onSubmit: (newPassword: string, currentPassword: string) => Promise<unknown>;
  onClose: () => void;
}) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const problem = passwordProblem(next);
    if (problem) return setError(problem);
    if (next !== confirm) return setError("Passwords don’t match");
    setBusy(true);
    setError("");
    try {
      await onSubmit(next, current);
      setDone(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <Modal
        title={title}
        onClose={onClose}
        size="sm"
        footer={
          <button type="button" className="adm-btn adm-btn--primary" onClick={onClose}>
            Done
          </button>
        }
      >
        <p className="adm-modal__text">Password saved.</p>
      </Modal>
    );
  }

  return (
    <Modal
      title={title}
      onClose={onClose}
      busy={busy}
      size="sm"
      onSubmit={submit}
      footer={
        <>
          <button type="button" className="adm-btn" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="submit" className="adm-btn adm-btn--primary" disabled={busy}>
            {busy ? "Saving…" : submitLabel}
          </button>
        </>
      }
    >
      <div className="adm-form adm-form--single">
        {intro ? <p className="adm-modal__text">{intro}</p> : null}
        {askCurrent ? (
          <label className="adm-field">
            <span>Current password</span>
            <input type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} />
            <small>Leave blank if you signed in with OTP and never set one.</small>
          </label>
        ) : null}
        <label className="adm-field">
          <span>New password</span>
          <input type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} required />
          <small>At least {MIN_PASSWORD_LENGTH} characters with letters and numbers.</small>
        </label>
        <label className="adm-field">
          <span>Confirm new password</span>
          <input type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
        </label>
      </div>
      {error ? <p className="adm-form-error">{error}</p> : null}
    </Modal>
  );
}
