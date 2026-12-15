import { guard, send, readJSON } from "./_lib.js";
import { runAI } from "./_ai.js";

const dbConfig=()=>({url:(process.env.SUPABASE_URL||"").replace(/\/$/, ""),key:process.env.SUPABASE_SECRET_KEY||""});
async function db(path,init={}) {
 const c=dbConfig(); if(!c.url||!c.key) throw Object.assign(new Error("Supabase server configuration is missing."),{status:503});
 const r=await fetch(c.url+"/rest/v1/"+path,{...init,headers:{apikey:c.key,Authorization:"Bearer "+c.key,"Content-Type":"application/json",...(init.headers||{})}});
 const t=await r.text(); if(!r.ok) throw Object.assign(new Error(t.slice(0,500)||"Database request failed"),{status:r.status}); return t?JSON.parse(t):null;
}
const clean=s=>String(s||"").trim().slice(0,120);
const categories={
 "dental clinic":["amenity","dentist"],dentist:["amenity","dentist"],
 restaurant:["amenity","restaurant"],"fast food":["amenity","fast_food"],cafe:["amenity","cafe"],bakery:["shop","bakery"],
 hotel:["tourism","hotel"],"guest house":["tourism","guest_house"],
 "real estate":["office","estate_agent"],"real estate agency":["office","estate_agent"],
 gym:["leisure","fitness_centre"],"sports centre":["leisure","sports_centre"],
 "car repair":["shop","car_repair"],"car dealership":["shop","car"],pharmacy:["amenity","pharmacy"],
 supermarket:["shop","supermarket"],"convenience store":["shop","convenience"],
 "clothing store":["shop","clothes"],"electronics store":["shop","electronics"],"furniture store":["shop","furniture"],
 "beauty salon":["shop","beauty"],hairdresser:["shop","hairdresser"],"barber shop":["shop","hairdresser"],spa:["leisure","spa"],
 "travel agency":["shop","travel_agency"],"law firm":["office","lawyer"],"accounting firm":["office","accountant"],
 "insurance agency":["office","insurance"],bank:["amenity","bank"],atm:["amenity","atm"],
 school:["amenity","school"],college:["amenity","college"],university:["amenity","university"],
 "training centre":["amenity","training"],"language school":["amenity","language_school"],daycare:["amenity","kindergarten"],
 "veterinary clinic":["amenity","veterinary"],"medical clinic":["amenity","clinic"],hospital:["amenity","hospital"],
 optician:["shop","optician"],"coworking space":["office","coworking"],office:["office","company"],
 "event venue":["amenity","events_venue"],florist:["shop","florist"],"hardware store":["shop","hardware"],
 "pet shop":["shop","pet"],laundry:["shop","laundry"],"printing shop":["shop","copyshop"],
 "mobile phone store":["shop","mobile_phone"],"jewellery store":["shop","jewelry"],"shopping mall":["shop","mall"],
 "tourism attraction":["tourism","attraction"]
};
const serviceMap=[
 ["e-commerce","https://averroessolutions.vercel.app/services/ecommerce-website"],
 ["ecommerce","https://averroessolutions.vercel.app/services/ecommerce-website"],
 ["website","https://averroessolutions.vercel.app/services/website-development"],
 ["web development","https://averroessolutions.vercel.app/services/website-development"],
 ["ui/ux","https://averroessolutions.vercel.app/services/ui-ux-design"],
 ["logo","https://averroessolutions.vercel.app/services/logo-design"],
 ["brand","https://averroessolutions.vercel.app/services/logo-design"]
];
function serviceUrl(notes,category){
 const s=(String(notes||"")+" "+String(category||"")).toLowerCase();
 return serviceMap.find(([k])=>s.includes(k))?.[1]||"https://averroessolutions.vercel.app/";
}
async function discover(input) {
 const category=clean(input.category),country=clean(input.country),city=clean(input.city);
 const target=Math.max(1,Math.min(100,Number(input.target_count)||25));
 if(!category||!country||!city) throw Object.assign(new Error("Category, country and city are required for discovery."),{status:400});
 const tag=categories[category.toLowerCase()];
 if(!tag) throw Object.assign(new Error("This category is not mapped to a supported OpenStreetMap business category yet. Job was not run; add a verified source/category mapping first."),{status:422});

 // Keep requests small and bounded: public OSM infrastructure is shared and has no uptime guarantee.
 const timeoutFetch=async(url,options={},ms=3500)=>{
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),ms);
  try{return await fetch(url,{...options,signal:controller.signal});}
  finally{clearTimeout(timer);}
 };
 const geoQ=encodeURIComponent(city+", "+country);
 let geo;
 try{
  geo=await timeoutFetch("https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q="+geoQ,{headers:{"User-Agent":"AverroesSolutionsCRM/1.0 (averroessoft@gmail.com)","Accept-Language":"en"}},3500);
 }catch(e){
  throw Object.assign(new Error(e.name==="AbortError"?"OpenStreetMap geocoding timed out. Wait briefly and retry.":"OpenStreetMap geocoding is temporarily unavailable."),{status:503});
 }
 if(!geo.ok) throw Object.assign(new Error("OpenStreetMap geocoding returned HTTP "+geo.status+". Wait briefly and retry."),{status:503});
 let places;
 try{places=await geo.json();}catch{throw Object.assign(new Error("OpenStreetMap geocoding returned an invalid response."),{status:502});}
 if(!Array.isArray(places)||!places.length) throw Object.assign(new Error("City could not be located. Check the city and country names."),{status:404});
 const lat=Number(places[0].lat),lon=Number(places[0].lon),[key,val]=tag;
 if(!Number.isFinite(lat)||!Number.isFinite(lon))throw Object.assign(new Error("OpenStreetMap returned invalid city coordinates."),{status:502});

 // A smaller radius and result cap reduce overload and make the free shared service more responsive.
 const radius=8000,limit=Math.min(target*2,100);
 const q='[out:json][timeout:8];(node(around:'+radius+','+lat+','+lon+')["'+key+'"="'+val+'"];way(around:'+radius+','+lat+','+lon+')["'+key+'"="'+val+'"];relation(around:'+radius+','+lat+','+lon+')["'+key+'"="'+val+'"];);out center tags '+limit+';';
 const isAsia=/^(malaysia|singapore|thailand|indonesia|brunei|vietnam|philippines|cambodia|laos|myanmar|east timor)$/i.test(country);
 const endpoints=[
  ...(isAsia?["https://ovp.dresel.systems/api-as/interpreter"]:[]),
  "https://overpass-api.de/api/interpreter",
  "https://overpass.private.coffee/api/interpreter"
 ];
 let result=null;
 const attempts=[];
 for(const endpoint of endpoints){
  try{
   const ov=await timeoutFetch(endpoint,{method:"POST",headers:{
    "Content-Type":"application/x-www-form-urlencoded",
    "User-Agent":"AverroesSolutionsCRM/1.0 (averroessoft@gmail.com)",
    "Accept":"application/json"
   },body:"data="+encodeURIComponent(q)},3500);
   const contentType=(ov.headers.get("content-type")||"").toLowerCase();
   const raw=await ov.text();
   if(!ov.ok){
    attempts.push(endpoint.replace("https://","")+": HTTP "+ov.status);
    if(ov.status===429||ov.status>=500||ov.status===408)continue;
    continue;
   }
   if(!contentType.includes("json")||/^\s*</.test(raw)){
    attempts.push(endpoint.replace("https://","")+": non-JSON response ("+(contentType||"unknown content type")+")");
    continue;
   }
   let payload;
   try{payload=JSON.parse(raw);}catch{
    attempts.push(endpoint.replace("https://","")+": malformed JSON");
    continue;
   }
   if(!payload||!Array.isArray(payload.elements)){
    attempts.push(endpoint.replace("https://","")+": unexpected JSON structure");
    continue;
   }
   result=payload;break;
  }catch(e){
   attempts.push(endpoint.replace("https://","")+": "+(e.name==="AbortError"?"timeout":String(e.message||"connection error").slice(0,100)));
  }
 }
 if(!result)throw Object.assign(new Error("Free OpenStreetMap search is temporarily unavailable. Tried: "+attempts.join("; ")+". Please wait 1–2 minutes and retry. No paid provider was used."),{status:503});

 const seen=new Set(),leads=[];
 for(const el of result.elements||[]){
  const t=el.tags||{},name=clean(t.name);if(name.length<2)continue;
  const website=(t.website||t["contact:website"]||"").trim();
  let domain=null;
  try{if(website)domain=new URL(/^https?:\/\//i.test(website)?website:"https://"+website).hostname.toLowerCase().replace(/^www\./,"");}catch{}
  const unique=domain||("osm:"+el.type+":"+el.id);if(seen.has(unique))continue;seen.add(unique);
  const lat2=el.lat??el.center?.lat,lon2=el.lon??el.center?.lon;
  leads.push({business_name:name,website_url:website||null,normalized_domain:domain,category,country,city,
   public_email:t.email||t["contact:email"]||null,public_phone:t.phone||t["contact:phone"]||null,
   whatsapp_url:null,source_urls:["https://www.openstreetmap.org/"+el.type+"/"+el.id],
   research_notes:"Discovered from OpenStreetMap public business listing. Listing details require manual/AI verification. "+(lat2&&lon2?"Coordinates: "+lat2+","+lon2:""),
   verification_status:"unverified",pipeline_stage:"researching",lead_score:0,consent_status:"unknown",outreach_suppressed:false});
  if(leads.length>=target)break;
 }
 const job=(await db("crm_automation_jobs",{method:"POST",headers:{Prefer:"return=representation"},body:JSON.stringify({category,country,city,target_count:target,source:"openstreetmap",status:"running"})}))[0];
 let added=0,duplicates=0;
 const domains=[...new Set(leads.map(x=>x.normalized_domain).filter(Boolean))];
 let existingDomains=[];
 if(domains.length){
  const filter=domains.map(x=>'"'+x.replace(/"/g,'\\"')+'"').join(",");
  const existing=await db("crm_leads?select=normalized_domain&normalized_domain=in.("+encodeURIComponent(filter)+")");
  existingDomains=existing.map(x=>x.normalized_domain);
 }
 const existingSet=new Set(existingDomains);
 const fresh=leads.filter(x=>{
  if(x.normalized_domain&&existingSet.has(x.normalized_domain)){duplicates++;return false;}
  return true;
 });
 if(fresh.length){
  try{
   const inserted=await db("crm_leads",{method:"POST",headers:{Prefer:"return=representation"},body:JSON.stringify(fresh)});
   added=Array.isArray(inserted)?inserted.length:fresh.length;
  }catch(e){
   // Preserve the batch if a concurrent discovery inserted a duplicate domain.
   for(const lead of fresh){
    try{await db("crm_leads",{method:"POST",headers:{Prefer:"return=minimal"},body:JSON.stringify(lead)});added++;}
    catch(err){if(/duplicate|unique/i.test(err.message)){duplicates++;}else throw err;}
   }
  }
 }
 await db("crm_automation_jobs?id=eq."+job.id,{method:"PATCH",headers:{Prefer:"return=minimal"},body:JSON.stringify({status:"completed",processed_count:leads.length,discovered_count:added,updated_at:new Date().toISOString()})});
 return {job_id:job.id,found:leads.length,added,duplicates,target,source:"OpenStreetMap",radius_km:radius/1000,note:"Free OSM data only. Leads are unverified, consent status is unknown, and no outreach was sent."};
}
async function draftMessage(input){
 const lead=await db("crm_leads?id=eq."+encodeURIComponent(input.lead_id)+"&select=*&limit=1");
 if(!lead.length)throw Object.assign(new Error("Lead not found."),{status:404});
 const l=lead[0],url=serviceUrl(l.opportunity_notes,l.category);
 const ai=await runAI("outreach",{business_name:l.business_name,category:l.category||"",country:l.country||"",city:l.city||"",website:l.website_url||"",research_notes:l.research_notes||"",opportunity_notes:l.opportunity_notes||"",service_url:url,language:input.language||"en"});
 const message=String(ai.message||"").slice(0,1800);
 if(!message)throw Object.assign(new Error("AI returned an empty message."),{status:502});
 const row=(await db("crm_message_drafts",{method:"POST",headers:{Prefer:"return=representation"},body:JSON.stringify({lead_id:l.id,channel:input.channel||"email",language:input.language||"en",subject:ai.subject||null,message,service_url:url,status:"draft"})}))[0];
 return {draft:row,note:"Draft only. No message was sent."};
}
export default async function handler(req,res){
 if(!guard(req,res,{write:req.method!=="GET"}))return;
 try{
  if(req.method==="GET"){
   const jobs=await db("crm_automation_jobs?select=*&order=created_at.desc&limit=30");
   const drafts=await db("crm_message_drafts?select=*&order=created_at.desc&limit=30");
   return send(res,200,{jobs,drafts,capabilities:{discovery:"OpenStreetMap supported category/city searches",aiDrafts:Boolean(process.env.GEMINI_API_KEY),sending:"Not configured; no messages are sent"}});
  }
  if(req.method==="POST"){
   const body=await readJSON(req);
   if(body.action==="discover")return send(res,200,await discover(body));
   if(body.action==="draft_message")return send(res,201,await draftMessage(body));
   return send(res,400,{error:"Unknown action."});
  }
  res.setHeader("Allow","GET, POST");return send(res,405,{error:"Method not allowed."});
 }catch(e){return send(res,e.status||500,{error:e.status?e.message:"CRM automation request failed. Check configuration and service availability."});}
}
