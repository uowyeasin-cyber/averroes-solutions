// Orders, custom quote requests, client reviews and "notify me" sign-ups from the site.
// POST (public): saves one order, returns its number. Nothing is charged; the owner sends the invoice.
// GET ?id=&email= (public): one order, only when the number and checkout email match (receipt and tracking).
// GET (owner): every order, newest first. PATCH (owner) { id, status }: marks an order new / contacted / paid / done / cancelled.
import crypto from "node:crypto";
import { guard, query, readJSON, send, store, settings, siteData } from "./_lib.js";
import { findOrder, publicView, limited } from "./_orders.js";

import { paymentData, paymentView, directory, destinationFields, savedDestinations, saveDestinations } from "./_payments.js";

const STATUS = ["new", "contacted", "paid", "done", "cancelled"];
const clip = (v, n) => String(v ?? "").trim().slice(0, n);

async function activateEasyLife(req, res) {
  if (limited(req, 12, 10 * 60e3)) return send(res, 429, { error: "Please wait before trying again." });
  try {
    const { id, email } = await readJSON(req, 2000);
    if (!/^AV-[A-F0-9]{6}$/i.test(id || "") || !/^\S+@\S+\.\S+$/.test(email || "")) {
      return send(res, 400, { error: "Enter your order number and checkout email." });
    }
    const order = await findOrder(id, email);
    const expires = Date.parse(order?.paidAt || order?.updated) + 365 * 86400e3;
    if (order?.kind !== "order" || order.product !== "Easy Life" || order.plan !== "Easy Life Premium" ||
        !["paid", "done"].includes(order.status) || !(expires > Date.now())) {
      return send(res, 403, { error: "No active paid Easy Life Premium pass matched those details." });
    }
    return send(res, 200, { expires });
  } catch {
    return send(res, 503, { error: "Activation is temporarily unavailable. Please try again." });
  }
}

async function orderFile(id) {
  if (!/^(AV|QT|WL|RV)-[0-9A-F]{6}$/.test(id || "")) return null;
  return (await store.list("orders/")).find((item) => item.pathname.includes(`-${id}-`));
}

export default async function handler(req, res) {
  try {
    if (req.method === "GET" && query(req).get("a") === "payment-options") {
      const site = (await settings()).content;
      const catalog = await siteData(site);
      const entries = directory(await savedDestinations());
      const options = catalog.paymentOptions(site.data).filter(o => o.enabled).map(o => ({...o, ...(Object.hasOwn(entries,o.name) ? entries[o.name] : {group:"Other methods"})}));
      return send(res,200,{options});
    }
    if (query(req).get("a") === "destinations") {
      if (!["GET","PUT"].includes(req.method)) return send(res, 405, { error: "GET or PUT only." });
      if (!guard(req, res, { write: req.method === "PUT" })) return;
      if (req.method === "PUT") {
        await saveDestinations(await readJSON(req, 20000));
        return send(res, 200, { ok: true });
      }
      return send(res, 200, { destinations: destinationFields(await savedDestinations()) });
    }
    if (req.method === "POST") {
      if (query(req).get("a") === "easy-life") return activateEasyLife(req, res);
      const b = await readJSON(req, 20_000);
      if (query(req).get("a") === "payment-reference") {
        if (limited(req, 12, 10 * 60e3)) return send(res, 429, { error: "Please wait before trying again." });
        const order = await findOrder(b.id, b.email);
        if (!["checkout","order"].includes(order?.kind) || order.status !== "contacted") return send(res, 404, { error: "No payable invoice found." });
        const payment = paymentData(order);
        if (!payment.invoice) return send(res, 409, { error: "The invoice has not been issued yet." });
        const reference = clip(b.reference, 81);
        if (!/^[A-Za-z0-9][A-Za-z0-9 ./_-]{3,79}$/.test(reference)) return send(res, 400, { error: "Enter the transaction reference from your provider." });
        if (payment.reference) return send(res, payment.reference === reference ? 200 : 409, { error: "A reference is already on file. Contact us to correct it." });
        const item = await orderFile(order.id);
        if (!item) return send(res, 404, { error: "Order not found." });
        await store.put(item.pathname, JSON.stringify({ ...order, paymentRecord: paymentData(order, { ...payment, reference }) }), "application/json", { overwrite: true });
        return send(res, 200, { ok: true });
      }
      if (b.website) return send(res, 200, { id: "AV-OK" }); // bots fill the hidden field
      const kind = ["waitlist", "quote", "review"].includes(b.kind) ? b.kind : "order";
      const o = {
        kind, product: clip(b.product, 120), plan: clip(b.plan, 80), price: clip(b.price, 40),
        name: clip(b.name, 120), email: clip(b.email, 160), phone: clip(b.phone, 40), business: clip(b.business, 160),
        country: clip(b.country, 60), domain: clip(b.domain, 160), notes: clip(b.notes, 2000), pay: clip(b.pay, 80),
        budget: clip(b.budget, 60), service: clip(b.service, 160), role: clip(b.role, 80),
        rating: Math.min(5, Math.max(1, parseInt(b.rating, 10) || 5)),
      };
      if (kind === "order") {
        const S = (await settings()).content, D = await siteData(S);
        const service = b.serviceSlug ? D.serviceOffer(D,b.serviceSlug) : null;
        if (b.serviceSlug) {
          const choice = Number.isInteger(b.planIndex) && service?.plans[b.planIndex];
          if (!choice || choice.t !== o.plan || (choice.price || "") !== o.price || service.n !== o.product)
            return send(res,400,{error:"This service plan changed. Please reopen the service and choose a current plan."});
          o.service = service.serviceSlug;
          o.planIndex = b.planIndex;
        }
        const product = service || D.productList(D,S.data).find(p=>p.n===o.product && p.status!=="soon");
        const freeApp = product?.freeApp && o.plan==="Free app";
        const plan = service ? service.plans[o.planIndex] : product?.plans.find(p=>p.t===o.plan);
        if(!product || (!freeApp && !plan && (product.freeApp || product.plans.length || o.plan!=="Standard"))) return send(res,400,{error:"Choose an available plan."});
        o.productId=product.slug;
        o.price=freeApp ? "Free" : plan?.price || product.price || "";
        o.freePlan=freeApp || /^(?:free|(?:USD|BDT|MYR|RM|\$)?\s*0(?:\.00)?)$/i.test(o.price.trim());
        if(o.freePlan) o.pay="";
        else {
          const methods=directory(await savedDestinations());
          const method=Object.hasOwn(methods,o.pay) && methods[o.pay];
          if(!D.paymentOptions(S.data).some(v=>v.enabled && v.name===o.pay) || !(method?.number || method?.qr || method?.hosted)) return send(res,400,{error:"Select an available payment method."});
          o.kind="checkout";
        }
      }
      if (!o.product || !o.name || !/^\S+@\S+\.\S+$/.test(o.email)) return send(res, 400, { error: "Please add your name and a valid email." });
      if (kind === "order" && o.phone.replace(/\D/g, "").length < 7) return send(res, 400, { error: "Please add a phone or WhatsApp number." });
      const id = ({ order: "AV-", quote: "QT-", waitlist: "WL-", review: "RV-" })[kind] + crypto.randomBytes(3).toString("hex").toUpperCase();
      const at = new Date().toISOString();
      if(kind==="order" && b.address) o.paymentRecord=paymentData({id},{address:clip(b.address,300)});
      // The long random part keeps the file address unguessable (the store is public).
      await store.put(`orders/${at.replace(/[:.]/g, "-")}-${id}-${crypto.randomBytes(16).toString("hex")}.json`, JSON.stringify({ id, at, status: "new", ...o }), "application/json");
      return send(res, 200, { id });
    }
    if (req.method === "GET") {
      const q = query(req);
      if (q.get("id")) {
        if (limited(req, 20, 10 * 60e3)) return send(res, 429, { error: "Too many tries. Please wait a few minutes." });
        const o = await findOrder(q.get("id"), q.get("email"));
        return o ? send(res, 200, { order: { ...publicView(o), ...paymentData(o) } }) : send(res, 404, { error: "We could not find that order. Check the order number and the email you used at checkout." });
      }
      if (!guard(req, res)) return;
      const items = (await store.list("orders/")).slice(0, 300);
      const orders = (await Promise.all(items.map((i) => store.getJSON(i).then((o) => paymentView(o)).catch(() => null)))).filter(Boolean);
      const transferCurrencies = Object.fromEntries(Object.entries(directory(await savedDestinations())).filter(([,a])=>a.currency).map(([name, account]) => [name, account.currency]));
      transferCurrencies["Islami Bank Bangladesh"] = "BDT";
      return send(res, 200, { orders, transferCurrencies });
    }
    if (req.method === "PATCH") {
      if (!guard(req, res, { write: true })) return;
      const b = await readJSON(req, 5_000);
      if (!b.invoice && !STATUS.includes(b.status)) return send(res, 400, { error: "Unknown status." });
      const item = await orderFile(b.id);
      if (!item) return send(res, 404, { error: "No such order." });
      const o = await store.getJSON(item);
      const updated = new Date().toISOString();
      if (b.invoice) {
        const old = paymentData(o);
        if (!["checkout","order"].includes(o.kind) || o.freePlan || !["new", "contacted"].includes(o.status) || old.reference) return send(res, 409, { error: "This invoice can no longer be edited." });
        const { amount, currency, method, instructions, link, qr } = b.invoice;
        const site = (await settings(true)).content;
        const catalog = await siteData(site);
        const methods = catalog.paymentOptions(site.data).map((option) => option.name);
        if (old.invoice) methods.push(old.invoice.method);
        const saved = await savedDestinations();
        const entries = directory(saved);
        const entry = Object.hasOwn(entries,method) ? entries[method] : null;
        const account = entry?.number ? entry : null;
        const checkoutLink = link || (method === "PayPal" ? saved.paypalLink : method === "Credit or debit card" ? saved.cardLink : "");
        if ((method === "PayPal" || method === "Credit or debit card") && !checkoutLink) return send(res,400,{error:"Add a hosted checkout link for this invoice."});
        const qrImage = qr || (entry?.qr?.startsWith("/img/payments/") ? "https://averroessolutions.vercel.app" + entry.qr : entry?.qr);
        if (account && account.currency !== currency) return send(res, 400, { error: `This account accepts ${account.currency}. Enter the confirmed amount in that currency.` });
        const transferInstructions = account ? [account.recipient ? `Recipient: ${account.recipient}` : method, `Account number: ${account.number}`, ...(account.details || []), `Use ${o.id} as the transfer reference if your bank allows it.`].join("\n") : "";
        const invoice = { issuedAt: old.invoice?.issuedAt || updated, amount: Number(amount), currency, method, instructions: account ? "" : clip(instructions, 1200), transferInstructions, note: account ? clip(instructions, 1200) : "", link: clip(checkoutLink, 1000), qr: /b[\s-]*kash/i.test(method) ? "" : clip(qrImage, 1000) };
        const validUrl = (value) => !value || /^https:\/\/[^\s]+$/i.test(value);
        if (!/^\d{1,8}(?:\.\d{1,2})?$/.test(String(amount)) || !(invoice.amount > 0) ||
            !["USD", "MYR", "BDT"].includes(currency) || !methods.includes(method) || !validUrl(invoice.link) || !validUrl(invoice.qr) ||
            !(invoice.transferInstructions || invoice.instructions || invoice.link || invoice.qr)) return send(res, 400, { error: "Enter a valid invoice amount, method and payment instructions or HTTPS link." });
        const record = paymentData(o, { ...old, invoice });
        await store.put(item.pathname, JSON.stringify({ ...o, status: "contacted", updated, paymentRecord: record }), "application/json", { overwrite: true });
        return send(res, 200, { ok: true });
      }
      if(o.kind==="checkout"){
        if(b.status!=="cancelled" && !(b.status==="paid" && b.verified===true && o.status==="contacted" && paymentData(o).invoice)) return send(res,409,{error:"Verify funds against the invoice before placing this order."});
        if(b.status==="paid") o.kind="order";
      }
      const paidAt = o.paidAt || (b.status === "paid" ? updated : undefined);
      await store.put(item.pathname, JSON.stringify({ ...o, status: b.status, updated, paidAt }), "application/json", { overwrite: true });
      return send(res, 200, { ok: true });
    }
    send(res, 405, { error: "GET, POST or PATCH only." });
  } catch (e) {
    send(res, e.status || 500, { error: e.status ? e.message : "Could not save. Please try again." });
  }
}
