import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  FiCheckCircle,
  FiGrid,
  FiRefreshCw,
  FiShield,
  FiShoppingBag,
  FiShoppingCart,
  FiTag,
  FiTruck,
  FiZap,
} from "react-icons/fi";
import { catalogueProducts, formatInr, productBySlug, productById } from "../data/pages";
import { useShop } from "../shop/shopStore";
import { useReveal } from "../hooks/useReveal";
import "./shared-page.css";
import "./ProductDetailPage.css";

type MediaItem =
  | { kind: "video"; src: string; key: string }
  | { kind: "image"; src: string; key: string };

export function ProductDetailPage() {
  useReveal();
  const navigate = useNavigate();
  const { slug = "" } = useParams();
  const product = productBySlug(slug);
  const shop = useShop();

  const media = useMemo<MediaItem[]>(() => {
    if (!product) return [];
    const items: MediaItem[] = [];
    if (product.video) items.push({ kind: "video", src: product.video, key: "video" });
    items.push({ kind: "image", src: product.image, key: "img" });
    (product.gallery || []).forEach((src, i) => items.push({ kind: "image", src, key: `g${i}` }));
    return items;
  }, [product]);

  const [active, setActive] = useState(0);
  const defaultPin = shop.user?.addresses?.find((a) => a.isDefault)?.pincode || shop.user?.addresses?.[0]?.pincode || "";
  const [pin, setPin] = useState(defaultPin);
  const [checkedPin, setCheckedPin] = useState(defaultPin);
  const [pinErr, setPinErr] = useState("");

  useEffect(() => {
    if (defaultPin && !checkedPin) {
      setPin(defaultPin);
      setCheckedPin(defaultPin);
    }
  }, [defaultPin, checkedPin]);

  const etaLabel = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 4);
    return d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
  }, []);

  useEffect(() => {
    setActive(0);
  }, [product?.id]);

  useEffect(() => {
    if (product?.id) void shop.trackView(product.id);
  }, [product?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!product) {
    return (
      <main className="page">
        <section className="section page-body" style={{ textAlign: "center" }}>
          <h1>Product not found</h1>
          <Link className="btn btn-primary" to="/products">
            Back to products
          </Link>
        </section>
      </main>
    );
  }

  const wished = shop.inWishlist(product.id);
  const current = media[active] || media[0];
  const similar = catalogueProducts
    .filter((p) => p.id !== product.id && p.category === product.category)
    .slice(0, 3);
  const recent = (shop.user?.recentViews || [])
    .map((r) => productById(r.productId))
    .filter((p) => p && p.id !== product.id)
    .slice(0, 4);

  return (
    <main className="page product-detail">
      <section className="product-detail__wrap reveal">
        <div className="product-detail__gallery">
          <div className="product-detail__stage">
            {current?.kind === "video" ? (
              <video
                key={current.src}
                className="product-detail__video"
                src={current.src}
                autoPlay
                muted
                loop
                playsInline
                controls
              />
            ) : (
              <img src={current?.src || product.image} alt={product.title} />
            )}
          </div>
          {media.length > 1 ? (
            <div className="product-detail__thumbs" role="tablist" aria-label="Product media">
              {media.map((item, i) => (
                <button
                  key={item.key}
                  type="button"
                  role="tab"
                  aria-selected={i === active}
                  className={`product-detail__thumb${i === active ? " is-active" : ""}`}
                  onClick={() => setActive(i)}
                >
                  {item.kind === "video" ? (
                    <span className="product-detail__thumb-video">
                      <span>▶</span>
                      Video
                    </span>
                  ) : (
                    <img src={item.src} alt="" />
                  )}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="product-detail__buy">
          <div className="product-detail__title-row">
            <div>
              <span className="eyebrow">VALUECON shop</span>
              <h1>{product.title}</h1>
            </div>
            <button
              type="button"
              className={`product-detail__heart${wished ? " is-on" : ""}`}
              aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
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
          </div>
          <p className="product-detail__price">{formatInr(product.price)}</p>
          <div className="product-detail__actions">
            <button type="button" className="btn btn-primary" onClick={() => void shop.addToCart(product.id)}>
              <FiShoppingBag aria-hidden="true" /> Add to cart
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={async () => {
                await shop.buyNow(product.id);
                navigate("/orders");
              }}
            >
              <FiZap aria-hidden="true" /> Buy now
            </button>
          </div>
          <p className="product-detail__links">
            <Link to="/cart">
              <FiShoppingCart aria-hidden="true" /> View cart
            </Link>
            <Link to="/products">
              <FiGrid aria-hidden="true" /> All products
            </Link>
          </p>

          <div className="pd-delivery">
            <h3 className="pd-delivery__title">
              DELIVERY OPTIONS <FiTruck aria-hidden="true" />
            </h3>
            {checkedPin ? (
              <div className="pd-pin pd-pin--checked">
                <span>
                  {checkedPin} <FiCheckCircle className="pd-pin__ok" aria-hidden="true" />
                </span>
                <button
                  type="button"
                  className="pd-pin__btn"
                  onClick={() => {
                    setCheckedPin("");
                    setPinErr("");
                  }}
                >
                  Change
                </button>
              </div>
            ) : (
              <form
                className="pd-pin"
                onSubmit={(e) => {
                  e.preventDefault();
                  const clean = pin.replace(/\D/g, "");
                  if (clean.length !== 6) {
                    setPinErr("Enter a valid 6-digit Indian pincode");
                    return;
                  }
                  setPinErr("");
                  setCheckedPin(clean);
                }}
              >
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="Enter pincode"
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
                />
                <button type="submit" className="pd-pin__btn">
                  Check
                </button>
              </form>
            )}
            {pinErr ? <p className="pd-pin__err">{pinErr}</p> : null}

            <ul className="pd-perks">
              <li>
                <FiTruck aria-hidden="true" />
                <span>
                  <strong>Get it by {etaLabel}</strong>
                </span>
              </li>
              <li>
                <FiShield aria-hidden="true" />
                <span>
                  <strong>100% Genuine VALUECON Certified Products</strong>
                </span>
              </li>
              <li>
                <FiRefreshCw aria-hidden="true" />
                <span>
                  <strong>Easy 7-day replacement</strong> on transit damage
                </span>
              </li>
            </ul>

            <div className="pd-offers">
              <h4>
                BEST OFFERS &amp; B2B <FiTag aria-hidden="true" />
              </h4>
              <ul>
                <li>Free delivery on orders above ₹5,000</li>
                <li>GST tax invoice included on every order</li>
                <li>Bulk &amp; project pricing available on request</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="product-detail__specs reveal">
        <h2>Product details</h2>
        <p>{product.description}</p>
        {product.features?.length ? (
          <ul>
            {product.features.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        ) : null}
      </section>

      {similar.length ? (
        <section className="product-detail__similar">
          <h2>Similar products</h2>
          <div className="product-detail__similar-grid">
            {similar.map((p) => (
              <Link key={p.id} to={`/products/${p.slug}`} className="product-detail__similar-card">
                <img src={p.image} alt="" />
                <strong>{p.title}</strong>
                <span>{formatInr(p.price)}</span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {recent.length ? (
        <section className="product-detail__recent">
          <h2>Recently viewed</h2>
          <div className="product-detail__recent-grid">
            {recent.map((p) => (
              <Link key={p!.id} to={`/products/${p!.slug}`} className="product-detail__recent-card">
                <img src={p!.image} alt="" />
                <span>{p!.title}</span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
