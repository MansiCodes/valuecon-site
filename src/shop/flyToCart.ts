/**
 * Animate a product image thumbnail flying from the clicked button/card into the navbar cart icon.
 */
export function flyToCart(imageSrc?: string) {
  if (typeof window === "undefined" || !imageSrc) return;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

  const cartEl = document.querySelector<HTMLElement>('a[href="/cart"]');
  if (!cartEl) return;

  const target = cartEl.getBoundingClientRect();
  const active = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const cardImg = active?.closest("article, .pqv__panel, .pdp, li")?.querySelector<HTMLImageElement>("img");
  const origin = (cardImg ?? active)?.getBoundingClientRect();

  const startX = origin ? origin.left + origin.width / 2 : window.innerWidth / 2;
  const startY = origin ? origin.top + origin.height / 2 : window.innerHeight / 2;
  const endX = target.left + target.width / 2;
  const endY = target.top + target.height / 2;

  const img = document.createElement("img");
  img.src = imageSrc;
  img.alt = "";
  Object.assign(img.style, {
    position: "fixed",
    left: `${startX - 32}px`,
    top: `${startY - 32}px`,
    width: "64px",
    height: "64px",
    objectFit: "contain",
    borderRadius: "12px",
    background: "#fffbf7",
    boxShadow: "0 10px 28px rgba(143, 92, 56, 0.35)",
    border: "1.5px solid rgba(196, 137, 90, 0.6)",
    zIndex: "9999",
    pointerEvents: "none",
  });
  document.body.appendChild(img);

  const dx = endX - startX;
  const dy = endY - startY;
  const anim = img.animate(
    [
      { transform: "translate3d(0, 0, 0) scale(1)", opacity: 1 },
      { transform: `translate3d(${dx * 0.55}px, ${dy * 0.55 - 48}px, 0) scale(0.75)`, opacity: 0.95, offset: 0.55 },
      { transform: `translate3d(${dx}px, ${dy}px, 0) scale(0.22)`, opacity: 0.2 },
    ],
    { duration: 620, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" }
  );

  anim.onfinish = () => {
    img.remove();
    cartEl.animate(
      [{ transform: "scale(1)" }, { transform: "scale(1.22)" }, { transform: "scale(1)" }],
      { duration: 260, easing: "ease-out" }
    );
  };
}
