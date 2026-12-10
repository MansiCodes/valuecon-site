import { asset as A } from "./assets";
import { videos } from "./videos";
import { importedProducts } from "./catalogue.generated";
import { notofire2026Products } from "./notofire2026";

const vid = (title: string) => videos.find((v) => v.title === title)?.src;

export const jobs = [
  {
    id: "regional-manager-sales",
    title: "Regional Manager - Sales & Marketing",
    type: "Full Time",
    workspace: "On-Site",
    location: "Noida / Regional",
    summary:
      "Lead regional sales and marketing for VALUECON fire alarm systems, detection products and safety cables across key territories.",
    responsibilities: [
      "Drive regional sales targets for fire alarm, detection and cable products",
      "Build and manage dealer / channel partner relationships",
      "Coordinate with technical and marketing teams for project bids",
      "Represent VALUECON at customer meetings, exhibitions and demos",
    ],
    requirements: [
      "Proven experience in B2B sales, preferably fire safety / electrical / building systems",
      "Strong communication and negotiation skills",
      "Willingness to travel within the assigned region",
      "Ability to work closely with engineering and support teams",
    ],
  },
];

export const blogPosts = [
  {
    slug: "goa-fire-incident-advanced-alarms",
    title: "How Advanced Fire Alarm Systems Could Have Minimized the Goa Fire Incident",
    date: "Jan 3",
    readTime: "3 min read",
    excerpt:
      "A look at how early detection, addressable panels and reliable alarm signalling can reduce response time and protect lives in public venues.",
    image: A("asset_32.png"),
  },
  {
    slug: "top-fire-alarm-manufacturers-2023",
    title: "Top 5 ‘Fire Alarm System’ Manufacturers in 2023",
    date: "Aug 7, 2025",
    readTime: "4 min read",
    excerpt:
      "What buyers evaluate when comparing fire alarm manufacturers — certifications, loop capacity, service support and long-term reliability.",
    image: A("asset_31.png"),
  },
  {
    slug: "automatic-fire-suppression-guide",
    title: "How Automatic Fire Suppression Works: Complete Guide",
    date: "Aug 5, 2025",
    readTime: "5 min read",
    excerpt:
      "An overview of detection-to-suppression workflows, and how intelligent addressable systems integrate with building safety strategies.",
    image: A("asset_15.png"),
  },
];

export type CatalogueProduct = {
  id: string;
  slug: string;
  title: string;
  category: string;
  description: string;
  image: string;
  /** Extra photos shown on the product page */
  gallery?: string[];
  video?: string;
  /** INR. 0 means "price on request". */
  price: number;
  features?: string[];
};

const baseProducts: CatalogueProduct[] = [
  {
    id: "panel-intelligent",
    slug: "intelligent-fire-panel",
    title: "Intelligent Fire Panel",
    category: "Panels",
    description: "Intuitive 7-inch colour LED display. 1-4 loops and 48 zone expandable panel.",
    image: A("asset_32.cut.webp"),
    video: vid("NF5109 Addressable Fire Alarm Panel"),
    price: 89999,
    features: ["7-inch colour LED", "1–4 loops expandable", "48 zones", "EN54 ready"],
  },
  {
    id: "sounder-addressable",
    slug: "addressable-sounder",
    title: "Addressable Sounder",
    category: "Devices",
    description: "2-Wire non-polarized signal with multi-level filtering to suppress interference.",
    image: A("asset_23.cut.webp"),
    video: vid("Sounders & Strobe"),
    price: 3499,
    features: ["2-wire non-polarized", "Multi-level filtering", "Addressable"],
  },
  {
    id: "gas-alarm",
    slug: "combustible-gas-alarm",
    title: "Combustible Gas Alarm",
    category: "Devices",
    description: "Intelligent bus control with up to 255 points connectable to the panel.",
    image: A("asset_18.cut.webp"),
    video: vid("Manual Call Point"),
    price: 6299,
    features: ["Up to 255 points", "Intelligent bus", "Gas detection"],
  },
  {
    id: "module-addressable",
    slug: "addressable-module",
    title: "Addressable Module",
    category: "Modules",
    description: "2-Wire non-polarized signal, infrared scattering technology, simple electronic addressing.",
    image: A("asset_33.cut.webp"),
    video: vid("Manual Call Point"),
    price: 4199,
    features: ["Infrared scattering", "Simple addressing", "2-wire"],
  },
  {
    id: "detector-addressable",
    slug: "addressable-detector",
    title: "Addressable Detector",
    category: "Detectors",
    description: "2-Wire non-polarized signal with thermal-sensitive response improvements.",
    image: A("asset_31.cut.webp"),
    video: vid("Independent Smoke Detector"),
    price: 2899,
    features: ["Thermal-sensitive", "2-wire", "Addressable"],
  },
  {
    id: "aspirating-panel",
    slug: "aspirating-panel",
    title: "Aspirating Panel",
    category: "Panels",
    description: "Robust absolute smoke detection. Two-pipe and four-pipe models available.",
    image: "/assets/products/catalog/nf5801-aspirating-smoke-detection-panel.cut.webp",
    video: vid("NF5000 16 Loops Panel with PA"),
    price: 124999,
    features: ["Absolute smoke detection", "2 & 4 pipe models"],
  },
  {
    id: "survival-cable",
    slug: "fire-survival-cable",
    title: "Fire Survival Cable",
    category: "Cables",
    description: "Circuit integrity at 950°C for 2 hours. XPLE / LSZH insulation with MICA tape.",
    image: "/assets/products/catalog/fire-survival-cable-range.cut.webp",
    video: vid("Fire Alarm Cable Armoured & Unarmoured"),
    price: 189,
    features: ["950°C / 2 hours", "XPLE / LSZH", "MICA tape"],
  },
  {
    id: "repeater-nf5089",
    slug: "repeater-panel-nf5089",
    title: "Repeater Panel — NF5089",
    category: "Panels",
    description: "Clear intuitive LCD display. A repeater panel can display 512 arbitrary alarm addresses.",
    image: A("asset_25.cut.webp"),
    video: vid("NF1 Single Loop Fire Panel"),
    price: 45999,
    features: ["LCD display", "512 alarm addresses"],
  },
];

const MODEL_CODE_RE =
  /\b(nf-optilink|nf1000-[a-z]|nf1000|nf\d+[a-z]?|tx\d+|fa100|ph120)\b/i;

function normTitle(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

/** Sub-parts that share a model number with a panel (e.g. NF5109 CPU board) must keep their own text. */
const SUB_PART_RE = /\b(power supply|cpu|lcd|board|transponder)\b/i;

function matchesCatalogueItem(existing: CatalogueProduct, cat: CatalogueProduct) {
  if (SUB_PART_RE.test(existing.title)) return false;
  const code = cat.title.match(MODEL_CODE_RE)?.[0]?.toLowerCase();
  const et = normTitle(existing.title);
  if (code) {
    const cleanCode = code.replace(/[^a-z0-9]+/g, " ");
    return new RegExp(`\\b${cleanCode}\\b`).test(et);
  }
  if (cat.slug === "gsm-smart-fire-alert") return /\bgsm\b/.test(et);
  if (cat.slug === "tcp-ip-module") return /\btcp ip\b/.test(et);
  if (cat.slug === "notofire-fire-survival-cables") return /\bfire survival\b/.test(et);
  if (cat.slug === "notofire-fire-alarm-cables") return /\bfire alarm cable\b/.test(et);
  if (cat.slug === "notofire-cat6-networking-cable") return /\bcat6\b/.test(et);
  return false;
}

/** Keep all 121 existing products, enrich matching ones from 2026 PDF, and append any missing ones. */
function buildMergedCatalogue(): CatalogueProduct[] {
  const merged: CatalogueProduct[] = [...baseProducts, ...importedProducts].map((p) => ({ ...p }));
  const added: CatalogueProduct[] = [];

  for (const cat of notofire2026Products) {
    const hits = merged.filter((p) => matchesCatalogueItem(p, cat));
    if (hits.length) {
      for (const h of hits) {
        h.description = cat.description;
        h.features = cat.features;
      }
    } else {
      added.push(cat);
    }
  }
  return [...merged, ...added];
}

export const catalogueProducts: CatalogueProduct[] = buildMergedCatalogue();

/** Category chips for the products page, in a sensible display order. */
export const productCategories = [
  "Panels",
  "Detectors",
  "Modules",
  "Devices",
  "Aspirating Systems",
  "Cables",
  "Power Supplies",
  "Audio & Telephone",
  "Networking",
  "Safety Systems",
  "Testing Kit",
].filter((c) => catalogueProducts.some((p) => p.category === c));

export function productBySlug(slug: string) {
  return catalogueProducts.find((p) => p.slug === slug);
}

export function productById(id: string) {
  return catalogueProducts.find((p) => p.id === id);
}

/** Total for a list of cart / order lines; items without a price are "on request". */
export function totalLabel(items: { productId: string; qty: number }[]) {
  let total = 0;
  let onRequest = false;
  for (const l of items) {
    const price = productById(l.productId)?.price;
    if (price) total += price * l.qty;
    else onRequest = true;
  }
  if (!total) return "Price on request";
  return onRequest ? `${formatInr(total)} + items on request` : formatInr(total);
}

export function formatInr(n: number) {
  if (!n) return "Price on request";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);
}
