import { guard, send, readJSON } from "./_lib.js";

const table = "crm_leads";
const allowed = new Set([
  "business_name","website_url","category","country","city","public_email","public_phone",
  "whatsapp_url","linkedin_url","facebook_url","instagram_url","tiktok_url","youtube_url","x_url",
  "source_urls","research_notes","opportunity_notes","verification_status","pipeline_stage",
  "lead_score","consent_status","outreach_suppressed"
]);
const stages = new Set(["new","researching","qualified","outreach_eligible","contacted","replied","interested","meeting","proposal","won","lost","not_interested"]);
const verification = new Set(["verified","unverified","needs_review"]);
const consent = new Set(["unknown","opted_in","legitimate_interest_reviewed","not_permitted","opted_out"]);

function config() {
  const url = (process.env.SUPABASE_URL || "").replace(/\/$/, "");
  const key = process.env.SUPABASE_SECRET_KEY || "";
  return url && key ? { url, key } : null;
}
function domainOf(value) {
  try {
    const u = new URL(/^https?:\/\//i.test(value) ? value : "https://" + value);
    return u.hostname.toLowerCase().replace(/^www\./, "");
  } catch { return null; }
}
function clean(input, partial = false) {
  const out = {};
  for (const [k,v] of Object.entries(input || {})) {
    if (!allowed.has(k)) continue;
    if (typeof v === "string") out[k] = v.trim().slice(0, k === "research_notes" || k === "opportunity_notes" ? 12000 : 2000);
    else if (k === "source_urls" && Array.isArray(v)) out[k] = v.filter(x => typeof x === "string").slice(0,20).map(x=>x.trim().slice(0,1000));
    else if (k === "lead_score" && Number.isFinite(Number(v))) out[k] = Math.max(0,Math.min(100,Math.round(Number(v))));
    else if (k === "outreach_suppressed") out[k] = Boolean(v);
  }
  if (!partial || "business_name" in out) {
    if (!out.business_name || out.business_name.length < 2) throw Object.assign(new Error("Business name is required."),{status:400});
  }
  if (out.pipeline_stage && !stages.has(out.pipeline_stage)) throw Object.assign(new Error("Invalid pipeline stage."),{status:400});
  if (out.verification_status && !verification.has(out.verification_status)) throw Object.assign(new Error("Invalid verification status."),{status:400});
  if (out.consent_status && !consent.has(out.consent_status)) throw Object.assign(new Error("Invalid consent status."),{status:400});
  if (out.website_url) {
    const d = domainOf(out.website_url);
    if (!d) throw Object.assign(new Error("Website URL is invalid."),{status:400});
    out.website_url = /^https?:\/\//i.test(out.website_url) ? out.website_url : "https://" + out.website_url;
    out.normalized_domain = d;
  }
  return out;
}
async function db(path, init = {}) {
  const c = config();
  if (!c) throw Object.assign(new Error("Supabase server configuration is missing."),{status:503});
  const r = await fetch(c.url + "/rest/v1/" + path, {
    ...init,
    headers: {
      apikey: c.key,
      Authorization: "Bearer " + c.key,
      "Content-Type": "application/json",
      ...(init.headers || {})
    }
  });
  const body = await r.text();
  if (!r.ok) {
    let msg = body;
    try { msg = JSON.parse(body).message || JSON.parse(body).hint || body; } catch {}
    throw Object.assign(new Error(msg || "Database request failed."),{status:r.status});
  }
  return body ? JSON.parse(body) : null;
}
function filters(req) {
  const u = new URL(req.url,"http://local").searchParams;
  const p = new URLSearchParams({select:"*",order:"created_at.desc",limit:String(Math.min(100,Math.max(1,Number(u.get("limit"))||50))),offset:String(Math.max(0,Number(u.get("offset"))||0))});
  if (u.get("stage")) p.set("pipeline_stage","eq."+u.get("stage"));
  if (u.get("country")) p.set("country","ilike.*"+u.get("country").replace(/[,*()]/g,"")+"*");
  if (u.get("q")) {
    const q=u.get("q").replace(/[,*()]/g,"").slice(0,100);
    p.set("or", "(business_name.ilike.*"+q+"*,website_url.ilike.*"+q+"*,public_email.ilike.*"+q+"*,city.ilike.*"+q+"*)");
  }
  return p.toString();
}
export default async function handler(req,res) {
  if (!guard(req,res,{write:req.method !== "GET"})) return;
  try {
    if (req.method === "GET") {
      const rows = await db(table+"?"+filters(req));
      return send(res,200,{leads:rows||[]});
    }
    if (req.method === "POST") {
      const data = clean(await readJSON(req));
      data.normalized_domain ||= null;
      const rows = await db(table,{method:"POST",headers:{Prefer:"return=representation"},body:JSON.stringify(data)});
      const lead=rows?.[0];
      if (lead) await db("crm_activity",{method:"POST",headers:{Prefer:"return=minimal"},body:JSON.stringify({lead_id:lead.id,event_type:"lead_created",description:"Lead added to CRM"})});
      return send(res,201,{lead});
    }
    if (req.method === "PATCH") {
      const body=await readJSON(req);
      if (!body.id) return send(res,400,{error:"Lead id is required."});
      const data=clean(body.data||{},true);
      data.updated_at=new Date().toISOString();
      const rows=await db(table+"?id=eq."+encodeURIComponent(body.id),{method:"PATCH",headers:{Prefer:"return=representation"},body:JSON.stringify(data)});
      return send(res,200,{lead:rows?.[0]||null});
    }
    if (req.method === "DELETE") {
      const body=await readJSON(req);
      if (!body.id) return send(res,400,{error:"Lead id is required."});
      await db(table+"?id=eq."+encodeURIComponent(body.id),{method:"DELETE",headers:{Prefer:"return=minimal"}});
      return send(res,200,{ok:true});
    }
    res.setHeader("Allow","GET, POST, PATCH, DELETE");
    return send(res,405,{error:"Method not allowed."});
  } catch(e) {
    const status=e.status || 500;
    return send(res,status,{error:status>=500 && status!==503 ? "CRM request failed. Check the database schema and server configuration." : e.message});
  }
}
