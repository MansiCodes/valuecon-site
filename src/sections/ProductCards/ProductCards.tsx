import { Link } from "react-router-dom";
import { productCards } from "../../data/products";
import "./ProductCards.css";

export function ProductCards() {
  return (
    <section className="section products" id="products">
      <div className="section-head">
        <span className="eyebrow">Full catalogue highlights</span>
        <h2>Fire safety products & categories</h2>
      </div>

      <div className="products__grid">
        {productCards.map((card) => (
          <article className="product-card" key={`${card.category}-${card.title}`}>
            <Link className="product-card__media" to={card.href} aria-label={card.title}>
              <img src={card.image} alt={card.title} loading="eager" decoding="async" />
            </Link>
            <div className="product-card__body">
              <span>{card.category}</span>
              <h3>
                <Link to={card.href}>{card.title}</Link>
              </h3>
              <p>{card.description}</p>
              <Link to={card.href}>View product →</Link>
            </div>
          </article>
        ))}
      </div>

      <div className="products__more">
        <Link className="btn btn-primary" to="/products">
          View more products →
        </Link>
      </div>
    </section>
  );
}
