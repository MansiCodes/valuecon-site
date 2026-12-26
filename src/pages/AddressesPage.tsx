import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { FiCheck, FiNavigation, FiPlus } from "react-icons/fi";
import { shopApi, type ApiAddress } from "../api/client";
import { detectCurrentLocation } from "../shop/currentLocation";
import { useShop } from "../shop/shopStore";
import { useReveal } from "../hooks/useReveal";
import "./shared-page.css";
import "./ShopPages.css";
import "./AddressesPage.css";

const LABELS = ["Home", "Work", "Other"] as const;
const MAX = { name: 60, line1: 80, area: 100, landmark: 60, city: 50, state: 50 } as const;

function blankForm(user: ReturnType<typeof useShop>["user"]): ApiAddress {
  const rawPhone = user?.phone || "";
  const digits = rawPhone.includes("@") ? "" : rawPhone.replace(/\D/g, "").slice(-10);
  return {
    name: (user?.name || "").slice(0, MAX.name),
    phone: digits,
    email: user?.email || "",
    line1: "",
    area: "",
    landmark: "",
    city: "",
    state: "",
    pincode: "",
    label: "Home",
    isDefault: true,
  };
}

export function AddressesPage() {
  useReveal();
  const shop = useShop();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const wantNew = searchParams.get("new") === "1";

  const [adding, setAdding] = useState(wantNew);
  const [form, setForm] = useState<ApiAddress>(() => blankForm(shop.user));
  const [busy, setBusy] = useState(false);
  const [locating, setLocating] = useState(false);
  const [err, setErr] = useState("");
  const [hint, setHint] = useState("");

  const addresses = shop.user?.addresses || [];

  useEffect(() => {
    if (!shop.loading && !shop.user) shop.requireAuth();
  }, [shop.loading, shop.user]); // eslint-disable-line react-hooks/exhaustive-deps

  const [seenWantNew, setSeenWantNew] = useState(wantNew);
  if (wantNew !== seenWantNew) {
    setSeenWantNew(wantNew);
    if (wantNew) setAdding(true);
  }

  const [formFor, setFormFor] = useState({ user: shop.user, adding });
  if (formFor.user !== shop.user || formFor.adding !== adding) {
    setFormFor({ user: shop.user, adding });
    if (shop.user && adding) setForm(blankForm(shop.user));
  }

  const setField = (k: keyof ApiAddress, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const selectSaved = async (a: ApiAddress) => {
    if (a.isDefault) return;
    setBusy(true);
    setErr("");
    try {
      await shopApi.setDefaultAddress(a.line1, a.pincode);
      await shop.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not switch address");
    } finally {
      setBusy(false);
    }
  };

  const handleUseCurrentLocation = async () => {
    setLocating(true);
    setErr("");
    setHint("");
    try {
      const loc = await detectCurrentLocation();
      setForm((f) => ({
        ...f,
        line1: (loc.line1 || f.line1).slice(0, MAX.line1),
        area: (loc.area || f.area || "").slice(0, MAX.area),
        city: (loc.city || f.city).slice(0, MAX.city),
        state: (loc.state || f.state).slice(0, MAX.state),
        pincode: loc.pincode || f.pincode,
      }));
      setHint("Location detected. Review or edit any missing details, then save.");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not detect your location");
    } finally {
      setLocating(false);
    }
  };

  const saveForm = async () => {
    if (!form.name.trim()) return setErr("Please enter full name.");
    if (!/^\d{10}$/.test(form.phone.replace(/\D/g, ""))) {
      return setErr("Please enter a valid 10-digit mobile number.");
    }
    if (!form.line1.trim()) return setErr("Please enter Flat / House No. / Building.");
    if (!(form.area || "").trim()) return setErr("Please enter Area / Street / Sector.");
    if (!form.city.trim() || !form.state.trim()) return setErr("Please enter City and State.");
    if (!/^\d{6}$/.test(form.pincode.trim())) {
      return setErr("Please enter a valid 6-digit pincode.");
    }
    setBusy(true);
    setErr("");
    try {
      await shopApi.saveAddress({ ...form, isDefault: true });
      await shop.refresh();
      setAdding(false);
      navigate("/addresses", { replace: true });
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not save address");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="page shop-page addresses-page">
      <section className="shop-page__head reveal">
        <span className="eyebrow">Account</span>
        <h1>{adding ? "Add new address" : "Saved Addresses"}</h1>
        {!shop.user ? (
          <p>
            <button type="button" className="btn btn-primary" onClick={() => shop.requireAuth()}>
              Sign in
            </button>
          </p>
        ) : null}
      </section>

      <section className="shop-page__body shop-page__body--wide">
        {!shop.user ? (
          <p className="shop-empty">Sign in to manage your delivery addresses.</p>
        ) : adding ? (
          <div className="addr-page-form reveal">
            <div className="addr-page-form__top">
              <button
                type="button"
                className="addr-page-back"
                onClick={() => {
                  setAdding(false);
                  setErr("");
                  setHint("");
                  navigate("/addresses", { replace: true });
                }}
              >
                ← Back to saved addresses
              </button>
            </div>

            <button
              type="button"
              className="addr-pick__loc-btn"
              disabled={locating || busy}
              onClick={() => void handleUseCurrentLocation()}
            >
              <FiNavigation aria-hidden="true" />
              {locating ? "Detecting your location…" : "Use current location"}
            </button>
            <div className="addr-pick__or">or enter manually</div>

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

            <div className="addr-pick__grid addr-page-grid">
              <input placeholder="Full name *" maxLength={MAX.name} value={form.name} onChange={(e) => setField("name", e.target.value)} />
              <input
                placeholder="10-digit mobile *"
                inputMode="numeric"
                maxLength={10}
                value={form.phone}
                onChange={(e) => setField("phone", e.target.value.replace(/\D/g, "").slice(0, 10))}
              />
              <input
                className="is-full"
                placeholder="Flat, House no., Building, Company, Apartment *"
                maxLength={MAX.line1}
                value={form.line1}
                onChange={(e) => setField("line1", e.target.value)}
              />
              <input
                className="is-full"
                placeholder="Area, Street, Sector, Village *"
                maxLength={MAX.area}
                value={form.area || ""}
                onChange={(e) => setField("area", e.target.value)}
              />
              <div className="is-full addr-pick__field-wrap">
                <input
                  placeholder="Nearby Landmark (Optional)"
                  maxLength={MAX.landmark}
                  value={form.landmark || ""}
                  onChange={(e) => setField("landmark", e.target.value)}
                />
                <span className="addr-pick__count">
                  {(form.landmark || "").length}/{MAX.landmark}
                </span>
              </div>
              <input
                placeholder="Pincode *"
                inputMode="numeric"
                maxLength={6}
                value={form.pincode}
                onChange={(e) => setField("pincode", e.target.value.replace(/\D/g, "").slice(0, 6))}
              />
              <input placeholder="Town / City *" maxLength={MAX.city} value={form.city} onChange={(e) => setField("city", e.target.value)} />
              <input
                className="is-full"
                placeholder="State *"
                maxLength={MAX.state}
                value={form.state}
                onChange={(e) => setField("state", e.target.value)}
              />
            </div>

            <button type="button" className="btn btn-primary addr-pick__save" disabled={busy || locating} onClick={() => void saveForm()}>
              {busy ? "Saving…" : "Save & deliver here"}
            </button>
          </div>
        ) : (
          <div className="addr-page-list reveal">
            {err ? <p className="addr-pick__err">{err}</p> : null}
            {addresses.length ? (
              <ul className="addr-page-cards">
                {addresses.map((a) => (
                  <li key={`${a.line1}-${a.pincode}`}>
                    <button
                      type="button"
                      className={`addr-page-card${a.isDefault ? " is-active" : ""}`}
                      disabled={busy}
                      onClick={() => void selectSaved(a)}
                    >
                      <span className="addr-page-card__body">
                        <span className="addr-page-card__top">
                          <strong>{a.name}</strong>
                          <span className="addr-pick__tag">{a.label || "Home"}</span>
                          {a.isDefault ? <span className="addr-tag addr-tag--def">Default</span> : null}
                        </span>
                        <span className="addr-page-card__line">
                          {[a.line1, a.area, a.landmark ? `Near ${a.landmark}` : ""].filter(Boolean).join(", ")}
                          {a.city ? `, ${a.city}` : ""}
                          {a.state ? `, ${a.state}` : ""} — {a.pincode}
                        </span>
                        <span className="addr-page-card__phone">{a.phone}</span>
                      </span>
                      {a.isDefault ? <FiCheck className="addr-pick__check" aria-hidden="true" /> : null}
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="shop-empty">No saved addresses yet.</p>
            )}

            <button
              type="button"
              className="btn btn-primary addr-page-add"
              onClick={() => {
                setAdding(true);
                setErr("");
                setHint("");
                navigate("/addresses?new=1");
              }}
            >
              <FiPlus aria-hidden="true" /> Add new address
            </button>

            <p className="addr-page-links">
              <Link to="/cart">Go to bag / checkout</Link>
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
