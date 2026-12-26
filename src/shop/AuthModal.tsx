import { useEffect, useRef, useState, type FormEvent } from "react";
import { authApi, setToken } from "../api/client";
import "./AuthModal.css";

type Props = {
  open: boolean;
  onClose: () => void;
  onSignedIn: () => void;
  title?: string;
};

type Method = "email" | "phone";

type GoogleId = {
  initialize: (cfg: { client_id: string; callback: (r: { credential: string }) => void }) => void;
  renderButton: (el: HTMLElement, opts: Record<string, unknown>) => void;
};

declare global {
  interface Window {
    google?: { accounts: { id: GoogleId } };
  }
}

const GSI_SRC = "https://accounts.google.com/gsi/client";

function loadGoogleScript() {
  return new Promise<void>((resolve, reject) => {
    if (window.google?.accounts?.id) return resolve();
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${GSI_SRC}"]`);
    const script = existing ?? document.createElement("script");
    script.addEventListener("load", () => resolve());
    script.addEventListener("error", () => reject(new Error("Could not load Google sign-in")));
    if (!existing) {
      script.src = GSI_SRC;
      script.async = true;
      document.head.appendChild(script);
    }
  });
}

const OTP_SECONDS = 5 * 60;

function formatMmSs(total: number) {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function AuthModal({ open, onClose, onSignedIn, title = "Sign in" }: Props) {
  const [method, setMethod] = useState<Method>("phone");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"id" | "code">("id");
  const [devCode, setDevCode] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [googleClientId, setGoogleClientId] = useState<string | null>(null);
  const googleBtnRef = useRef<HTMLDivElement | null>(null);

  const finish = (token: string) => {
    setToken(token);
    onSignedIn();
    onClose();
  };

  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (!open) {
      setStep("id");
      setCode("");
      setError("");
      setDevCode(null);
      setBusy(false);
      setSecondsLeft(0);
      setMethod("phone");
    }
  }

  useEffect(() => {
    if (step !== "code") return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s <= 0 ? 0 : s - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [step]);

  // Ask the API whether Google sign-in is configured
  useEffect(() => {
    if (!open || googleClientId !== null) return;
    authApi
      .config()
      .then((c) => setGoogleClientId(c.googleClientId || ""))
      .catch(() => {});
  }, [open, googleClientId]);

  // Render the official Google button
  useEffect(() => {
    if (!open || !googleClientId) return;
    let cancelled = false;
    loadGoogleScript()
      .then(() => {
        if (cancelled || !googleBtnRef.current || !window.google) return;
        window.google.accounts.id.initialize({
          client_id: googleClientId,
          callback: async ({ credential }) => {
            setBusy(true);
            setError("");
            try {
              const res = await authApi.google(credential);
              finish(res.token);
            } catch (err) {
              setError(err instanceof Error ? err.message : "Google sign-in failed");
            } finally {
              setBusy(false);
            }
          },
        });
        googleBtnRef.current.innerHTML = "";
        window.google.accounts.id.renderButton(googleBtnRef.current, {
          theme: "outline",
          size: "large",
          width: 340,
          text: "continue_with",
          shape: "pill",
        });
      })
      .catch((err) => setError(err.message));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, googleClientId]);

  if (!open) return null;

  const run = async (fn: () => Promise<void>, fallback: string) => {
    setBusy(true);
    setError("");
    try {
      await fn();
    } catch (err) {
      setError(err instanceof Error ? err.message : fallback);
    } finally {
      setBusy(false);
    }
  };

  const requestCode = (e?: FormEvent) => {
    e?.preventDefault();
    void run(async () => {
      const res =
        method === "email" ? await authApi.emailRequestOtp(email) : await authApi.requestOtp(phone);
      setDevCode(res.devCode || null);
      setCode("");
      setStep("code");
      setSecondsLeft(OTP_SECONDS);
    }, "Could not send the code");
  };

  const verifyCode = (e: FormEvent) => {
    e.preventDefault();
    void run(async () => {
      const res =
        method === "email"
          ? await authApi.emailVerifyOtp(email, code)
          : await authApi.verifyOtp(phone, code);
      finish(res.token);
    }, "Invalid code");
  };

  const switchMethod = (m: Method) => {
    setMethod(m);
    setStep("id");
    setError("");
    setDevCode(null);
    setSecondsLeft(0);
  };

  return (
    <div className="auth-modal" role="dialog" aria-modal="true" aria-label={title}>
      <button type="button" className="auth-modal__backdrop" aria-label="Close" onClick={onClose} />
      <div className="auth-modal__panel">
        <header>
          <h2>{title}</h2>
          <button type="button" className="auth-modal__x" onClick={onClose} aria-label="Close">
            ×
          </button>
        </header>

        {/* Google: one tap, no password */}
        {googleClientId ? (
          <div className="auth-modal__google" ref={googleBtnRef} />
        ) : (
          <button
            type="button"
            className="auth-modal__google-fallback"
            disabled={googleClientId === null}
            onClick={() =>
              setError("Google sign-in isn't set up yet. Add GOOGLE_CLIENT_ID to server/.env and restart the API.")
            }
          >
            <svg viewBox="0 0 48 48" aria-hidden="true">
              <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
              <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.1 5.5c4.2-3.9 7.2-9.6 7.2-16.9z" />
              <path fill="#FBBC05" d="M10.5 28.7A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.2.8-4.7l-7.9-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.9-6.1z" />
              <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.1-5.5c-2 1.4-4.9 2.3-8.8 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
            </svg>
            Continue with Google
          </button>
        )}

        <div className="auth-modal__or">
          <span>or use a one-time code</span>
        </div>

        <div className="auth-modal__tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={method === "phone"}
            className={method === "phone" ? "is-on" : ""}
            onClick={() => switchMethod("phone")}
          >
            Mobile (WhatsApp)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={method === "email"}
            className={method === "email" ? "is-on" : ""}
            onClick={() => switchMethod("email")}
          >
            Email
          </button>
        </div>

        {step === "id" ? (
          <form onSubmit={requestCode}>
            {method === "email" ? (
              <>
                <label htmlFor="auth-email">Email address</label>
                <input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@gmail.com"
                  autoComplete="email"
                  required
                />
              </>
            ) : (
              <>
                <label htmlFor="auth-phone">Mobile number</label>
                <input
                  id="auth-phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit mobile"
                  inputMode="tel"
                  autoComplete="tel"
                  required
                />
              </>
            )}
            {error ? <p className="auth-modal__err">{error}</p> : null}
            <button type="submit" className="btn btn-primary" disabled={busy}>
              {busy ? "Sending…" : "Send code"}
            </button>
          </form>
        ) : (
          <form onSubmit={verifyCode}>
            <p className="auth-modal__sent">
              {method === "phone" ? "OTP sent to your WhatsApp" : `OTP sent to ${email}`}
            </p>
            <p className={`auth-modal__timer${secondsLeft <= 60 ? " is-warn" : ""}${secondsLeft === 0 ? " is-expired" : ""}`}>
              {secondsLeft > 0 ? `OTP expires in ${formatMmSs(secondsLeft)}` : "OTP expired — request a new code"}
            </p>
            <label htmlFor="auth-code">Enter OTP</label>
            <input
              id="auth-code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="6-digit code"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              required
              disabled={secondsLeft === 0}
            />
            {devCode ? <p className="auth-modal__dev">Dev code: {devCode}</p> : null}
            {error ? <p className="auth-modal__err">{error}</p> : null}
            {secondsLeft > 0 ? (
              <button type="submit" className="btn btn-primary" disabled={busy}>
                {busy ? "Verifying…" : "Verify & continue"}
              </button>
            ) : (
              <button type="button" className="btn btn-primary" disabled={busy} onClick={() => requestCode()}>
                {busy ? "Sending…" : "Resend code"}
              </button>
            )}
            <button
              type="button"
              className="auth-modal__back"
              onClick={() => {
                setStep("id");
                setError("");
                setSecondsLeft(0);
              }}
            >
              {method === "email" ? "Change email" : "Change number"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
