import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { Router } from "express";
import { uploadsDir } from "../../config.js";
import { requirePermission } from "../../middleware/auth.js";
import { PERMISSIONS } from "../../rbac.js";

const MAX_BYTES = 5 * 1024 * 1024;
const router = Router();

router.post("/", requirePermission(PERMISSIONS.PRODUCTS_WRITE), async (req, res) => {
  const m = /^data:image\/(png|jpe?g|webp|gif);base64,(.+)$/.exec(String(req.body.dataUrl || ""));
  if (!m) return res.status(400).json({ error: "Upload a PNG, JPG, WEBP or GIF image" });
  const buf = Buffer.from(m[2], "base64");
  if (buf.length > MAX_BYTES) return res.status(413).json({ error: "Image must be under 5 MB" });
  const file = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}.${m[1] === "jpeg" ? "jpg" : m[1]}`;
  await fs.mkdir(uploadsDir, { recursive: true });
  await fs.writeFile(path.join(uploadsDir, file), buf);
  res.json({ url: `/api/uploads/${file}` });
});

export default router;
