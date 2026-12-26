import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiChevronDown, FiCheck, FiMapPin, FiPlus } from "react-icons/fi";
import { shopApi, type ApiAddress } from "../../api/client";
import { useShop } from "../../shop/shopStore";
import "./AddressPicker.css";

export function AddressPicker() {
  const shop = useShop();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const ref = useRef<HTMLDivElement | null>(null);

  const addresses = shop.user?.addresses || [];
  const current = addresses.find((a) => a.isDefault) || addresses[0];

  useEffect(() => {
    const onOpen = () => {
      setErr("");
      setOpen(true);
    };
    window.addEventListener("valuecon:open-addresses", onOpen);
    return () => window.removeEventListener("valuecon:open-addresses", onOpen);
  }, []);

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
    setErr("");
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

  const goAddAddress = () => {
    setOpen(false);
    navigate("/addresses?new=1");
  };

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
          <small>Deliver to</small>
          <strong>
            {current ? (
              <>
                {current.label || current.city || "Home"}
                {current.line1 ? `, ${current.line1}` : null}
                <span className="addr-pick__pin"> · {current.pincode}</span>
              </>
            ) : (
              "Select location"
            )}
          </strong>
        </span>
        <FiChevronDown className="addr-pick__chev" aria-hidden="true" />
      </button>

      {shop.user && open ? (
        <div className="addr-pick__panel" role="dialog" aria-label="Delivery address">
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
                        {[a.line1, a.area, a.landmark ? `Near ${a.landmark}` : ""].filter(Boolean).join(", ")}
                        {a.city ? `, ${a.city}` : ""}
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
            <button type="button" className="addr-pick__action" disabled={busy} onClick={goAddAddress}>
              <FiPlus aria-hidden="true" />
              Add new address
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
