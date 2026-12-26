import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { authApi, getToken, setToken, shopApi, type ApiUser } from "../api/client";
import { productById } from "../data/pages";
import { flyToCart } from "./flyToCart";
import { heartBurst } from "./heartBurst";
import { mergeRecentIds, pushLocalRecent, readLocalRecent } from "./recentViews";
import { ShopContext, type ShopCtx } from "./shopStore";
import { showToast } from "./toast";
import { AuthModal } from "./AuthModal";
import { ProfileModal } from "./ProfileModal";

/** The signed-in account, or null when signed out / the token is no longer valid. */
async function fetchAccount(): Promise<ApiUser | null> {
  if (!getToken()) return null;
  try {
    return (await authApi.me()).user;
  } catch {
    setToken(null);
    return null;
  }
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<ApiUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [authOpen, setAuthOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileRequirePhone, setProfileRequirePhone] = useState(false);
  const [localRecent, setLocalRecent] = useState<string[]>(() => readLocalRecent());
  const pending = useRef<null | (() => void | Promise<void>)>(null);
  const recentViewIds = useMemo(
    () => mergeRecentIds(user?.recentViews, localRecent),
    [user?.recentViews, localRecent]
  );

  const refresh = useCallback(async () => {
    const u = await fetchAccount();
    setUser(u);
    setLoading(false);
  }, []);

  useEffect(() => {
    let live = true;
    fetchAccount().then((u) => {
      if (!live) return;
      setUser(u);
      setLoading(false);
    });
    const onAuth = () => void refresh();
    window.addEventListener("valuecon:auth", onAuth);
    return () => {
      live = false;
      window.removeEventListener("valuecon:auth", onAuth);
    };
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
      openProfile: () => {
        setProfileRequirePhone(false);
        setProfileOpen(true);
      },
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
      recentViewIds,
      trackView: async (productId) => {
        setLocalRecent(pushLocalRecent(productId));
        if (!getToken()) return;
        try {
          const { user: u } = await shopApi.trackView(productId);
          setUser(u);
        } catch {
          /* keep local list if API fails */
        }
      },
      inWishlist: (productId) => !!user?.wishlist.includes(productId),
    }),
    [user, loading, recentViewIds, requireAuth, refresh, runAuthed]
  );

  return (
    <ShopContext.Provider value={value}>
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
      {profileOpen && user ? (
        <ProfileModal
          user={user}
          requirePhone={profileRequirePhone}
          onClose={() => setProfileOpen(false)}
          onSaved={(u) => setUser(u)}
        />
      ) : null}
    </ShopContext.Provider>
  );
}
