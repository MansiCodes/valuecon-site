import { whyChoose } from "../../data/about";
import "./WhyChoose.css";

function Icon({ index }: { index: number }) {
  const paths = [
    "M12 3l8 4v6c0 5-3.4 8.4-8 10-4.6-1.6-8-5-8-10V7l8-4z",
    "M5 12l4 4L19 6",
    "M12 4v4M12 16v4M4 12h4M16 12h4M6.5 6.5l2.5 2.5M15 15l2.5 2.5M17.5 6.5L15 9M9 15l-2.5 2.5",
    "M4 8h16v10H4zM8 8V6a4 4 0 018 0v2",
    "M12 8v8M8 12h8M5 5l2 2M17 5l2 2M5 19l2-2M17 19l2-2",
    "M12 3l2.2 6.6H21l-5.4 3.9 2.1 6.5L12 16.8 6.3 20l2.1-6.5L3 9.6h6.8z",
  ];
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d={paths[index]}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function WhyChoose() {
  return (
    <section className="section why" id="why">
      <div className="section-head">
        <span className="eyebrow">Differentiators</span>
        <h2>Why Choose VALUECON?</h2>
      </div>

      <div className="why__grid">
        {whyChoose.map((item, i) => (
          <article className="why-card" key={item}>
            <span className="why-card__icon">
              <Icon index={i} />
            </span>
            <h3>{item}</h3>
          </article>
        ))}
      </div>
    </section>
  );
}
