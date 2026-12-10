/** Normalize Indian mobile to E.164-ish digits: 91XXXXXXXXXX */
export function normalizePhone(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  if (!digits) return null;
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) return digits;
  if (digits.length === 11 && digits.startsWith("0")) return `91${digits.slice(1)}`;
  if (digits.length >= 10 && digits.length <= 15) return digits;
  return null;
}

export function displayPhone(phone) {
  if (!phone) return "";
  if (phone.startsWith("91") && phone.length === 12) return `+91 ${phone.slice(2)}`;
  return `+${phone}`;
}
