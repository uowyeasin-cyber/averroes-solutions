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

const banks = [
  ["brac", "BRAC Bank transfer", "BDT"],
  ["rhb", "RHB bank transfer", "MYR"],
  ["maybank", "Maybank bank transfer", "MYR"],
  ["tng", "Touch ’n Go eWallet", "MYR"],
  ["islami", "Islami Bank Bangladesh", "BDT"],
];

export function destinationFields(saved) {
  const fields = { ...saved };
  const accounts = transferAccounts();
  for (const [id, name] of banks) {
    const account = accounts[name] || {};
    fields[id + "Name"] ??= id === "islami" ? saved.recipient : account.recipient;
    fields[id + "Number"] ??= id === "islami" ? saved.number : account.number;
    fields[id + "Info"] ??= id === "islami" ? saved.branch : (account.details || []).join("\n");
    fields[id + "Qr"] ??= ["tng", "rhb", "maybank"].includes(id) ? "/img/payments/" + id + ".svg" : "";
  }
  return fields;
}

export function directory(saved) {
  const fields = destinationFields(saved);
  const entries = Object.fromEntries(banks.map(([id, name, currency]) => [name, {
    group: id === "tng" ? "Wallet" : "Bank transfer", currency,
    recipient: fields[id + "Name"] || "", number: fields[id + "Number"] || "",
    details: (fields[id + "Info"] || "").split("\n").filter(Boolean), qr: fields[id + "Qr"] || ""
  }]));
  entries["bKash Merchant"] = { group: "bKash", number: fields.bkashMerchant || "", currency: "BDT" };
  entries["Credit or debit card"] = { group: "Card", hosted: !!fields.cardLink };
  entries.PayPal = { group: "PayPal", hosted: !!fields.paypalLink };
  return entries;
}

export async function saveDestinations(input) {
  const bank = destinationFields(await savedDestinations());
  for (const [id] of banks) {
    for (const [suffix, limit] of [["Name",120], ["Number",50], ["Info",600], ["Qr",1000]]) {
      const key = id + suffix;
      if (Object.hasOwn(input, key)) bank[key] = String(input[key]).trim().slice(0, limit);
    }
    const qr = bank[id + "Qr"];
    if (qr && !/^https:\/\/[^\s]+$/i.test(qr) && qr !== "/img/payments/" + id + ".svg") throw Object.assign(new Error("Use an HTTPS QR image URL."), {status:400});
  }
  for (const key of ["cardLink","paypalLink","bkashMerchant"]) if (Object.hasOwn(input,key)) bank[key] = String(input[key]).trim().slice(0,1000);
  for (const key of ["cardLink","paypalLink"]) if (bank[key] && !/^https:\/\/[^\s]+$/i.test(bank[key])) throw Object.assign(new Error("Enter an HTTPS checkout link."), {status:400});
  if (bank.bkashMerchant && !/^01\d{9}$/.test(bank.bkashMerchant)) throw Object.assign(new Error("Enter an 11-digit bKash merchant number."), {status:400});
  const paymentRecord = paymentData({ id: destinationId }, bank);
  await store.put(`payment-settings/${Date.now()}-${crypto.randomUUID()}.json`, JSON.stringify({ paymentRecord }), "application/json");
}
