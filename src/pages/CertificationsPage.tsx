import { useEffect, useRef } from "react";
import { certOverviewCards, certificateDocs, approvalLogos } from "../data/certifications";
import { useReveal } from "../hooks/useReveal";
import "./shared-page.css";
import "./CertificationsPage.css";

function ShieldIcon() {
  return (
    <svg className="certs-shield" viewBox="0 0 40 44" aria-hidden="true">
      <path
        d="M20 2.2 L35.5 8.2 V20.2 C35.5 30.8 28.2 38.6 20 41.6 C11.8 38.6 4.5 30.8 4.5 20.2 V8.2 Z"
        fill="#141414"
        stroke="#7a2e2e"
        strokeWidth="2.4"
      />
      <path
        d="M20 5.2 L32.8 10 V20.2 C32.8 29.2 26.8 35.8 20 38.4 C13.2 35.8 7.2 29.2 7.2 20.2 V10 Z"
        fill="none"
        stroke="#fff"
        strokeWidth="1.35"
      />
      <path
        d="M13.2 21.2 L17.8 26 L27.4 15.2"
        fill="none"
        stroke="#fff"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CertificationsPage() {
  useReveal();
  const galleryRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = galleryRef.current;
    if (!root) return;
    const cards = [...root.querySelectorAll<HTMLElement>(".certs-gallery-card")];

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -12% 0px" }
    );

    cards.forEach((card) => io.observe(card));
    return () => io.disconnect();
  }, []);

  return (
    <main className="page certs-page">
      <section className="section certs-page__top reveal-section">
        <div className="certs-page__intro reveal">
          <h1>Certifications & Test Reports</h1>
          <p>
            <strong>VALUECON</strong> is committed to delivering products that meet the{" "}
            <em>highest standards</em> of quality, safety, and regulatory compliance. Our
            products are certified and tested by authorized national and international
            agencies to ensure reliability and performance in real-world fire safety
            applications.
          </p>
        </div>

        <div className="certs-page__cards">
          {certOverviewCards.map((card) => (
            <article key={card.title} className="certs-overview certs-overview--overlay reveal-child">
              <header className="certs-overview__head">{card.title}</header>
              <div className="certs-overview__stage">
                <img
                  className="certs-overview__stage-img"
                  src={`${card.photo}?v=8`}
                  alt=""
                  loading="lazy"
                />
                <ul className="certs-overview__list certs-overview__list--overlay">
                  {card.items.map((item) => (
                    <li key={item.label}>
                      {item.icon === "shield" ? (
                        <ShieldIcon />
                      ) : (
                        <img className="certs-overview__badge" src={item.icon} alt="" loading="lazy" />
                      )}
                      <span>{item.label}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>

        <div className="certs-page__ribbon reveal">
          <div className="certs-page__ribbon-logos" aria-hidden="true">
            {certOverviewCards[0].items.slice(0, 4).map((item) => (
              <img key={item.label} src={item.icon} alt="" />
            ))}
          </div>
          <p>Certified Quality. Tested Performance. Trusted Safety Solutions.</p>
        </div>
      </section>

      <section className="certs-page__our">
        <h2 className="reveal">Our Certificate</h2>
        <div className="certs-page__gallery" ref={galleryRef}>
          {certificateDocs.map((doc, i) => (
            <figure
              key={doc.title}
              className={`certs-gallery-card ${i % 2 === 0 ? "certs-gallery-card--left" : "certs-gallery-card--right"}`}
              style={{ transitionDelay: `${Math.floor(i / 2) * 120 + (i % 2) * 140}ms` }}
            >
              <img src={doc.image} alt={doc.title} loading="eager" decoding="async" />
              <figcaption>{doc.title}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="certs-page__approvals reveal-section">
        <h2 className="reveal">Our Approvals</h2>
        <div className="certs-page__approvals-track" aria-hidden="true">
          <div className="certs-page__approvals-row">
            {[...approvalLogos, ...approvalLogos].map((src, i) => (
              <div className="certs-page__approvals-item" key={`${src}-${i}`}>
                <img src={src} alt="" loading="lazy" />
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
