import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FaHandPointDown } from "react-icons/fa6";
import { aboutIso, aboutPage } from "../data/about";
import { highlightImportant } from "../shared/highlightImportant";
import { useReveal } from "../hooks/useReveal";
import "./shared-page.css";
import "./AboutPage.css";

function WordByWord({ text, className, as: Tag = "p" }: { text: string; className?: string; as?: "p" | "h2" }) {
  const ref = useRef<HTMLElement | null>(null);
  const [on, setOn] = useState(false);
  const words = text.trim().split(/\s+/);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setOn(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag ref={ref as never} className={`word-reveal${on ? " is-on" : ""}${className ? ` ${className}` : ""}`}>
      {words.map((word, i) => (
        <span key={`${word}-${i}`} className="word-reveal__word" style={{ animationDelay: `${i * 55}ms` }}>
          {word}
          {i < words.length - 1 ? "\u00A0" : ""}
        </span>
      ))}
    </Tag>
  );
}

export function AboutPage() {
  useReveal();
  const { md } = aboutPage;

  return (
    <main className="page about-page">
      <section className="about-page__hero" aria-label="About VALUECON">
        <video
          className="about-page__hero-video"
          src={aboutPage.video}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
        />
        <div className="about-page__hero-shade" aria-hidden="true" />
        <div className="about-page__hero-copy">
          <p className="about-page__hero-banner">{aboutPage.banner}</p>
          <h1 className="visually-hidden">About Us</h1>
        </div>
      </section>

      <section className="about-page__intro reveal">
        {aboutPage.intro.map((p) => (
          <p key={p.slice(0, 40)}>{highlightImportant(p)}</p>
        ))}
      </section>

      <section className="about-page__md reveal">
        <img src={md.photo} alt={md.name} />
        <div>
          <p className="about-page__md-name">{md.name}</p>
          <h1>{md.title}</h1>
          {md.paragraphs.map((p) => (
            <p key={p.slice(0, 40)}>{p}</p>
          ))}
        </div>
      </section>

      <section className="about-page__beliefs reveal">
        <div className="about-page__beliefs-copy">
          <h2>{aboutPage.belief}</h2>
          <ul>
            {aboutPage.beliefs.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <div className="about-page__pills">
            <div className="about-page__why-circle">Why choose</div>
            <div className="about-page__pill-stack">
              {aboutPage.whyPills.map((pill) => (
                <span key={pill.label} className={`about-page__pill about-page__pill--${pill.tone}`}>
                  {pill.label}
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="about-page__video">
          <video
            src={aboutPage.video}
            autoPlay
            muted
            loop
            playsInline
            controls
            preload="auto"
          />
        </div>
      </section>

      <section className="about-page__iso">
        <WordByWord as="h2" text="About Us" />
        <WordByWord text={aboutIso} />
      </section>

      <section className="about-page__contact reveal">
        <Link className="about-page__contact-cta" to="/#contact">
          <span className="about-page__contact-text">Wanted to contact? Click here</span>
          <span className="about-page__hand" aria-hidden="true">
            <FaHandPointDown />
          </span>
        </Link>
      </section>
    </main>
  );
}
