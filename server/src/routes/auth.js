import { Router } from "express";
import { EmailOtp } from "../models/EmailOtp.js";
import { Otp } from "../models/Otp.js";
import { User } from "../models/User.js";
import { requireAuth, signToken } from "../middleware/auth.js";
import { isStaffRole, permissionsOf, roleOf } from "../rbac.js";
import { loginThrottle } from "../services/loginThrottle.js";
import { hashPassword, passwordProblem, verifyPassword } from "../services/password.js";
import { normalizePhone, displayPhone } from "../services/phone.js";
import { sendWhatsAppOtp } from "../services/whatsapp.js";
import { sendEmailOtp } from "../services/mailer.js";

const router = Router();

function makeCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

router.post("/otp/request", async (req, res) => {
  try {
    const phone = normalizePhone(req.body.phone);
    if (!phone || phone.length < 12) {
      return res.status(400).json({ error: "Enter a valid WhatsApp mobile number" });
    }

    const code = makeCode();
    const ttl = Number(process.env.OTP_TTL_MINUTES || 5);
    const expiresAt = new Date(Date.now() + ttl * 60 * 1000);

    await Otp.deleteMany({ phone });
    await Otp.create({ phone, code, expiresAt });

    const sent = await sendWhatsAppOtp(phone, code);
    const payload = {
      ok: true,
      phone: displayPhone(phone),
      message: "OTP sent on WhatsApp",
    };
    if (sent.channel === "dev") payload.devCode = code;
    res.json(payload);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || "Failed to send OTP" });
  }
});

router.post("/otp/verify", async (req, res) => {
  try {
    const phone = normalizePhone(req.body.phone);
    const code = String(req.body.code || "").trim();
    if (!phone || !code) return res.status(400).json({ error: "Phone and OTP required" });

    const row = await Otp.findOne({ phone }).sort({ expiresAt: -1 });
    if (!row) return res.status(400).json({ error: "OTP expired. Request a new one." });
    if (row.expiresAt.getTime() < Date.now()) {
      await row.deleteOne();
      return res.status(400).json({ error: "OTP expired. Request a new one." });
    }
    if (row.attempts >= 5) {
      await row.deleteOne();
      return res.status(429).json({ error: "Too many attempts. Request a new OTP." });
    }
    if (row.code !== code) {
      row.attempts += 1;
      await row.save();
      return res.status(400).json({ error: "Invalid OTP" });
    }

    await row.deleteOne();
    let user = await User.findOne({ phone });
    if (!user) user = await User.create({ phone });

    const token = signToken(user);
    res.json({
      ok: true,
      token,
      user: serializeUser(user),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || "Verify failed" });
  }
});

/* ---------- Email sign-in with a one-time code (proves the address is real) ---------- */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RESEND_AFTER_MS = 30 * 1000;

router.post("/email/otp/request", async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    if (!EMAIL_RE.test(email)) return res.status(400).json({ error: "Enter a valid email address" });

    const last = await EmailOtp.findOne({ email }).sort({ createdAt: -1 });
    if (last && Date.now() - last.createdAt.getTime() < RESEND_AFTER_MS) {
      return res.status(429).json({ error: "Please wait a few seconds before requesting another code" });
    }

    const code = makeCode();
    const ttl = Number(process.env.OTP_TTL_MINUTES || 5);
    await EmailOtp.deleteMany({ email });
    await EmailOtp.create({ email, code, expiresAt: new Date(Date.now() + ttl * 60 * 1000) });

    const sent = await sendEmailOtp(email, code);
    const payload = { ok: true, message: `Code sent to ${email}` };
    if (sent.channel === "dev") payload.devCode = code;
    res.json(payload);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || "Could not send the code" });
  }
});

router.post("/email/otp/verify", async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const code = String(req.body.code || "").trim();
    if (!email || !code) return res.status(400).json({ error: "Email and code required" });

    const row = await EmailOtp.findOne({ email }).sort({ expiresAt: -1 });
    if (!row || row.expiresAt.getTime() < Date.now()) {
      if (row) await row.deleteOne();
      return res.status(400).json({ error: "Code expired. Request a new one." });
    }
    if (row.attempts >= 5) {
      await row.deleteOne();
      return res.status(429).json({ error: "Too many attempts. Request a new code." });
    }
    if (row.code !== code) {
      row.attempts += 1;
      await row.save();
      return res.status(400).json({ error: "Incorrect code" });
    }

    await row.deleteOne();
    let user = await User.findOne({ email });
    if (!user) user = await User.create({ email });
    res.json({ ok: true, token: signToken(user), user: serializeUser(user) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || "Verification failed" });
  }
});

/* ---------- Google Sign-In ---------- */

router.get("/config", (_req, res) => {
  res.json({ googleClientId: process.env.GOOGLE_CLIENT_ID || "" });
});

router.post("/google", async (req, res) => {
  try {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    if (!clientId) return res.status(503).json({ error: "Google sign-in is not configured" });
    const credential = String(req.body.credential || "");
    if (!credential) return res.status(400).json({ error: "Missing Google credential" });

    const r = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`
    );
    const info = await r.json().catch(() => ({}));
    if (!r.ok || info.aud !== clientId || String(info.email_verified) !== "true") {
      return res.status(401).json({ error: "Google sign-in could not be verified" });
    }

    const email = String(info.email).toLowerCase();
    let user = await User.findOne({ $or: [{ googleId: info.sub }, { email }] });
    if (!user) {
      user = await User.create({ email, googleId: info.sub, name: info.name || "" });
    } else if (!user.googleId) {
      user.googleId = info.sub;
      if (!user.name && info.name) user.name = info.name;
      await user.save();
    }
    res.json({ ok: true, token: signToken(user), user: serializeUser(user) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || "Google sign-in failed" });
  }
});

router.get("/me", requireAuth, (req, res) => {
  res.json({ user: serializeUser(req.user) });
});

router.put("/profile", requireAuth, async (req, res) => {
  try {
    const name = typeof req.body.name === "string" ? req.body.name.trim() : undefined;
    const rawPhone = typeof req.body.phone === "string" ? req.body.phone.trim() : undefined;
    const rawEmail = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : undefined;

    if (name !== undefined) req.user.name = name;
    if (rawEmail !== undefined && rawEmail) req.user.email = rawEmail;
    if (rawPhone !== undefined && rawPhone) {
      const digits = rawPhone.replace(/\D/g, "");
      if (digits.length < 10) {
        return res.status(400).json({ error: "Enter a valid 10-digit mobile number" });
      }
      req.user.phone = digits.length === 10 ? `91${digits}` : digits;
    }

    await req.user.save();
    res.json({ user: serializeUser(req.user) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || "Could not update profile" });
  }
});

/* ---------- Staff (admin console) password sign-in ---------- */

router.post("/staff/login", async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");
  if (!email || !password) return res.status(400).json({ error: "Email and password required" });

  const key = `${email}|${req.ip}`;
  const wait = loginThrottle.retryAfter(key);
  if (wait) {
    return res
      .status(429)
      .json({ error: `Too many failed attempts. Try again in ${Math.ceil(wait / 60000)} minute(s).` });
  }

  const user = await User.findOne({ email }).select("+passwordHash");
  const ok = user?.passwordHash && (await verifyPassword(password, user.passwordHash));
  if (!ok || !isStaffRole(roleOf(user))) {
    loginThrottle.fail(key);
    return res.status(401).json({ error: "Incorrect email or password" });
  }
  if (user.blocked) return res.status(403).json({ error: "This account has been blocked" });

  loginThrottle.reset(key);
  res.json({ ok: true, token: signToken(user), user: serializeUser(user) });
});

router.put("/staff/password", requireAuth, async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  const user = await User.findById(req.user._id).select("+passwordHash");
  if (!isStaffRole(roleOf(user))) return res.status(403).json({ error: "Only staff accounts have a password" });
  if (user.passwordHash && !(await verifyPassword(currentPassword, user.passwordHash))) {
    return res.status(400).json({ error: "Current password is incorrect" });
  }
  const problem = passwordProblem(newPassword);
  if (problem) return res.status(400).json({ error: problem });
  user.passwordHash = await hashPassword(newPassword);
  await user.save();
  res.json({ ok: true });
});

export function serializeUser(user) {
  return {
    id: user._id.toString(),
    phone: user.phone ? displayPhone(user.phone) : user.email || "",
    email: user.email || "",
    name: user.name || "",
    role: roleOf(user),
    permissions: permissionsOf(user),
    cart: user.cart,
    wishlist: user.wishlist,
    recentViews: user.recentViews,
    addresses: user.addresses || [],
    orders: user.orders,
  };
}

export default router;
