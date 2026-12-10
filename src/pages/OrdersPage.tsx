import { Link } from "react-router-dom";
import { productById, totalLabel } from "../data/pages";
import { useShop } from "../shop/shopStore";
import { useReveal } from "../hooks/useReveal";
import "./shared-page.css";
import "./ShopPages.css";

export function OrdersPage() {
  useReveal();
  const shop = useShop();
  const orders = shop.user?.orders || [];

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
        ) : null}
      </section>
      <section className="shop-page__body">
        {!orders.length ? (
          <p className="shop-empty">
            No orders yet. <Link to="/products">Shop products</Link>
          </p>
        ) : (
          <ul className="shop-orders">
            {orders.map((o) => {
              return (
                <li key={o.orderId} className="shop-order">
                  <header>
                    <strong>
                      {o.orderId}{" "}
                      {o.status ? <span className={`order-badge order-badge--${o.status}`}>{o.status}</span> : null}
                    </strong>
                    <span>{new Date(o.at).toLocaleString("en-IN")}</span>
                  </header>
                  <ul>
                    {o.items.map((l) => {
                      const p = productById(l.productId);
                      return (
                        <li key={l.productId}>
                          {p?.title || l.productId} × {l.qty}
                        </li>
                      );
                    })}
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
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}
