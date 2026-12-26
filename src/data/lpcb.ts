export const lpcbHero = {
  eyebrow: "LPCB APPROVED",
  title: "Addressable Fire Alarm System",
  subtitle: "India’s most advanced intelligent addressable fire alarm system",
  intro:
    "VALUECON NF 5109 is India’s most advanced Intelligent Fire Alarm System with an intuitive 7-inch screen, customizable display options and a built-in event and log printer. NF 5109 is expandable up to 4 loops and 48 zones, and can also be expanded up to 128 loops. The panel is carefully programmed to make it easily networkable and programmable without an external system. Coupled with LPCB-approved addressable detectors and devices, our flagship Addressable Fire Alarm System stands out from the competition.",
  image: "/assets/products/catalog/nf5109i-addressable-fire-alarm-control-panel-red.cut.webp",
};

export const aboutLpcb =
  "The Loss Prevention Certification Board (LPCB) is the most prestigious globally recognised third-party certification body with more than 100 years of experience, working with top industries and insurers around the world. VALUECON is proud to be among the early Indian DNA companies with LPCB-recognised fully addressable and highly intelligent fire alarm systems. With VALUECON protection against fire hazard and LPCB certification, you can now be more assured than ever.";

export const lpcbProducts = [
  {
    code: "NF5109",
    title: "Intelligent Fire Alarm Control Panel",
    image: "/assets/products/catalog/nf5109i-addressable-fire-alarm-control-panel-red.cut.webp",
    description:
      "Presenting India’s most advanced LPCB-approved fully addressable intelligent fire alarm panel, developed under the Make In India scheme. With a 7-inch colour display, built-in printer, built-in zone indicator and in-box backup power supply unit, this power-packed fire alarm panel is all you need. Expandable up to 4 loops and 48 zones, with compatibility of 255 devices (in any combination) in each loop. A 4-loop system can connect up to 1020 devices.",
    features: [
      "1-4 Loops and 48 zone expandable panel",
      "1020 devices can be connected",
      "Expandable up to 128 Loops",
      "Customized display option",
      "Fireproof metal body",
      "On panel programming is available",
      "1-Year Warranty (Extendable)",
    ],
  },
  {
    code: "NF5162",
    title: "Addressable Heat Detector",
    image: "/assets/products/catalog/nf5162-addressable-heat-detector.cut.webp",
    description:
      "NF5162 is an Addressable Rate of Rise & Fixed Temperature type Heat Detector built using advanced single-chip microcomputer technology.",
    features: [
      "2-Wire non-polarized signal",
      "Thermal sensitive element improves response time to temperature variation",
      "Rate of Rise & Fixed Temperature type heat detector",
      "Simple Electronic Addressing",
    ],
  },
  {
    code: "NF5161",
    title: "Addressable Smoke Detector",
    image: "/assets/products/catalog/nf5161-addressable-smoke-detector.cut.webp",
    description:
      "NF5161 Addressable Smoke Detector is a highly advanced photoelectric smoke detector developed after thorough R&D and testing. It works on the Infrared Scattering Principle and includes drift compensation, fault detection and programmable sensitivity to minimise false alarms.",
    features: [
      "2-Wire non-polarized signal",
      "Infrared scattering technology",
      "Simple Electronic Addressing",
      "Programmable Sensitivity Level",
      "Drift compensation and fault detection function",
    ],
  },
  {
    code: "NF5264",
    title: "Addressable Manual Call Point",
    image: "/assets/products/catalog/nf5264-addressable-manual-call-point.cut.webp",
    description:
      "Manual Call Points require human input to send signals to the fire alarm panel when fire is detected before other initiating devices respond. NF5264 has a plug-in structure for simple and convenient installation.",
    features: [
      "Simple Plug-in structure",
      "Convenient installation",
      "Alarm by pressing, reset by a special key",
      "Simple Electronic Addressing",
    ],
  },
  {
    code: "NF5260",
    title: "Addressable Loop Isolator Module",
    image: "/assets/products/catalog/nf5260-addressable-loop-isolator.cut.webp",
    description:
      "NF5260 Addressable Loop Isolator Module isolates a segment of a loop in case of a fault or for maintenance, allowing normal operation of the remaining segments, zones and loops.",
    features: [
      "Polarized connection with peripheral devices",
      "No need to transfer the connection of input and output",
      "Delayed power supply to output terminal devices to avoid overload or strong transient current",
      "Plug-in structure",
      "Non-polarized two-wire",
    ],
  },
  {
    code: "NF5263",
    title: "Addressable Input/Output Module",
    image: "/assets/products/catalog/nf5263-addressable-input-output-i-o-control-module.cut.webp",
    description:
      "NF5263 Addressable Single Input/Output Module provides intermediate exchange of signals between the addressable fire alarm control panel and devices through a monitored input and a volt-free relay changeover output, with line detection for input and output.",
    features: [
      "Active and passive output",
      "Line detecting function for input and output",
      "Input terminal set as normally-open detecting function connected with passive contact",
      "Simple Electronic Addressing",
    ],
  },
  {
    code: "NF5266",
    title: "Addressable Sounder Strobe",
    image: "/assets/products/catalog/nf5266-addressable-sounder-strobe-hooter.cut.webp",
    description:
      "VALUECON LPCB-approved addressable sounder strobe for clear audible and visual alarm signalling across addressable loops.",
    features: [
      "Addressable loop connectivity",
      "Audible and visual alarm indication",
      "Simple Electronic Addressing",
      "Designed for LPCB-approved systems",
    ],
  },
];

/** Filter label on All Products — LPCB spans Panels / Detectors / Devices / Modules. */
export const LPCB_CATEGORY = "LPCB Fire Alarm";

export const lpcbModelCodes = lpcbProducts.map((p) => p.code);

/** True when a catalogue product belongs in the LPCB Fire Alarm filter. */
export function isLpcbCatalogueProduct(p: {
  title: string;
  slug: string;
  description: string;
  features?: string[];
}) {
  const text = `${p.title} ${p.slug} ${p.description} ${(p.features || []).join(" ")}`;
  if (/non[\s-]?lpcb/i.test(text)) return false;
  if (/\blpcb\b/i.test(text)) return true;
  return lpcbModelCodes.some((code) => new RegExp(`\\b${code}\\b`, "i").test(text));
}
