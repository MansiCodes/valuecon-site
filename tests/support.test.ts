import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { contact } from "../src/data/contact.ts";
import { formatIndianPhone, SUPPORT_TOPICS, supportMessage, supportPhones, supportWhatsapp, supportWhatsappUrl } from "../src/shop/support.ts";

describe("Help & Support", () => {
  it("shows the enquiry WhatsApp number", () => {
    assert.equal(contact.whatsappPhone, "919560334682");
    assert.equal(supportWhatsapp.display, "+91 95603 34682");
  });

  it("offers tap-to-call links for every phone number", () => {
    assert.deepEqual(supportPhones, [
      { display: "+91 98210 03730", href: "tel:+919821003730" },
      { display: "+91 95603 34682", href: "tel:+919560334682" },
    ]);
  });

  it("formats Indian numbers", () => {
    assert.equal(formatIndianPhone("9821003730"), "+91 98210 03730");
    assert.equal(formatIndianPhone("919821003730"), "+91 98210 03730");
    assert.equal(formatIndianPhone("12345"), "+12345");
  });

  it("builds a message with topic, order, issue and customer details", () => {
    const text = supportMessage({
      topic: "order",
      orderId: "VC-123",
      orderSummary: "Panel × 2",
      message: "  Not delivered yet ",
      user: { name: "Ravi", phone: "+91 98765 43210", email: "ravi@x.com" },
    });
    assert.match(text, /\*Order \/ delivery issue\*/);
    assert.match(text, /\*Order ID:\* VC-123/);
    assert.match(text, /\*Items:\* Panel × 2/);
    assert.match(text, /\*Issue:\* Not delivered yet\n/);
    assert.match(text, /\*Name:\* Ravi/);
    assert.match(text, /\*Contact:\* \+91 98765 43210 · ravi@x.com/);
  });

  it("leaves blanks for guests and omits empty fields", () => {
    const text = supportMessage({ topic: "technical" });
    assert.match(text, /Installation \/ technical help/);
    assert.match(text, /\*Issue:\* ________/);
    assert.doesNotMatch(text, /Order ID|Name:|Contact:/);
  });

  it("does not repeat the email when it is also the login id", () => {
    const text = supportMessage({ user: { phone: "a@b.com", email: "a@b.com" } });
    assert.match(text, /\*Contact:\* a@b\.com\n/);
  });

  it("opens WhatsApp to the support number with the message pre-filled", () => {
    const url = new URL(supportWhatsappUrl({ topic: "product", message: "Price?" }));
    const phone = url.searchParams.get("phone") || url.pathname.slice(1);
    assert.equal(phone, "919560334682");
    assert.match(url.searchParams.get("text") || "", /Product enquiry[\s\S]*Price\?/);
  });

  it("has a label and hint for every topic", () => {
    assert.equal(SUPPORT_TOPICS.length, 4);
    for (const t of SUPPORT_TOPICS) assert.ok(t.label && t.hint);
  });
});
