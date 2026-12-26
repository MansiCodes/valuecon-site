import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  FiEdit2,
  FiGrid,
  FiHeadphones,
  FiHeart,
  FiLogIn,
  FiLogOut,
  FiMapPin,
  FiPackage,
  FiPhoneCall,
  FiSearch,
  FiShoppingBag,
} from "react-icons/fi";
import { IoBagOutline } from "react-icons/io5";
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
  const showDashboard = !!shop.user?.permissions?.includes("dashboard:view");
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

  const [seenPath, setSeenPath] = useState(pathname);
  if (pathname !== seenPath) {
    setSeenPath(pathname);
    setOpen(false);
    setProfileOpen(false);
  }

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
          {/* Mobile row 1: address + logo · Desktop: logo sits first via CSS order */}
          <AddressPicker />

          <Link className="nav__brand" to="/" aria-label="VALUECON home">
            <img src={brand.logo} alt="VALUECON" />
          </Link>

          <nav className="nav__links" aria-label="Primary">
            {navLinks.map((link) => {
              const linkClass = ({ isActive }: { isActive: boolean }) => {
                if (link.href.startsWith("/#")) {
                  return pathname === "/" && hash === link.href.slice(1) ? "is-active" : undefined;
                }
                if (link.href === "/") {
                  return isActive && !hash ? "is-active" : undefined;
                }
                if (link.children?.length) {
                  const childActive = link.children.some((c) => pathname === c.href || pathname.startsWith(`${c.href}/`));
                  return isActive || childActive || pathname.startsWith(link.href) ? "is-active" : undefined;
                }
                return isActive ? "is-active" : undefined;
              };

              if (link.children?.length) {
                return (
                  <div key={link.label} className="nav__dd">
                    <NavLink to={link.href} className={linkClass}>
                      {link.label}
                    </NavLink>
                    <div className="nav__dd-menu" role="menu">
                      {link.children.map((child) => (
                        <NavLink key={child.href} to={child.href} role="menuitem" end={child.href === "/products"}>
                          {child.label}
                        </NavLink>
                      ))}
                    </div>
                  </div>
                );
              }

              return (
                <NavLink
                  key={link.label}
                  to={link.href}
                  end={link.href === "/"}
                  className={linkClass}
                >
                  {link.label}
                </NavLink>
              );
            })}
          </nav>

          {/* Mobile row 2: search + icons */}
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
              placeholder="Search products"
              aria-label="Search products"
            />
          </form>

          <div className="nav__actions">
            <Link className="nav__icon-btn" to="/wishlist" aria-label="Wishlist">
              <FiHeart aria-hidden="true" />
              {shop.wishlistCount > 0 ? <span className="nav__profile-badge">{shop.wishlistCount}</span> : null}
            </Link>

            <Link className="nav__icon-btn nav__icon-btn--bag" to="/cart" aria-label="Bag">
              <IoBagOutline aria-hidden="true" />
              {shop.cartCount > 0 ? <span className="nav__profile-badge">{shop.cartCount}</span> : null}
            </Link>

            <div className="nav__profile" ref={profileRef}>
              <button
                type="button"
                className="nav__icon-btn nav__profile-btn"
                aria-expanded={profileOpen}
                aria-haspopup="menu"
                aria-label="Profile menu"
                onClick={() => setProfileOpen((v) => !v)}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="12" cy="8" r="3.5" fill="none" stroke="currentColor" strokeWidth="1.7" />
                  <path
                    d="M5 19.5c1.1-3.2 3.7-4.8 7-4.8s5.9 1.6 7 4.8"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
              {profileOpen ? (
                <div className="nav__profile-menu" role="menu">
                  {shop.user ? (
                    <div className="nav__profile-head">
                      <strong>
                        Hello {(shop.user.name || "").trim().split(/\s+/)[0] || "there"}
                      </strong>
                      <span>{shop.user.phone || shop.user.email}</span>
                    </div>
                  ) : null}
                  {showDashboard ? (
                    <>
                      <button type="button" role="menuitem" onClick={() => goShop("/admin")}>
                        <FiGrid aria-hidden="true" /> Admin Dashboard
                      </button>
                      <hr className="nav__profile-sep" />
                    </>
                  ) : null}
                  <button type="button" role="menuitem" onClick={() => goShop("/orders")}>
                    <FiPackage aria-hidden="true" /> Orders
                  </button>
                  <button type="button" role="menuitem" onClick={() => goShop("/wishlist")}>
                    <FiHeart aria-hidden="true" /> Wishlist
                  </button>
                  <button type="button" role="menuitem" onClick={() => goShop("/cart")}>
                    <FiShoppingBag aria-hidden="true" /> Bag
                  </button>
                  <button type="button" role="menuitem" onClick={() => goShop("/support")}>
                    <FiHeadphones aria-hidden="true" /> Help &amp; Support
                  </button>
                  <button type="button" role="menuitem" onClick={() => goShop("/#contact")}>
                    <FiPhoneCall aria-hidden="true" /> Contact Us
                  </button>
                  {shop.user ? (
                    <>
                      <hr className="nav__profile-sep" />
                      <button type="button" role="menuitem" onClick={() => goShop("/addresses")}>
                        <FiMapPin aria-hidden="true" /> Saved Addresses
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setProfileOpen(false);
                          shop.openProfile();
                        }}
                      >
                        <FiEdit2 aria-hidden="true" /> Edit Profile
                      </button>
                      <hr className="nav__profile-sep" />
                      <button
                        type="button"
                        role="menuitem"
                        className="is-danger"
                        onClick={() => {
                          shop.logout();
                          setProfileOpen(false);
                        }}
                      >
                        <FiLogOut aria-hidden="true" /> Logout
                      </button>
                    </>
                  ) : (
                    <>
                      <hr className="nav__profile-sep" />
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
                    </>
                  )}
                </div>
              ) : null}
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
      </div>

      <div id="mobile-nav" className={`nav__drawer ${open ? "is-open" : ""}`}>
        {navLinks.map((link) => (
          <div key={link.label} className="nav__drawer-group">
            <NavLink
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
            {link.children?.map((child) => (
              <NavLink
                key={child.href}
                to={child.href}
                end={child.href === "/products"}
                className="nav__drawer-sub"
                onClick={() => setOpen(false)}
              >
                {child.label}
              </NavLink>
            ))}
          </div>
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
        <button type="button" className="nav__drawer-link" onClick={() => goShop("/support")}>
          Help &amp; Support
        </button>
        {showDashboard ? (
          <button type="button" className="nav__drawer-link" onClick={() => goShop("/admin")}>
            Admin Dashboard
          </button>
        ) : null}
        <Link className="btn btn-primary" to="/#contact" onClick={() => setOpen(false)}>
          Talk to us
        </Link>
      </div>
    </header>
  );
}
