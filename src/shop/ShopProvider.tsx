import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { authApi, getToken, setToken, shopApi, type ApiUser } from "../api/client";
import { productById } from "../data/pages";
import { flyToCart } from "./flyToCart";
import { heartBurst } from "./heartBurst";
import { showToast } from "./toast";
import { AuthModal } from "./AuthModal";

type ShopCtx = {
  user: ApiUser | null;
  loading: boolean;
  cartCount: number;
  wishlistCount: number;
  requireAuth: (after?: () => void | Promise<void>) => void;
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

const Ctx = createContext<ShopCtx | null>(null);

export function ShopProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<ApiUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [authOpen, setAuthOpen] = useState(false);
  const pending = useRef<null | (() => void | Promise<void>)>(null);

  const refresh = useCallback(async () => {
    if (!getToken()) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const { user: u } = await authApi.me();
      setUser(u);
    } catch {
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    const onAuth = () => refresh();
    window.addEventListener("valuecon:auth", onAuth);
    return () => window.removeEventListener("valuecon:auth", onAuth);
  }, [refresh]);

  const requireAuth = useCallback((after?: () => void | Promise<void>) => {
    if (getToken()) {
      void after?.();
      return;
    }
    pending.current = after || null;
    setAuthOpen(true);
  }, []);

  const runAuthed = useCallback(
    async (fn: () => Promise<void>) => {
      if (!getToken()) {
        requireAuth(() => fn());
        return;
      }
      try {
        await fn();
      } catch (err) {
        const status = (err as { status?: number }).status;
        if (status === 401) {
          setToken(null);
          requireAuth(() => fn());
          return;
        }
        throw err;
      }
    },
    [requireAuth]
  );

  const value = useMemo<ShopCtx>(
    () => ({
      user,
      loading,
      cartCount: user?.cart.reduce((n, l) => n + l.qty, 0) || 0,
      wishlistCount: user?.wishlist.length || 0,
      requireAuth,
      refresh,
      logout: () => {
        setToken(null);
        setUser(null);
      },
      addToCart: (productId) =>
        runAuthed(async () => {
          flyToCart(productById(productId)?.image);
          const { user: u } = await shopApi.addToCart(productId);
          setUser(u);
        }),
      setCartQty: (productId, qty) =>
        runAuthed(async () => {
          const { user: u } = await shopApi.setQty(productId, qty);
          setUser(u);
        }),
      removeFromCart: (productId) =>
        runAuthed(async () => {
          const { user: u } = await shopApi.setQty(productId, 0);
          setUser(u);
        }),
      toggleWishlist: (productId) =>
        runAuthed(async () => {
          const adding = !user?.wishlist.includes(productId);
          if (adding) heartBurst();
          else showToast("Removed from wishlist");
          const { user: u } = await shopApi.toggleWishlist(productId);
          setUser(u);
        }),
      checkout: () =>
        runAuthed(async () => {
          const { user: u } = await shopApi.checkout();
          setUser(u);
        }),
      buyNow: (productId) =>
        runAuthed(async () => {
          const { user: u } = await shopApi.buyNow(productId);
          setUser(u);
        }),
      trackView: async (productId) => {
        if (!getToken()) return;
        try {
          const { user: u } = await shopApi.trackView(productId);
          setUser(u);
        } catch {
          /* ignore guest / offline */
        }
      },
      inWishlist: (productId) => !!user?.wishlist.includes(productId),
    }),
    [user, loading, requireAuth, refresh, runAuthed]
  );

  return (
    <Ctx.Provider value={value}>
      {children}
      <AuthModal
        open={authOpen}
        onClose={() => {
          setAuthOpen(false);
          pending.current = null;
        }}
        onSignedIn={async () => {
          await refresh();
          const fn = pending.current;
          pending.current = null;
          if (fn) await fn();
        }}
      />
    </Ctx.Provider>
  );
}

export function useShop() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useShop must be used within ShopProvider");
  return ctx;
}
