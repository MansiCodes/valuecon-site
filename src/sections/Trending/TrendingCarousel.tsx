import { useEffect, useRef, useState } from "react";
import { trendingProducts } from "../../data/products";
import { useCylinderDrag } from "../../hooks/useCylinderDrag";
import "./TrendingCarousel.css";

/** Shortest signed distance on a circular track (can be fractional). */
function offsetOf(i: number, head: number, count: number) {
  let d = i - head;
  if (d > count / 2) d -= count;
  if (d < -count / 2) d += count;
  return d;
}

export function TrendingCarousel() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(false);
  const count = trendingProducts.length;
  const { activeIndex, progress, dragOffset, dragging, moved, go, selectIndex, handlers } =
    useCylinderDrag(count, 2800, inView);

  const active = trendingProducts[activeIndex];
  const dragSteps = dragOffset / 220;
  const head = progress - dragSteps;

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) setInView(true);
      },
      { rootMargin: "55% 0px", threshold: 0 }
    );
    io.observe(section);
    return () => io.disconnect();
  }, []);

  // Warm product images before the section is on screen
  useEffect(() => {
    if (!inView) return;
    trendingProducts.forEach((product) => {
      const img = new Image();
      img.src = product.image;
    });
  }, [inView]);

  return (
    <section ref={sectionRef} className="section carousel-sec" id="trending">
      <div className="section-head">
        <span className="eyebrow">Featured range</span>
        <h2>Top & Trending Fire Safety Products</h2>
      </div>

      <div
        className={`curve ${dragging ? "is-dragging" : ""}`}
        role="region"
        aria-roledescription="carousel"
        aria-label="Trending fire safety products"
      >
        <div className="curve__viewport" {...handlers}>
          {trendingProducts.map((product, i) => {
            const raw = offsetOf(i, head, count);
            const abs = Math.abs(raw);
            if (abs > 3.8) return null;

            const scale = Math.max(0.72, 1 - abs * 0.11);
            const tilt = Math.max(-36, Math.min(36, -raw * 12));

            return (
              <article
                key={`${product.title}-${i}`}
                className={`curve__card ${abs < 0.4 ? "is-active" : ""}`}
                style={{
                  transform: `translate(-50%, -50%) translateX(calc(${raw} * var(--slide-step))) rotateY(${tilt}deg) scale(${scale})`,
                  zIndex: Math.round(50 - abs * 12),
                  opacity: abs > 3.2 ? 0 : 1,
                }}
                onClick={() => {
                  if (moved.current) return;
                  selectIndex(i);
                }}
              >
                <img
                  src={product.image}
                  alt={product.title}
                  draggable={false}
                  loading={inView ? "eager" : "lazy"}
                  decoding="async"
                />
                <span>{product.title}</span>
              </article>
            );
          })}
        </div>

        <div className="curve__meta" aria-live="polite">
          <h3>{active.title}</h3>
          <p>{active.description}</p>
        </div>

        <div className="curve__controls">
          <button type="button" aria-label="Previous product" onClick={() => go(-1)}>
            ‹
          </button>
          <div className="curve__dots" role="tablist" aria-label="Product slides">
            {trendingProducts.map((p, i) => (
              <button
                key={p.title + i}
                type="button"
                role="tab"
                aria-selected={i === activeIndex}
                aria-label={`Show ${p.title}`}
                className={i === activeIndex ? "is-on" : ""}
                onClick={() => selectIndex(i)}
              />
            ))}
          </div>
          <button type="button" aria-label="Next product" onClick={() => go(1)}>
            ›
          </button>
        </div>
      </div>
    </section>
  );
}
