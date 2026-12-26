import { Router } from "express";
import { requirePermission } from "../../middleware/auth.js";
import { Policy } from "../../models/Policy.js";
import { PERMISSIONS } from "../../rbac.js";
import { publicPolicy, sanitizePolicy } from "../../services/policies.js";

const router = Router();
router.use(requirePermission(PERMISSIONS.POLICIES_MANAGE));

router.get("/", async (_req, res) => {
  const policies = await Policy.find().sort({ position: 1, title: 1 }).lean();
  res.json({ policies: policies.map(publicPolicy) });
});

/** Create or update. Renaming the URL is done by passing `newSlug`. */
router.put("/:slug", async (req, res) => {
  const { error, doc } = sanitizePolicy(req.body.newSlug || req.params.slug, req.body);
  if (error) return res.status(400).json({ error });
  if (doc.slug !== req.params.slug && (await Policy.exists({ slug: doc.slug }))) {
    return res.status(409).json({ error: "Another policy already uses this URL" });
  }
  const policy = await Policy.findOneAndUpdate({ slug: req.params.slug }, { $set: doc }, { upsert: true, new: true }).lean();
  res.json({ policy: publicPolicy(policy) });
});

router.delete("/:slug", async (req, res) => {
  const r = await Policy.deleteOne({ slug: req.params.slug });
  if (!r.deletedCount) return res.status(404).json({ error: "Policy not found" });
  res.json({ ok: true });
});

export default router;
