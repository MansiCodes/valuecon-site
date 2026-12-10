import { useEffect } from "react";
import { useLocation } from "react-router-dom";

function activate(el: HTMLElement) {
  el.classList.add("in");
  el.querySelectorAll<HTMLElement>(".reveal-child").forEach((child, i) => {
    child.style.setProperty("--delay", `${i * 80}ms`);
    child.classList.add("in");
  });
}

export function useReveal() {
  const location = useLocation();

  useEffect(() => {
    const nodes = [
      ...document.querySelectorAll<HTMLElement>(
        ".reveal, .reveal-section, .reveal-left, .reveal-right, .reveal-scale"
      ),
    ];
    if (!nodes.length) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      nodes.forEach(activate);
      return;
    }

    const revealNear = () => {
      nodes.forEach((n) => {
        const rect = n.getBoundingClientRect();
        // In view, or already scrolled past — so hash jumps don’t leave blanks
        if (rect.top < window.innerHeight * 1.75) {
          activate(n);
        }
      });
    };

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) activate(entry.target as HTMLElement);
        });
      },
      { threshold: 0.01, rootMargin: "40% 0px 20% 0px" }
    );

    nodes.forEach((n) => io.observe(n));
    revealNear();

    // After hash smooth-scroll settles (ScrollManager ~60ms)
    const t1 = window.setTimeout(revealNear, 120);
    const t2 = window.setTimeout(revealNear, 450);

    window.addEventListener("scroll", revealNear, { passive: true });

    return () => {
      io.disconnect();
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.removeEventListener("scroll", revealNear);
    };
  }, [location.pathname, location.hash]);
}
