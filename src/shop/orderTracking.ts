import type { ApiOrder, OrderEvent } from "../api/client";

export const ORDER_STATUS_LABEL: Record<string, string> = {
  enquiry: "Enquiry",
  placed: "Placed",
  paid: "Paid",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
  refunded: "Refunded",
};

/** What the customer reads for each status. */
export const ORDER_STATUS_MESSAGE: Record<string, string> = {
  enquiry: "Enquiry received. Our team will call or WhatsApp you with pricing and availability.",
  placed: "Order received. We’ll confirm it shortly.",
  paid: "Payment received. We’re preparing your order.",
  processing: "Your order is being prepared and packed.",
  shipped: "On the way. Use the courier details below to follow your shipment.",
  delivered: "Delivered. Need help with installation? Contact support.",
  cancelled: "This order was cancelled.",
  refunded: "This order was refunded.",
};

export const TRACK_STEPS = [
  { key: "placed", label: "Order received" },
  { key: "processing", label: "Processing" },
  { key: "shipped", label: "Shipped" },
  { key: "delivered", label: "Delivered" },
] as const;

const STEP_OF: Record<string, number> = { enquiry: 0, placed: 0, paid: 0, processing: 1, shipped: 2, delivered: 3 };

/** Index into TRACK_STEPS, or -1 when the order was cancelled / refunded. */
export const trackStep = (status?: string) => STEP_OF[status || "placed"] ?? -1;

export const isClosed = (status?: string) => trackStep(status) === -1;

export const statusLabel = (status?: string) => ORDER_STATUS_LABEL[status || "placed"] || status || "Placed";

/** Status updates, newest first. Older orders without history get one entry from their creation time. */
export function orderTimeline(order: Pick<ApiOrder, "status" | "history" | "at">): OrderEvent[] {
  const history = order.history?.length ? order.history : [{ status: order.status || "placed", at: order.at }];
  return [...history].sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());
}

export const formatEta = (eta?: string) =>
  eta ? new Date(`${eta}T00:00:00`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }) : "";

export const hasTracking = (order: Pick<ApiOrder, "tracking">) =>
  !!(order.tracking && (order.tracking.courier || order.tracking.number || order.tracking.url || order.tracking.eta));
