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
  at: string;
};

export type ApiUser = {
  id: string;
  /** Mobile number, or the email when signed in with email / Google */
  phone: string;
  email: string;
  name: string;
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

export const chatApi = {
  send: (message: string, whatsapp?: string) =>
    api<{ reply: string; provider: string }>("/chat", {
      method: "POST",
      body: JSON.stringify({ message, whatsapp }),
    }),
};
