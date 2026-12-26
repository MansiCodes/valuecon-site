export const inr = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n || 0);

export const num = (n: number) => (n || 0).toLocaleString("en-IN");

export const dateTime = (d?: string | null) =>
  d
    ? new Date(d).toLocaleString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";

export const shortDate = (d: string) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

export function timeAgo(d?: string | null, now = Date.now()) {
  if (!d) return "—";
  const s = (now - new Date(d).getTime()) / 1000;
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 86400 * 30) return `${Math.floor(s / 86400)}d ago`;
  return shortDate(d);
}

export const percent = (part: number, total: number) => `${Math.round((part / Math.max(1, total)) * 100)}%`;

export function customerLabel(c: { name?: string; email?: string; phone?: string } | null | undefined) {
  if (!c) return "Guest";
  return c.name || c.email || c.phone || "Customer";
}

export const capitalize = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);

export const slugify = (v: string) =>
  v
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);

export const todayStamp = () => new Date().toISOString().slice(0, 10);
