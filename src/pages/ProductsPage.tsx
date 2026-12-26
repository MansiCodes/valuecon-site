import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  catalogueProducts,
  formatInr,
  isLpcbCatalogueProduct,
  LPCB_CATEGORY,
  productById,
  productCategories,
} from "../data/pages";
import { ENQUIRY_ONLY, openProductEnquiry } from "../shop/commerceMode";
import { useShop } from "../shop/shopStore";
import { useReveal } from "../hooks/useReveal";
import { ProductsHeroStage } from "./ProductsHeroStage";
import { ProductQuickView } from "../shop/ProductQuickView";
import "./shared-page.css";
import "./ProductsPage.css";

/** Products per page, so the page stays light. */
const PAGE_SIZE = 12;

type SortKey = "featured" | "az" | "za";

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "featured", label: "Featured" },
  { key: "az", label: "Name: A to Z" },
  { key: "za", label: "Name: Z to A" },
];

function categoryCount(c: string) {
  if (c === "All") return catalogueProducts.length;
  if (c === LPCB_CATEGORY) return catalogueProducts.filter(isLpcbCatalogueProduct).length;
  return catalogueProducts.filter((p) => p.category === c).length;
}

function productsInCategory(c: string) {
  if (c === "All") return catalogueProducts;
  if (c === LPCB_CATEGORY) return catalogueProducts.filter(isLpcbCatalogueProduct);
  return catalogueProducts.filter((p) => p.category === c);
}

/** 1 … 4 5 6 … 11 style page list. */
function pageItems(current: number, total: number): (number | "…")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const items: (number | "…")[] = [1];
  const from = Math.max(2, current - 1);
  const to = Math.min(total - 1, current + 1);
  if (from > 2) items.push("…");
  for (let i = from; i <= to; i++) items.push(i);
  if (to < total - 1) items.push("…");
  items.push(total);
  return items;
}

export function ProductsPage() {
  useReveal();
  const shop = useShop();
  const [searchParams] = useSearchParams();
  const query = (searchParams.get("q") || "").trim().toLowerCase();
  const catParam = (searchParams.get("category") || "").trim();
  const shopTopRef = useRef<HTMLDivElement | null>(null);
  const [category, setCategory] = useState(() =>
    catParam && (catParam === LPCB_CATEGORY || productCategories.includes(catParam)) ? catParam : "All"
  );
  const [sort, setSort] = useState<SortKey>("featured");
  const [page, setPage] = useState(1);
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const [quickSlug, setQuickSlug] = useState<string | null>(null);
  const [quickImage, setQuickImage] = useState<string | null>(null);
  const sortRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!sortOpen) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !sortRef.current?.contains(e.target as Node)) {
        setSortOpen(false);
      }
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [sortOpen]);

  /* Hide chat FAB while the filter drawer is open (same corner on mobile). */
  useEffect(() => {
    document.body.classList.toggle("filters-drawer-open", filterOpen);
    return () => document.body.classList.remove("filters-drawer-open");
  }, [filterOpen]);

  const [seenCatParam, setSeenCatParam] = useState(catParam);
  if (catParam !== seenCatParam) {
    setSeenCatParam(catParam);
    if (catParam && (catParam === LPCB_CATEGORY || productCategories.includes(catParam))) setCategory(catParam);
  }

  const listKey = `${query}|${category}`;
  const [seenListKey, setSeenListKey] = useState(listKey);
  if (listKey !== seenListKey) {
    setSeenListKey(listKey);
    setPage(1);
  }

  useEffect(() => {
    if (query) shopTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [query, category]);

  const inCategory = productsInCategory(category);
  const matched = query
    ? inCategory.filter((p) =>
        `${p.title} ${p.category} ${p.description} ${(p.features || []).join(" ")}`.toLowerCase().includes(query)
      )
    : inCategory;
  const filtered =
    sort === "featured"
      ? matched
      : [...matched].sort((a, b) =>
          sort === "az" ? a.title.localeCompare(b.title) : b.title.localeCompare(a.title)
        );
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const start = (current - 1) * PAGE_SIZE;
  const visible = filtered.slice(start, start + PAGE_SIZE);

  const goToPage = (n: number) => {
    setPage(n);
    shopTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const chooseCategory = (c: string) => {
    setCategory(c);
    setPage(1);
  };
  const recent = shop.recentViewIds
    .map((id) => productById(id))
    .filter(Boolean)
    .slice(0, 4);

  return (
    <main className="page products-page">
      <h1 className="visually-hidden">Products</h1>

      <section className={`products-hero${quickSlug ? " has-detail" : ""}`} aria-label="Product showcase">
        <ProductsHeroStage
          frozen={Boolean(quickSlug)}
          onProductSelect={(slug, image) => {
            setQuickSlug(slug);
            setQuickImage(image);
          }}
        />
        <ProductQuickView
          beside
          slug={quickSlug}
          image={quickImage}
          onClose={() => {
            setQuickSlug(null);
            setQuickImage(null);
          }}
        />
      </section>

      <section className="products-grid-wrap" aria-label="Product catalogue">
        <div className="products-shop" ref={shopTopRef}>
          <aside className={`products-filters${filterOpen ? " is-open" : ""}`} aria-label="Filters">
            <div className="products-filters__head">
              <h2>Filters</h2>
              {category !== "All" ? (
                <button type="button" className="products-filters__clear" onClick={() => chooseCategory("All")}>
                  Clear all
                </button>
              ) : null}
              <button
                type="button"
                className="products-filters__close"
                aria-label="Close filters"
                onClick={() => setFilterOpen(false)}
              >
                ×
              </button>
            </div>
            <div className="products-filters__group">
              <h3>Category</h3>
              <ul className="products-filters__list">
                {["All", ...productCategories].map((c) => (
                  <li key={c}>
                    <button
                      type="button"
                      className={`products-filters__opt${category === c ? " is-on" : ""}`}
                      aria-pressed={category === c}
                      onClick={() => chooseCategory(c)}
                    >
                      {c === "All" ? "All products" : c}
                      <span>{categoryCount(c)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <button type="button" className="products-filters__apply" onClick={() => setFilterOpen(false)}>
              Show {filtered.length} products
            </button>
          </aside>
          <button
            type="button"
            className={`products-filters__backdrop${filterOpen ? " is-open" : ""}`}
            aria-label="Close filters"
            tabIndex={-1}
            onClick={() => setFilterOpen(false)}
          />

          <div className="products-results">
            <div className="products-toolbar">
              <button type="button" className="products-toolbar__filters" onClick={() => setFilterOpen(true)}>
                ☰ Filters
              </button>
              <h2 className="products-toolbar__title">{category === "All" ? "All products" : category}</h2>
              <p className="products-toolbar__count">{filtered.length} products</p>
              <span className="products-toolbar__spacer" />
              <div className="products-toolbar__sort" ref={sortRef}>
                <span id="sort-label">Sort by</span>
                <button
                  type="button"
                  className="products-sort__btn"
                  aria-haspopup="listbox"
                  aria-expanded={sortOpen}
                  aria-labelledby="sort-label"
                  onClick={() => setSortOpen((o) => !o)}
                >
                  {SORT_OPTIONS.find((o) => o.key === sort)?.label}
                  <svg viewBox="0 0 12 8" aria-hidden="true">
                    <path d="M1 1.5l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                  </svg>
                </button>
                {sortOpen ? (
                  <ul className="products-sort__menu" role="listbox" aria-labelledby="sort-label">
                    {SORT_OPTIONS.map((o) => (
                      <li key={o.key} role="option" aria-selected={sort === o.key}>
                        <button
                          type="button"
                          className={sort === o.key ? "is-on" : undefined}
                          onClick={() => {
                            setSort(o.key);
                            setPage(1);
                            setSortOpen(false);
                          }}
                        >
                          {o.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
              {category !== "All" ? (
                <div className="products-toolbar__tags">
                  <button type="button" className="products-tag" onClick={() => chooseCategory("All")}>
                    {category} <span aria-hidden="true">×</span>
                    <span className="visually-hidden">remove filter</span>
                  </button>
                </div>
              ) : null}
            </div>

            {visible.length === 0 ? <p className="products-empty">No products found.</p> : null}

            <div className="products-grid">
              {visible.map((product) => {
                const wished = shop.inWishlist(product.id);
                return (
                  <article key={product.id} className="shop-card">
                    <div className="shop-card__media-wrap">
                      <Link to={`/products/${product.slug}`} className="shop-card__media">
                        <img src={product.image} alt={product.title} loading="lazy" />
                      </Link>
                      <button
                        type="button"
                        className={`shop-card__wish${wished ? " is-on" : ""}`}
                        aria-label={
                          wished ? `Remove ${product.title} from wishlist` : `Add ${product.title} to wishlist`
                        }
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
                    <div className="shop-card__body">
                      <span className="shop-card__cat">{product.category}</span>
                      <h2>
                        <Link to={`/products/${product.slug}`}>{product.title}</Link>
                      </h2>
                      <p>{product.description}</p>
                      <div className="shop-card__row">
                        <strong>{ENQUIRY_ONLY ? "Price on enquiry" : formatInr(product.price)}</strong>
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
                          Enquire
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {totalPages > 1 ? (
              <nav className="products-pager" aria-label="Product pages">
                <p className="products-pager__count">
                  Showing{" "}
                  <strong>
                    {start + 1}–{start + visible.length}
                  </strong>{" "}
                  of <strong>{filtered.length}</strong> products
                </p>
                <ul>
                  <li>
                    <button
                      type="button"
                      className="products-pager__nav"
                      disabled={current === 1}
                      onClick={() => goToPage(current - 1)}
                      aria-label="Previous page"
                    >
                      ‹ Prev
                    </button>
                  </li>
                  {pageItems(current, totalPages).map((item, i) => (
                    <li key={`${item}-${i}`}>
                      {item === "…" ? (
                        <span className="products-pager__gap" aria-hidden="true">
                          …
                        </span>
                      ) : (
                        <button
                          type="button"
                          className={`products-pager__num${item === current ? " is-on" : ""}`}
                          aria-label={`Page ${item}`}
                          aria-current={item === current ? "page" : undefined}
                          onClick={() => goToPage(item)}
                        >
                          {item}
                        </button>
                      )}
                    </li>
                  ))}
                  <li>
                    <button
                      type="button"
                      className="products-pager__nav"
                      disabled={current === totalPages}
                      onClick={() => goToPage(current + 1)}
                      aria-label="Next page"
                    >
                      Next ›
                    </button>
                  </li>
                </ul>
                <div className="products-pager__bar" aria-hidden="true">
                  <span style={{ width: `${((start + visible.length) / filtered.length) * 100}%` }} />
                </div>
              </nav>
            ) : null}
          </div>
        </div>
      </section>

      {recent.length ? (
        <section className="products-recent" aria-label="Recently viewed">
          <h2>Recently viewed</h2>
          <div className="products-recent__grid">
            {recent.map((p) => (
              <Link key={p!.id} to={`/products/${p!.slug}`} className="products-recent__card">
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
