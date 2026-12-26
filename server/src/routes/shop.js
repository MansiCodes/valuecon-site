import crypto from "node:crypto";
import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { sendOrderConfirmation } from "../services/mailer.js";
import { trackingEvent } from "../services/tracking.js";
import { serializeUser } from "./auth.js";

const router = Router();

router.use(requireAuth);

router.get("/state", (req, res) => {
  res.json({ user: serializeUser(req.user) });
});

router.post("/cart/add", async (req, res) => {
  const productId = String(req.body.productId || "");
  const qty = Math.max(1, Number(req.body.qty) || 1);
  if (!productId) return res.status(400).json({ error: "productId required" });

  const line = req.user.cart.find((l) => l.productId === productId);
  if (line) line.qty += qty;
  else req.user.cart.push({ productId, qty });
  await req.user.save();
  res.json({ user: serializeUser(req.user) });
});

router.put("/cart", async (req, res) => {
  const items = Array.isArray(req.body.items) ? req.body.items : [];
  req.user.cart = items
    .filter((l) => l?.productId && Number(l.qty) > 0)
    .map((l) => ({ productId: String(l.productId), qty: Math.max(1, Number(l.qty) || 1) }));
  await req.user.save();
  res.json({ user: serializeUser(req.user) });
});

router.post("/cart/qty", async (req, res) => {
  const productId = String(req.body.productId || "");
  const qty = Number(req.body.qty);
  if (!productId) return res.status(400).json({ error: "productId required" });
  if (!Number.isFinite(qty) || qty <= 0) {
    req.user.cart = req.user.cart.filter((l) => l.productId !== productId);
  } else {
    const line = req.user.cart.find((l) => l.productId === productId);
    if (line) line.qty = qty;
    else req.user.cart.push({ productId, qty });
  }
  await req.user.save();
  res.json({ user: serializeUser(req.user) });
});

router.post("/wishlist/toggle", async (req, res) => {
  const productId = String(req.body.productId || "");
  if (!productId) return res.status(400).json({ error: "productId required" });
  if (req.user.wishlist.includes(productId)) {
    req.user.wishlist = req.user.wishlist.filter((id) => id !== productId);
  } else {
    req.user.wishlist.push(productId);
  }
  await req.user.save();
  res.json({ user: serializeUser(req.user) });
});

function sanitizeAddress(addr) {
  if (!addr) return null;
  const trim = (v, max) => String(v || "").trim().slice(0, max);
  return {
    name: trim(addr.name, 60),
    phone: String(addr.phone || "").replace(/\D/g, "").slice(0, 12),
    email: trim(addr.email, 100),
    line1: trim(addr.line1, 80),
    area: trim(addr.area, 100),
    landmark: trim(addr.landmark, 60),
    city: trim(addr.city, 50),
    state: trim(addr.state, 50),
    pincode: String(addr.pincode || "").replace(/\D/g, "").slice(0, 6),
    label: trim(addr.label || "Home", 20) || "Home",
    isDefault: Boolean(addr.isDefault),
  };
}

function rememberAddress(user, rawAddr) {
  const addr = sanitizeAddress(rawAddr);
  if (!addr || !addr.line1 || !addr.pincode) return;
  const key = `${addr.line1.toLowerCase()}|${addr.pincode}`;
  const isDef = addr.isDefault;
  const rest = (user.addresses || [])
    .filter((a) => `${String(a.line1).trim().toLowerCase()}|${String(a.pincode).trim()}` !== key)
    .map((a) => (isDef ? { ...a.toObject?.() ?? a, isDefault: false } : a));
  const entry = { ...addr, label: addr.label || "Home", isDefault: isDef };
  user.addresses = isDef ? [entry, ...rest].slice(0, 5) : [entry, ...rest].slice(0, 5);
  // If user signed in via Google/Email without a mobile number, save it from their delivery address.
  if (!user.phone && addr.phone) {
    const digits = String(addr.phone).replace(/\D/g, "");
    if (digits.length >= 10) user.phone = digits.length === 10 ? `91${digits}` : digits;
  }
  if (!user.name && addr.name) user.name = String(addr.name).trim();
}

router.post("/addresses", async (req, res) => {
  const addr = req.body.address;
  const phoneDigits = String(addr?.phone || "").replace(/\D/g, "");
  if (!addr?.name || phoneDigits.length < 10 || !addr?.line1 || !addr?.pincode) {
    return res.status(400).json({ error: "Name, 10-digit mobile number, street address, and pincode required" });
  }
  rememberAddress(req.user, addr);
  await req.user.save();
  res.json({ user: serializeUser(req.user) });
});

/** Make an already-saved address the active (default) delivery address and move it to the top. */
router.post("/addresses/default", async (req, res) => {
  const line1 = String(req.body.line1 || "").trim().toLowerCase();
  const pincode = String(req.body.pincode || "").trim();
  const list = req.user.addresses || [];
  const match = list.find(
    (a) => String(a.line1).trim().toLowerCase() === line1 && String(a.pincode).trim() === pincode
  );
  if (!match) return res.status(404).json({ error: "Address not found" });
  const rest = list
    .filter((a) => a !== match)
    .map((a) => ({ ...(a.toObject?.() ?? a), isDefault: false }));
  req.user.addresses = [{ ...(match.toObject?.() ?? match), isDefault: true }, ...rest];
  await req.user.save();
  res.json({ user: serializeUser(req.user) });
});

router.post("/checkout", async (req, res) => {
  if (!req.user.cart.length) return res.status(400).json({ error: "Cart is empty" });
  rememberAddress(req.user, req.body.address);
  const order = {
    orderId: `VC-${Date.now().toString(36).toUpperCase()}`,
    items: req.user.cart.map((l) => ({ productId: l.productId, qty: l.qty })),
    totalQty: req.user.cart.reduce((n, l) => n + l.qty, 0),
    status: "enquiry",
    address: req.body.address || undefined,
    history: [trackingEvent("enquiry")],
    at: new Date(),
  };
  req.user.orders = [order, ...req.user.orders].slice(0, 50);
  req.user.cart = [];
  await req.user.save();
  res.json({ user: serializeUser(req.user), order });
});

/** Create a Razorpay order for online checkout (UPI / Cards / Netbanking). */
router.post("/razorpay/order", async (req, res) => {
  try {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) {
      return res.status(503).json({ error: "Razorpay keys are not configured on the server" });
    }
    if (!req.user.cart.length) return res.status(400).json({ error: "Cart is empty" });

    const amountInr = Math.round(Number(req.body.amount) || 0);
    if (amountInr <= 0) return res.status(400).json({ error: "Invalid payable amount" });

    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const r = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: amountInr * 100, // paise
        currency: "INR",
        receipt: `VC-${Date.now().toString(36).toUpperCase()}`,
      }),
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok || !data.id) {
      return res.status(502).json({ error: data.error?.description || "Could not create Razorpay order" });
    }
    res.json({ keyId, razorpayOrderId: data.id, amount: data.amount, currency: data.currency });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || "Razorpay order failed" });
  }
});

/** Verify Razorpay payment signature, record order, clear cart, and email confirmation. */
router.post("/razorpay/verify", async (req, res) => {
  try {
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) return res.status(503).json({ error: "Razorpay is not configured" });

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, address, summary } = req.body || {};
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ error: "Missing payment verification fields" });
    }

    const expected = crypto
      .createHmac("sha256", keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expected !== razorpay_signature) {
      return res.status(400).json({ error: "Payment signature verification failed" });
    }

    const order = {
      orderId: `VC-${Date.now().toString(36).toUpperCase()}`,
      items: req.user.cart.map((l) => ({ productId: l.productId, qty: l.qty })),
      totalQty: req.user.cart.reduce((n, l) => n + l.qty, 0),
      subtotal: Number(summary?.subtotal) || 0,
      gst: Number(summary?.gst) || 0,
      shipping: Number(summary?.shipping) || 0,
      total: Number(summary?.total) || 0,
      status: "paid",
      paymentId: String(razorpay_payment_id),
      razorpayOrderId: String(razorpay_order_id),
      address: address || undefined,
      history: [trackingEvent("paid")],
      at: new Date(),
    };
    rememberAddress(req.user, address);
    req.user.orders = [order, ...req.user.orders].slice(0, 50);
    req.user.cart = [];
    await req.user.save();

    const toEmail = (address?.email || req.user.email || "").trim();
    const mail = await sendOrderConfirmation(toEmail, order).catch(() => ({ channel: "error" }));
    res.json({ ok: true, user: serializeUser(req.user), order, emailChannel: mail.channel });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || "Payment verification failed" });
  }
});

router.post("/buy-now", async (req, res) => {
  const productId = String(req.body.productId || "");
  if (!productId) return res.status(400).json({ error: "productId required" });
  const order = {
    orderId: `VC-${Date.now().toString(36).toUpperCase()}`,
    items: [{ productId, qty: 1 }],
    totalQty: 1,
    history: [trackingEvent("placed")],
    at: new Date(),
  };
  req.user.orders = [order, ...req.user.orders].slice(0, 50);
  await req.user.save();
  res.json({ user: serializeUser(req.user), order });
});

router.post("/recent", async (req, res) => {
  const productId = String(req.body.productId || "");
  if (!productId) return res.status(400).json({ error: "productId required" });
  req.user.recentViews = [
    { productId, at: new Date() },
    ...req.user.recentViews.filter((r) => r.productId !== productId),
  ].slice(0, 20);
  await req.user.save();
  res.json({ user: serializeUser(req.user) });
});

router.get("/recent", (req, res) => {
  res.json({ recentViews: req.user.recentViews });
});

export default router;
