import { contact, whatsappSendUrl } from "../data/contact";

export type SupportTopic = "order" | "product" | "technical" | "other";

export const SUPPORT_TOPICS: { id: SupportTopic; label: string; hint: string }[] = [
  { id: "order", label: "Order / delivery issue", hint: "Status, delivery, wrong or damaged item" },
  { id: "product", label: "Product enquiry", hint: "Pricing, availability, specifications" },
  { id: "technical", label: "Installation / technical help", hint: "Setup, wiring, troubleshooting" },
  { id: "other", label: "Something else", hint: "Billing, GST invoice, feedback" },
];

const TOPIC_LABEL = Object.fromEntries(SUPPORT_TOPICS.map((t) => [t.id, t.label])) as Record<SupportTopic, string>;

/** "+91 95603 34682" from "919560334682". */
export function formatIndianPhone(digits: string) {
  const local = digits.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
  return local.length === 10 ? `+91 ${local.slice(0, 5)} ${local.slice(5)}` : `+${digits}`;
}

export const supportWhatsapp = {
  display: formatIndianPhone(contact.whatsappPhone),
};

export const supportPhones = contact.phones.map((p) => ({
  display: formatIndianPhone(p),
  href: `tel:+91${p}`,
}));

export type SupportRequest = {
  topic?: SupportTopic;
  orderId?: string;
  orderSummary?: string;
  message?: string;
  user?: { name?: string; phone?: string; email?: string } | null;
};

/** WhatsApp message the customer sends to the support team (they can edit it before sending). */
export function supportMessage({ topic = "other", orderId, orderSummary, message, user }: SupportRequest) {
  const contactLine = [user?.phone, user?.email].filter((v, i, a) => v && a.indexOf(v) === i).join(" · ");
  return [
    "Hello VALUECON Support,",
    "",
    `I need help with: *${TOPIC_LABEL[topic]}*`,
    ...(orderId ? [`*Order ID:* ${orderId}`] : []),
    ...(orderSummary ? [`*Items:* ${orderSummary}`] : []),
    "",
    `*Issue:* ${message?.trim() || "________"}`,
    "",
    ...(user?.name ? [`*Name:* ${user.name}`] : []),
    ...(contactLine ? [`*Contact:* ${contactLine}`] : []),
    "",
    "Please get back to me. Thank you.",
  ].join("\n");
}

export const supportWhatsappUrl = (req: SupportRequest) => whatsappSendUrl(supportMessage(req));

export function openSupportChat(req: SupportRequest) {
  window.open(supportWhatsappUrl(req), "_blank", "noopener");
}
