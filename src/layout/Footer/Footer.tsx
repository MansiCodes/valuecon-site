import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { brand } from "../../data/brand";
import { contact } from "../../data/contact";
import { footerPages, footerProducts } from "../../data/footer";
import { social } from "../../data/social";
import "./Footer.css";

const FOOTER_BG = "/assets/footer/footer-bg.mp4";
const FOOTER_POSTER = "/assets/footer/footer-bg.jpg";

const YEAR = new Date().getFullYear();

export function Footer() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const footerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const footer = footerRef.current;
    const video = videoRef.current;
    if (!footer || !video) return;

    const play = () => {
      video.muted = true;
      void video.play().catch(() => {
        /* autoplay blocked — poster still shows */
      });
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) play();
      },
      { rootMargin: "120px 0px", threshold: 0.05 }
    );
    io.observe(footer);
    play();
    return () => io.disconnect();
  }, []);

  return (
    <footer ref={footerRef} className="footer">
      <div className="footer__media" aria-hidden="true">
        <video
          ref={videoRef}
          src={FOOTER_BG}
          poster={FOOTER_POSTER}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
        />
      </div>

      <div className="footer__marquee" aria-hidden="true">
        <div className="footer__marquee-track">
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i}>VALUECON · CERTIFIED FIRE SAFETY · </span>
          ))}
        </div>
      </div>

      <div className="footer__grid">
        <div className="footer__brand">
          <img src={brand.logoMarquee ?? brand.logo} alt="VALUECON" />
          <p>{brand.tagline}</p>
          <div className="footer__social">
            <a href={social.instagram} target="_blank" rel="noreferrer" aria-label="Instagram">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M7.5 3h9A4.5 4.5 0 0121 7.5v9A4.5 4.5 0 0116.5 21h-9A4.5 4.5 0 013 16.5v-9A4.5 4.5 0 017.5 3zm0 1.7A2.8 2.8 0 004.7 7.5v9A2.8 2.8 0 007.5 19.3h9a2.8 2.8 0 002.8-2.8v-9a2.8 2.8 0 00-2.8-2.8h-9zm9.1 1.4a1 1 0 110 2 1 1 0 010-2zM12 8.2A3.8 3.8 0 1112 15.8 3.8 3.8 0 0112 8.2zm0 1.6a2.2 2.2 0 100 4.4 2.2 2.2 0 000-4.4z"
                />
              </svg>
            </a>
            <a href={social.facebook} target="_blank" rel="noreferrer" aria-label="Facebook">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M14.5 8.5V6.8c0-.7.5-1 1.2-1H18V3h-2.7C12.4 3 11 4.6 11 7.1v1.4H8.5V12H11v9h3.5v-9H17l.5-3.5h-3z"
                />
              </svg>
            </a>
            <a href={social.twitter} target="_blank" rel="noreferrer" aria-label="Twitter">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M18.2 3H21l-6.6 7.5L22 21h-6.2l-4.3-5.6L6 21H3.2l7-8L2 3h6.4l3.9 5.2L18.2 3zm-1.1 16.2h1.7L7 4.7H5.2l11.9 14.5z"
                />
              </svg>
            </a>
            <a href={social.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M6.2 9.2H3.4V21h2.8V9.2zM4.8 3A1.7 1.7 0 103 4.7 1.7 1.7 0 004.8 3zM21 21h-2.8v-6.3c0-1.8-.7-2.9-2.3-2.9a2.4 2.4 0 00-2.2 1.6 3 3 0 00-.1 1v6.6H10.8s.1-10.7 0-11.8h2.8v2a3.6 3.6 0 013.3-1.9C19.2 9.2 21 11 21 15V21z"
                />
              </svg>
            </a>
          </div>
        </div>

        <div>
          <h6>Pages</h6>
          <ul>
            {footerPages.map((l) => (
              <li key={l.label}>
                {l.href.startsWith("http") ? (
                  <a href={l.href} target="_blank" rel="noreferrer">
                    {l.label}
                  </a>
                ) : l.href.startsWith("/") && !l.href.startsWith("/#") ? (
                  <Link to={l.href}>{l.label}</Link>
                ) : (
                  <Link to={l.href.startsWith("#") ? `/${l.href}` : l.href}>{l.label}</Link>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h6>Products</h6>
          <ul>
            {footerProducts.map((l) => (
              <li key={l.label}>
                {l.href.startsWith("http") ? (
                  <a href={l.href} target="_blank" rel="noreferrer">
                    {l.label}
                  </a>
                ) : (
                  <Link to={l.href}>{l.label}</Link>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h6>Contact Us</h6>
          <ul className="footer__contact">
            <li>
              <a href={contact.maps} target="_blank" rel="noreferrer" className="footer__contact-link">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="currentColor"
                    d="M12 2.5a6.5 6.5 0 00-6.5 6.5c0 4.6 5.4 10.8 6.1 11.5a.6.6 0 00.8 0c.7-.7 6.1-6.9 6.1-11.5A6.5 6.5 0 0012 2.5zm0 9.1A2.6 2.6 0 1112 8a2.6 2.6 0 010 3.6z"
                  />
                </svg>
                <span>{contact.address}</span>
              </a>
            </li>
            <li>
              <a href={`tel:+91${contact.phones[0]}`} className="footer__contact-link" aria-label={`Call ${contact.phones[0]}`}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="currentColor"
                    d="M6.5 4h3l1.2 4-2 1.3a12 12 0 006.5 6.5l1.3-2 4 1.2v3A2 2 0 0018.5 20 14.5 14.5 0 014 5.5 2 2 0 016.5 4z"
                  />
                </svg>
                <span>
                  {contact.phones[0]} / {contact.phones[1]}
                </span>
              </a>
            </li>
            <li>
              <a
                href={`mailto:${contact.emailSales}`}
                className="footer__contact-link"
                aria-label={`Email ${contact.emailSales}`}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="currentColor"
                    d="M3.5 6.5A1.5 1.5 0 015 5h14a1.5 1.5 0 011.5 1.5v11A1.5 1.5 0 0119 19H5a1.5 1.5 0 01-1.5-1.5v-11zm1.7.7l6.8 5.1 6.8-5.1H5.2zm13.1 1.9l-6.3 4.7a1.2 1.2 0 01-1.4 0L4.3 9.1V17h14V9.1z"
                  />
                </svg>
                <span>{contact.emailSales}</span>
              </a>
            </li>
            <li>
              <a
                href={`mailto:${contact.emailBusiness}`}
                className="footer__contact-link"
                aria-label={`Email ${contact.emailBusiness}`}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="currentColor"
                    d="M3.5 6.5A1.5 1.5 0 015 5h14a1.5 1.5 0 011.5 1.5v11A1.5 1.5 0 0119 19H5a1.5 1.5 0 01-1.5-1.5v-11zm1.7.7l6.8 5.1 6.8-5.1H5.2zm13.1 1.9l-6.3 4.7a1.2 1.2 0 01-1.4 0L4.3 9.1V17h14V9.1z"
                  />
                </svg>
                <span>{contact.emailBusiness}</span>
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer__copy">
        Copyrights © {YEAR} All Rights Reserved VALUECON
      </div>
    </footer>
  );
}
