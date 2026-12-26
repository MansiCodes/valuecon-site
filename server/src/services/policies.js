import { slugify } from "./text.js";

const CONTENT_MAX = 50_000;

export const publicPolicy = (p) => ({
  slug: p.slug,
  title: p.title,
  summary: p.summary || "",
  content: p.content || "",
  published: p.published !== false,
  position: p.position || 0,
  updatedAt: p.updatedAt,
});

/** Validate an admin policy edit. The slug comes from the URL, or from the title for new policies. */
export function sanitizePolicy(rawSlug, body = {}) {
  const title = String(body.title || "").trim().slice(0, 120);
  if (!title) return { error: "Title is required" };
  const slug = slugify(rawSlug || title);
  if (!slug) return { error: "Invalid policy URL" };
  const content = String(body.content || "").replace(/\r\n/g, "\n").trim();
  if (content.length > CONTENT_MAX) return { error: "Policy text is too long" };
  return {
    doc: {
      slug,
      title,
      summary: String(body.summary || "").trim().slice(0, 300),
      content,
      published: body.published !== false,
      position: Math.max(0, Math.min(999, Math.floor(Number(body.position) || 0))),
    },
  };
}
