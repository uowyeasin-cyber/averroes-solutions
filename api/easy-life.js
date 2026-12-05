import { readJSON, send } from "./_lib.js";
import { findOrder, limited } from "./_orders.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "POST only." });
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
