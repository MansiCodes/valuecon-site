import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { FiHeart, FiLogIn, FiLogOut, FiPackage, FiSearch, FiShoppingBag } from "react-icons/fi";
import { brand } from "../../data/brand";
import { navLinks } from "../../data/nav";
import { useShop } from "../../shop/shopStore";
import { AddressPicker } from "./AddressPicker";
import { TopMarquee } from "./TopMarquee";
import "./Navbar.css";

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [search, setSearch] = useState("");
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();
  const shop = useShop();
  const profileRef = useRef<HTMLDivElement | null>(null);
  const glassAtTop = pathname === "/" || pathname === "/products";
  const solid = scrolled || !glassAtTop;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    setOpen(false);
    setProfileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!profileOpen) return;
    const onDoc = (e: MouseEvent) => {
      if (!profileRef.current?.contains(e.target as Node)) setProfileOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setProfileOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [profileOpen]);

  const goShop = (path: string) => {
    setProfileOpen(false);
    setOpen(false);
    navigate(path);
  };

  return (
    <header className={`nav ${solid ? "nav--scrolled" : ""}`}>
      <TopMarquee />

      <div className="nav__bar">
        <div className="nav__inner">
          <Link className="nav__brand" to="/" aria-label="VALUECON home">
            <img src={brand.logo} alt="VALUECON" />
          </Link>

          <nav className="nav__links" aria-label="Primary">
            {navLinks.map((link) => (
              <NavLink
                key={link.label}
                to={link.href}
                end={link.href === "/"}
                className={({ isActive }) => {
                  if (link.href.startsWith("/#")) {
                    return pathname === "/" && hash === link.href.slice(1) ? "is-active" : undefined;
                  }
                  if (link.href === "/") {
                    return isActive && !hash ? "is-active" : undefined;
                  }
                  return isActive ? "is-active" : undefined;
                }}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <form
            className="nav__search"
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              const q = search.trim();
              navigate(q ? `/products?q=${encodeURIComponent(q)}` : "/products");
            }}
          >
            <FiSearch className="nav__search-icon" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search for products, categories and more"
              aria-label="Search products"
            />
          </form>

          <div className="nav__actions">
            <AddressPicker />
            <Link className="nav__icon-btn" to="/wishlist" aria-label="Wishlist">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M12.1 21.35l-1.1-.99C5.4 15.36 2 12.27 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.77-3.4 6.86-8.9 11.86l-1 1z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                />
              </svg>
              {shop.wishlistCount > 0 ? <span className="nav__profile-badge">{shop.wishlistCount}</span> : null}
            </Link>

            <Link className="nav__icon-btn" to="/cart" aria-label="Bag">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M6 7h15l-1.5 9.2a2 2 0 01-2 1.6H9a2 2 0 01-2-1.7L5.2 3.8A1 1 0 004.2 3H2"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="10" cy="20" r="1.3" fill="currentColor" />
                <circle cx="17" cy="20" r="1.3" fill="currentColor" />
              </svg>
              {shop.cartCount > 0 ? <span className="nav__profile-badge">{shop.cartCount}</span> : null}
            </Link>

            <div className="nav__profile" ref={profileRef}>
              <button
                type="button"
                className={`nav__icon-btn nav__profile-btn${shop.user ? " is-signed-in" : ""}`}
                aria-expanded={profileOpen}
                aria-haspopup="menu"
                aria-label="Profile menu"
                onClick={() => setProfileOpen((v) => !v)}
              >
                {shop.user ? (
                  <span className="nav__profile-initial" aria-hidden="true">
                    {(shop.user.name || shop.user.email || shop.user.phone || "U")
                      .trim()
                      .charAt(0)
                      .toUpperCase()}
                  </span>
                ) : (
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <circle cx="12" cy="8" r="4" fill="currentColor" />
                    <path
                      d="M4.5 20.2c1.2-3.4 3.9-5.2 7.5-5.2s6.3 1.8 7.5 5.2"
                      fill="currentColor"
                    />
                  </svg>
                )}
              </button>
              {profileOpen ? (
                <div className="nav__profile-menu" role="menu">
                  {shop.user ? <p className="nav__profile-phone">{shop.user.phone}</p> : null}
                  <button type="button" role="menuitem" onClick={() => goShop("/orders")}>
                    <FiPackage aria-hidden="true" /> Orders
                  </button>
                  <button type="button" role="menuitem" onClick={() => goShop("/wishlist")}>
                    <FiHeart aria-hidden="true" /> Wishlist
                  </button>
                  <button type="button" role="menuitem" onClick={() => goShop("/cart")}>
                    <FiShoppingBag aria-hidden="true" /> Bag
                  </button>
                  {shop.user ? (
                    <button
                      type="button"
                      role="menuitem"
                      className="is-danger"
                      onClick={() => {
                        shop.logout();
                        setProfileOpen(false);
                      }}
                    >
                      <FiLogOut aria-hidden="true" /> Sign out
                    </button>
                  ) : (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setProfileOpen(false);
                        shop.requireAuth();
                      }}
                    >
                      <FiLogIn aria-hidden="true" /> Sign in
                    </button>
                  )}
                </div>
              ) : null}
            </div>
          </div>

          <button
            className="nav__menu"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <span />
            <span />
          </button>
        </div>
      </div>

      <div id="mobile-nav" className={`nav__drawer ${open ? "is-open" : ""}`}>
        {navLinks.map((link) => (
          <NavLink
            key={link.label}
            to={link.href}
            end={link.href === "/"}
            className={({ isActive }) => {
              if (link.href.startsWith("/#")) {
                return pathname === "/" && hash === link.href.slice(1) ? "is-active" : undefined;
              }
              if (link.href === "/") {
                return isActive && !hash ? "is-active" : undefined;
              }
              return isActive ? "is-active" : undefined;
            }}
            onClick={() => setOpen(false)}
          >
            {link.label}
          </NavLink>
        ))}
        <button type="button" className="nav__drawer-link" onClick={() => goShop("/wishlist")}>
          Wishlist{shop.wishlistCount ? ` (${shop.wishlistCount})` : ""}
        </button>
        <button type="button" className="nav__drawer-link" onClick={() => goShop("/cart")}>
          Bag{shop.cartCount ? ` (${shop.cartCount})` : ""}
        </button>
        <button type="button" className="nav__drawer-link" onClick={() => goShop("/orders")}>
          Orders
        </button>
        <Link className="btn btn-primary" to="/#contact" onClick={() => setOpen(false)}>
          Talk to us
        </Link>
      </div>
    </header>
  );
}
