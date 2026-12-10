import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { chatApi } from "../../api/client";
import { contact } from "../../data/contact";
import { replyFromCatalogue, replyTo, type ChatLink, type ChatReply } from "./chatReplies";
import "./ChatWidget.css";

type Msg = { id: number; role: "bot" | "user"; text: string; links?: ChatLink[] };

let msgId = 1;

function greetingLine() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

function renderText(text: string): ReactNode[] {
  // strip leftover markdown bold markers for display
  const clean = text.replace(/\*\*/g, "");
  return clean.split("\n").map((line, i, arr) => (
    <span key={i}>
      {line}
      {i < arr.length - 1 ? <br /> : null}
    </span>
  ));
}

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [whatsappNo, setWhatsappNo] = useState("");
  const [busy, setBusy] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([
    {
      id: msgId++,
      role: "bot",
      text: `${greetingLine()}! I’m the VALUECON product assistant. Ask “do we have cables?”, “is CAT6 available?”, or a model like NF5162 — I’ll say yes/no from the catalogue and share explore links.`,
      links: [{ label: "Browse all products", href: "/products" }],
    },
  ]);
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [msgs, open]);

  useEffect(() => {
    const openChat = () => setOpen(true);
    window.addEventListener("valuecon:open-chat", openChat);
    return () => window.removeEventListener("valuecon:open-chat", openChat);
  }, []);

  const pushBot = (reply: ChatReply) => {
    setMsgs((m) => [...m, { id: msgId++, role: "bot", text: reply.text, links: reply.links }]);
  };

  const send = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    const wa = whatsappNo.trim();
    const shown = wa ? `${trimmed}\n(WhatsApp: ${wa})` : trimmed;
    setMsgs((m) => [...m, { id: msgId++, role: "user", text: shown }]);
    setInput("");
    setBusy(true);

    try {
      const fromCatalogue = replyFromCatalogue(trimmed);
      if (fromCatalogue) {
        pushBot(fromCatalogue);
        return;
      }
      // Prefer local enquiry flow over remote when no catalogue hit
      pushBot(replyTo(trimmed));
      // Still try remote in background only if local was generic? Skip — keep answers consistent.
      void chatApi.send(trimmed, wa || undefined).catch(() => undefined);
    } catch {
      const reply = replyTo(trimmed);
      if (wa) {
        reply.text += `\n\nGot your WhatsApp (${wa}). Our team can also reach you there.`;
      }
      pushBot(reply);
    } finally {
      setBusy(false);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void send(input);
  };

  const openWhatsApp = () => {
    const text = [
      whatsappNo.trim() ? `My WhatsApp: ${whatsappNo.trim()}` : "",
      input.trim() || "Hi VALUECON, I’d like to enquire.",
    ]
      .filter(Boolean)
      .join("\n");
    window.open(`${contact.whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noreferrer");
  };

  return (
    <div className="chat-widget">
      {open && (
        <section className="chat-widget__panel" aria-label="Product assistant">
          <header className="chat-widget__head">
            <div>
              <strong>Product assistant</strong>
              <span>Catalogue info · WhatsApp +91 {contact.phones[0]}</span>
            </div>
            <button type="button" aria-label="Close chat" onClick={() => setOpen(false)}>
              ×
            </button>
          </header>

          <div className="chat-widget__msgs theme-scroll" ref={listRef} role="log" aria-live="polite">
            {msgs.map((m) => (
              <div key={m.id} className={`chat-widget__bubble chat-widget__bubble--${m.role}`}>
                <div className="chat-widget__text">{renderText(m.text)}</div>
                {m.links?.length ? (
                  <div className="chat-widget__links">
                    {m.links.map((link) => (
                      <Link
                        key={link.href + link.label}
                        className="chat-widget__link"
                        to={link.href}
                        onClick={() => setOpen(false)}
                      >
                        {link.label} →
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>
            ))}
          </div>

          <div className="chat-widget__quick">
            <button type="button" onClick={() => void send("do we have cables?")}>
              Do we have cables?
            </button>
            <button type="button" onClick={() => void send("do you have 5mm cables?")}>
              5mm cables?
            </button>
            <button type="button" onClick={() => void send("is CAT6 available?")}>
              CAT6 available?
            </button>
            <button type="button" onClick={openWhatsApp}>
              Open WhatsApp
            </button>
          </div>

          <form className="chat-widget__form" onSubmit={onSubmit}>
            <label className="visually-hidden" htmlFor="chat-wa-no">
              Drop your WhatsApp number
            </label>
            <input
              id="chat-wa-no"
              className="chat-widget__wa"
              value={whatsappNo}
              onChange={(e) => setWhatsappNo(e.target.value)}
              placeholder="Drop your WhatsApp no."
              inputMode="tel"
              autoComplete="tel"
            />
            <div className="chat-widget__row">
              <label className="visually-hidden" htmlFor="chat-drop-msg">
                Drop your message here
              </label>
              <input
                id="chat-drop-msg"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={busy ? "Thinking…" : "Drop your message here…"}
                autoComplete="off"
                disabled={busy}
              />
              <button type="submit" aria-label="Send message" disabled={busy}>
                Send
              </button>
            </div>
          </form>
        </section>
      )}

      <button
        type="button"
        className={`chat-widget__launch ${open ? "is-open" : "is-bounce"}`}
        aria-expanded={open}
        aria-label={open ? "Close chat" : "Chat with us"}
        onClick={() => setOpen((v) => !v)}
      >
        {!open ? (
          <span className="chat-widget__msg">
            <span className="chat-widget__msg-text">Chat with us</span>
          </span>
        ) : null}
        <span className="chat-widget__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            {open ? (
              <path
                d="M7 7l10 10M17 7L7 17"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            ) : (
              <>
                <path
                  d="M12 3v2M8.5 7H15.5A3.5 3.5 0 0119 10.5v3A3.5 3.5 0 0115.5 17h-7A3.5 3.5 0 015 13.5v-3A3.5 3.5 0 018.5 7z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                <circle cx="10" cy="11.5" r="1" fill="currentColor" />
                <circle cx="14" cy="11.5" r="1" fill="currentColor" />
                <path
                  d="M9.5 14.2c.7.7 1.5 1 2.5 1s1.8-.3 2.5-1"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <path d="M9 17.5v1.5M15 17.5v1.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </>
            )}
          </svg>
        </span>
      </button>
    </div>
  );
}
