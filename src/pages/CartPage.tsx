import { useState } from "react";
import { Link } from "react-router-dom";
import { FiTrash2 } from "react-icons/fi";
import { shopApi, type ApiAddress, type ApiOrder } from "../api/client";
import { formatInr, productById } from "../data/pages";
import { ENQUIRY_ONLY } from "../shop/commerceMode";
import { useShop } from "../shop/shopStore";
import { useReveal } from "../hooks/useReveal";
import "./shared-page.css";
import "./ShopPages.css";

type RazorpayResponse = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

function loadRazorpay(): Promise<boolean> {
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.async = true;
    s.onload = () => resolve(Boolean(window.Razorpay));
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

export function CartPage() {
  useReveal();
  const shop = useShop();
  const [address, setAddress] = useState<ApiAddress>({
    name: "",
    phone: "",
    email: "",
    line1: "",
    city: "",
    state: "",
    pincode: "",
    label: "Home",
    isDefault: true,
  });
  const [paying, setPaying] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState<{ order: ApiOrder; emailChannel: string } | null>(null);
  const [pickedKey, setPickedKey] = useState<string | null>(null);
  const [addingNewAddr, setAddingNewAddr] = useState(false);

  const savedAddresses = shop.user?.addresses || [];
  const usingSaved = savedAddresses.length > 0 && !addingNewAddr;
  // Follow the address chosen in the navbar (the default), unless one was picked here.
  const addrKey = (a: ApiAddress) => `${a.line1}|${a.pincode}`;
  const selectedAddr =
    savedAddresses.find((a) => addrKey(a) === pickedKey) || savedAddresses.find((a) => a.isDefault) || savedAddresses[0];
  const selectedKey = selectedAddr ? addrKey(selectedAddr) : "";
  const activeAddress: ApiAddress = (usingSaved && selectedAddr) || address;

  const [prefilledFrom, setPrefilledFrom] = useState<typeof shop.user>(null);
  if (shop.user && shop.user !== prefilledFrom) {
    const u = shop.user;
    setPrefilledFrom(u);
    setAddress((a) => ({
      ...a,
      name: a.name || u.name || "",
      email: a.email || u.email || "",
      phone: a.phone || (u.phone?.includes("@") ? "" : u.phone || ""),
    }));
  }

  const lines = (shop.user?.cart || [])
    .map((l) => ({ ...l, product: productById(l.productId) }))
    .filter((l) => l.product);

  const subtotal = lines.reduce((sum, l) => sum + (l.product!.price || 0) * l.qty, 0);
  const hasOnRequest = lines.some((l) => !l.product!.price);
  const gst = Math.round(subtotal * 0.18);
  const shipping = subtotal > 0 && subtotal < 5000 ? 99 : 0;
  const total = subtotal + gst + shipping;

  const validateAddress = () => {
    const a = activeAddress;
    if (!a.name.trim() || !a.phone.trim() || !a.line1.trim() || !a.city.trim() || !a.pincode.trim()) {
      setErr("Please fill in your name, mobile number, street address, city, and pincode.");
      return false;
    }
    if (a.phone.replace(/\D/g, "").length < 10) {
      setErr("Please enter a valid 10-digit mobile number.");
      return false;
    }
    setErr("");
    return true;
  };

  const handleSaveAddress = async () => {
    if (!validateAddress()) return;
    try {
      await shopApi.saveAddress(address);
      await shop.refresh();
      setPickedKey(addrKey(address));
      setAddingNewAddr(false);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not save address");
    }
  };

  const handlePayNow = async () => {
    if (!validateAddress() || paying) return;
    setPaying(true);
    setErr("");
    try {
      const ok = await loadRazorpay();
      if (!ok || !window.Razorpay) {
        setErr("Could not load Razorpay checkout. Check your internet connection.");
        setPaying(false);
        return;
      }
      const orderInfo = await shopApi.createRazorpayOrder(total);
      const rzp = new window.Razorpay({
        key: orderInfo.keyId,
        amount: orderInfo.amount,
        currency: orderInfo.currency,
        name: "VALUECON",
        description: `Order (${lines.reduce((n, l) => n + l.qty, 0)} items)`,
        order_id: orderInfo.razorpayOrderId,
        prefill: {
          name: activeAddress.name,
          email: activeAddress.email || shop.user?.email || "",
          contact: activeAddress.phone,
        },
        theme: { color: "#8f5c38" },
        handler: async (resp: RazorpayResponse) => {
          try {
            const verified = await shopApi.verifyRazorpayPayment({
              ...resp,
              address: activeAddress,
              summary: { subtotal, gst, shipping, total },
            });
            await shop.refresh();
            setDone({ order: verified.order, emailChannel: verified.emailChannel });
          } catch (e) {
            setErr(e instanceof Error ? e.message : "Payment verification failed");
          } finally {
            setPaying(false);
          }
        },
        modal: {
          ondismiss: () => setPaying(false),
        },
      });
      rzp.open();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not start payment");
      setPaying(false);
    }
  };

  const handleEnquiryOrder = async () => {
    if (!validateAddress() || paying) return;
    setPaying(true);
    setErr("");
    try {
      const res = await shopApi.checkout(activeAddress);
      await shop.refresh();
      setDone({ order: res.order, emailChannel: "none" });
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not place enquiry order");
    } finally {
      setPaying(false);
    }
  };

  const setField = (k: keyof ApiAddress, v: string) => setAddress((a) => ({ ...a, [k]: v }));

  return (
    <main className="page shop-page">
      <section className="shop-page__head reveal">
        <span className="eyebrow">Checkout</span>
        <h1>{done ? "Enquiry Confirmed" : ENQUIRY_ONLY ? "Bag & Enquiry" : "Bag & Payment"}</h1>
        {ENQUIRY_ONLY && !done ? (
          <p className="pd-coming-soon" style={{ maxWidth: 520, marginTop: "0.75rem" }}>
            Buy it now — coming soon. For now, submit an enquiry for the items in your bag.
          </p>
        ) : null}
        {!shop.user ? (
          <p>
            <button type="button" className="btn btn-primary" onClick={() => shop.requireAuth()}>
              Sign in
            </button>
          </p>
        ) : (
          <p className="shop-page__phone">Signed in as {shop.user.email || shop.user.phone}</p>
        )}
      </section>

      <section className="shop-page__body shop-page__body--wide">
        {done ? (
          <div className="checkout-done">
            <div className="checkout-done__check" aria-hidden="true">✓</div>
            <h2>Your order with ID {done.order.orderId} is done!</h2>
            <p className="checkout-done__sub">
              {done.order.status === "paid"
                ? `Payment received (${done.order.paymentId}).`
                : "Enquiry received — our sales team will confirm pricing & dispatch."}
            </p>
            <ul className="checkout-done__list">
              <li>✓ Order ID: <strong>{done.order.orderId}</strong></li>
              {done.order.total ? <li>✓ Total Paid: <strong>{formatInr(done.order.total)}</strong></li> : null}
              {done.order.address ? (
                <li>
                  ✓ Delivering to: <strong>{done.order.address.name}</strong>, {done.order.address.line1},{" "}
                  {done.order.address.city} {done.order.address.pincode}
                </li>
              ) : null}
              <li>
                ✓ Confirmation email:{" "}
                {done.emailChannel === "smtp"
                  ? `Sent to ${done.order.address?.email || shop.user?.email}`
                  : done.emailChannel === "dev"
                  ? "Logged in server console (add SMTP in server/.env to send real emails)"
                  : "Available in your Orders page"}
              </li>
            </ul>
            <div className="checkout-done__actions">
              <Link to="/orders" className="btn btn-primary">View my orders</Link>
              <Link to="/products" className="btn">Continue shopping</Link>
            </div>
          </div>
        ) : !lines.length ? (
          <p className="shop-empty">
            Your cart is empty. <Link to="/products">Browse products</Link>
          </p>
        ) : (
          <div className="checkout-grid">
            <div className="checkout-left">
              <h2 className="checkout-sec">1. Bag Items ({lines.reduce((n, l) => n + l.qty, 0)})</h2>
              <ul className="shop-lines">
                {lines.map((l) => (
                  <li key={l.productId} className="shop-line">
                    <img src={l.product!.image} alt="" />
                    <div>
                      <Link to={`/products/${l.product!.slug}`}>
                        <strong>{l.product!.title}</strong>
                      </Link>
                      <p>{ENQUIRY_ONLY ? "Price on enquiry" : formatInr(l.product!.price)}</p>
                    </div>
                    <div className="shop-line__qty">
                      <button type="button" onClick={() => void shop.setCartQty(l.productId, l.qty - 1)}>−</button>
                      <span>{l.qty}</span>
                      <button type="button" onClick={() => void shop.setCartQty(l.productId, l.qty + 1)}>+</button>
                    </div>
                    <button
                      type="button"
                      className="shop-line__remove"
                      aria-label={`Remove ${l.product!.title}`}
                      onClick={() => void shop.removeFromCart(l.productId)}
                    >
                      <FiTrash2 aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>

              <div className="checkout-sec-row">
                <h2 className="checkout-sec">2. Delivery Address</h2>
                {savedAddresses.length > 0 ? (
                  <button
                    type="button"
                    className="checkout-link-btn"
                    onClick={() => setAddingNewAddr((v) => !v)}
                  >
                    {addingNewAddr ? "Use saved address" : "+ Add new address"}
                  </button>
                ) : null}
              </div>

              {usingSaved ? (
                <div className="checkout-saved">
                  {savedAddresses.map((a, idx) => (
                    <label
                      key={`${a.line1}-${a.pincode}-${idx}`}
                      className={`checkout-saved__card${addrKey(a) === selectedKey ? " is-selected" : ""}`}
                    >
                      <input
                        type="radio"
                        name="saved-addr"
                        checked={addrKey(a) === selectedKey}
                        onChange={() => setPickedKey(addrKey(a))}
                      />
                      <div>
                        <strong>{a.name}</strong> · <span>{a.phone}</span>
                        <span className="addr-tag">{a.label || "Home"}</span>
                        {a.isDefault ? <span className="addr-tag addr-tag--def">Default</span> : null}
                        <p>
                          {[a.line1, a.area, a.landmark ? `Near ${a.landmark}` : ""].filter(Boolean).join(", ")}
                          {a.city ? `, ${a.city}` : ""}
                          {a.state ? `, ${a.state}` : ""} — {a.pincode}
                        </p>
                      </div>
                    </label>
                  ))}
                </div>
              ) : (
                <div className="checkout-addr">
                  <div className="addr-type-row">
                    <span>Save address as:</span>
                    {(["Home", "Work", "Other"] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        className={`addr-type-pill${(address.label || "Home") === t ? " is-on" : ""}`}
                        onClick={() => setAddress((a) => ({ ...a, label: t }))}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                  <input placeholder="Full name *" maxLength={60} value={address.name} onChange={(e) => setField("name", e.target.value)} />
                  <input
                    placeholder="10-digit mobile number *"
                    inputMode="numeric"
                    maxLength={10}
                    value={address.phone}
                    onChange={(e) => setField("phone", e.target.value.replace(/\D/g, "").slice(0, 10))}
                  />
                  <input placeholder="Email for receipt" type="email" maxLength={100} value={address.email} onChange={(e) => setField("email", e.target.value)} />
                  <input
                    className="is-full"
                    placeholder="Flat, House no., Building, Company, Apartment *"
                    maxLength={80}
                    value={address.line1}
                    onChange={(e) => setField("line1", e.target.value)}
                  />
                  <input
                    className="is-full"
                    placeholder="Area, Street, Sector, Village *"
                    maxLength={100}
                    value={address.area || ""}
                    onChange={(e) => setField("area", e.target.value)}
                  />
                  <input
                    className="is-full"
                    placeholder="Nearby Landmark (Optional, max 60 chars)"
                    maxLength={60}
                    value={address.landmark || ""}
                    onChange={(e) => setField("landmark", e.target.value)}
                  />
                  <input
                    placeholder="Pincode *"
                    inputMode="numeric"
                    maxLength={6}
                    value={address.pincode}
                    onChange={(e) => setField("pincode", e.target.value.replace(/\D/g, "").slice(0, 6))}
                  />
                  <input placeholder="Town / City *" maxLength={50} value={address.city} onChange={(e) => setField("city", e.target.value)} />
                  <input placeholder="State *" maxLength={50} value={address.state} onChange={(e) => setField("state", e.target.value)} />
                  <label className="addr-default-check">
                    <input
                      type="checkbox"
                      checked={Boolean(address.isDefault)}
                      onChange={(e) => setAddress((a) => ({ ...a, isDefault: e.target.checked }))}
                    />
                    <span>Make this my default address</span>
                  </label>
                  <button type="button" className="checkout-save-addr" onClick={() => void handleSaveAddress()}>
                    Save this address
                  </button>
                </div>
              )}
            </div>

            <aside className="checkout-summary">
              <h2>{ENQUIRY_ONLY ? "Enquiry Summary" : "Price Details"}</h2>
              {ENQUIRY_ONLY ? (
                <dl className="checkout-breakdown">
                  <div>
                    <dt>Items</dt>
                    <dd>{lines.reduce((n, l) => n + l.qty, 0)}</dd>
                  </div>
                  <div className="is-total">
                    <dt>Pricing</dt>
                    <dd>On enquiry</dd>
                  </div>
                </dl>
              ) : (
                <dl className="checkout-breakdown">
                  <div>
                    <dt>Subtotal</dt>
                    <dd>{subtotal ? formatInr(subtotal) : "Price on request"}</dd>
                  </div>
                  {subtotal > 0 ? (
                    <>
                      <div>
                        <dt>GST (18%)</dt>
                        <dd>{formatInr(gst)}</dd>
                      </div>
                      <div>
                        <dt>Delivery</dt>
                        <dd>{shipping ? formatInr(shipping) : "FREE"}</dd>
                      </div>
                      <div className="is-total">
                        <dt>Total Payable</dt>
                        <dd>{formatInr(total)}</dd>
                      </div>
                    </>
                  ) : null}
                </dl>
              )}

              {!ENQUIRY_ONLY && hasOnRequest && subtotal > 0 ? (
                <p className="checkout-note">Note: "Price on request" items in your bag will be quoted separately by sales.</p>
              ) : null}

              {err ? <p className="checkout-err">{err}</p> : null}

              {ENQUIRY_ONLY || subtotal <= 0 ? (
                <button type="button" className="btn btn-primary checkout-pay" disabled={paying} onClick={() => void handleEnquiryOrder()}>
                  {paying ? "Submitting…" : "Submit Enquiry"}
                </button>
              ) : (
                <button type="button" className="btn btn-primary checkout-pay" disabled={paying} onClick={() => void handlePayNow()}>
                  {paying ? "Opening payment…" : "Pay Now"}
                </button>
              )}

              <p className="checkout-secure">
                {ENQUIRY_ONLY
                  ? "Our sales team will confirm pricing & availability on WhatsApp / email"
                  : "Secured by Razorpay · UPI, GPay, PhonePe, Cards & Netbanking"}
              </p>
            </aside>
          </div>
        )}
      </section>
    </main>
  );
}
