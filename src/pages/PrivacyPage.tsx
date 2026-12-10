import { Link } from "react-router-dom";
import { CableBackground } from "../shared/CableBackground/CableBackground";
import { contact } from "../data/contact";
import { useReveal } from "../hooks/useReveal";
import "./shared-page.css";

export function PrivacyPage() {
  useReveal();

  return (
    <main className="page">
      <section className="page-hero">
        <CableBackground />
        <div className="page-hero__inner">
          <span className="eyebrow">Legal</span>
          <h1>Privacy Policy</h1>
          <p>How VALUECON handles enquiry and contact information shared through this website.</p>
        </div>
      </section>

      <section className="section page-body reveal-section">
        <div className="prose-card reveal-scale">
          <p>
            When you submit an enquiry, call request or career application, we use the details
            you provide only to respond to your request and support related sales or HR follow-up.
          </p>
          <p>
            We do not sell personal information. Contact data is shared only with authorised
            VALUECON team members who need it to process your request.
          </p>
          <p>
            For privacy questions, email{" "}
            <a href={`mailto:${contact.emailSales}`}>{contact.emailSales}</a> or call{" "}
            <a href={`tel:+91${contact.phones[0]}`}>{contact.phoneDisplay}</a>.
          </p>
          <Link className="btn btn-primary" to="/">
            Back to home
          </Link>
        </div>
      </section>
    </main>
  );
}
