import { asset as A } from "./assets";
import { videos } from "./videos";
import { LPCB_CATEGORY, isLpcbCatalogueProduct } from "./lpcb";

export { LPCB_CATEGORY, isLpcbCatalogueProduct };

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
    image: "/assets/products/catalog/nf5109i-addressable-fire-alarm-control-panel-red.cut.webp",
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
  /** Units in stock; null/undefined = not tracked. */
  stock?: number | null;
  /** false = hidden from the storefront by an admin. */
  active?: boolean;
};

/** A superadmin edit, addition (unknown id) or deletion (deleted: true) from the API. */
export type ProductOverride = CatalogueProduct & { deleted?: boolean };

/**
 * Built-in product catalogue sourced from https://www.no2fire.com/products
 * and its linked product pages, organized category-wise for VALUECON.
 */
const builtinCatalogue: CatalogueProduct[] = [
  // ── Panels (3) ───────────────────────────────────────────────────────────
  {
    id: "nf5109-fire-alarm-panel",
    slug: "nf5109-fire-alarm-panel",
    title: "Intelligent Fire Alarm Control Panel — NF5109 (with Printer)",
    category: "Panels",
    description:
      "Intuitive 7-inch color LCD display with 1–4 loops and 48 zone expandable panel supporting 1020 devices (255 per loop), expandable up to 128 loops. LPCB & EN54 compliant, fireproof metal body, on-panel programming, and in-built event log printer.",
    image: "/assets/products/catalog/nf5109i-addressable-fire-alarm-control-panel-red.cut.webp",
    video: vid("NF5109 Addressable Fire Alarm Panel"),
    price: 0,
    features: [
      "Intuitive 7-inch color LCD display with customized display option",
      "1–4 loops & 48 zones expandable (up to 1020 devices; 255 per loop)",
      "Expandable up to 128 loops; easy networkable panel",
      "Operating voltage: AC 230V, 50Hz, 1A",
      "Complied with LPCB and EN54 standards; built-in event log printer",
      "Fireproof metal body; on-panel programming available",
    ],
  },
  {
    id: "nf5306-combustible-gas-alarm-control-panel",
    slug: "nf5306-combustible-gas-alarm-control-panel",
    title: "Combustible Gas Alarm Control Panel — NF5306",
    category: "Panels",
    description:
      "Scalable combustible gas alarm control panel with intelligent bus control connecting up to 255 addressable points. Features a large color LCD display for fault diagnostics, easy configuration, and an in-built printer.",
    image: "/assets/products/valuecon/nf5306-combustible-gas-alarm-control-panel.png",
    price: 0,
    features: [
      "Capacity: up to 255 addressable points via intelligent bus control",
      "Mains: AC 220V (3A), voltage range +10% ~ -15%; Battery: DC 24V (6A)",
      "Large color LCD display with built-in printer for fault reporting",
      "Can be configured alongside main fire alarm panel",
      "Operating env: 0°C ~ +40°C, ≤95% RH non-condensing",
      "Dimensions: 320 × 120 × 400 mm",
    ],
  },
  {
    id: "repeater-panel-nf5089",
    slug: "repeater-panel-nf5089",
    title: "Repeater Panel — NF5089",
    category: "Panels",
    description:
      "Easy to operate repeater panel with a clear and intuitive LCD display. Displays up to 512 arbitrary alarm addresses remotely from the main fire alarm control panel.",
    image: "/assets/products/valuecon/nf5089-repeater-panel.png",
    price: 0,
    features: [
      "Clear and intuitive LCD display; displays 512 arbitrary alarm addresses",
      "Voltage rating: 24V DC",
      "Color / enclosure: White ABS",
      "IP Rating: IP33",
      "Dimensions: 254 × 50.8 × 152.4 mm",
    ],
  },

  // ── Detectors (3) ────────────────────────────────────────────────────────
  {
    id: "nf5161-addressable-smoke-detector",
    slug: "nf5161-addressable-smoke-detector",
    title: "Addressable Smoke Detector — NF5161",
    category: "Detectors",
    description:
      "2-Wire non-polarized addressable photoelectric smoke detector operating on infrared scattering technology with programmable sensitivity level, drift compensation, fault detection, and simple electronic addressing.",
    image: "/assets/products/catalog/nf5161-addressable-smoke-detector.cut.webp",
    gallery: ["/assets/products/catalog/nf5161-addressable-smoke-detector-1.cut.webp"],
    price: 0,
    features: [
      "2-Wire non-polarized signal; simple electronic addressing",
      "Infrared scattering photoelectric sensing technology",
      "Programmable sensitivity level",
      "Drift compensation and fault detection function",
      "Operating voltage: Loop 24 VDC (18.5–26V); IP44",
    ],
  },
  {
    id: "nf5162-addressable-heat-detector",
    slug: "nf5162-addressable-heat-detector",
    title: "Addressable Heat Detector — NF5162",
    category: "Detectors",
    description:
      "2-Wire non-polarized rate-of-rise and fixed-temperature addressable heat detector built with a fast thermal-sensitive element to improve response time to temperature variation.",
    image: "/assets/products/catalog/nf5162-addressable-heat-detector.cut.webp",
    gallery: [
      "/assets/products/catalog/nf5162-addressable-heat-detector-1.cut.webp",
      "/assets/products/catalog/nf5162-addressable-heat-detector-2.cut.webp",
    ],
    price: 0,
    features: [
      "2-Wire non-polarized signal; simple electronic addressing",
      "Rate-of-rise & fixed temperature heat detection",
      "Thermal-sensitive element improves temperature response time",
      "Operating voltage: Loop 24 VDC (18.5–26V); IP44",
    ],
  },
  {
    id: "nf5163-addressable-combined-heat-and-smoke-detector",
    slug: "nf5163-addressable-combined-heat-and-smoke-detector",
    title: "Addressable Combined Heat & Smoke Detector — NF5163",
    category: "Detectors",
    description:
      "2-Wire non-polarized combined heat & smoke multi-sensor detector with temperature and humidity drift compensation, dust accumulation indication, self-diagnostic function, and programmable sensitivity.",
    image: "/assets/products/catalog/nf5163-addressable-combined-heat-and-smoke-detector.cut.webp",
    gallery: ["/assets/products/catalog/nf5163-addressable-combined-heat-and-smoke-detector-1.cut.webp"],
    price: 0,
    features: [
      "Combined heat & smoke multi-sensor; 2-wire non-polarized signal",
      "Temperature & humidity drift compensation",
      "Dust accumulation degree indication",
      "Self-diagnostic function & programmable sensitivity level",
      "Simple electronic addressing; Operating voltage: Loop 24 VDC (16–28V)",
    ],
  },

  // ── Modules (3) ──────────────────────────────────────────────────────────
  {
    id: "nf5261-addressable-monitor-input-module",
    slug: "nf5261-addressable-monitor-input-module",
    title: "Addressable Input / Monitor Module — NF5261",
    category: "Modules",
    description:
      "2-Wire non-polarized addressable input/monitor module with plug-in structure, line detecting function for input, normally-open passive contact monitoring, and simple electronic addressing.",
    image: "/assets/products/catalog/nf5261-addressable-monitor-input-module.cut.webp",
    price: 0,
    features: [
      "2-Wire non-polarized signal; plug-in structure",
      "Line detecting function for input",
      "Monitors normally-open passive contacts",
      "Simple electronic addressing",
      "Operating voltage: Loop 24 VDC (16–28V); IP30; 86 × 38 × 86 mm",
    ],
  },
  {
    id: "nf5263-addressable-input-output-i-o-control-module",
    slug: "nf5263-addressable-input-output-i-o-control-module",
    title: "Addressable I/O Module — NF5263",
    category: "Modules",
    description:
      "Addressable input/output control module with active and passive output, line detecting function for input and output, normally-open passive contact input terminal, and simple electronic addressing.",
    image: "/assets/products/catalog/nf5263-addressable-input-output-i-o-control-module.cut.webp",
    price: 0,
    features: [
      "Active and passive output",
      "Line detecting function for input and output",
      "Input terminal set as normally-open passive contact detection",
      "Simple electronic addressing",
      "Loop 24 VDC (18.5–26V); Power 24 VDC (19–28V); IP30",
    ],
  },
  {
    id: "nf5260-addressable-loop-isolator",
    slug: "nf5260-addressable-loop-isolator",
    title: "Loop Isolator — NF5260",
    category: "Modules",
    description:
      "Addressable loop isolator module designed to detect and isolate short-circuit faults in a loop segment so remaining zones and loops continue operating normally.",
    image: "/assets/products/catalog/nf5260-addressable-loop-isolator.cut.webp",
    price: 0,
    features: [
      "Isolates short-circuit faults to protect the rest of the loop",
      "Non-polarized two-wire plug-in structure",
      "No need to transfer input and output connections",
      "Delayed power supply prevents overload or transient current",
      "Operating voltage: Loop 24 VDC (18.5V); IP30; 86 × 38 × 86 mm",
    ],
  },

  // ── Devices (3) ──────────────────────────────────────────────────────────
  {
    id: "nf5266-addressable-sounder-strobe-hooter",
    slug: "nf5266-addressable-sounder-strobe-hooter",
    title: "Addressable Sounder Strobe — NF5266",
    category: "Devices",
    description:
      "2-Wire non-polarized addressable sounder strobe with non-polarized DC24V power, multi-level filter that effectively suppresses interference signals, and simple electronic addressing.",
    image: "/assets/products/catalog/nf5266-addressable-sounder-strobe-hooter.cut.webp",
    video: vid("Sounders & Strobe"),
    price: 0,
    features: [
      "2-Wire non-polarized signal & DC24V power",
      "Loop: DC24V (18.5–26V); Power: DC24V (19–28V)",
      "Standby current: ≤0.2 mA (Power ≤0.5 mA); Active: Loop ≤1.5 mA, Power ≤30 mA",
      "Sound level: 80–115 dB (A weighted)",
      "Multi-level filter suppresses interference; simple electronic addressing",
      "Operating env: -10°C ~ +50°C, ≤95% RH; Dimensions: 115 × 55.3 × 140 mm",
    ],
  },
  {
    id: "nf5267-addressable-sounder-strobe",
    slug: "nf5267-addressable-sounder-strobe",
    title: "Addressable Sounder Strobe — NF5267 (Loop Powered)",
    category: "Devices",
    description:
      "Loop-powered two-bus non-polarized addressable sounder strobe with built-in microprocessor for fuzzy logic processing, self-diagnostic reliability, and simple electronic addressing.",
    image: "/assets/products/valuecon/nf5267-sounder-strobe.png",
    video: vid("Sounders & Strobe"),
    price: 0,
    features: [
      "Loop powered; two-bus non-polarized signal wiring",
      "Built-in microprocessor with intelligent fuzzy logic processing",
      "Self-diagnostic function & simple electronic addressing",
      "Voltage: DC24V (16–28V); Standby: ≤0.4 mA; Action: ≤5 mA",
      "Sound level: 75–115 dB (A weighted)",
      "Operating env: -10°C ~ +50°C, ≤95% RH; Dimensions: 101 × 51 mm",
    ],
  },
  {
    id: "nf5264-addressable-manual-call-point",
    slug: "nf5264-addressable-manual-call-point",
    title: "Digital Manual Call Point — NF5264",
    category: "Devices",
    description:
      "Single-action addressable digital manual call point with simple plug-in structure for convenient installation, press-to-alarm actuation, and reset via special key.",
    image: "/assets/products/catalog/nf5264-addressable-manual-call-point.cut.webp",
    video: vid("Manual Call Point"),
    price: 0,
    features: [
      "Simple plug-in structure; convenient installation",
      "Alarm by pressing, reset by a special key",
      "Simple electronic addressing",
      "Voltage: Loop DC24V (16–28V); Standby: ≤0.2 mA; Alarm: ≤0.8 mA",
      "Operating env: -10°C ~ +55°C, ≤95% RH non-condensing",
      "Mounting hole: 60 mm; Dimensions: 95 × 44 × 95 mm (with base)",
    ],
  },

  // ── Aspirating Systems (1) ───────────────────────────────────────────────
  {
    id: "nf5801-aspirating-smoke-detection-panel",
    slug: "nf5801-aspirating-smoke-detection-panel",
    title: "Aspirating Smoke Detector — NF5801",
    category: "Aspirating Systems",
    description:
      "Robust absolute smoke detection aspirating panel available in two-pipe and four-pipe models. Features intelligent filtering, air-path monitoring, selectable airflow speed, and clean air barrier optics protection.",
    image: "/assets/products/catalog/nf5801-aspirating-smoke-detection-panel.cut.webp",
    gallery: ["/assets/products/catalog/nf5801-aspirating-smoke-detection-panel-1.cut.webp"],
    price: 0,
    features: [
      "Robust absolute smoke detection; two-pipe & four-pipe models available",
      "Intelligent filter with lint trap to capture fibrous particles",
      "Selectable airflow speed & selectable sensitivity level",
      "Clean air barrier for optics protection & air-path monitoring",
      "Can be connected as a fire panel loop device; IP30 rating",
    ],
  },

  // ── Cables (2) ───────────────────────────────────────────────────────────
  {
    id: "fire-survival-armoured-cable",
    slug: "fire-survival-armoured-cable",
    title: "Fire Survival / Fire Resistant Armoured Cable (2 Core × 1.5 sq.mm)",
    category: "Cables",
    description:
      "Zero Halogen & Low Smoke XLPE insulated fire-resistant armoured cable with MICA tape and heavy-duty round GI steel wire armour. Maintains circuit integrity under fire for fire detection, voice alarm, and emergency lighting.",
    image: "/assets/products/valuecon/fire-survival-armoured-cable.png",
    gallery: [
      "/assets/products/catalog/fire-survival-armoured-cable-1.cut.webp",
      "/assets/products/catalog/fire-survival-armoured-cable-2.cut.webp",
    ],
    video: vid("Fire Alarm Cable Armoured & Unarmoured"),
    price: 0,
    features: [
      "Conductor: Electrolytic Grade Annealed Bare Copper (99.9% Pure)",
      "Mica tape: 1050°C rated (circuit integrity at 850–950°C for 2 hours)",
      "Insulation & sheaths: Zero Halogen and Low Smoke (LSZH) XLPE",
      "Armour: Heavy-duty round GI steel wire",
      "Compliance: CE, BS 7846 & BS 6387; Rating: 300/600V, 110°C",
      "Packaging: 200 m; Color: Red / Black / as per requirement",
    ],
  },
  {
    id: "fire-survival-unarmoured-cable",
    slug: "fire-survival-unarmoured-cable",
    title: "Fire Survival / Fire Resistant Unarmoured Cable (2 Core × 1.5 sq.mm)",
    category: "Cables",
    description:
      "Zero Halogen & Low Smoke XLPE insulated fire-resistant unarmoured cable with MICA tape designed for easy installation in fire detection, voice alarm, smoke alarm, and emergency lighting circuits.",
    image: "/assets/products/valuecon/fire-survival-unarmoured-cable.png",
    gallery: [
      "/assets/products/catalog/fire-survival-unarmoured-cable-1.cut.webp",
      "/assets/products/catalog/fire-survival-unarmoured-cable-2.cut.webp",
    ],
    video: vid("Fire Alarm Cable Armoured & Unarmoured"),
    price: 0,
    features: [
      "Conductor: Electrolytic Grade Annealed Bare Copper (99.9% Pure)",
      "Mica tape: 1050°C rated (circuit integrity at 850–950°C for 2 hours)",
      "Insulation & sheaths: Zero Halogen and Low Smoke (LSZH) XLPE",
      "Compliance: CE, BS 7846 & BS 6387; Rating: 300/600V, 110°C",
      "Packaging: 100 m; Color: Red / Black / as per requirement",
    ],
  },
];

export const builtinProductIds = new Set(builtinCatalogue.map((p) => p.id));

/** Storefront catalogue: built-in products with superadmin changes applied (mutated in place). */
export const catalogueProducts: CatalogueProduct[] = [...builtinCatalogue];

export const categoryOrder = [
  LPCB_CATEGORY, // certification range spanning panels, detectors, devices & modules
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
];

/** Category chips for the products page, in a sensible display order. */
export const productCategories: string[] = [];

function computeCategories() {
  const extra = catalogueProducts.map((p) => p.category).filter((c) => c && !categoryOrder.includes(c));
  const list = [...categoryOrder, ...new Set(extra)].filter((c) =>
    c === LPCB_CATEGORY
      ? catalogueProducts.some(isLpcbCatalogueProduct)
      : catalogueProducts.some((p) => p.category === c)
  );
  productCategories.splice(0, productCategories.length, ...list);
}
computeCategories();

/** Every product the admin can manage, including hidden and deleted ones. */
export function mergeCatalogue(overrides: ProductOverride[]): ProductOverride[] {
  const byId = new Map(overrides.map((o) => [o.id, o]));
  const builtins = builtinCatalogue.map((p) => {
    const o = byId.get(p.id);
    if (!o) return p;
    return o.deleted ? { ...p, deleted: true } : { ...p, ...o };
  });
  return [...builtins, ...overrides.filter((o) => !builtinProductIds.has(o.id) && !o.deleted)];
}

export function applyCatalogueOverrides(overrides: ProductOverride[]) {
  const visible = mergeCatalogue(overrides).filter((p) => !p.deleted && p.active !== false);
  catalogueProducts.splice(0, catalogueProducts.length, ...visible);
  computeCategories();
}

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
