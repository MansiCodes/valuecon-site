const KEY = "valuecon_recent_views";

/** Local recently-viewed product ids (newest first). Works for guests too. */
export function readLocalRecent(): string[] {
  try {
    const raw = localStorage.getItem(KEY);
    const arr = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(arr) ? arr.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export function pushLocalRecent(productId: string): string[] {
  const next = [productId, ...readLocalRecent().filter((id) => id !== productId)].slice(0, 20);
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* quota / private mode */
  }
  return next;
}

export function mergeRecentIds(
  server: { productId: string }[] | undefined,
  local: string[]
): string[] {
  const fromServer = (server || []).map((r) => r.productId);
  const seen = new Set(fromServer);
  const merged = [...fromServer];
  for (const id of local) {
    if (!seen.has(id)) {
      seen.add(id);
      merged.push(id);
    }
  }
  return merged.slice(0, 20);
}
