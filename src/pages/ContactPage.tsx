import { CableBackground } from "../shared/CableBackground/CableBackground";
import { ContactForm } from "../sections/Contact/ContactForm";
import { useReveal } from "../hooks/useReveal";
import "./shared-page.css";

export function ContactPage() {
  useReveal();

  return (
    <main className="page">
      <section className="page-hero">
        <CableBackground />
        <div className="page-hero__inner">
          <span className="eyebrow">Talk to us</span>
          <h1>Contact</h1>
          <p>
            Share your project details and our team will reach out with the right
            fire safety solution.
          </p>
        </div>
      </section>
      <ContactForm />
    </main>
  );
}
