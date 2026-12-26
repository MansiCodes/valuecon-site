import type { ProductOverride } from "../data/pages";

const TOKEN_KEY = "valuecon-auth-token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
  window.dispatchEvent(new Event("valuecon:auth"));
}

async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers || {});
  if (!headers.has("Content-Type") && init.body) headers.set("Content-Type", "application/json");
  const token = getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  let res: Response;
  try {
    res = await fetch(`/api${path}`, { ...init, headers });
  } catch {
    throw new Error("Cannot reach API. Start the server: npm run dev:api");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg =
      data.error ||
      (res.status === 502
        ? "API not running. Start it with: npm run dev:api"
        : res.statusText || "Request failed");
    const err = new Error(msg) as Error & { status?: number };
    err.status = res.status;
    throw err;
  }
  return data as T;
}

export type ApiAddress = {
  name: string;
  phone: string;
  email: string;
  line1: string;
  area?: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  label?: string;
  isDefault?: boolean;
};

export type ApiOrder = {
  orderId: string;
  items: { productId: string; qty: number }[];
  totalQty: number;
  subtotal?: number;
  gst?: number;
  shipping?: number;
  total?: number;
  status?: string;
  paymentId?: string;
  address?: ApiAddress;
  history?: OrderEvent[];
  tracking?: OrderTracking;
  at: string;
};

export type OrderEvent = { status: string; note?: string; at: string };

export type OrderTracking = { courier: string; number: string; url: string; eta: string };

export type Policy = {
  slug: string;
  title: string;
  summary: string;
  content: string;
  published: boolean;
  position: number;
  updatedAt?: string;
};

export type Role = "user" | "superadmin";

export type ApiUser = {
  id: string;
  /** Mobile number, or the email when signed in with email / Google */
  phone: string;
  email: string;
  name: string;
  role?: Role;
  /** RBAC permissions granted by the server for this user's role. */
  permissions?: string[];
  cart: { productId: string; qty: number }[];
  wishlist: string[];
  recentViews: { productId: string; at: string }[];
  addresses?: ApiAddress[];
  orders: ApiOrder[];
};

export const authApi = {
  requestOtp: (phone: string) =>
    api<{ ok: boolean; phone: string; message: string; devCode?: string }>("/auth/otp/request", {
      method: "POST",
      body: JSON.stringify({ phone }),
    }),
  verifyOtp: (phone: string, code: string) =>
    api<{ ok: boolean; token: string; user: ApiUser }>("/auth/otp/verify", {
      method: "POST",
      body: JSON.stringify({ phone, code }),
    }),
  emailRequestOtp: (email: string) =>
    api<{ ok: boolean; message: string; devCode?: string }>("/auth/email/otp/request", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),
  emailVerifyOtp: (email: string, code: string) =>
    api<{ ok: boolean; token: string; user: ApiUser }>("/auth/email/otp/verify", {
      method: "POST",
      body: JSON.stringify({ email, code }),
    }),
  config: () => api<{ googleClientId: string }>("/auth/config"),
  google: (credential: string) =>
    api<{ ok: boolean; token: string; user: ApiUser }>("/auth/google", {
      method: "POST",
      body: JSON.stringify({ credential }),
    }),
  me: () => api<{ user: ApiUser }>("/auth/me"),
  staffLogin: (email: string, password: string) =>
    api<{ ok: boolean; token: string; user: ApiUser }>("/auth/staff/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  staffChangePassword: (currentPassword: string, newPassword: string) =>
    api<{ ok: boolean }>("/auth/staff/password", {
      method: "PUT",
      body: JSON.stringify({ currentPassword, newPassword }),
    }),
  updateProfile: (payload: { name?: string; phone?: string; email?: string }) =>
    api<{ user: ApiUser }>("/auth/profile", {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
};

export const shopApi = {
  state: () => api<{ user: ApiUser }>("/shop/state"),
  addToCart: (productId: string, qty = 1) =>
    api<{ user: ApiUser }>("/shop/cart/add", {
      method: "POST",
      body: JSON.stringify({ productId, qty }),
    }),
  setQty: (productId: string, qty: number) =>
    api<{ user: ApiUser }>("/shop/cart/qty", {
      method: "POST",
      body: JSON.stringify({ productId, qty }),
    }),
  toggleWishlist: (productId: string) =>
    api<{ user: ApiUser }>("/shop/wishlist/toggle", {
      method: "POST",
      body: JSON.stringify({ productId }),
    }),
  saveAddress: (address: ApiAddress) =>
    api<{ user: ApiUser }>("/shop/addresses", {
      method: "POST",
      body: JSON.stringify({ address }),
    }),
  setDefaultAddress: (line1: string, pincode: string) =>
    api<{ user: ApiUser }>("/shop/addresses/default", {
      method: "POST",
      body: JSON.stringify({ line1, pincode }),
    }),
  checkout: (address?: ApiAddress) =>
    api<{ user: ApiUser; order: ApiOrder }>("/shop/checkout", {
      method: "POST",
      body: JSON.stringify({ address }),
    }),
  createRazorpayOrder: (amount: number) =>
    api<{ keyId: string; razorpayOrderId: string; amount: number; currency: string }>("/shop/razorpay/order", {
      method: "POST",
      body: JSON.stringify({ amount }),
    }),
  verifyRazorpayPayment: (payload: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
    address: ApiAddress;
    summary: { subtotal: number; gst: number; shipping: number; total: number };
  }) =>
    api<{ ok: boolean; user: ApiUser; order: ApiOrder; emailChannel: string }>("/shop/razorpay/verify", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  buyNow: (productId: string) =>
    api<{ user: ApiUser }>("/shop/buy-now", {
      method: "POST",
      body: JSON.stringify({ productId }),
    }),
  trackView: (productId: string) =>
    api<{ user: ApiUser }>("/shop/recent", {
      method: "POST",
      body: JSON.stringify({ productId }),
    }),
};

export const publicApi = {
  catalog: () => api<{ products: ProductOverride[] }>("/catalog"),
  track: (payload: { visitorId: string; path: string; referrer?: string }) =>
    api<{ ok: boolean }>("/track", { method: "POST", body: JSON.stringify(payload) }),
  policies: () => api<{ policies: Policy[] }>("/policies"),
  policy: (slug: string) => api<{ policy: Policy }>(`/policies/${encodeURIComponent(slug)}`),
};

export type AdminCustomerRef = { id: string; name: string; email: string; phone: string };

export type AdminOrder = ApiOrder & { status: string; customer: AdminCustomerRef };

export type AdminCustomer = AdminCustomerRef & {
  role: Role;
  blocked: boolean;
  hasPassword: boolean;
  signIn: "google" | "phone" | "email";
  ordersCount: number;
  totalSpent: number;
  lastOrderAt: string | null;
  cartCount: number;
  wishlistCount: number;
  lastSeenAt: string | null;
  createdAt: string;
};

export type AdminStats = {
  days: number;
  totals: {
    revenue: number;
    orders: number;
    paidOrders: number;
    enquiries: number;
    avgOrderValue: number;
    customers: number;
    newCustomers: number;
    visits: number;
    visitors: number;
    liveVisitors: number;
    conversionRate: number;
    abandonedCarts: number;
    pendingOrders: number;
  };
  series: { date: string; orders: number; revenue: number; visits: number }[];
  statusBreakdown: Record<string, number>;
  topProducts: { productId: string; qty: number; orders: number }[];
  topWishlisted: { productId: string; count: number }[];
  abandonedCarts: { customer: AdminCustomerRef; items: { productId: string; qty: number }[]; updatedAt: string }[];
  recentOrders: AdminOrder[];
};

export type AdminVisit = {
  visitorId?: string;
  path: string;
  device: string;
  browser: string;
  referrer: string;
  at: string;
  customer?: AdminCustomerRef | null;
};

export type AdminVisitStats = {
  days: number;
  totals: { visits: number; visitors: number; signedIn: number; liveVisitors: number };
  series: { date: string; visits: number; visitors: number }[];
  pages: { path: string; views: number; visitors: number }[];
  products: { slug: string; views: number }[];
  devices: { device: string; count: number }[];
  browsers: { browser: string; count: number }[];
  referrers: { referrer: string; count: number }[];
  hours: number[];
  recent: AdminVisit[];
};

export type AdminCustomerDetail = {
  customer: AdminCustomer;
  addresses: ApiAddress[];
  orders: ApiOrder[];
  cart: { productId: string; qty: number }[];
  wishlist: string[];
  recentViews: { productId: string; at: string }[];
  visits: AdminVisit[];
  visitCount: number;
};

export const adminApi = {
  stats: (days: number) => api<AdminStats>(`/admin/stats?days=${days}`),
  orders: () => api<{ orders: AdminOrder[]; statuses: string[] }>("/admin/orders"),
  updateOrder: (orderId: string, patch: { status?: string; note?: string; tracking?: OrderTracking }) =>
    api<{ ok: boolean; status: string; order: AdminOrder }>(`/admin/orders/${encodeURIComponent(orderId)}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    }),
  policies: () => api<{ policies: Policy[] }>("/admin/policies"),
  savePolicy: (slug: string, policy: Omit<Policy, "slug" | "updatedAt"> & { newSlug?: string }) =>
    api<{ policy: Policy }>(`/admin/policies/${encodeURIComponent(slug)}`, { method: "PUT", body: JSON.stringify(policy) }),
  deletePolicy: (slug: string) => api<{ ok: boolean }>(`/admin/policies/${encodeURIComponent(slug)}`, { method: "DELETE" }),
  users: () => api<{ users: AdminCustomer[] }>("/admin/users"),
  user: (id: string) => api<AdminCustomerDetail>(`/admin/users/${id}`),
  updateUser: (id: string, patch: { role?: Role; blocked?: boolean }) =>
    api<{ customer: AdminCustomer }>(`/admin/users/${id}`, { method: "PATCH", body: JSON.stringify(patch) }),
  setStaffPassword: (id: string, password: string) =>
    api<{ ok: boolean }>(`/admin/users/${id}/password`, { method: "PUT", body: JSON.stringify({ password }) }),
  deleteUser: (id: string) => api<{ ok: boolean }>(`/admin/users/${id}`, { method: "DELETE" }),
  products: () => api<{ products: ProductOverride[] }>("/admin/products"),
  saveProduct: (product: ProductOverride) =>
    api<{ product: ProductOverride }>(`/admin/products/${encodeURIComponent(product.id)}`, {
      method: "PUT",
      body: JSON.stringify(product),
    }),
  deleteProduct: (id: string, builtin: boolean) =>
    api<{ ok: boolean }>(`/admin/products/${encodeURIComponent(id)}${builtin ? "?builtin=1" : ""}`, {
      method: "DELETE",
    }),
  resetProduct: (id: string) =>
    api<{ ok: boolean }>(`/admin/products/${encodeURIComponent(id)}/reset`, { method: "POST" }),
  upload: (dataUrl: string) =>
    api<{ url: string }>("/admin/uploads", { method: "POST", body: JSON.stringify({ dataUrl }) }),
  visits: (days: number) => api<AdminVisitStats>(`/admin/visits?days=${days}`),
};

export const chatApi = {
  send: (message: string, whatsapp?: string) =>
    api<{ reply: string; provider: string }>("/chat", {
      method: "POST",
      body: JSON.stringify({ message, whatsapp }),
    }),
};
