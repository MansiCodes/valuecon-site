import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { formatInr, productBySlug, type CatalogueProduct } from "../data/pages";
import { useShop } from "./shopStore";
import "./ProductQuickView.css";

type Props = {
  slug: string | null;
  /** Prefer the image that was clicked (hero), so overlay matches the ring. */
  image?: string | null;
  onClose: () => void;
  /** Dock beside the hero product instead of a centred modal. */
  beside?: boolean;
};

export function ProductQuickView({ slug, image, onClose, beside = false }: Props) {
  const shop = useShop();
  const [expanded, setExpanded] = useState(false);
  const product: CatalogueProduct | undefined = slug ? productBySlug(slug) : undefined;

  useEffect(() => {
    setExpanded(false);
  }, [slug]);

  useEffect(() => {
    if (!slug) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    // Beside the hero: keep page scroll; modal mode locks it
    if (!beside) document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [slug, onClose, beside]);

  if (!slug || !product) return null;

  const wished = shop.inWishlist(product.id);
  const features = product.features ?? [];
  const hasMore =
    beside &&
    (product.description.length > 160 || features.length > 3 || features.join(" ").length > 140);
  const visibleFeatures = hasMore && !expanded ? features.slice(0, 2) : features;

  return (
    <div
      className={`pqv${beside ? " pqv--beside" : ""}`}
      role="dialog"
      aria-modal={!beside}
      aria-label={product.title}
    >
      <button type="button" className="pqv__backdrop" aria-label="Close" onClick={onClose} />
      <div className={`pqv__panel theme-scroll${expanded ? " is-expanded" : ""}`}>
        <button type="button" className="pqv__x" aria-label="Close" onClick={onClose}>
          ×
        </button>
        <div className="pqv__media">
          <img src={image || product.image} alt={product.title} />
        </div>
        <div className="pqv__body">
          <span className="pqv__cat">{product.category}</span>
          <h2>{product.title}</h2>
          <p className="pqv__price">{formatInr(product.price)}</p>
          <p className={`pqv__desc${hasMore && !expanded ? " is-clamped" : ""}`}>{product.description}</p>
          {visibleFeatures.length ? (
            <ul className="pqv__features">
              {visibleFeatures.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          ) : null}
          {hasMore ? (
            <button
              type="button"
              className="pqv__more"
              onClick={() => setExpanded((v) => !v)}
              aria-expanded={expanded}
            >
              {expanded ? "Show less" : "Read more"}
            </button>
          ) : null}
          <div className="pqv__actions">
            <button
              type="button"
              className="pqv__icon-btn pqv__cart"
              aria-label={`Add ${product.title} to cart`}
              onClick={() => void shop.addToCart(product.id)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M7 7h14l-1.5 9h-12z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinejoin="round"
                />
                <path d="M7 7L6 3H2" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                <circle cx="10" cy="20" r="1.4" fill="currentColor" />
                <circle cx="17" cy="20" r="1.4" fill="currentColor" />
              </svg>
            </button>
            <button
              type="button"
              className={`pqv__icon-btn pqv__wish${wished ? " is-on" : ""}`}
              aria-label={wished ? `Remove ${product.title} from wishlist` : `Add ${product.title} to wishlist`}
              aria-pressed={wished}
              onClick={() => void shop.toggleWishlist(product.id)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M12.1 21.35l-1.1-.99C5.4 15.36 2 12.27 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.77-3.4 6.86-8.9 11.86l-1 1z"
                  fill={wished ? "currentColor" : "none"}
                  stroke="currentColor"
                  strokeWidth="1.6"
                />
              </svg>
            </button>
            <Link className="pqv__details" to={`/products/${product.slug}`} onClick={onClose}>
              Full details →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
