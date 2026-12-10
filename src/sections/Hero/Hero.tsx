import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./Hero.css";

const heroVideos = [
  "/assets/videos/hero1.mp4",
  "/assets/videos/hero2.mp4",
] as const;

export function Hero() {
  const [clip, setClip] = useState(0);
  const [enter, setEnter] = useState(false);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);

  useEffect(() => {
    // Kick playback ASAP so we don't flash the cream page bg
    videoRefs.current.forEach((v, i) => {
      if (!v) return;
      v.muted = true;
      if (i === clip) {
        void v.play().catch(() => {
          /* autoplay policies */
        });
      } else {
        v.pause();
      }
    });
  }, [clip]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(
      () => setClip((i) => (i + 1) % heroVideos.length),
      9000
    );
    return () => window.clearInterval(id);
  }, []);

  /* Mount-triggered stagger — survives refresh + OS “reduce motion” kill-switch */
  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => setEnter(true));
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  return (
    <section className="hero" id="top" aria-label="VALUECON hero">
      <div className="hero__media" aria-hidden="true">
        {heroVideos.map((src, i) => (
          <video
            key={src}
            ref={(el) => {
              videoRefs.current[i] = el;
            }}
            className={i === clip ? "is-on" : ""}
            src={src}
            autoPlay={i === 0}
            muted
            loop
            playsInline
            preload="auto"
          />
        ))}
        <div className="hero__veil" />
      </div>

      <div className="hero__stage">
        <div className={`hero__copy${enter ? " is-in" : ""}`}>
          <h1>Intelligent fire safety for modern India</h1>
          <p>
            Leading manufacturer of fire alarm systems, UL listed & fire safety
            cables — protecting lives, assets and critical infrastructure.
          </p>
          <div className="hero__actions">
            <Link className="btn btn-primary" to="/products">
              Explore products
            </Link>
            <Link className="btn btn-ghost" to="/#contact">
              Get expert call
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
