import { Link } from "react-router-dom";
import { CableBackground } from "../shared/CableBackground/CableBackground";
import { contact } from "../data/contact";
import { aboutLpcb, lpcbHero, lpcbProducts } from "../data/lpcb";
import { useReveal } from "../hooks/useReveal";
import "./LpcbPage.css";

export function LpcbPage() {
  useReveal();

  return (
    <main className="lpcb">
      <section className="lpcb-hero">
        <CableBackground />
        <div className="lpcb-hero__grid">
          <div className="lpcb-hero__media">
            <img src={lpcbHero.image} alt="VALUECON LPCB addressable fire alarm panel" />
            <span className="lpcb-hero__badge">LPCB</span>
          </div>
          <div className="lpcb-hero__copy">
            <span className="eyebrow">{lpcbHero.eyebrow}</span>
            <h1>{lpcbHero.title}</h1>
            <h2>{lpcbHero.subtitle}</h2>
            <p>{lpcbHero.intro}</p>
            <div className="lpcb-hero__actions">
              <a className="btn btn-primary" href="#lpcb-products">
                View LPCB products
              </a>
              <Link className="btn btn-ghost" to="/#contact">
                Contact us
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section lpcb-about reveal-section">
        <div className="lpcb-about__card reveal-scale">
          <span className="eyebrow">Certification body</span>
          <h2>About LPCB</h2>
          <p>{aboutLpcb}</p>
        </div>
      </section>

      <section className="section lpcb-products reveal-section" id="lpcb-products">
        <div className="section-head reveal">
          <span className="eyebrow">LPCB range</span>
          <h2>Approved addressable fire alarm products</h2>
          <p>VALUECON LPCB-approved panel, detectors, call points and modules.</p>
        </div>

        <div className="lpcb-products__list">
          {lpcbProducts.map((product, i) => (
            <article
              key={product.code}
              className={`lpcb-product reveal-child ${i % 2 === 1 ? "is-flip" : ""}`}
            >
              <div className="lpcb-product__media">
                <img src={product.image} alt={product.title} loading="lazy" />
              </div>
              <div className="lpcb-product__body">
                <span>{product.code}</span>
                <h3>{product.title}</h3>
                <p>{product.description}</p>
                <ul>
                  {product.features.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section lpcb-touch reveal-section">
        <div className="lpcb-touch__card reveal-scale">
          <span className="eyebrow">Get in touch</span>
          <h2>Talk to our LPCB specialists</h2>
          <p>
            {contact.address}
            <br />
            Email:{" "}
            <a href={`mailto:${contact.emailSales}`}>{contact.emailSales}</a> / Tel.{" "}
            <a href={`tel:+91${contact.phones[0]}`}>{contact.phoneDisplay}</a>
          </p>
          <Link className="btn btn-primary" to="/#contact">
            Open enquiry form
          </Link>
        </div>
      </section>
    </main>
  );
}
