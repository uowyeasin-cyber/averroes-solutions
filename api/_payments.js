import crypto from "node:crypto";
import { config } from "./_lib.js";

export function paymentData(order, details) {
  if (details === undefined && !order.paymentRecord) return {};
  const secret = config().paymentSecret;
  if (!secret) throw new Error("Payment storage requires an admin secret.");
  const key = crypto.createHash("sha256").update("av-payments:" + secret).digest();
  if (details === undefined) {
    const [iv, tag, encrypted] = order.paymentRecord.split(".").map((part) => Buffer.from(part, "base64url"));
    const cipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
    cipher.setAAD(Buffer.from(order.id));
    cipher.setAuthTag(tag);
    return JSON.parse(Buffer.concat([cipher.update(encrypted), cipher.final()]));
  }
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  cipher.setAAD(Buffer.from(order.id));
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(details)), cipher.final()]);
  return [iv, cipher.getAuthTag(), encrypted].map((part) => part.toString("base64url")).join(".");
}

export function paymentView(order) {
  const { paymentRecord, ...fields } = order;
  return { ...fields, ...paymentData(order) };
}

// Transfer destinations are configured on the server, away from public site settings.
export function transferAccounts() {
  try {
    return JSON.parse(process.env.INVOICE_TRANSFER_ACCOUNTS || "{}");
  } catch {
    return {};
  }
}
