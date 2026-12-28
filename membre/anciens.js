// Répertoire des anciennes coordinations : le Secrétaire exécutif les recontacte sur WhatsApp.
// Les numéros sont dans Supabase (RPC anciens_*), jamais dans ce fichier.
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))
const ST={a_verifier:["🟠","Pou verifye anvan"],a_contacter:["⚪","Pou kontakte"],contacte:["🟡","Kontakte"],oui:["🟢","Wi, li enterese"],non:["🔴","Non"],sans_reponse:["⚫","Pa reponn"]}
const DEPS=["Artibonite","Centre","Grand'Anse","Nippes","Nord","Nord-Est","Nord-Ouest","Ouest","Sud","Sud-Est","Diaspora"]
const MSG=`Bonjou{NON},
Se Sekretè egzekitif BREK-AYITI k ap ekri w. Ou te fè pati gwoup 15 Kòdinasyon Depatmantal BREK yo. Kounye a mouvman an ap reòganize kowòdinasyon yo pou 2027, e nou bezwen moun ki angaje tankou w.
Èske w toujou enterese sèvi nan kowòdinasyon depatmantal ou a? Reponn WI oswa NON sou mesaj sa a, epi n ap kontakte w pou pwochen etap yo.
Ayiti dabò, Ayiti toujou!
— Sekretè egzekitif, BREK-AYITI · brek-ayiti.pages.dev`
const fmt=t=>t.startsWith("509")&&t.length===11?`+509 ${t.slice(3,5)} ${t.slice(5,7)} ${t.slice(7)}`:t.startsWith("1")&&t.length===11?`+1 (${t.slice(1,4)}) ${t.slice(4,7)}-${t.slice(7)}`:"+"+t
export function init(box,jeton,sb){
 let rows=[],filtre="tous",stop=false
 const msgDe=()=>{try{return localStorage.getItem("brekAncMsg")||MSG}catch{return MSG}}
 async function charger(){const {data,error}=await sb.rpc("anciens_liste",{p_jeton:jeton});if(stop)return
  if(error){box.innerHTML=`<section class="panel"><p class="error">${esc(error.message)}</p></section>`;return}
  rows=data||[];rendre()}
 function lien(r){const n=(r.nom||"").trim();return`https://wa.me/${r.tel}?text=${encodeURIComponent(msgDe().replace("{NON}",n?" "+n:""))}`}
 function rendre(){
  const cnt=k=>rows.filter(r=>r.statut===k).length
  const vis=rows.filter(r=>filtre==="tous"||r.statut===filtre)
  box.innerHTML=`<section class="panel anc"><div class="eyebrow">Sekretè egzekitif · Konfidansyèl</div><h2>📇 Ansyen kowòdinasyon yo</h2>
  <p class="muted">Lis sa a prive: se Sekretè egzekitif la ak Kowòdinasyon nasyonal la sèlman ki wè l. Pa janm pataje nimewo yo nan yon gwoup. Bouton vèt la louvri WhatsApp ak mesaj la deja ekri; se ou ki peye « Voye ».</p>
  <div class="anc-st">${[["tous","Tout",rows.length],...Object.entries(ST).map(([k,[e,l]])=>[k,e+" "+l,cnt(k)])].map(([k,l,c])=>`<button type="button" data-f="${k}" class="${filtre===k?"":"secondary"}">${l} · ${c}</button>`).join("")}</div>
  <ul class="anc-l">${vis.map(r=>`<li class="anc-i s-${r.statut}"><div class="anc-h"><div><b>${esc(r.nom||r.pseudo||"(san non)")}</b>${r.nom&&r.pseudo?` <small>· ${esc(r.pseudo)}</small>`:""}<span class="anc-tel">${esc(fmt(r.tel))}</span>
   <small>${esc(r.departement||"Depatman pa konnen")}${r.note?" · "+esc(r.note):""}</small></div>
   ${r.statut==="a_verifier"?`<span class="anc-blk">🟠 Verifye anvan ou ekri l</span>`:`<a class="button anc-wa" href="${esc(lien(r))}" target="_blank" rel="noopener" data-awa="${r.id}">💬 Ekri sou WhatsApp</a>`}</div>
   <div class="anc-e"><input data-nom="${r.id}" value="${esc(r.nom)}" placeholder="Non" maxlength="80"><select data-dep="${r.id}"><option value="">Depatman…</option>${DEPS.map(d=>`<option ${d===r.departement?"selected":""}>${d}</option>`).join("")}</select>
   <select data-st="${r.id}">${Object.entries(ST).map(([k,[e,l]])=>`<option value="${k}" ${k===r.statut?"selected":""}>${e} ${l}</option>`).join("")}</select>
   <input data-note="${r.id}" value="${esc(r.note)}" placeholder="Nòt" maxlength="400"><button type="button" class="secondary" data-save="${r.id}">Anrejistre</button></div></li>`).join("")||`<li class="muted">Pa gen moun nan kategori sa a.</li>`}</ul>
  <details class="anc-add"><summary>➕ Ajoute yon moun</summary><form data-add><input name="nom" placeholder="Non (si w konnen l)" maxlength="80"><input name="tel" placeholder="Nimewo WhatsApp (+509…)" required><select name="dep"><option value="">Depatman…</option>${DEPS.map(d=>`<option>${d}</option>`).join("")}</select><button>Ajoute</button><p class="error" data-adderr></p></form></details>
  <details class="anc-add"><summary>✏️ Mesaj la</summary><p class="muted">{NON} vle di non moun nan (si nou genyen l).</p><textarea data-msg rows="8">${esc(msgDe())}</textarea><div class="actions"><button type="button" data-msgok>Anrejistre mesaj la</button><button type="button" class="secondary" data-msgreset>Remete mesaj orijinal la</button></div></details></section>`
  box.querySelectorAll("[data-f]").forEach(b=>b.onclick=()=>{filtre=b.dataset.f;rendre()})
  box.querySelectorAll("[data-awa]").forEach(a=>a.addEventListener("click",()=>{const r=rows.find(x=>x.id==a.dataset.awa);if(r&&r.statut==="a_contacter")maj(r,{statut:"contacte"},false)}))
  box.querySelectorAll("[data-save]").forEach(b=>b.onclick=()=>{const id=b.dataset.save,r=rows.find(x=>x.id==id),q=k=>box.querySelector(`[data-${k}="${id}"]`).value
   b.disabled=true;maj(r,{nom:q("nom"),departement:q("dep"),statut:q("st"),note:q("note")},true)})
  box.querySelector("[data-add]").onsubmit=async e=>{e.preventDefault();const f=e.target,er=box.querySelector("[data-adderr]")
   const {error}=await sb.rpc("anciens_ajouter",{p_jeton:jeton,p_nom:f.nom.value,p_tel:f.tel.value,p_departement:f.dep.value,p_source:"Ajout manuel"})
   if(error){er.textContent=error.message;return}charger()}
  box.querySelector("[data-msgok]").onclick=()=>{try{localStorage.setItem("brekAncMsg",box.querySelector("[data-msg]").value)}catch{}rendre()}
  box.querySelector("[data-msgreset]").onclick=()=>{try{localStorage.removeItem("brekAncMsg")}catch{}rendre()}}
 async function maj(r,ch,re){const v={...r,...ch}
  const {error}=await sb.rpc("anciens_maj",{p_jeton:jeton,p_id:r.id,p_nom:v.nom,p_departement:v.departement,p_statut:v.statut,p_note:v.note})
  if(error){const e=box.querySelector(".anc .muted");if(e)e.insertAdjacentHTML("afterend",`<p class="error">${esc(error.message)}</p>`);return}Object.assign(r,ch);if(re)rendre();else setTimeout(rendre,300)}
 charger()
 return{stop(){stop=true}}}
