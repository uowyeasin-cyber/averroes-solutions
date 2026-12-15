(() => {
"use strict";
const $=s=>document.querySelector(s);
const stages=["new","researching","qualified","outreach_eligible","contacted","replied","interested","meeting","proposal","won","lost","not_interested"];
let leads=[], editing=null;
async function api(method="GET",body=null,query=""){
 const r=await fetch("/api/crm/leads"+query,{method,credentials:"same-origin",headers:body?{"Content-Type":"application/json"}:{},body:body?JSON.stringify(body):undefined});
 const j=await r.json().catch(()=>({}));
 if(r.status===401){location.href="/admin/";throw Error("Please sign in to the admin panel first.");}
 if(!r.ok)throw Error(j.error||"Request failed");
 return j;
}
async function automation(action,payload={}){
 const r=await fetch("/api/crm/automation",{method:action==="status"?"GET":"POST",credentials:"same-origin",headers:action==="status"?{}:{"Content-Type":"application/json"},body:action==="status"?undefined:JSON.stringify({action,...payload})});
 const j=await r.json().catch(()=>({}));
 if(r.status===401){location.href="/admin/";throw Error("Please sign in first.");}
 if(!r.ok)throw Error(j.error||"Automation request failed.");
 return j;
}
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function fillDraftLeads(){
 const s=$("#draftLead"),old=s.value;
 s.innerHTML='<option value="">Select a lead</option>'+leads.map(l=>'<option value="'+esc(l.id)+'">'+esc(l.business_name)+' — '+esc(l.city||"")+'</option>').join("");
 if(leads.some(l=>l.id===old))s.value=old;
}
function stats(){
 $("#total").textContent=leads.length;
 $("#qualified").textContent=leads.filter(x=>["qualified","outreach_eligible","interested","meeting","proposal"].includes(x.pipeline_stage)).length;
 $("#eligible").textContent=leads.filter(x=>x.pipeline_stage==="outreach_eligible"&&!x.outreach_suppressed&&["opted_in","legitimate_interest_reviewed"].includes(x.consent_status)).length;
 $("#review").textContent=leads.filter(x=>x.verification_status==="needs_review"||x.consent_status==="unknown").length;
}
function render(){
 stats();$("#count").textContent=leads.length+" lead(s) shown";
 $("#rows").innerHTML=leads.length?leads.map(l=>`<tr><td><b>${esc(l.business_name)}</b><div class="muted">${l.website_url?`<a href="${esc(l.website_url)}" target="_blank" rel="noopener">${esc(l.normalized_domain||l.website_url)}</a>`:"No website"}</div></td><td>${esc([l.city,l.country].filter(Boolean).join(", ")||"—")}</td><td>${esc(l.category||"—")}</td><td><b>${Number(l.lead_score)||0}</b></td><td><span class="pill">${esc(l.verification_status)}</span></td><td><span class="pill">${esc(l.pipeline_stage)}</span></td><td><button class="btn" data-edit="${l.id}">Edit</button> <button class="btn" data-delete="${l.id}">Delete</button></td></tr>`).join(""):'<tr><td colspan="7" class="empty">No leads found. Add your first lead.</td></tr>';
}
async function load(){
 $("#rows").innerHTML='<tr><td colspan="7" class="empty">Loading…</td></tr>';
 try{const p=new URLSearchParams();if($("#search").value.trim())p.set("q",$("#search").value.trim());if($("#country").value.trim())p.set("country",$("#country").value.trim());if($("#stage").value)p.set("stage",$("#stage").value);const j=await api("GET",null,p.toString()?"?"+p:"");leads=j.leads||[];render();fillDraftLeads();}
 catch(e){$("#rows").innerHTML='<tr><td colspan="7" class="empty">'+esc(e.message)+'</td></tr>';}
}
function show(data=null){
 editing=data?.id||null;$("#formPanel").hidden=false;$("#formTitle").textContent=editing?"Edit lead":"Add a lead";$("#formError").textContent="";
 const f=$("#leadForm");f.reset();
 if(data)for(const [k,v] of Object.entries(data)){const el=f.elements[k];if(el)el.value=k==="source_urls"?(v||[]).join("\n"):v??"";}
 $("#formPanel").scrollIntoView({behavior:"smooth",block:"start"});
}
$("#showForm").onclick=()=>show();$("#cancelForm").onclick=()=>{$("#formPanel").hidden=true;editing=null;};
$("#reload").onclick=load;$("#filter").onclick=load;$("#search").addEventListener("keydown",e=>{if(e.key==="Enter")load();});
$("#rows").addEventListener("click",async e=>{
 const edit=e.target.closest("[data-edit]"),del=e.target.closest("[data-delete]");
 if(edit){const l=leads.find(x=>x.id===edit.dataset.edit);show(l);}
 if(del&&confirm("Delete this lead permanently?")){try{await api("DELETE",{id:del.dataset.delete});await load();}catch(err){alert(err.message);}}
});
$("#leadForm").onsubmit=async e=>{
 e.preventDefault();$("#formError").textContent="";
 const fd=new FormData(e.currentTarget),data=Object.fromEntries(fd.entries());
 data.lead_score=Number(data.lead_score)||0;data.source_urls=data.source_urls.split("\n").map(x=>x.trim()).filter(Boolean);
 try{if(editing)await api("PATCH",{id:editing,data});else await api("POST",data);$("#formPanel").hidden=true;editing=null;await load();}
 catch(err){$("#formError").textContent=err.message;}
};
$("#discoveryForm").addEventListener("submit",async e=>{
 e.preventDefault();
 const btn=$("#discoverBtn"),status=$("#discoveryStatus"),fd=new FormData(e.currentTarget);
 const payload=Object.fromEntries(fd.entries());payload.target_count=Number(payload.target_count)||25;
 btn.disabled=true;btn.textContent="Discovering…";status.textContent="Searching public business listings. This may take a moment.";
 try{
  const result=await automation("discover",payload);
  status.textContent="Completed: "+result.added+" new leads added, "+result.duplicates+" duplicates skipped ("+result.found+" listings found).";
  await load();
 }catch(err){status.textContent="Discovery failed: "+err.message;}
 finally{btn.disabled=false;btn.textContent="Start lead discovery";}
});
$("#makeDraft").addEventListener("click",async()=>{
 const btn=$("#makeDraft"),status=$("#draftStatus"),result=$("#draftResult");
 status.textContent="";result.hidden=true;
 const lead_id=$("#draftLead").value;
 if(!lead_id){status.textContent="Select a lead first.";return;}
 btn.disabled=true;btn.textContent="Generating…";
 try{
  const data=await automation("draft_message",{lead_id,language:$("#draftLanguage").value,channel:$("#draftChannel").value});
  const d=data.draft||{};
  result.textContent=(d.subject?"Subject: "+d.subject+"\n\n":"")+d.message+"\n\nService link: "+(d.service_url||"")+"\n\nDraft only — nothing was sent.";
  result.hidden=false;status.textContent="Draft saved successfully.";
 }catch(err){status.textContent="Draft failed: "+err.message;}
 finally{btn.disabled=false;btn.textContent="Generate draft";}
});
load();
})();