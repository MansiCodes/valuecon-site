import { ORDER_STATUSES } from "./customers.js";

const NOTE_MAX = 500;

export const trackingEvent = (status, note = "") => ({ status, note: String(note || "").trim().slice(0, NOTE_MAX), at: new Date() });

/** Courier details a superadmin attaches to an order. Empty strings clear a field. */
export function sanitizeTracking(raw) {
  if (!raw || typeof raw !== "object") return { error: "Invalid tracking details" };
  const text = (v, max) => String(v ?? "").trim().slice(0, max);
  const tracking = {
    courier: text(raw.courier, 80),
    number: text(raw.number, 80),
    url: text(raw.url, 500),
    eta: text(raw.eta, 10),
  };
  if (tracking.url && !/^https?:\/\//i.test(tracking.url)) return { error: "Tracking link must start with http:// or https://" };
  if (tracking.eta && !/^\d{4}-\d{2}-\d{2}$/.test(tracking.eta)) return { error: "Expected delivery must be a date" };
  return { tracking };
}

/**
 * Apply a superadmin update (status, note, tracking) to an order sub-document.
 * Status changes and notes are appended to the order's history so the customer sees the full trail.
 */
export function applyOrderUpdate(order, { status, note, tracking } = {}) {
  if (status !== undefined && !ORDER_STATUSES.includes(status)) return { error: "Invalid order status" };
  let cleanTracking;
  if (tracking !== undefined) {
    const t = sanitizeTracking(tracking);
    if (t.error) return t;
    cleanTracking = t.tracking;
  }
  const current = order.status || "placed";
  const next = status || current;
  const event = trackingEvent(next, note);
  if (next !== current || event.note) {
    if (!order.history?.length) order.history = [{ status: current, note: "", at: order.at }];
    order.history.push(event);
  }
  order.status = next;
  if (cleanTracking) order.tracking = cleanTracking;
  return { order };
}
