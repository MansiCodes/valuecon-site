/**
 * Shiny sparkle burst + heart pop when a user wishlists a product.
 */
export function heartBurst() {
  if (typeof window === "undefined") return;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

  const active = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  if (!active) return;

  const rect = active.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;

  // Pop the heart button itself
  active.animate(
    [
      { transform: "scale(1)" },
      { transform: "scale(1.32)" },
      { transform: "scale(0.94)" },
      { transform: "scale(1)" },
    ],
    { duration: 360, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
  );

  // Expanding copper/rose-gold ring
  const ring = document.createElement("span");
  Object.assign(ring.style, {
    position: "fixed",
    left: `${cx - 18}px`,
    top: `${cy - 18}px`,
    width: "36px",
    height: "36px",
    borderRadius: "50%",
    border: "2px solid #e0a878",
    pointerEvents: "none",
    zIndex: "9999",
  });
  document.body.appendChild(ring);
  ring.animate(
    [
      { transform: "scale(0.35)", opacity: 0.95 },
      { transform: "scale(1.9)", opacity: 0 },
    ],
    { duration: 480, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" }
  ).onfinish = () => ring.remove();

  // 8 shiny sparkles radiating outward
  const colors = ["#ff6b6b", "#ffd166", "#e0a878", "#fff3e0", "#c4895a", "#ff8fa3", "#ffe082", "#e0a878"];
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const dist = 28 + (i % 2) * 10;
    const dot = document.createElement("span");
    const size = i % 2 === 0 ? 7 : 5;
    Object.assign(dot.style, {
      position: "fixed",
      left: `${cx - size / 2}px`,
      top: `${cy - size / 2}px`,
      width: `${size}px`,
      height: `${size}px`,
      borderRadius: "50%",
      background: colors[i],
      boxShadow: `0 0 8px ${colors[i]}`,
      pointerEvents: "none",
      zIndex: "9999",
    });
    document.body.appendChild(dot);
    dot.animate(
      [
        { transform: "translate3d(0, 0, 0) scale(1.1)", opacity: 1 },
        {
          transform: `translate3d(${Math.cos(angle) * dist}px, ${Math.sin(angle) * dist}px, 0) scale(0.15)`,
          opacity: 0,
        },
      ],
      { duration: 520, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "forwards" }
    ).onfinish = () => dot.remove();
  }
}
