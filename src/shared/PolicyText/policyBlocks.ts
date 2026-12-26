export type PolicyBlock = { type: "h"; text: string } | { type: "p"; text: string } | { type: "ul"; items: string[] };

/**
 * Policies are written as plain text so a non-technical admin can edit them:
 * "## " starts a heading, "- " a bullet, and a blank line separates paragraphs.
 */
export function parsePolicyText(content: string): PolicyBlock[] {
  const blocks: PolicyBlock[] = [];
  let para: string[] = [];
  const flush = () => {
    if (para.length) blocks.push({ type: "p", text: para.join(" ") });
    para = [];
  };

  for (const raw of content.replace(/\r\n?/g, "\n").split("\n")) {
    const line = raw.trim();
    if (!line) {
      flush();
    } else if (line.startsWith("#")) {
      flush();
      const text = line.replace(/^#+\s*/, "");
      if (text) blocks.push({ type: "h", text });
    } else if (/^[-*•]\s+/.test(line)) {
      flush();
      const item = line.replace(/^[-*•]\s+/, "");
      const last = blocks[blocks.length - 1];
      if (last?.type === "ul") last.items.push(item);
      else blocks.push({ type: "ul", items: [item] });
    } else {
      para.push(line);
    }
  }
  flush();
  return blocks;
}
