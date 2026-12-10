/**
 * Small theme-styled toast pill at the bottom of the screen (e.g. "Removed from wishlist").
 */
export function showToast(message: string) {
  if (typeof window === "undefined") return;
  const existing = document.getElementById("vc-toast");
  if (existing) existing.remove();

  const el = document.createElement("div");
  el.id = "vc-toast";
  el.setAttribute("role", "status");
  el.setAttribute("aria-live", "polite");
  el.textContent = message;
  Object.assign(el.style, {
    position: "fixed",
    left: "50%",
    bottom: "1.75rem",
    transform: "translateX(-50%) translateY(12px)",
    padding: "0.6rem 1.15rem",
    borderRadius: "999px",
    background: "rgba(36, 20, 4, 0.92)",
    color: "#fffaf5",
    border: "1px solid rgba(196, 137, 90, 0.45)",
    boxShadow: "0 10px 28px rgba(36, 20, 4, 0.28)",
    fontSize: "0.86rem",
    fontWeight: "600",
    letterSpacing: "0.01em",
    zIndex: "9999",
    opacity: "0",
    pointerEvents: "none",
    transition: "opacity 0.2s ease, transform 0.2s ease",
  });
  document.body.appendChild(el);

  requestAnimationFrame(() => {
    el.style.opacity = "1";
    el.style.transform = "translateX(-50%) translateY(0)";
  });

  window.setTimeout(() => {
    el.style.opacity = "0";
    el.style.transform = "translateX(-50%) translateY(8px)";
    window.setTimeout(() => el.remove(), 220);
  }, 2100);
}
