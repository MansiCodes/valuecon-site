import { useEffect, useRef, useState } from "react";
import { FiChevronDown, FiCheck, FiMapPin, FiNavigation, FiPlus } from "react-icons/fi";
import { shopApi, type ApiAddress } from "../../api/client";
import { detectCurrentLocation } from "../../shop/currentLocation";
import { useShop } from "../../shop/shopStore";
import "./AddressPicker.css";

const LABELS = ["Home", "Office", "Work", "Other"] as const;

export function AddressPicker() {
  const shop = useShop();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"list" | "form">("list");
  const [form, setForm] = useState<ApiAddress>(blankForm());
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [hint, setHint] = useState("");
  const ref = useRef<HTMLDivElement | null>(null);

  const addresses = shop.user?.addresses || [];
  const current = addresses.find((a) => a.isDefault) || addresses[0];

  function blankForm(): ApiAddress {
    const phone = shop.user?.phone || "";
    return {
      name: shop.user?.name || "",
      phone: phone.includes("@") ? "" : phone,
      email: shop.user?.email || "",
      line1: "",
      city: "",
      state: "",
      pincode: "",
      label: "Home",
      isDefault: true,
    };
  }

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const openPanel = () => {
    setMode("list");
    setErr("");
    setHint("");
    setOpen(true);
  };

  const toggle = () => {
    if (open) return setOpen(false);
    if (!shop.user) return shop.requireAuth(openPanel);
    openPanel();
  };

  const selectSaved = async (a: ApiAddress) => {
    if (a.isDefault) return setOpen(false);
    setBusy(true);
    setErr("");
    try {
      await shopApi.setDefaultAddress(a.line1, a.pincode);
      await shop.refresh();
      setOpen(false);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not switch address");
    } finally {
      setBusy(false);
    }
  };

  const openNewForm = () => {
    setForm(blankForm());
    setHint("");
    setErr("");
    setMode("form");
  };

  const useCurrentLocation = async () => {
    setBusy(true);
    setErr("");
    try {
      const loc = await detectCurrentLocation();
      setForm({ ...blankForm(), ...loc });
      setHint("Location found. Please check the address and add your name and mobile number.");
      setMode("form");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not detect your location");
    } finally {
      setBusy(false);
    }
  };

  const saveForm = async () => {
    if (!form.name.trim() || !form.phone.trim() || !form.line1.trim() || !form.city.trim()) {
      return setErr("Please fill name, mobile, address, and city.");
    }
    if (!/^\d{6}$/.test(form.pincode.trim())) {
      return setErr("Please enter a valid 6-digit pincode.");
    }
    setBusy(true);
    setErr("");
    try {
      await shopApi.saveAddress({ ...form, isDefault: true });
      await shop.refresh();
      setOpen(false);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not save address");
    } finally {
      setBusy(false);
    }
  };

  const setField = (k: keyof ApiAddress, v: string) => setForm((f) => ({ ...f, [k]: v }));

  if (!shop.user) return null;

  return (
    <div className="addr-pick" ref={ref}>
      <button
        type="button"
        className="addr-pick__btn"
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label="Choose delivery address"
        onClick={toggle}
      >
        <FiMapPin className="addr-pick__icon" aria-hidden="true" />
        <span className="addr-pick__text">
          <small>{shop.user ? "Deliver to" : "Delivery location"}</small>
          <strong>
            {current ? (
              <>
                {current.label || "Home"}
                <span className="addr-pick__pin"> · {current.pincode}</span>
              </>
            ) : (
              "Select location"
            )}
          </strong>
        </span>
        <FiChevronDown className="addr-pick__chev" aria-hidden="true" />
      </button>

      {open ? (
        <div className="addr-pick__panel" role="dialog" aria-label="Delivery address">
          {mode === "list" ? (
            <>
              <header className="addr-pick__head">
                <strong>Choose delivery address</strong>
              </header>

              {err ? <p className="addr-pick__err">{err}</p> : null}

              <ul className="addr-pick__list">
                {addresses.length ? (
                  addresses.map((a) => (
                    <li key={`${a.line1}-${a.pincode}`}>
                      <button
                        type="button"
                        className={`addr-pick__item${a.isDefault ? " is-active" : ""}`}
                        disabled={busy}
                        onClick={() => void selectSaved(a)}
                      >
                        <span className="addr-pick__item-body">
                          <span className="addr-pick__item-top">
                            <strong>{a.name}</strong>
                            <span className="addr-pick__tag">{a.label || "Home"}</span>
                          </span>
                          <span className="addr-pick__item-line">
                            {a.line1}, {a.city}
                            {a.state ? `, ${a.state}` : ""} — {a.pincode}
                          </span>
                        </span>
                        {a.isDefault ? <FiCheck className="addr-pick__check" aria-hidden="true" /> : null}
                      </button>
                    </li>
                  ))
                ) : (
                  <li className="addr-pick__empty">No saved addresses yet.</li>
                )}
              </ul>

              <div className="addr-pick__actions">
                <button type="button" className="addr-pick__action" disabled={busy} onClick={() => void useCurrentLocation()}>
                  <FiNavigation aria-hidden="true" />
                  {busy ? "Detecting your location…" : "Use current location"}
                </button>
                <button type="button" className="addr-pick__action" disabled={busy} onClick={openNewForm}>
                  <FiPlus aria-hidden="true" />
                  Add new address
                </button>
              </div>
            </>
          ) : (
            <>
              <header className="addr-pick__head">
                <button type="button" className="addr-pick__back" onClick={() => setMode("list")}>
                  ← Back
                </button>
                <strong>New address</strong>
              </header>

              {hint ? <p className="addr-pick__hint">{hint}</p> : null}
              {err ? <p className="addr-pick__err">{err}</p> : null}

              <div className="addr-pick__labels" role="group" aria-label="Address type">
                {LABELS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    className={`addr-pick__pill${(form.label || "Home") === t ? " is-on" : ""}`}
                    onClick={() => setForm((f) => ({ ...f, label: t }))}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <div className="addr-pick__grid">
                <input placeholder="Full name *" value={form.name} onChange={(e) => setField("name", e.target.value)} />
                <input placeholder="Mobile number *" value={form.phone} onChange={(e) => setField("phone", e.target.value)} />
                <input
                  className="is-full"
                  placeholder="House / Building / Street *"
                  value={form.line1}
                  onChange={(e) => setField("line1", e.target.value)}
                />
                <input placeholder="City *" value={form.city} onChange={(e) => setField("city", e.target.value)} />
                <input placeholder="State" value={form.state} onChange={(e) => setField("state", e.target.value)} />
                <input
                  placeholder="Pincode *"
                  inputMode="numeric"
                  maxLength={6}
                  value={form.pincode}
                  onChange={(e) => setField("pincode", e.target.value.replace(/\D/g, ""))}
                />
              </div>

              <button type="button" className="btn btn-primary addr-pick__save" disabled={busy} onClick={() => void saveForm()}>
                {busy ? "Saving…" : "Save & deliver here"}
              </button>
            </>
          )}
        </div>
      ) : null}
    </div>
  );
}
