export const contact = {
  phoneDisplay: "+91 9821003730",
  phones: ["9821003730", "9560334682"],
  emailSales: "sales@no2fire.com",
  emailBusiness: "business@no2fire.com",
  /** Digits with country code (no +). Enquiry WhatsApp number. */
  // Previous: "918211003730"
  whatsappPhone: "919560334682",
  // Previous enquiry WhatsApp: "https://wa.me/919821003730",
  /** Fallback deep link (mobile apps). Prefer whatsappSendUrl() for pre-filled messages. */
  whatsapp: "https://wa.me/919560334682",
  address: "C-146, Sector-63, Noida Uttar Pradesh - 201301",
  maps: "https://maps.google.com/?q=C-146,+Sector-63,+Noida",
};

/**
 * Build a WhatsApp chat URL with optional pre-filled text.
 * On desktop, uses web.whatsapp.com so an already-open WhatsApp Web session is reused
 * (wa.me / api.whatsapp.com often forces a QR login in a new tab).
 */
export function whatsappSendUrl(text?: string) {
  const phone = contact.whatsappPhone;
  const encoded = text ? encodeURIComponent(text) : "";
  const isMobile = typeof navigator !== "undefined" && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

  if (isMobile) {
    return encoded
      ? `https://wa.me/${phone}?text=${encoded}`
      : `https://wa.me/${phone}`;
  }

  return encoded
    ? `https://web.whatsapp.com/send?phone=${phone}&text=${encoded}`
    : `https://web.whatsapp.com/send?phone=${phone}`;
}
