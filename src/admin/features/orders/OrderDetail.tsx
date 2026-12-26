import type { AdminOrder } from "../../../api/client";
import { OrderTracker } from "../../../shared/OrderTracker/OrderTracker";
import { Can } from "../../access/Can";
import { PERMISSIONS } from "../../access/permissions";
import { AddressBlock } from "../../components/AddressBlock";
import { productTitle } from "../../lib/catalogue";
import { inr } from "../../lib/format";
import { TrackingForm } from "./TrackingForm";

const money = (n?: number) => (n ? inr(n) : "—");

export function OrderDetail({
  order,
  statuses,
  onUpdated,
}: {
  order: AdminOrder;
  statuses: string[];
  onUpdated: (order: AdminOrder) => void;
}) {
  return (
    <>
      <div className="adm-order-detail">
        <div>
          <h3>Items</h3>
          <ul>
            {order.items.map((l) => (
              <li key={l.productId}>
                {productTitle(l.productId)} <b>× {l.qty}</b>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3>Payment</h3>
          <dl>
            <dt>Subtotal</dt>
            <dd>{money(order.subtotal)}</dd>
            <dt>GST</dt>
            <dd>{money(order.gst)}</dd>
            <dt>Shipping</dt>
            <dd>{money(order.shipping)}</dd>
            <dt>Total</dt>
            <dd>{order.total ? inr(order.total) : "On request"}</dd>
            <dt>Payment ID</dt>
            <dd>{order.paymentId || "—"}</dd>
          </dl>
        </div>
        <div>
          <h3>Delivery</h3>
          {order.address ? <AddressBlock address={order.address} /> : <p>No address on this order.</p>}
        </div>
      </div>
      <div className="adm-order-track">
        <div>
          <h3>Tracking (what the customer sees)</h3>
          <OrderTracker order={order} defaultOpen />
        </div>
        <Can permission={PERMISSIONS.ORDERS_UPDATE}>
          <TrackingForm order={order} statuses={statuses} onUpdated={onUpdated} />
        </Can>
      </div>
    </>
  );
}
