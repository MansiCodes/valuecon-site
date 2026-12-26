import { useState } from "react";
import { FaWhatsapp } from "react-icons/fa";
import { FiMail, FiMapPin, FiPhoneCall } from "react-icons/fi";
import { contact } from "../data/contact";
import { productById } from "../data/pages";
import { useReveal } from "../hooks/useReveal";
import { useShop } from "../shop/shopStore";
import { openSupportChat, SUPPORT_TOPICS, supportPhones, supportWhatsapp, type SupportTopic } from "../shop/support";
import "./shared-page.css";
import "./ShopPages.css";
import "./SupportPage.css";

export function SupportPage() {
  useReveal();
  const shop = useShop();
  const orders = shop.user?.orders || [];
  const [topic, setTopic] = useState<SupportTopic>("order");
  const [orderId, setOrderId] = useState("");
  const [message, setMessage] = useState("");

  const order = orders.find((o) => o.orderId === orderId);
  const startChat = () =>
    openSupportChat({
      topic,
      orderId: order?.orderId,
      orderSummary: order?.items.map((l) => `${productById(l.productId)?.title || l.productId} × ${l.qty}`).join(", "),
      message,
      user: shop.user,
    });

  return (
    <main className="page shop-page support">
      <section className="shop-page__head reveal">
        <span className="eyebrow">Customer care</span>
        <h1>Help &amp; Support</h1>
        <p className="shop-page__phone">Chat with our team on WhatsApp or give us a call. We’ll sort it out.</p>
      </section>

      <section className="shop-page__body shop-page__body--wide">
        <div className="support__channels">
          <button type="button" className="support-card support-card--wa" onClick={startChat}>
            <span className="support-card__icon" aria-hidden="true">
              <FaWhatsapp />
            </span>
            <span className="support-card__label">Chat on WhatsApp</span>
            <strong className="support-card__value">{supportWhatsapp.display}</strong>
            <small>Opens WhatsApp with your details filled in</small>
          </button>

          <div className="support-card">
            <span className="support-card__icon" aria-hidden="true">
              <FiPhoneCall />
            </span>
            <span className="support-card__label">Call us</span>
            {supportPhones.map((p) => (
              <a key={p.href} className="support-card__value" href={p.href}>
                {p.display}
              </a>
            ))}
            <small>Tap a number to call</small>
          </div>

          <div className="support-card">
            <span className="support-card__icon" aria-hidden="true">
              <FiMail />
            </span>
            <span className="support-card__label">Email</span>
            <a className="support-card__value support-card__value--sm" href={`mailto:${contact.emailSales}`}>
              {contact.emailSales}
            </a>
            <a className="support-card__value support-card__value--sm" href={`mailto:${contact.emailBusiness}`}>
              {contact.emailBusiness}
            </a>
          </div>
        </div>

        <form
          id="support-form"
          className="support-form reveal"
          onSubmit={(e) => {
            e.preventDefault();
            startChat();
          }}
        >
          <h2>Tell us what’s wrong</h2>
          <p>Pick a topic and we’ll open WhatsApp with a ready-to-send message. You can edit it before sending.</p>

          <div className="support-topics" role="radiogroup" aria-label="Topic">
            {SUPPORT_TOPICS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="radio"
                aria-checked={topic === t.id}
                className={`support-topic ${topic === t.id ? "is-on" : ""}`}
                onClick={() => setTopic(t.id)}
              >
                <strong>{t.label}</strong>
                <small>{t.hint}</small>
              </button>
            ))}
          </div>

          {topic === "order" && orders.length ? (
            <label className="support-field">
              <span>Which order?</span>
              <select value={orderId} onChange={(e) => setOrderId(e.target.value)}>
                <option value="">Not about a specific order</option>
                {orders.map((o) => (
                  <option key={o.orderId} value={o.orderId}>
                    {o.orderId} · {new Date(o.at).toLocaleDateString("en-IN")}
                  </option>
                ))}
              </select>
            </label>
          ) : null}

          <label className="support-field">
            <span>Describe the issue (optional)</span>
            <textarea rows={4} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="e.g. My order hasn’t arrived yet" />
          </label>

          <div className="support-form__actions">
            <button type="submit" className="btn btn-primary">
              <FaWhatsapp aria-hidden="true" /> Continue on WhatsApp
            </button>
            <a className="btn btn-ghost" href={supportPhones[0].href}>
              <FiPhoneCall aria-hidden="true" /> Call {supportPhones[0].display}
            </a>
          </div>
        </form>

        <p className="support__address">
          <FiMapPin aria-hidden="true" /> {contact.address}
        </p>
      </section>
    </main>
  );
}
