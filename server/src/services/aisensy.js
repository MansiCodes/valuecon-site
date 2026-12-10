const AISENSY_API_URL = "https://backend.aisensy.com/campaign/t1/api/v2";

export function isAisensyConfigured() {
  return Boolean(process.env.AISENSY_API_KEY?.trim() && process.env.AISENSY_OTP_CAMPAIGN?.trim());
}

function destinationDigits(phone) {
  const digits = String(phone || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

function providerError(providerResponse, fallback) {
  if (typeof providerResponse === "object" && providerResponse !== null) {
    const resp = providerResponse;
    if (typeof resp.message === "string" && resp.message.trim()) return resp.message;
    if (typeof resp.error === "string" && resp.error.trim()) return resp.error;
    if (typeof resp.msg === "string" && resp.msg.trim()) return resp.msg;
  }
  return fallback;
}

/** Same AiSensy campaign OTP flow as Centralisation / P&L. */
export async function sendAisensyOtp(phone, code, userName = "VALUECON") {
  const apiKey = process.env.AISENSY_API_KEY?.trim();
  const campaignName = process.env.AISENSY_OTP_CAMPAIGN?.trim();
  if (!apiKey || !campaignName) {
    return { ok: false, message: "AiSensy is not configured (API key or OTP campaign missing)" };
  }

  const destination = destinationDigits(phone);
  if (destination.length < 12) {
    return { ok: false, message: "Invalid WhatsApp destination number" };
  }

  const body = {
    apiKey,
    campaignName,
    destination,
    userName,
    source: process.env.AISENSY_SOURCE || "VALUECON login",
    templateParams: [code],
    // Auth / Copy-code templates need OTP in body + button params
    buttons: [
      {
        type: "button",
        sub_type: "url",
        index: 0,
        parameters: [{ type: "text", text: code }],
      },
    ],
  };

  try {
    const res = await fetch(AISENSY_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    let providerResponse = null;
    const text = await res.text();
    if (text) {
      try {
        providerResponse = JSON.parse(text);
      } catch {
        providerResponse = text;
      }
    }

    if (!res.ok) {
      return {
        ok: false,
        message: providerError(providerResponse, "AiSensy rejected the OTP request"),
        providerResponse,
      };
    }

    const success = providerResponse?.success;
    if (success === false || String(success).toLowerCase() === "false") {
      return {
        ok: false,
        message: providerError(providerResponse, "AiSensy could not send the OTP"),
        providerResponse,
      };
    }

    return { ok: true, channel: "aisensy", providerResponse };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Failed to reach AiSensy API",
    };
  }
}
