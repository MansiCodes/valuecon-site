import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

/** Smooth-scroll to hash targets or top of page on route change. */
export function ScrollManager() {
  const location = useLocation();
  const glassRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace("#", "");
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }, 60);
      return;
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [location.pathname, location.hash]);

  /* Overlay glass thumb — page stays edge-to-edge; indicator only while scrolling */
  useEffect(() => {
    const el = glassRef.current;
    if (!el) return;

    let hideTimer = 0;
    const sync = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      if (max <= 0) {
        el.style.height = "0px";
        return;
      }
      const thumbH = Math.max(36, (window.innerHeight / doc.scrollHeight) * window.innerHeight);
      const top = (window.scrollY / max) * (window.innerHeight - thumbH);
      el.style.height = `${thumbH}px`;
      el.style.transform = `translateY(${top}px)`;
      doc.classList.add("is-scrolling");
      window.clearTimeout(hideTimer);
      hideTimer = window.setTimeout(() => {
        doc.classList.remove("is-scrolling");
      }, 800);
    };

    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => {
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
      window.clearTimeout(hideTimer);
      document.documentElement.classList.remove("is-scrolling");
    };
  }, []);

  return <div className="scroll-glass" ref={glassRef} aria-hidden="true" />;
}
