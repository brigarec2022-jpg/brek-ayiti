// Tablo travay Kowòdinasyon an (Kowòdonatè nasyonal ak SE sèlman)
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))
const EST=["Pou fè","Ap fèt","Bloke","Fini"]
const KOL={"Pou fè":"#6b6b6b","Ap fèt":"#1d4e89","Bloke":"#a8141f","Fini":"#2e7d32"}
const fmt=d=>d?new Date(d+"T12:00:00").toLocaleDateString("fr-FR",{day:"numeric",month:"short",year:"numeric"}):""
const jodi=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`}
export function init(box,jeton,sb){
 let rows=[],filt="tout",edit=null,stop=false
 const reta=r=>r.dat_limit&&r.estati!=="Fini"&&r.dat_limit<jodi()
 async function charger(){
  const {data,error}=await sb.rpc("travay_liste",{p_jeton:jeton});if(stop)return
  if(error){box.innerHTML=`<section class="panel"><p class="error">${esc(error.message)}</p></section>`;return}
  rows=data||[];rendre()}
 function form(r){r=r||{};return `<form class="tv-f" data-id="${r.id||""}">
  <label>Travay<input name="titre" required maxlength="200" value="${esc(r.titre)}"></label>
  <div class="tv-g"><label>Estati<select name="estati">${[...EST,"Achive"].map(e=>`<option ${e===(r.estati||"Pou fè")?"selected":""}>${e}</option>`).join("")}</select></label>
  <label>Dat limit<input type="date" name="dat_limit" value="${esc(r.dat_limit||"")}"></label></div>
  <div class="tv-g"><label>Responsab<input name="responsab" maxlength="80" value="${esc(r.responsab)}"></label>
  <label>Domèn<input name="domen" maxlength="60" list="tv-dom" value="${esc(r.domen)}"></label></div>
  <label>Nòt<textarea name="note" maxlength="500" rows="2">${esc(r.note)}</textarea></label>
  <div class="tv-b"><button type="submit">Anrejistre</button><button type="button" class="secondary" data-x>Anile</button></div></form>`}
 function rendre(){
  const n=e=>rows.filter(r=>r.estati===e).length, tot=rows.length, fin=n("Fini"), pct=tot?Math.round(fin*100/tot):0
  const lr=rows.filter(reta).length
  const doms=[...new Set(rows.map(r=>r.domen).filter(Boolean))].sort()
  const parDom=doms.map(d=>{const g=rows.filter(r=>r.domen===d);return [d,g.length,g.filter(r=>r.estati==="Fini").length]})
  const vis=rows.filter(r=>filt==="tout"||(filt==="reta"?reta(r):r.estati===filt))
  box.innerHTML=`<section class="panel tv"><div class="eyebrow">Kowòdinasyon · Konfidansyèl</div><h2>🗂️ Tablo travay</h2>
  <p class="muted">Se sèlman Kowòdonatè nasyonal la ak SE a ki wè tablo sa a.</p>
  <div class="tv-k">${EST.map(e=>`<div style="border-top:4px solid ${KOL[e]}"><b>${n(e)}</b><small>${e}</small></div>`).join("")}<div style="border-top:4px solid #b8892b"><b>${pct}%</b><small>fini</small></div>${lr?`<div style="border-top:4px solid #a8141f"><b>${lr}</b><small>an reta</small></div>`:""}</div>
  <div class="tv-bar"><span style="width:${pct}%"></span></div>
  ${parDom.length?`<details class="tv-d"><summary>Pa domèn</summary><ul>${parDom.map(([d,t,f])=>`<li><span>${esc(d)}</span><span class="tv-mini"><i style="width:${Math.round(f*100/t)}%"></i></span><small>${f}/${t}</small></li>`).join("")}</ul></details>`:""}
  <div class="tv-fl">${[["tout","Tout"],...EST.map(e=>[e,e]),["reta","An reta"]].map(([k,l])=>`<button type="button" class="${filt===k?"":"secondary"}" data-fl="${esc(k)}">${l}</button>`).join("")}</div>
  <button type="button" data-nv>➕ Nouvo travay</button>${edit==="nv"?form():""}
  <datalist id="tv-dom">${doms.map(d=>`<option value="${esc(d)}">`).join("")}</datalist>
  <ul class="tv-l">${vis.length?vis.map(r=>edit===r.id?`<li>${form(r)}</li>`:`<li class="${r.estati==="Fini"?"fini":""} ${reta(r)?"reta":""}">
   <select data-st="${r.id}" aria-label="Estati" style="border-color:${KOL[r.estati]};color:${KOL[r.estati]}">${EST.map(e=>`<option ${e===r.estati?"selected":""}>${e}</option>`).join("")}</select>
   <div class="tv-t"><b>${esc(r.titre)}</b><small>${[r.dat_limit?(reta(r)?"⚠️ ":"📅 ")+fmt(r.dat_limit):"",r.responsab?"👤 "+esc(r.responsab):"",r.domen?"🏷️ "+esc(r.domen):""].filter(Boolean).join(" · ")}</small>${r.note?`<p>${esc(r.note)}</p>`:""}</div>
   <button type="button" class="secondary" data-ed="${r.id}" aria-label="Modifye">✏️</button></li>`).join(""):`<li class="muted">Pa gen travay nan kategori sa a.</li>`}</ul></section>`
  box.querySelectorAll("[data-fl]").forEach(b=>b.onclick=()=>{filt=b.dataset.fl;rendre()})
  box.querySelector("[data-nv]").onclick=()=>{edit="nv";rendre();box.querySelector(".tv-f input").focus()}
  box.querySelectorAll("[data-ed]").forEach(b=>b.onclick=()=>{edit=+b.dataset.ed;rendre()})
  box.querySelectorAll("[data-st]").forEach(s=>s.onchange=async()=>{const r=rows.find(x=>x.id==s.dataset.st);s.disabled=true
   const {error}=await sb.rpc("travay_maj",{p_jeton:jeton,p_id:r.id,p_val:{...r,estati:s.value}});if(error){alertE(error);return}charger()})
  box.querySelectorAll(".tv-f").forEach(f=>{f.querySelector("[data-x]").onclick=()=>{edit=null;rendre()}
   f.onsubmit=async e=>{e.preventDefault();const b=f.querySelector("[type=submit]");b.disabled=true
    const v=Object.fromEntries(new FormData(f));const {error}=await sb.rpc("travay_maj",{p_jeton:jeton,p_id:f.dataset.id?+f.dataset.id:null,p_val:v})
    b.disabled=false;if(error){alertE(error);return}edit=null;charger()}})}
 function alertE(e){const p=document.createElement("p");p.className="error";p.textContent=e.message;box.querySelector(".tv")?.prepend(p)}
 box.innerHTML=`<section class="panel"><p class="muted">…</p></section>`;charger()
 return {stop(){stop=true}}
}
