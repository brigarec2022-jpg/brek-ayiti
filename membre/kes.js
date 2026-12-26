// BREK-AYITI · BREK-Solidarite : kès epay ak kredi (36 manm, depo chak semèn, sik 12 mwa).
// Lajan an pa pase nan sit la : manm nan voye l pa MonCash/NatCash/Kobara, li deklare l isit la, 2 responsab valide.
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))
const g=n=>Number(n||0).toLocaleString("fr-FR")+" G"
const FAZ={depo:["Depo sèlman","Mwa 1 ak 2 : kès la ap fòme, pa gen prè ankò."],pre:["Prè ouvè","Ou ka depoze, prete epi ranbouse."],ranbousman:["Ranbousman","Mwa 11 : tout prè yo dwe fin peye. Pa gen nouvo prè."],separasyon:["Separasyon","Mwa 12 : chak manm resevwa depo l plis pati benefis li. Apre sa, yon nouvo sik kòmanse."],fini:["Sik la fini","Kès la ap prepare nouvo sik la."]}
const WOL={manm:"Manm",prezidan:"Prezidan",trezorye:"Trezorye",sekrete:"Sekretè"}
const KAL={depo:"Depo",fon:"Fon sekou",ranbousman:"Ranbousman",pre:"Prè resevwa",separasyon:"Separasyon"}
const ST={an_atant:"⏳ an atant",valide:"✓ valide",rejte:"✗ rejte",demann:"⏳ demann",apwouve:"✓ apwouve, lajan an ap vini",debouse:"💸 an kou",ranbouse:"✓ fin peye"}
const METOD=["MonCash","NatCash","Kobara","Kach bay trezorye a"]
const fdt=d=>d?new Date(d).toLocaleDateString("fr-FR",{day:"numeric",month:"short",year:"numeric"}):""
const REG=`<details class="kes-reg"><summary>📘 Règ BREK-Solidarite yo</summary><ul>
 <li><b>Gwoup :</b> yon kès pou 36 manm nan menm komin.</li>
 <li><b>Depo :</b> chak semèn, 1 a 5 « pa ». 1 pa = 1 000 goud. Ou voye lajan an pa MonCash, NatCash oswa Kobara, epi ou deklare l isit la ak referans tranzaksyon an.</li>
 <li><b>Fon sekou :</b> 25 goud pa mwa pou ka ijans (lanmò, maladi). Se yon don, pa yon prè.</li>
 <li><b>Sik :</b> 12 mwa. Mwa 1-2 depo sèlman · apati mwa 3 prè yo ouvè · mwa 11 tout prè dwe fin peye · mwa 12 separasyon, epi yon nouvo sik.</li>
 <li><b>Prè :</b> jiska 3 fwa sa w depoze, pou 1 a 3 mwa, enterè 3 % pa mwa. Fò w gen 2 garan nan kès la.</li>
 <li><b>Enterè a :</b> 80 % retounen bay manm yo selon kantite pa yo · 10 % pou fonksyonman sistèm nan · 10 % pou BREK.</li>
 <li><b>Kontwòl :</b> chak depo, chak prè ak chak ranbousman dwe valide pa 2 responsab diferan (prezidan, trezorye, sekretè).</li></ul></details>`

export async function membre(box,sb,jeton){
 const rpc=async(n,a={})=>{const {data,error}=await sb.rpc(n,{p_jeton:jeton,...a});if(error)throw error;return data}
 let d;try{d=await rpc("membre_kes")}catch(e){box.innerHTML="";return}
 box.hidden=false
 if(!d){box.innerHTML=`<img class="kes-cov" src="/membre/kes-kouveti.webp?v=2" alt="BREK-Solidarite — Ensemble, plus forts pour un avenir meilleur" loading="lazy"><h2>🤝 BREK-Solidarite</h2><p>Epay ansanm, prete youn lòt ak yon ti enterè pou fè biznis, epi separe benefis lan chak ane.</p>
  <p class="muted">Ou poko nan yon kès. Pale ak responsab ou nan komin ou : se Coordination nationale ki kreye kès yo (36 manm chak).</p>${REG}`;return}
 const k=d.kes,m=d.mwen,[fz,fzt]=FAZ[k.faz]||["",""],resp=["prezidan","trezorye","sekrete"].includes(m.wol)
 const moun=d.manm.filter(x=>x.id!==m.id)
 const aktif=d.pre.find(p=>["demann","apwouve","debouse"].includes(p.statut))
 box.innerHTML=`<details class="kes-cvd"><summary>🖼️ Afich BREK-Solidarite</summary><img class="kes-cov" src="/membre/kes-kouveti.webp?v=2" alt="BREK-Solidarite — Ensemble, plus forts pour un avenir meilleur" loading="lazy"></details><h2>🤝 BREK-Solidarite · ${esc(k.nom)}</h2>
 <p class="muted">${esc(k.komin||"")} · ${k.manm}/${k.max} manm · Ou se <b>${WOL[m.wol]}</b></p>
 <div class="kes-faz"><b>Semèn ${Math.min(52,k.semen)}/52 · ${fz}</b><span>${fzt}</span><i style="--p:${Math.min(100,k.semen/52*100).toFixed(1)}%"></i></div>
 <div class="stat"><div><b>${m.pa}</b>pa mwen</div><div><b>${g(m.depo)}</b>mwen depoze</div><div><b>${g(m.du)}</b>mwen dwe</div><div><b>${g(m.pa_separasyon)}</b>si sik la fini jodi a</div></div>
 <div class="stat"><div><b>${g(k.kach)}</b>nan kès la kounye a</div><div><b>${g(k.pre_ankou)}</b>prè an kou</div><div><b>${g(k.enteret_fet)}</b>enterè ki antre</div></div>
 ${d.garanti.length?`<section class="kes-blok kes-alert"><h3>🤝 Yo mande w garanti</h3>${d.garanti.map(x=>`<div class="kes-row"><span><b>${esc(x.moun)}</b> mande yon prè ${g(x.montan)} pou ${x.mwa} mwa. Si li pa peye, garan yo responsab.</span>
  <span><button data-gar="${x.id}" data-ok="1">Mwen aksepte</button><button class="secondary" data-gar="${x.id}" data-ok="0">Non</button></span></div>`).join("")}</section>`:""}
 ${!["separasyon","fini"].includes(k.faz)?`<form class="kes-blok" id="kdepo"><h3>💵 Deklare yon depo</h3>
  <p class="muted">Voye lajan an anvan (MonCash, NatCash, Kobara…), epi mete referans tranzaksyon an isit la. 1 pa = ${g(k.pa_goud)}.</p>
  <div class="fields"><label class="field">Kantite pa<select name="pa">${[1,2,3,4,5].map(n=>`<option value="${n}">${n} pa · ${g(n*k.pa_goud)}</option>`).join("")}<option value="0">0 pa (fon sekou sèlman)</option></select></label>
  <label class="field">Metòd<select name="metod">${METOD.map(x=>`<option>${x}</option>`).join("")}</select></label>
  <label class="field">Referans tranzaksyon an<input name="ref" required maxlength="80" placeholder="Ex. MC 4589 2210"></label></div>
  <label class="oath"><input type="checkbox" name="fon"><span>Mwen peye fon sekou a tou (${g(k.fon_goud)} pou mwa a)</span></label>
  <p class="error" data-err></p><div class="actions"><button>Deklare depo a</button></div></form>`:""}
 <section class="kes-blok"><h3>🏦 Prè</h3>
  ${d.pre.length?d.pre.map(p=>`<div class="kes-pre"><div><b>${g(p.montan)}</b> pou ${p.mwa} mwa · pou remèt : <b>${g(p.du)}</b>${p.echeyans?` avan ${fdt(p.echeyans)}`:""}<br><small>${ST[p.statut]||p.statut} · garan : ${esc(p.g1)} ${p.g1_ok?"✓":p.g1_ok===false?"✗":"⏳"}, ${esc(p.g2)} ${p.g2_ok?"✓":p.g2_ok===false?"✗":"⏳"}${p.statut==="debouse"?` · deja peye ${g(p.peye)}`:""}</small></div>
   ${p.statut==="debouse"?`<form class="kes-ran" data-pre="${p.id}"><input name="montan" type="number" min="1" required placeholder="Montan" value="${Math.max(0,p.du-p.peye)}"><select name="metod">${METOD.map(x=>`<option>${x}</option>`).join("")}</select><input name="ref" required maxlength="80" placeholder="Referans"><button>Ranbouse</button></form>`:""}</div>`).join(""):`<p class="muted">Ou poko janm prete.</p>`}
  ${k.faz==="pre"&&!aktif&&Math.min(m.max_pre,k.kach)<100?`<p class="muted">Pou w ka prete, fò w gen depo ki valide (ou ka prete jiska 3 fwa sa w depoze).</p>`:""}${k.faz==="pre"&&!aktif&&Math.min(m.max_pre,k.kach)>=100?`<form id="kpre"><div class="fields"><label class="field">Montan (maksimòm ${g(Math.min(m.max_pre,k.kach))})<input name="montan" type="number" min="100" max="${Math.min(m.max_pre,k.kach)}" required></label>
   <label class="field">Dire<select name="mwa"><option value="1">1 mwa · 3 %</option><option value="2">2 mwa · 6 %</option><option value="3">3 mwa · 9 %</option></select></label>
   <label class="field">Garan 1<select name="g1" required><option value="">— chwazi —</option>${moun.map(x=>`<option value="${esc(x.id)}">${esc(x.nom)}</option>`).join("")}</select></label>
   <label class="field">Garan 2<select name="g2" required><option value="">— chwazi —</option>${moun.map(x=>`<option value="${esc(x.id)}">${esc(x.nom)}</option>`).join("")}</select></label></div>
   <p class="muted" data-cal></p><p class="error" data-err></p><div class="actions"><button>Mande prè a</button></div></form>`:k.faz==="depo"?`<p class="muted">Prè yo ap ouvè nan semèn 9.</p>`:""}
 </section>
 ${resp?`<section class="kes-blok kes-resp"><h3>🛡️ Pou responsab yo valide</h3>
  ${(d.valide_mvt||[]).length?d.valide_mvt.map(v=>`<div class="kes-row"><span><b>${esc(v.moun)}</b> · ${KAL[v.kalite]} ${v.pa?v.pa+" pa · ":""}${g(v.montan)} · ${esc(v.metod||"")} <code>${esc(v.referans||"")}</code>${v.deja?" · <small>1/2 deja valide</small>":""}</span>
   <span>${v.mwen_deja?`<small>Ou deja valide, fò yon lòt responsab valide tou</small>`:`<button data-val="mvt" data-id="${v.id}" data-ok="1">Valide</button><button class="secondary" data-val="mvt" data-id="${v.id}" data-ok="0">Rejte</button>`}</span></div>`).join(""):`<p class="muted">Pa gen depo ni ranbousman pou valide.</p>`}
  ${(d.valide_pre||[]).map(p=>`<div class="kes-row"><span><b>${esc(p.moun)}</b> · prè ${g(p.montan)} pou ${p.mwa} mwa · li depoze ${g(p.depo)} · ${p.statut==="apwouve"?"✓ apwouve":p.garanti?"garan yo dakò":"⏳ garan yo poko reponn"}</span>
   <span>${p.statut==="apwouve"?(m.wol==="trezorye"?`<input data-refp="${p.id}" placeholder="Referans voye a" maxlength="80"><button data-val="pre" data-id="${p.id}" data-ok="1">Mwen voye lajan an</button>`:`<small>Trezorye a ap voye lajan an</small>`)
    :p.mwen_deja?`<small>Ou deja apwouve, fò yon lòt responsab apwouve tou</small>`:`<button data-val="pre" data-id="${p.id}" data-ok="1" ${p.garanti?"":"disabled"}>Apwouve</button><button class="secondary" data-val="pre" data-id="${p.id}" data-ok="0">Rejte</button>`}</span></div>`).join("")}
  <p class="error" data-verr></p></section>`:""}
 <details class="kes-blok"><summary><b>📒 Mouvman mwen yo</b></summary>${d.mvt.length?`<table class="rz-table"><thead><tr><th>Dat</th><th>Kalite</th><th>Montan</th><th>Eta</th></tr></thead><tbody>${d.mvt.map(v=>`<tr><td>${fdt(v.created_at)}</td><td>${KAL[v.kalite]}${v.pa?` (${v.pa} pa)`:""}</td><td>${g(v.montan)}</td><td>${ST[v.statut]||v.statut}</td></tr>`).join("")}</tbody></table>`:`<p class="muted">Pa gen mouvman ankò.</p>`}</details>
 <details class="kes-blok"><summary><b>👥 Manm kès la (${d.manm.length})</b></summary><table class="rz-table"><thead><tr><th>Manm</th><th>Wòl</th><th>Pa</th></tr></thead><tbody>${d.manm.map(x=>`<tr><td>${esc(x.nom)}</td><td>${WOL[x.wol]}</td><td>${x.pa}</td></tr>`).join("")}</tbody></table></details>
 ${REG}`
 const reload=()=>membre(box,sb,jeton)
 const fd=box.querySelector("#kdepo");if(fd)fd.onsubmit=async e=>{e.preventDefault();const b=fd.querySelector("button"),er=fd.querySelector("[data-err]");b.disabled=true;er.textContent=""
  try{await rpc("kes_depo",{p_pa:+fd.pa.value,p_fon:fd.fon.checked,p_metod:fd.metod.value,p_referans:fd.ref.value});reload()}catch(x){er.textContent=x.message;b.disabled=false}}
 const fp=box.querySelector("#kpre");if(fp){const cal=fp.querySelector("[data-cal]"),upd=()=>{const a=+fp.montan.value||0,n=+fp.mwa.value;cal.textContent=a?`Ou ap remèt ${g(Math.round(a*(1+0.03*n)))} (${g(Math.round(a*0.03*n))} enterè).`:""};fp.montan.oninput=upd;fp.mwa.onchange=upd
  fp.onsubmit=async e=>{e.preventDefault();const b=fp.querySelector("button"),er=fp.querySelector("[data-err]");b.disabled=true;er.textContent=""
   try{await rpc("kes_pre_demann",{p_montan:+fp.montan.value,p_mwa:+fp.mwa.value,p_g1:fp.g1.value,p_g2:fp.g2.value});reload()}catch(x){er.textContent=x.message;b.disabled=false}}}
 box.querySelectorAll(".kes-ran").forEach(f=>f.onsubmit=async e=>{e.preventDefault();const b=f.querySelector("button");b.disabled=true
  try{await rpc("kes_ranbouse",{p_pre:+f.dataset.pre,p_montan:+f.montan.value,p_metod:f.metod.value,p_referans:f.ref.value});reload()}catch(x){b.disabled=false;b.textContent=x.message}})
 box.querySelectorAll("[data-gar]").forEach(b=>b.onclick=async()=>{b.disabled=true;try{await rpc("kes_garanti",{p_pre:+b.dataset.gar,p_ok:b.dataset.ok==="1"});reload()}catch(x){b.textContent=x.message}})
 box.querySelectorAll("[data-val]").forEach(b=>b.onclick=async()=>{const er=box.querySelector("[data-verr]");b.disabled=true
  const ref=box.querySelector(`[data-refp="${b.dataset.id}"]`)?.value||null
  try{await rpc("kes_valide",{p_kalite:b.dataset.val,p_id:+b.dataset.id,p_ok:b.dataset.ok==="1",p_referans:ref});reload()}catch(x){er.textContent=x.message;b.disabled=false}})
}

export async function admin(box,sb){
 const {data,error}=await sb.rpc("admin_kes")
 if(error){box.innerHTML=`<p class="error">BREK-Solidarite poko aktive nan baz done a (fichye brek-reseau-12.sql). ${esc(error.message)}</p>`;return}
 let mb=[];try{mb=((await sb.rpc("admin_reseau")).data||[]).filter(r=>r.statut==="valide").sort((a,b)=>(a.commune||"").localeCompare(b.commune||""))}catch{}
 const nan=new Set((data||[]).flatMap(k=>k.manm.map(x=>String(x.id))))
 box.innerHTML=`<form class="panel" id="kk"><h2>➕ Kreye yon kès</h2><div class="fields"><label class="field">Non kès la<input name="nom" required placeholder="Ex. Kès Tabarre 1"></label>
  <label class="field">Komin<input name="komin" required></label><label class="field">Dat sik la kòmanse<input name="debut" type="date" value="${new Date().toISOString().slice(0,10)}"></label></div>
  <p class="error" data-err></p><div class="actions"><button>Kreye kès la</button></div></form>
 ${(data||[]).map(k=>`<section class="panel" data-kes="${k.id}"><h2>🤝 ${esc(k.nom)} <small class="muted">· ${esc(k.komin||"")} · semèn ${k.semen} · ${k.manm.length}/36 manm · kès : ${g(k.kach)}</small></h2>
  <table class="rz-table"><tbody>${k.manm.map(x=>`<tr><td>${esc(x.nom||x.id)}</td><td><select data-wol="${esc(x.id)}">${Object.entries(WOL).map(([v,l])=>`<option value="${v}" ${v===x.wol?"selected":""}>${l}</option>`).join("")}<option value="retire">— Retire —</option></select></td></tr>`).join("")}</tbody></table>
  ${k.manm.length<36?`<div class="actions"><select data-add><option value="">+ Ajoute yon manm…</option>${mb.filter(r=>!nan.has(String(r.id))).map(r=>`<option value="${esc(r.id)}">${esc(r.prenom)} ${esc(r.nom)} · ${esc(r.commune||"")}</option>`).join("")}</select></div>`:""}
  <p class="error" data-err></p></section>`).join("")||`<p class="muted">Pa gen kès ankò.</p>`}`
 const f=box.querySelector("#kk");f.onsubmit=async e=>{e.preventDefault();const {error}=await sb.rpc("admin_kes_kreye",{p_nom:f.nom.value,p_komin:f.komin.value,p_debut:f.debut.value||null});if(error)f.querySelector("[data-err]").textContent=error.message;else admin(box,sb)}
 box.querySelectorAll("[data-kes]").forEach(s=>{const kid=+s.dataset.kes,er=s.querySelector("[data-err]")
  const set=async(id,w)=>{const {error}=await sb.rpc("admin_kes_manm",{p_kes:kid,p_membre:String(id),p_wol:w});if(error)er.textContent=error.message;else admin(box,sb)}
  s.querySelectorAll("[data-wol]").forEach(x=>x.onchange=()=>set(x.dataset.wol,x.value))
  const a=s.querySelector("[data-add]");if(a)a.onchange=()=>a.value&&set(a.value,"manm")})
}
