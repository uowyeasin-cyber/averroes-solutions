import crypto from "node:crypto";
import { config, store } from "./_lib.js";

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

const destinationId = "admin-payment-destinations";

export async function savedDestinations() {
  const [latest] = await store.list("payment-settings/");
  if (!latest) return {};
  const record = await store.getJSON(latest);
  return paymentData({ id: destinationId, paymentRecord: record.paymentRecord });
}

export async function saveDestinations(input) {
  const clean = (key, max) => String(input[key] ?? "").trim().slice(0, max);
  const bank = { recipient: clean("recipient", 120), number: clean("number", 50), branch: clean("branch", 120), cardLink: clean("cardLink", 1000) };
  if ((bank.recipient || bank.number || bank.branch) && (!bank.recipient || !/^[0-9][0-9 -]{4,48}[0-9]$/.test(bank.number))) {
    throw Object.assign(new Error("Enter the account holder and bank transfer account number."), { status: 400 });
  }
  if (bank.cardLink && !/^https:\/\/[^\s]+$/i.test(bank.cardLink)) throw Object.assign(new Error("Enter an HTTPS payment link."), { status: 400 });
  const paymentRecord = paymentData({ id: destinationId }, bank);
  await store.put(`payment-settings/${Date.now()}-${crypto.randomUUID()}.json`, JSON.stringify({ paymentRecord }), "application/json");
}
