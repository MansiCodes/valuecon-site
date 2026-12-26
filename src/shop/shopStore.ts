import { createContext, useContext } from "react";
import type { ApiUser } from "../api/client";

export type ShopCtx = {
  user: ApiUser | null;
  loading: boolean;
  cartCount: number;
  wishlistCount: number;
  /** Newest-first product ids (local + account). */
  recentViewIds: string[];
  requireAuth: (after?: () => void | Promise<void>) => void;
  openProfile: () => void;
  refresh: () => Promise<void>;
  logout: () => void;
  addToCart: (productId: string) => Promise<void>;
  setCartQty: (productId: string, qty: number) => Promise<void>;
  removeFromCart: (productId: string) => Promise<void>;
  toggleWishlist: (productId: string) => Promise<void>;
  checkout: () => Promise<void>;
  buyNow: (productId: string) => Promise<void>;
  trackView: (productId: string) => Promise<void>;
  inWishlist: (productId: string) => boolean;
};

export const ShopContext = createContext<ShopCtx | null>(null);

export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error("useShop must be used within ShopProvider");
  return ctx;
}
