import { useEffect } from "react";
import { Link } from "react-router-dom";
import { FaWhatsapp } from "react-icons/fa";
import { productById, totalLabel } from "../data/pages";
import { OrderTracker } from "../shared/OrderTracker/OrderTracker";
import { statusLabel } from "../shop/orderTracking";
import { useShop } from "../shop/shopStore";
import { openSupportChat } from "../shop/support";
import { useReveal } from "../hooks/useReveal";
import "./shared-page.css";
import "./ShopPages.css";
import "./SupportPage.css";

export function OrdersPage() {
  useReveal();
  const shop = useShop();
  const orders = shop.user?.orders || [];
  const { refresh } = shop;

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <main className="page shop-page">
      <section className="shop-page__head reveal">
        <span className="eyebrow">Account</span>
        <h1>Orders</h1>
        {!shop.user ? (
          <p>
            <button type="button" className="btn btn-primary" onClick={() => shop.requireAuth()}>
              Sign in
            </button>
          </p>
        ) : (
          <p className="shop-page__phone">
            Problem with an order? <Link to="/support">Help &amp; Support</Link>
          </p>
        )}
      </section>
      <section className="shop-page__body">
        {!orders.length ? (
          <p className="shop-empty">
            No orders yet. <Link to="/products">Shop products</Link>
          </p>
        ) : (
          <ul className="shop-orders">
            {orders.map((o) => {
              const itemTitles = o.items.map((l) => `${productById(l.productId)?.title || l.productId} × ${l.qty}`);
              return (
                <li key={o.orderId} className="shop-order">
                  <header>
                    <strong>
                      {o.orderId}{" "}
                      <span className={`order-badge order-badge--${o.status || "placed"}`}>{statusLabel(o.status)}</span>
                    </strong>
                    <span>{new Date(o.at).toLocaleString("en-IN")}</span>
                  </header>
                  <ul>
                    {o.items.map((l, i) => (
                      <li key={l.productId}>{itemTitles[i]}</li>
                    ))}
                  </ul>
                  <p>
                    Total{" "}
                    <strong>{o.total ? `₹${o.total.toLocaleString("en-IN")}` : totalLabel(o.items)}</strong>
                    {o.paymentId ? ` · Payment ID: ${o.paymentId}` : ""}
                  </p>
                  {o.address ? (
                    <p className="order-addr">
                      Deliver to: {o.address.name}, {o.address.line1}, {o.address.city} {o.address.pincode} ({o.address.phone})
                    </p>
                  ) : null}
                  <OrderTracker order={o} />
                  <button
                    type="button"
                    className="order-help"
                    onClick={() =>
                      openSupportChat({ topic: "order", orderId: o.orderId, orderSummary: itemTitles.join(", "), user: shop.user })
                    }
                  >
                    <FaWhatsapp aria-hidden="true" /> Need help with this order?
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}
