import { contact } from "../../data/contact";
import { catalogueProducts, formatInr, type CatalogueProduct } from "../../data/pages";

export type ChatLink = { label: string; href: string };
export type ChatReply = { text: string; links?: ChatLink[] };

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

function productHref(p: CatalogueProduct) {
  return `/products/${p.slug}`;
}

function productLink(p: CatalogueProduct): ChatLink {
  return { label: `Explore ${p.title}`, href: productHref(p) };
}

function categoryLink(): ChatLink {
  return { label: "Browse all products", href: "/products" };
}

const CANONICAL = [
  "cable",
  "cables",
  "wire",
  "wires",
  "detector",
  "panel",
  "isolator",
  "module",
  "alarm",
  "fire",
  "survival",
  "armoured",
  "unarmoured",
  "available",
  "have",
  "cat6",
  "cat5",
] as const;

/** Edit distance — used so “cabels / detctor” still approx-match. */
function editDistance(a: string, b: string) {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > 2) return 99;
  const m = a.length;
  const n = b.length;
  const prev = new Array<number>(n + 1);
  const cur = new Array<number>(n + 1);
  for (let j = 0; j <= n; j++) prev[j] = j;
  for (let i = 1; i <= m; i++) {
    cur[0] = i;
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      cur[j] = Math.min(cur[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= n; j++) prev[j] = cur[j];
  }
  return prev[n];
}

function maxTypos(word: string) {
  // 2 allows common swaps like cabel↔cable, cabels↔cables, haev↔have
  if (word.length < 4) return 0;
  return 2;
}

function closestCanonical(word: string): string | null {
  let best: string | null = null;
  let bestDist = 99;
  for (const c of CANONICAL) {
    const d = editDistance(word, c);
    if (d < bestDist) {
      bestDist = d;
      best = c;
    }
  }
  return best && bestDist <= maxTypos(word) ? best : null;
}

/** Fuzzy: word equals / is contained / is 1–2 typos from a haystack token. */
function fuzzyHit(haystack: string, word: string) {
  if (!word) return false;
  if (haystack.includes(word)) return true;
  const limit = maxTypos(word);
  if (!limit) return false;
  for (const part of haystack.split(/[^a-z0-9]+/)) {
    if (part.length < 3) continue;
    if (editDistance(word, part) <= limit) return true;
  }
  return false;
}

/** Light typo fixes + fuzzy map onto catalogue words. */
function normalize(message: string) {
  return message
    .toLowerCase()
    .trim()
    .split(/(\s+)/)
    .map((part) => {
      if (/^\s+$/.test(part) || part.length < 4) return part;
      const hit = closestCanonical(part.replace(/[^a-z0-9]/g, ""));
      return hit ?? part;
    })
    .join("");
}

function tokens(q: string) {
  return q.split(/[^a-z0-9./+-]+/).filter((w) => w.length > 1);
}

function blobOf(p: CatalogueProduct) {
  return `${p.title} ${p.category} ${p.description} ${(p.features || []).join(" ")}`.toLowerCase();
}

function scoreProduct(q: string, p: CatalogueProduct) {
  const t = p.title.toLowerCase();
  const c = p.category.toLowerCase();
  const d = `${p.description} ${(p.features || []).join(" ")}`.toLowerCase();
  const blob = `${t} ${c} ${d}`;
  let score = 0;

  // Only treat full title containment as a hit when the query is long enough
  // (avoids “hi” matching “Graphic” / “Extinguishing”).
  if (q.length >= 4 && (q.includes(t) || t.includes(q))) score += 12;

  for (const word of tokens(q)) {
    if (word.length <= 2 && !/\d/.test(word)) continue;
    // skip filler words that inflate every match
    if (/^(do|we|you|the|and|for|our|any|got|is|are|have|has|sell|stock)$/.test(word)) continue;

    if (fuzzyHit(t, word)) score += 4;
    else if (fuzzyHit(c, word)) score += 2;
    else if (fuzzyHit(d, word)) score += 1;

    if (
      /^(mm|awg|core|cable|cables|wire|wires|isolator|detector|panel|cat6|cat5)$/.test(word) &&
      fuzzyHit(blob, word.replace(/s$/, ""))
    ) {
      score += 3;
    }
    if (/^[a-z]{0,3}\d/i.test(word) && blob.includes(word)) score += 6;
  }
  return score;
}

function isAvailabilityAsk(q: string) {
  return /(available|availability|do we (have|sell|stock)|do you (have|sell|stock)|is there|have you|in stock|supply|provide|got any)/i.test(
    q
  );
}

function wantsCables(q: string) {
  if (/(cable|cables|wire|wires|mm|awg|cat\s?6|cat\s?5|speaker cable)/i.test(q)) return true;
  // Approximate: any token close to cable/wire
  return tokens(q).some((w) => {
    const c = closestCanonical(w);
    return c === "cable" || c === "cables" || c === "wire" || c === "wires";
  });
}

function sizeHint(q: string) {
  return q.match(/(\d+(?:\.\d+)?\s*mm|\d+\s*awg|cat\s?\d)/i)?.[0]?.replace(/\s+/g, "") ?? null;
}

function cableProducts() {
  return catalogueProducts.filter((p) => p.category === "Cables");
}

function detailBlock(p: CatalogueProduct) {
  const features = p.features?.length ? `\n• ${p.features.join("\n• ")}` : "";
  return [`${p.title} (${p.category})`, p.description, `Price: ${formatInr(p.price)}${features}`].join("\n");
}

function withGreeting(body: string) {
  return `${greeting()}! ${body}`;
}

function exploreCablesReply(lead: string): ChatReply {
  const list = cableProducts().slice(0, 6);
  return {
    text: withGreeting(lead),
    links: [...list.map(productLink), categoryLink()],
  };
}

function isGreetingOnly(q: string) {
  return /^(hi|hii|hello|hey|namaste|good\s*(morning|afternoon|evening)|gm|gn)[\s!.?]*$/i.test(q);
}

/** Match catalogue text only — no invented specs. */
export function replyFromCatalogue(message: string): ChatReply | null {
  const q = normalize(message);
  if (q.length < 2 || isGreetingOnly(q)) return null;

  const availabilityAsk = isAvailabilityAsk(q);
  const cables = cableProducts();
  const hint = sizeHint(q);

  // Broad: "cables?" / "do we have cables" (no size / CAT) → yes + explore links
  if (wantsCables(q) && !hint && (availabilityAsk || /^(cables?|wires?)\??$/.test(q))) {
    return exploreCablesReply(
      `Yes, we have cables listed in our catalogue (${cables.length} items).\n\nHere are some you can explore:`
    );
  }

  let ranked = catalogueProducts
    .map((p) => ({ p, score: scoreProduct(q, p) }))
    .filter((r) => r.score >= 3)
    .sort((a, b) => b.score - a.score);

  // Specific size / CAT must appear in the product text — otherwise it's a no.
  if (hint) {
    const needle = hint.toLowerCase();
    const sized = ranked.filter((r) => blobOf(r.p).includes(needle) || blobOf(r.p).includes(needle.replace(/mm$/, " mm")));
    if (!sized.length) {
      return exploreCablesReply(
        `Sorry — we don’t currently list “${hint}” as a specific cable in the catalogue.\n\nYou can still explore our other cables here:`
      );
    }
    ranked = sized;
  }

  if (!ranked.length) {
    if (availabilityAsk || wantsCables(q)) {
      return exploreCablesReply(
        `Sorry — I couldn’t find that exact item in our listed catalogue.\n\nYou can explore related products here:`
      );
    }
    return null;
  }

  // Strong single match
  if (ranked[0].score >= 6 || ranked.length === 1) {
    const p = ranked[0].p;
    const head = availabilityAsk
      ? `Yes — we have this listed in our catalogue.`
      : `Here’s what we have listed:`;
    return {
      text: withGreeting(
        `${head}\n\n${detailBlock(p)}\n\nFor stock / project confirmation: ${contact.phoneDisplay} or ${contact.emailSales}.`
      ),
      links: [productLink(p), categoryLink()],
    };
  }

  // Several matches
  return {
    text: withGreeting(
      availabilityAsk ? `Yes — related products are listed. Closest matches:` : `I found a few matching products:`
    ),
    links: [...ranked.slice(0, 5).map((r) => productLink(r.p)), categoryLink()],
  };
}

export function replyTo(message: string): ChatReply {
  const fromCatalogue = replyFromCatalogue(message);
  if (fromCatalogue) return fromCatalogue;

  const q = normalize(message);

  if (isGreetingOnly(q) || /(hello|hi|hey|namaste|good morning|good afternoon|good evening)/i.test(q)) {
    return {
      text: `${greeting()}! I’m VALUECON’s product assistant. Ask things like “do we have cables?”, “is CAT6 available?”, or a model name like NF5162 — I’ll answer yes/no from our catalogue and share explore links.`,
      links: [categoryLink()],
    };
  }

  if (/(lpcb|certif|approval|iso|en54)/i.test(q)) {
    return {
      text: withGreeting(
        "VALUECON products carry key approvals including LPCB, EN54, CE, FSAI, STQC, RDSO and ISO 9001:2015."
      ),
      links: [{ label: "Open LPCB page", href: "/lpcb" }],
    };
  }

  if (/(contact|phone|call|email|whatsapp)/i.test(q)) {
    return {
      text: withGreeting(
        `You can reach us at ${contact.phoneDisplay}, ${contact.emailSales}. Office: ${contact.address}.`
      ),
    };
  }

  return {
    text: withGreeting(
      `I answer from our listed catalogue only. Try “do we have cables?”, “is fire survival cable available?”, or “NF5162”.\nSales: ${contact.phoneDisplay} / ${contact.emailSales}.`
    ),
    links: [categoryLink()],
  };
}
