import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  FiAlertCircle,
  FiCheckCircle,
  FiCreditCard,
  FiGrid,
  FiMessageSquare,
  FiRefreshCw,
  FiTruck,
  FiXCircle,
} from "react-icons/fi";
import { catalogueProducts, formatInr, productBySlug, productById } from "../data/pages";
import { ENQUIRY_ONLY, openProductEnquiry } from "../shop/commerceMode";
import { useShop } from "../shop/shopStore";
import { useReveal } from "../hooks/useReveal";
import "./shared-page.css";
import "./ProductDetailPage.css";

type MediaItem =
  | { kind: "video"; src: string; key: string }
  | { kind: "image"; src: string; key: string };

function deliveryEta(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
}

export function ProductDetailPage() {
  useReveal();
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

  if (defaultPin && !checkedPin) {
    setPin(defaultPin);
    setCheckedPin(defaultPin);
  }

  const [etaLabel] = useState(() => deliveryEta(4));

  const [seenProductId, setSeenProductId] = useState(product?.id);
  if (product?.id !== seenProductId) {
    setSeenProductId(product?.id);
    setActive(0);
  }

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
  const recent = shop.recentViewIds
    .map((id) => productById(id))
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
          {ENQUIRY_ONLY ? (
            <p className="product-detail__price product-detail__price--enquiry">Price on enquiry</p>
          ) : (
            <p className="product-detail__price">{formatInr(product.price)}</p>
          )}
          {product.stock === 0 ? <p className="pd-coming-soon">Currently out of stock</p> : null}
          <div className="product-detail__actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() =>
                openProductEnquiry({
                  title: product.title,
                  slug: product.slug,
                  category: product.category,
                })
              }
            >
              <FiMessageSquare aria-hidden="true" /> Enquire now
            </button>
          </div>
          <p className="product-detail__links">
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
            </ul>

            <div className="pd-offers">
              <h4>POLICIES</h4>
              <p className="pd-coming-soon" role="status">
                Buy it now — coming soon
              </p>
              <p className="pd-offers__intro">
                Please note the following policies applicable to purchases made through the VALUECON website:
              </p>
              <ul className="pd-policy-list">
                <li>
                  <FiCreditCard aria-hidden="true" />
                  <span>
                    <strong>Payment Policy:</strong> For now, products are available via enquiry only. Cash on
                    Delivery (COD) is not available. When Buy it now launches, customers can place orders only
                    through prepaid payment methods.
                  </span>
                </li>
                <li>
                  <FiXCircle aria-hidden="true" />
                  <span>
                    <strong>Return Policy:</strong> We do not offer returns on purchased products. All sales are
                    considered final.
                  </span>
                </li>
                <li>
                  <FiRefreshCw aria-hidden="true" />
                  <span>
                    <strong>Exchange Policy:</strong> Exchanges are generally not available. However, in rare and
                    exceptional cases, we may consider an exchange, strictly for switchboards, subject to approval.
                  </span>
                </li>
                <li>
                  <FiMessageSquare aria-hidden="true" />
                  <span>
                    <strong>Product Issues &amp; Complaints:</strong> If a customer experiences any issue with a
                    product after delivery, they can contact our support team and register a complaint. Our team will
                    review the concern and take appropriate action based on the nature of the issue.
                  </span>
                </li>
              </ul>
              <p className="pd-offers__note">
                <FiAlertCircle aria-hidden="true" /> By placing an order, you agree to these policies.
              </p>
            </div>
          </div>
        </div>
      </section>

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
                <span>{ENQUIRY_ONLY ? "Price on enquiry" : formatInr(p.price)}</span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
