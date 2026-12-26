import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FiTrash2 } from "react-icons/fi";
import { formatInr, productById, type CatalogueProduct } from "../data/pages";
import { ENQUIRY_ONLY, openProductEnquiry } from "../shop/commerceMode";
import { useShop } from "../shop/shopStore";
import { useReveal } from "../hooks/useReveal";
import "./shared-page.css";
import "./ShopPages.css";

export function WishlistPage() {
  useReveal();
  const shop = useShop();
  const [activeCat, setActiveCat] = useState("All");

  const items = useMemo(
    () =>
      (shop.user?.wishlist || [])
        .map((id) => productById(id))
        .filter((p): p is CatalogueProduct => Boolean(p)),
    [shop.user?.wishlist]
  );

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of items) counts.set(p.category, (counts.get(p.category) || 0) + 1);
    return [{ name: "All", count: items.length }, ...Array.from(counts, ([name, count]) => ({ name, count }))];
  }, [items]);

  const visible = activeCat === "All" ? items : items.filter((p) => p.category === activeCat);

  return (
    <main className="page shop-page">
      <section className="shop-page__head reveal">
        <span className="eyebrow">Saved</span>
        <h1>Wishlist {items.length ? `(${items.length})` : ""}</h1>
        {!shop.user ? (
          <p>
            <button type="button" className="btn btn-primary" onClick={() => shop.requireAuth()}>
              Sign in
            </button>
          </p>
        ) : null}
      </section>

      <section className="shop-page__body shop-page__body--wide">
        {!items.length ? (
          <p className="shop-empty">
            No wishlist items yet. <Link to="/products">Browse products</Link>
          </p>
        ) : (
          <>
            <div className="wish-cats" role="tablist" aria-label="Wishlist categories">
              {categories.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  role="tab"
                  aria-selected={activeCat === c.name}
                  className={`wish-cat${activeCat === c.name ? " is-on" : ""}`}
                  onClick={() => setActiveCat(c.name)}
                >
                  {c.name} <span>{c.count}</span>
                </button>
              ))}
            </div>

            <div className="wish-grid">
              {visible.map((p) => (
                <article key={p.id} className="wish-card">
                  <button
                    type="button"
                    className="wish-card__trash"
                    aria-label={`Remove ${p.title} from wishlist`}
                    onClick={() => void shop.toggleWishlist(p.id)}
                  >
                    <FiTrash2 aria-hidden="true" />
                  </button>
                  <Link to={`/products/${p.slug}`} className="wish-card__media">
                    <img src={p.image} alt={p.title} />
                  </Link>
                  <div className="wish-card__body">
                    <span className="wish-card__cat">{p.category}</span>
                    <Link to={`/products/${p.slug}`} className="wish-card__title">
                      {p.title}
                    </Link>
                    <p className="wish-card__price">{ENQUIRY_ONLY ? "Price on enquiry" : formatInr(p.price)}</p>
                    <button
                      type="button"
                      className="btn btn-primary wish-card__cta"
                      onClick={() =>
                        openProductEnquiry({
                          title: p.title,
                          slug: p.slug,
                          category: p.category,
                        })
                      }
                    >
                      Enquire now
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </section>
    </main>
  );
}
