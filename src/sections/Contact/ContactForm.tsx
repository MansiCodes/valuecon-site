import { useEffect, useRef, useState, type FormEvent } from "react";
import { contact } from "../../data/contact";
import "./ContactForm.css";

// DO NOT CHANGE — contact card bg uses the same video as the hero section.
const BG = "/assets/videos/hero1.mp4";

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;
    if (!section || !video) return;

    const play = () => {
      video.muted = true;
      void video.play().catch(() => {
        /* autoplay blocked until gesture — still shows first frame */
      });
    };

    // Start as soon as the section is near the viewport
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) play();
      },
      { rootMargin: "200px 0px", threshold: 0.05 }
    );
    io.observe(section);
    play();

    return () => io.disconnect();
  }, []);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    const email = String(data.get("email") || "").trim();
    const message = String(data.get("message") || "").trim();

    if (!phone || !email) {
      setStatus("error");
      return;
    }

    setStatus("sending");
    const subject = encodeURIComponent(`VALUECON enquiry from ${name || "website visitor"}`);
    const body = encodeURIComponent(
      `Name: ${name}\nPhone: ${phone}\nEmail: ${email}\n\nMessage:\n${message}`
    );

    window.location.href = `mailto:${contact.emailSales}?subject=${subject}&body=${body}`;
    window.setTimeout(() => {
      setStatus("sent");
      form.reset();
    }, 400);
  };

  return (
    <section ref={sectionRef} className="section contact" id="contact">
      <div className="contact__media" aria-hidden="true">
        <video
          ref={videoRef}
          src={BG}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
        />
      </div>

      <div className="contact__wrap">
        <div className="contact__intro">
          <span className="eyebrow">Talk to an expert</span>
          <h2>Get a Call from Our Expert</h2>
          <p>
            Share your project details and our team will reach out. Phone{" "}
            <a href={`tel:+91${contact.phones[0]}`}>{contact.phoneDisplay}</a>
          </p>
        </div>

        <form className="contact__form" onSubmit={onSubmit} noValidate>
          <label>
            Name
            <input name="name" type="text" placeholder="Add your name" autoComplete="name" />
          </label>
          <label>
            Phone
            <input
              name="phone"
              type="tel"
              placeholder="Phone number"
              required
              autoComplete="tel"
            />
          </label>
          <label>
            Email
            <input
              name="email"
              type="email"
              placeholder="Email address"
              required
              autoComplete="email"
            />
          </label>
          <label>
            Message
            <textarea name="message" rows={4} placeholder="How can we help?" />
          </label>

          <button className="btn btn-primary" type="submit" disabled={status === "sending"}>
            {status === "sending" ? "Opening mail…" : "Submit"}
          </button>

          {status === "sent" && (
            <p className="contact__note contact__note--ok" role="status">
              Your mail client should open with the enquiry ready to send.
            </p>
          )}
          {status === "error" && (
            <p className="contact__note contact__note--err" role="alert">
              Please add a valid phone and email.
            </p>
          )}
        </form>
      </div>
    </section>
  );
}
