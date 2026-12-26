import { Router } from "express";
import { optionalAuth } from "../middleware/auth.js";
import { Policy } from "../models/Policy.js";
import { Product } from "../models/Product.js";
import { publicPolicy } from "../services/policies.js";
import { User } from "../models/User.js";
import { Visit } from "../models/Visit.js";
import { parseUserAgent } from "../services/text.js";

const router = Router();

/** Admin product edits, additions and deletions, merged over the built-in catalogue by the site. */
router.get("/catalog", async (_req, res) => {
  const products = await Product.find({}, { _id: 0, __v: 0 }).lean();
  res.json({ products });
});

router.get("/policies", async (_req, res) => {
  const policies = await Policy.find({ published: true }, { content: 0 }).sort({ position: 1, title: 1 }).lean();
  res.json({ policies: policies.map(publicPolicy) });
});

router.get("/policies/:slug", async (req, res) => {
  const policy = await Policy.findOne({ slug: req.params.slug, published: true }).lean();
  if (!policy) return res.status(404).json({ error: "Policy not found" });
  res.json({ policy: publicPolicy(policy) });
});

router.post("/track", optionalAuth, async (req, res) => {
  const visitorId = String(req.body.visitorId || "").slice(0, 64);
  const path = String(req.body.path || "/").slice(0, 200);
  if (!visitorId || path.startsWith("/admin")) return res.json({ ok: true });

  let referrer = "";
  try {
    referrer = new URL(String(req.body.referrer || "")).host;
  } catch {
    /* direct visit */
  }

  const userId = req.user?._id || null;
  await Visit.create({ visitorId, userId, path, referrer, ...parseUserAgent(req.headers["user-agent"]) });
  if (userId) await User.updateOne({ _id: userId }, { $set: { lastSeenAt: new Date() } });
  res.json({ ok: true });
});

export default router;
