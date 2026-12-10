import nodemailer from "nodemailer";

export function isSmtpConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

let transport;
function getTransport() {
  if (!transport) {
    const port = Number(process.env.SMTP_PORT || 587);
    transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }
  return transport;
}

/**
 * Email a sign-in code. Without SMTP settings it only works outside production:
 * the code is printed in the API console and returned to the page (channel "dev").
 */
export async function sendEmailOtp(email, code) {
  if (!isSmtpConfigured()) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Email sign-in is not configured on the server");
    }
    console.log(`[otp:dev] email ${email} -> ${code}`);
    return { channel: "dev" };
  }

  const minutes = Number(process.env.OTP_TTL_MINUTES || 10);
  const from = process.env.SMTP_FROM || `VALUECON <${process.env.SMTP_USER}>`;
  await getTransport().sendMail({
    from,
    to: email,
    subject: `${code} is your VALUECON sign-in code`,
    text: `Your VALUECON sign-in code is ${code}. It is valid for ${minutes} minutes. If you didn't request it, ignore this email.`,
    html: `<div style="font-family:Arial,sans-serif;max-width:420px;margin:auto;padding:24px;border:1px solid #e8d9c8;border-radius:12px">
      <h2 style="margin:0 0 8px;color:#8f5c38">VALUECON</h2>
      <p style="margin:0 0 16px;color:#333">Use this code to sign in:</p>
      <p style="font-size:32px;letter-spacing:6px;font-weight:700;margin:0 0 16px;color:#1a100a">${code}</p>
      <p style="margin:0;color:#777;font-size:13px">Valid for ${minutes} minutes. If you didn't request it, you can ignore this email.</p>
    </div>`,
  });
  return { channel: "smtp" };
}

/** Send order confirmation email after successful payment; falls back to console log when SMTP is unset. */
export async function sendOrderConfirmation(email, order) {
  if (!email) return { channel: "none" };
  const totalTxt = order.total ? `₹${Number(order.total).toLocaleString("en-IN")}` : "Price on request";
  if (!isSmtpConfigured()) {
    console.log(`[order:mail:dev] to=${email} orderId=${order.orderId} total=${totalTxt}`);
    return { channel: "dev" };
  }

  const from = process.env.SMTP_FROM || `VALUECON <${process.env.SMTP_USER}>`;
  const addr = order.address
    ? `${order.address.name}, ${order.address.line1}, ${order.address.city}, ${order.address.state} - ${order.address.pincode} (${order.address.phone})`
    : "";
  await getTransport().sendMail({
    from,
    to: email,
    subject: `Order Confirmed — ${order.orderId} | VALUECON`,
    text: `Thank you for your order!\n\nOrder ID: ${order.orderId}\nPayment ID: ${order.paymentId || "-"}\nTotal Paid: ${totalTxt}\n${addr ? `Delivery Address: ${addr}\n` : ""}\nWe will notify you once your order ships.`,
    html: `<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:24px;border:1px solid #e8d9c8;border-radius:12px">
      <h2 style="margin:0 0 8px;color:#8f5c38">VALUECON — Order Confirmed</h2>
      <p style="margin:0 0 12px;color:#333">Your order <strong>${order.orderId}</strong> has been placed and paid.</p>
      <p style="margin:0 0 6px;color:#333"><strong>Total Paid:</strong> ${totalTxt}</p>
      ${order.paymentId ? `<p style="margin:0 0 6px;color:#555;font-size:13px"><strong>Payment ID:</strong> ${order.paymentId}</p>` : ""}
      ${addr ? `<p style="margin:12px 0 0;color:#555;font-size:13px"><strong>Delivery Address:</strong><br/>${addr}</p>` : ""}
    </div>`,
  });
  return { channel: "smtp" };
}
