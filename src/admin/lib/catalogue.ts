import { catalogueProducts, mergeCatalogue, type ProductOverride } from "../../data/pages";

const builtinProducts = mergeCatalogue([]);

/** Looks up live products first, then built-ins (so hidden/deleted ones still have names in history). */
export function productInfo(idOrSlug: string) {
  const match = (p: { id: string; slug: string }) => p.id === idOrSlug || p.slug === idOrSlug;
  return catalogueProducts.find(match) || builtinProducts.find(match);
}

export const productTitle = (id: string) => productInfo(id)?.title || id;

export const pageLabel = (path: string) => {
  if (path === "/") return "Home";
  if (path.startsWith("/products/")) return productTitle(path.slice("/products/".length));
  return path;
};

export type ProductStatus = "live" | "hidden" | "deleted";

export function productStatus(p: Pick<ProductOverride, "deleted" | "active">): ProductStatus {
  if (p.deleted) return "deleted";
  if (p.active === false) return "hidden";
  return "live";
}
