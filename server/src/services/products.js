import { cleanList, slugify } from "./text.js";

/** Normalise an admin product payload; returns { error } or { doc }. */
export function sanitizeProduct(rawId, b = {}) {
  const id = slugify(rawId);
  const title = String(b.title || "").trim().slice(0, 200);
  if (!id || !title) return { error: "Product title is required" };
  const stock = b.stock === "" || b.stock == null ? null : Math.max(0, Math.floor(Number(b.stock)) || 0);
  return {
    doc: {
      id,
      slug: slugify(b.slug) || id,
      title,
      category: String(b.category || "").trim().slice(0, 60),
      description: String(b.description || "").trim().slice(0, 5000),
      image: String(b.image || "").trim().slice(0, 500),
      gallery: cleanList(b.gallery, 12),
      video: String(b.video || "").trim().slice(0, 500),
      price: Math.max(0, Math.round(Number(b.price) || 0)),
      features: cleanList(b.features, 30),
      stock,
      active: b.active !== false,
      deleted: false,
    },
  };
}
