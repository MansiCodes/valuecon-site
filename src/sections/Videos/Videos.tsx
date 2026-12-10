import { useEffect, useRef } from "react";
import { videos } from "../../data/videos";
import "./Videos.css";

export function Videos() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    let started = false;

    const playAll = () => {
      if (started) return;
      started = true;

      section.querySelectorAll("video").forEach((video) => {
        video.muted = true;
        video.preload = "auto";

        const tryPlay = () => {
          void video.play().catch(() => {});
        };

        if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
          tryPlay();
        } else {
          video.addEventListener("canplay", tryPlay, { once: true });
          video.load();
        }
      });
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) playAll();
      },
      // Warm + play before the section is on screen
      { rootMargin: "60% 0px", threshold: 0 }
    );
    io.observe(section);

    return () => io.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className="section videos" id="videos">
      <div className="section-head">
        <span className="eyebrow">In action</span>
        <h2>See Our Safety & Automation Technology in Action</h2>
      </div>

      <div className="videos__grid">
        {videos.map((video) => (
          <figure key={video.src} className="video-card">
            <video muted loop playsInline preload="none" aria-label={video.title}>
              <source src={video.src} type="video/mp4" />
            </video>
            <figcaption className="video-card__label">{video.title}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
