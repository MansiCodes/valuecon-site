import { whatsappSendUrl } from "../data/contact";

/**
 * Flip to `false` later to re-enable prices, Add to cart, Buy now, and Razorpay checkout.
 * For launch, the site is enquiry-only.
 */
export const ENQUIRY_ONLY = true;

type EnquiryOpts = {
  title: string;
  slug?: string;
  category?: string;
  qty?: number;
};

/**
 * Opens WhatsApp with a pre-filled enquiry template.
 * The user can edit qty / price / notes in WhatsApp before sending.
 */
export function openProductEnquiry(titleOrOpts: string | EnquiryOpts, slugArg?: string) {
  const opts: EnquiryOpts =
    typeof titleOrOpts === "string" ? { title: titleOrOpts, slug: slugArg } : titleOrOpts;

  const qty = Math.max(1, opts.qty || 1);
  const link = opts.slug ? `${window.location.origin}/products/${opts.slug}` : "";

  const body = [
    "Hello VALUECON,",
    "",
    "I would like to enquire about the following product:",
    "",
    `*Product:* ${opts.title}`,
    ...(opts.category ? [`*Category:* ${opts.category}`] : []),
    ...(link ? [`*Link:* ${link}`] : []),
    "",
    `*Quantity:* ${qty}`,
    "*Expected price / budget:* ________",
    "*City / Pincode:* ________",
    "*Company / Site name (optional):* ________",
    "",
    "Please share availability, best price, GST details, and delivery timeline.",
    "",
    "Thank you.",
  ].join("\n");

  // Prefer WhatsApp Web so an already-logged-in browser tab gets the pre-filled template.
  window.open(whatsappSendUrl(body), "_blank");
}
