const BASE = "https://api.sensay.io";

export async function sensayChat(content, userId) {
  const key = process.env.SENSAY_API_KEY;
  const replica = process.env.SENSAY_REPLICA_UUID;
  if (!key || !replica) return null;

  const version = process.env.SENSAY_API_VERSION || "2025-03-25";
  const uid = userId || process.env.SENSAY_USER_ID || "valuecon-web";

  const res = await fetch(`${BASE}/v1/replicas/${replica}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-ORGANIZATION-SECRET": key,
      "X-USER-ID": uid,
      "X-API-Version": version,
    },
    body: JSON.stringify({
      content,
      source: "web",
      skip_chat_history: false,
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Sensay ${res.status}: ${text}`);
  }
  const data = await res.json();
  return data.content || data.message || JSON.stringify(data);
}
