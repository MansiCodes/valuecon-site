export const slugify = (v) =>
  String(v || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);

/** Accepts an array or newline-separated string; returns trimmed, non-empty items. */
export const cleanList = (v, max) =>
  (Array.isArray(v) ? v : String(v || "").split("\n"))
    .map((s) => String(s).trim())
    .filter(Boolean)
    .slice(0, max);

export function parseUserAgent(ua = "") {
  const device = /ipad|tablet/i.test(ua) ? "tablet" : /mobi|android|iphone/i.test(ua) ? "mobile" : "desktop";
  const browser = /edg\//i.test(ua)
    ? "Edge"
    : /opr\/|opera/i.test(ua)
      ? "Opera"
      : /chrome|crios/i.test(ua)
        ? "Chrome"
        : /firefox|fxios/i.test(ua)
          ? "Firefox"
          : /safari/i.test(ua)
            ? "Safari"
            : "Other";
  return { device, browser };
}
