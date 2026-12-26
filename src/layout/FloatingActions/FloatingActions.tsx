import { contact, whatsappSendUrl } from "../../data/contact";
import "./FloatingActions.css";

export function FloatingActions() {
  return (
    <div className="float-actions" aria-label="Quick contact">
      <a
        className="float-actions__btn float-actions__btn--call"
        href={`tel:+91${contact.phones[0]}`}
        aria-label={`Call ${contact.phoneDisplay}`}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M6.6 10.8c1.7 3.3 3.9 5.5 7.2 7.2l2.4-2.4c.3-.3.8-.4 1.2-.2 1.3.4 2.7.7 4.1.7.7 0 1.2.5 1.2 1.2V21c0 .7-.5 1.2-1.2 1.2C10.8 22.2 1.8 13.2 1.8 2.2 1.8 1.5 2.3 1 3 1h3.7c.7 0 1.2.5 1.2 1.2 0 1.4.2 2.8.7 4.1.1.4 0 .9-.3 1.2L6.6 10.8z"
            fill="currentColor"
          />
        </svg>
      </a>

      <a
        className="float-actions__btn float-actions__btn--wa"
        href={whatsappSendUrl()}
        target="_blank"
        rel="noreferrer"
        aria-label="WhatsApp"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M12 3a9 9 0 00-7.8 13.5L3 21l4.7-1.2A9 9 0 1012 3zm4.2 11.6c-.2.5-1 .9-1.6 1-.4.1-.9.2-2.7-.6-2.3-1-3.8-3.4-3.9-3.6-.1-.2-1-1.3-1-2.5s.6-1.8.9-2c.2-.2.5-.3.7-.3h.5c.2 0 .4 0 .5.4l.8 1.9c.1.2 0 .4-.1.5l-.4.5c-.1.1-.2.3-.1.5.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.4.3.1.5.1.7-.1l1-.1.1c.2 0 .4-.2.5-.4.1-.3.1-.5.1-.6 0-.1 0-.2-.1-.3l-.5-.2z"
            fill="currentColor"
          />
        </svg>
      </a>

      <a
        className="float-actions__btn float-actions__btn--mail"
        href={`mailto:${contact.emailSales}`}
        aria-label={`Email ${contact.emailSales}`}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5L4 8V6l8 5 8-5v2z"
            fill="currentColor"
          />
        </svg>
      </a>
    </div>
  );
}
