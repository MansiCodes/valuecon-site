import { Router } from "express";
import { requirePermission } from "../../middleware/auth.js";
import { Product } from "../../models/Product.js";
import { PERMISSIONS } from "../../rbac.js";
import { sanitizeProduct } from "../../services/products.js";

const router = Router();

router.get("/", requirePermission(PERMISSIONS.PRODUCTS_VIEW), async (_req, res) => {
  res.json({ products: await Product.find({}, { _id: 0, __v: 0 }).lean() });
});

router.put("/:id", requirePermission(PERMISSIONS.PRODUCTS_WRITE), async (req, res) => {
  const { doc, error } = sanitizeProduct(req.params.id, req.body);
  if (error) return res.status(400).json({ error });
  const product = await Product.findOneAndUpdate(
    { id: doc.id },
    { $set: doc },
    { upsert: true, new: true, projection: { _id: 0, __v: 0 } }
  ).lean();
  res.json({ product });
});

/** Built-in catalogue items are hidden with a tombstone; admin-created ones are removed outright. */
router.delete("/:id", requirePermission(PERMISSIONS.PRODUCTS_DELETE), async (req, res) => {
  const id = req.params.id;
  if (req.query.builtin === "1") {
    await Product.updateOne({ id }, { $set: { id, slug: id, deleted: true } }, { upsert: true });
  } else {
    await Product.deleteOne({ id });
  }
  res.json({ ok: true });
});

/** Drop admin changes to a built-in product (also restores it if deleted). */
router.post("/:id/reset", requirePermission(PERMISSIONS.PRODUCTS_WRITE), async (req, res) => {
  await Product.deleteOne({ id: req.params.id });
  res.json({ ok: true });
});

export default router;
