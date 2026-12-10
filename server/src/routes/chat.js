import { Router } from "express";
import { optionalAuth } from "../middleware/auth.js";
import { sensayChat } from "../services/sensay.js";

const router = Router();

const FALLBACK = [
  {
    test: /cert|iso|lpcb|approv/i,
    reply:
      "VALUECON products are backed by ISO, CE, RoHS and project approvals (PWD/CPWD). See Certifications for full reports.",
  },
  {
    test: /price|buy|cart|order|shop/i,
    reply:
      "You can shop from Products — sign in with WhatsApp OTP to add to cart, wishlist, or buy now. Need a quote? Share your WhatsApp number.",
  },
  {
    test: /contact|whatsapp|phone|call/i,
    reply: "Sales WhatsApp / phone: +91 9821003730 · Email: sales@no2fire.com · Noida Sector-63.",
  },
];

function localReply(text) {
  for (const row of FALLBACK) {
    if (row.test.test(text)) return row.reply;
  }
  return "Thanks for reaching VALUECON. Ask about panels, detectors, cables, certifications, or place an order after WhatsApp sign-in. Our team is on +91 9821003730.";
}

router.post("/", optionalAuth, async (req, res) => {
  try {
    const message = String(req.body.message || "").trim();
    const wa = String(req.body.whatsapp || "").trim();
    if (!message) return res.status(400).json({ error: "message required" });

    const userKey = req.user?.phone || req.user?.email || wa || process.env.SENSAY_USER_ID || "valuecon-guest";
    let reply = null;
    try {
      reply = await sensayChat(message, userKey);
    } catch (err) {
      console.warn("[sensay]", err.message);
    }
    if (!reply) reply = localReply(message);

    if (wa) {
      reply += `\n\nNoted your WhatsApp (${wa}). Our team can follow up there.`;
    }

    res.json({ reply, provider: process.env.SENSAY_API_KEY && process.env.SENSAY_REPLICA_UUID ? "sensay" : "local" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Chat failed" });
  }
});

export default router;
