import type { ProductOverride } from "../../../data/pages";
import { slugify } from "../../lib/format";

/** Form state for the product editor — every field is a string so inputs stay controlled. */
export type ProductDraft = {
  isNew: boolean;
  id: string;
  title: string;
  slug: string;
  category: string;
  description: string;
  image: string;
  gallery: string;
  video: string;
  price: string;
  stock: string;
  features: string;
  active: boolean;
};

export function toDraft(p?: ProductOverride): ProductDraft {
  return {
    isNew: !p,
    id: p?.id || "",
    title: p?.title || "",
    slug: p?.slug || "",
    category: p?.category || "",
    description: p?.description || "",
    image: p?.image || "",
    gallery: (p?.gallery || []).join("\n"),
    video: p?.video || "",
    price: p?.price ? String(p.price) : "",
    stock: p?.stock == null ? "" : String(p.stock),
    features: (p?.features || []).join("\n"),
    active: p?.active !== false,
  };
}

const lines = (v: string) =>
  v
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);

/**
 * Validate a draft against the current catalogue and build the product to save.
 * New products get a unique id derived from the slug/title.
 */
export function draftToProduct(
  draft: ProductDraft,
  existing: { id: string; slug: string }[]
): { error: string } | { product: ProductOverride } {
  const title = draft.title.trim();
  if (!title) return { error: "Title is required" };
  if (!draft.category.trim()) return { error: "Category is required" };
  if (!draft.description.trim()) return { error: "Description is required" };
  if (!draft.image.trim()) return { error: "Main image is required" };

  let id = draft.id;
  if (draft.isNew) {
    const base = slugify(draft.slug || title) || "product";
    const taken = new Set(existing.map((p) => p.id));
    id = base;
    for (let i = 2; taken.has(id); i++) id = `${base}-${i}`;
  }
  const slug = draft.isNew ? id : slugify(draft.slug) || id;
  if (existing.some((p) => p.slug === slug && p.id !== id)) return { error: "Another product already uses this URL slug" };

  const stock = draft.stock.trim() === "" ? null : Math.max(0, Math.floor(Number(draft.stock)) || 0);
  return {
    product: {
      id,
      slug,
      title,
      category: draft.category.trim(),
      description: draft.description.trim(),
      image: draft.image.trim(),
      gallery: lines(draft.gallery),
      video: draft.video.trim(),
      price: Math.max(0, Number(draft.price) || 0),
      stock,
      features: lines(draft.features),
      active: draft.active,
    },
  };
}
