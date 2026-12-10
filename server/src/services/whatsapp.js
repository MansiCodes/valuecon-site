import { isAisensyConfigured, sendAisensyOtp } from "./aisensy.js";

/** Send WhatsApp OTP. Prefer AiSensy (same as Centralisation/P&L), then Twilio, else dev log. */
export async function sendWhatsAppOtp(phone, code) {
  const toDigits = String(phone || "").replace(/\D/g, "");

  if (isAisensyConfigured()) {
    const sent = await sendAisensyOtp(phone, code);
    if (!sent.ok) throw new Error(sent.message || "AiSensy OTP failed");
    return { channel: "aisensy" };
  }

  const to = phone.startsWith("whatsapp:") ? phone : `whatsapp:+${toDigits}`;
  const body = `VALUECON login code: ${code}. Valid for 10 minutes. Do not share.`;

  if (process.env.OTP_DEV_MODE === "true" || !process.env.TWILIO_ACCOUNT_SID) {
    console.log(`[otp:dev] WhatsApp ${to} → ${code}`);
    return { channel: "dev", preview: code };
  }

  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_WHATSAPP_FROM;
  if (!sid || !token || !from) {
    throw new Error("Twilio WhatsApp env vars missing");
  }

  const auth = Buffer.from(`${sid}:${token}`).toString("base64");
  const form = new URLSearchParams({ To: to, From: from, Body: body });
  const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: form,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Twilio failed: ${res.status} ${text}`);
  }
  return { channel: "twilio" };
}
