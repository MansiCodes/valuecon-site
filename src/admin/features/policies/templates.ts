export type PolicyTemplate = { slug: string; title: string; summary: string; content: string };

/** Starting outlines for common store policies. The admin edits the wording before publishing. */
export const POLICY_TEMPLATES: PolicyTemplate[] = [
  {
    slug: "shipping-delivery",
    title: "Shipping & Delivery",
    summary: "Where we deliver, how long it takes and what it costs.",
    content: `## Delivery areas
We deliver across India through trusted courier partners.

## Dispatch & delivery time
- Orders are dispatched within 2–3 business days of confirmation.
- Delivery usually takes 3–7 business days depending on your location.

## Shipping charges
Shipping charges, if any, are shown at checkout before you pay.

## Tracking your order
Once your order ships you will see the courier name, tracking number and expected delivery date on your Orders page.`,
  },
  {
    slug: "returns-refunds",
    title: "Returns & Refunds",
    summary: "How to return a product and when you get your money back.",
    content: `## Return window
You can request a return within 7 days of delivery if the product is damaged, defective or not as described.

## How to request a return
- Go to your Orders page and tap "Need help with this order?".
- Share photos of the product and packaging.

## Refunds
Approved refunds are made to the original payment method within 5–7 business days.

## Non-returnable items
- Products that have been installed or used.
- Products without the original packaging.`,
  },
  {
    slug: "warranty",
    title: "Warranty",
    summary: "What the manufacturer warranty covers and how to claim it.",
    content: `## Coverage
Products carry the manufacturer's warranty as stated on the product page.

## How to claim
Contact our support team on WhatsApp with your order ID and a description of the issue.

## Not covered
- Physical damage or misuse.
- Damage caused by incorrect installation or electrical faults.`,
  },
  {
    slug: "privacy",
    title: "Privacy Policy",
    summary: "What information we collect and how we use it.",
    content: `## Information we collect
- Your name, phone number, email and delivery address.
- Order and payment references (we never store card details).

## How we use it
To process orders, deliver products, provide support and send updates about your order.

## Sharing
We share details only with courier and payment partners needed to complete your order.

## Contact
For any privacy question, contact us through Help & Support.`,
  },
  {
    slug: "terms",
    title: "Terms & Conditions",
    summary: "The terms that apply when you use this website and buy from us.",
    content: `## Using this website
By using this website you agree to these terms.

## Pricing
Prices are in Indian Rupees and include GST unless stated otherwise. Prices may change without notice.

## Orders
We may cancel an order if a product is unavailable or a pricing error occurs; any payment will be refunded in full.`,
  },
];
