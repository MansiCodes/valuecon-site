import { roleOf } from "../rbac.js";
import { displayPhone } from "./phone.js";

export const ORDER_STATUSES = ["enquiry", "placed", "paid", "processing", "shipped", "delivered", "cancelled", "refunded"];
const NON_REVENUE = ["enquiry", "cancelled", "refunded"];

export const isRevenueOrder = (o) => !NON_REVENUE.includes(o.status || "placed") && (o.total || 0) > 0;

export function customerRef(u) {
  return {
    id: u._id.toString(),
    name: u.name || "",
    email: u.email || "",
    phone: u.phone ? displayPhone(u.phone) : "",
  };
}

export function customerSummary(u) {
  const orders = u.orders || [];
  return {
    ...customerRef(u),
    role: roleOf(u),
    blocked: !!u.blocked,
    hasPassword: !!u.passwordHash,
    signIn: u.googleId ? "google" : u.phone && !u.email ? "phone" : "email",
    ordersCount: orders.length,
    totalSpent: orders.filter(isRevenueOrder).reduce((n, o) => n + (o.total || 0), 0),
    lastOrderAt: orders[0]?.at || null,
    cartCount: (u.cart || []).reduce((n, l) => n + l.qty, 0),
    wishlistCount: (u.wishlist || []).length,
    lastSeenAt: u.lastSeenAt || null,
    createdAt: u.createdAt,
  };
}

/** All orders across customers, newest first, each tagged with its customer. */
export function flattenOrders(users) {
  return users
    .flatMap((u) => (u.orders || []).map((o) => ({ ...o, status: o.status || "placed", customer: customerRef(u) })))
    .sort((a, b) => new Date(b.at) - new Date(a.at));
}
