import type { ReactNode } from "react";

/** Longer phrases first so they win over shorter overlaps. */
const PHRASES = [
  "Fire Alarm detection & Evacuation Systems",
  "intelligent fire detection and alarm systems",
  "Intelligent Addressable Fire Alarm Panel",
  "fire alarm & detection systems",
  "critical infrastructure",
  "national and global fire safety standards",
  "Infrared scattering technology",
  "dependable fire protection",
  "intelligent innovation",
  "certified safety",
  "Indian manufacturer",
  "Indian Air Force",
  "Indian Railways",
  "Gautam Buddha Nagar",
  "Fire Management Systems",
  "Addressable Detectors",
  "fire safety cables",
  "fire alarm systems",
  "modern India",
  "ISO 9001:2015",
  "High-quality products",
  "Oxygen Free",
  "world-class",
  "VALUECON",
  "UL listed",
  "LPCB",
  "RDSO",
  "CPWD",
  "PWD",
  "EN54",
  "FSAI",
  "STQC",
  "RVNL",
  "Alexa",
  "CE",
].sort((a, b) => b.length - a.length);

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/* Capturing group keeps matches in split(); \b stops "CE" matching inside "produced". */
const pattern = new RegExp(
  `\\b(${PHRASES.map(escapeRegex).join("|")})\\b`,
  "gi"
);

/** Wrap known important phrases in <span class="hi"> for light copper emphasis. */
export function highlightImportant(text: string): ReactNode[] {
  const parts = text.split(pattern);
  return parts.map((part, i) => {
    if (!part) return null;
    const isHit = PHRASES.some((p) => p.toLowerCase() === part.toLowerCase());
    if (isHit) {
      return (
        <span className="hi" key={`${part}-${i}`}>
          {part}
        </span>
      );
    }
    return <span key={`${part}-${i}`}>{part}</span>;
  });
}
