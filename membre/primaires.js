// Primaires internes de BREK-AYITI : un membre validé = une voix. Vote secret, reçu vérifiable.
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))
const POSTE={president:"Prezidan",senateur:"Senatè",depute:"Depite",cartel:"Katèl minisipal"}
const ST={preparation:["⚙️","Preparasyon"],candidatures:["📝","Kandidati louvri"],vote:["🗳️","Vòt louvri"],clos:["🔒","Vòt fèmen"],publie:["📢","Rezilta pibliye"]}
const fdt=d=>d?new Date(d).toLocaleString("fr-FR",{timeZone:"America/Port-au-Prince",day:"numeric",month:"long",hour:"2-digit",minute:"2-digit"}):""
const bars=(r,tot)=>{const sum=r.reduce((a,x)=>a+x.voix,0)||1;return`<ol class="pr-res">${r.map((x,i)=>`<li class="${i===0&&x.voix>0?"win":""}"><div><b>${esc(x.nom)}</b><span>${x.voix} vwa · ${Math.round(x.voix*100/sum)} %</span></div><i style="width:${x.voix*100/sum}%"></i></li>`).join("")}</ol>`}
export function init(box,jeton,sb){
 let mes=[],adm=null,geo=[],stop=false,armed=null
 async function charger(){const [a,b]=await Promise.all([sb.rpc("prim_mes_scrutins",{p_jeton:jeton}),sb.rpc("prim_admin_liste",{p_jeton:jeton})]);if(stop)return
  if(a.error&&b.error){box.innerHTML=`<section class="panel pr"><h2>🗳️ Primè BREK</h2><p class="error">Primè yo pa disponib: ${esc(a.error.message)}</p></section>`;return}mes=a.data||[];adm=b.error?null:(b.data||[])
  if(adm&&!geo.length){const g=await sb.rpc("prim_geo");geo=g.data||[]}rendre()}
 function carte(s){const [ic,lab]=ST[s.statut]||["",s.statut]
  let corps=""
  if(s.statut==="candidatures"){corps=s.ma_candidature?`<div class="fm-res"><b>📝 Kandidati w la ${s.ma_candidature==="approuve"?"apwouve ✓":s.ma_candidature==="rejete"?"pa aksepte":"ap tann apwobasyon CN"}</b></div>`
   :s.eligible?`<details class="anc-add"><summary>🙋 Poze kandidati m</summary><form data-cand="${s.id}"><textarea name="p" rows="5" maxlength="1500" placeholder="Prezante w an kèk liy: kiyès ou ye, sa w fè pou BREK, sa w vle fè nan pòs sa a." required></textarea><button>Voye kandidati m</button><p class="error" data-err></p></form><p class="muted">Kowòdinasyon nasyonal la ap verifye kondisyon CEP yo ak kritè BREK yo anvan l mete non w sou bilten an.</p></details>`:""
   if(s.fin_candidatures)corps+=`<p class="muted">Dènye jou pou kandidati: ${fdt(s.fin_candidatures)}</p>`}
  else if(s.statut==="vote"){if(s.a_vote)corps=`<div class="fm-res ok"><b>✓ Ou vote deja nan eleksyon sa a.</b><span>Mèsi! Vòt ou sekrè.</span></div>`
   else if(s.eligible)corps=`<form class="pr-vote" data-vote="${s.id}"><p><b>Chwazi yon sèl kandida:</b></p>${(s.candidats||[]).map(c=>`<label class="pr-c"><input type="radio" name="c" value="${c.id}" required><div><b>${esc(c.nom)}</b>${c.presentation?`<small>${esc(c.presentation)}</small>`:""}</div></label>`).join("")}
    <button>🗳️ Vote</button><p class="error" data-err></p><div data-recu></div></form>${s.fermeture?`<p class="muted">Vòt la fèmen: ${fdt(s.fermeture)}</p>`:""}`}
  else if(s.statut==="clos")corps=`<p class="muted">Vòt la fèmen. Kowòdinasyon nasyonal la ap pibliye rezilta yo.</p>`
  else if(s.statut==="publie"&&s.resultats)corps=`${bars(s.resultats)}<p class="muted">${s.participation?.votants||0} manm vote.</p>`
  return`<li class="pr-s"><div class="pr-h"><span class="pr-b s-${s.statut}">${ic} ${lab}</span><b>${esc(s.titre)}</b><small>${POSTE[s.poste]||s.poste}${s.territoire_label?" · "+esc(s.territoire_label):""}</small></div>${corps}</li>`}
 function admin(){const deps=[...new Set(geo.map(g=>g.departement))],circs=[...new Map(geo.map(g=>[g.circ,g.circ_label+" ("+g.departement+")"])).entries()],coms=[...new Set(geo.map(g=>g.commune))].sort()
  return`<section class="panel ak-adm pr-adm"><h2>🗳️ Jesyon primè yo</h2><p class="muted">Kowòdonatè nasyonal la ak Sekretè egzekitif la sèlman. Rezilta yo parèt sèlman lè vòt la fèmen. Lè vòt la louvri, lis kandida yo fiks e pèsonn pa ka tounen dèyè.</p>
  <details class="anc-add"><summary>➕ Kreye yon primè</summary><form data-new class="pr-new">
   <label>Pòs<select name="poste"><option value="president">Prezidan</option><option value="senateur">Senatè (depatman)</option><option value="depute">Depite (sikonskripsyon)</option><option value="cartel">Katèl minisipal (komin)</option></select></label>
   <label data-t="senateur" hidden>Depatman<select name="dep">${deps.map(d=>`<option>${esc(d)}</option>`).join("")}</select></label>
   <label data-t="depute" hidden>Sikonskripsyon<select name="circ">${circs.map(([k,l])=>`<option value="${esc(k)}">${esc(l)}</option>`).join("")}</select></label>
   <label data-t="cartel" hidden>Komin<select name="com">${coms.map(c=>`<option>${esc(c)}</option>`).join("")}</select></label>
   <label>Dènye jou pou kandidati (si w vle)<input type="datetime-local" name="fc"></label>
   <label>Vòt la louvri (si w vle)<input type="datetime-local" name="ov"></label><label>Vòt la fèmen (si w vle)<input type="datetime-local" name="fe"></label>
   <button>Kreye</button><p class="error" data-err></p></form></details>
  <ul class="pr-l">${adm.map(s=>{const [ic,lab]=ST[s.statut],next={preparation:["candidatures","📝 Louvri kandidati yo"],candidatures:["vote","🗳️ Louvri vòt la"],vote:["clos","🔒 Fèmen vòt la"],clos:["publie","📢 Pibliye rezilta yo"]}[s.statut]
   return`<li class="pr-s"><div class="pr-h"><span class="pr-b s-${s.statut}">${ic} ${lab}</span><b>${esc(s.titre)}</b><small>${POSTE[s.poste]}${s.territoire_label?" · "+esc(s.territoire_label):""} · ${s.votants}/${s.electeurs} elektè vote${s.electeurs?` (${Math.round(s.votants*100/s.electeurs)} %)`:""}</small></div>
   <h4>Kandida yo</h4>${(s.candidats||[]).length?`<ul class="pr-cl">${s.candidats.map(c=>`<li class="c-${c.statut}"><div><b>${esc(c.nom)}</b><small>${esc(c.fonction||"Manm")}${c.commune?" · "+esc(c.commune):""} · ${{depose:"ap tann",approuve:"apwouve",rejete:"rejte",retire:"retire"}[c.statut]}</small>${c.presentation?`<small class="pr-p">${esc(c.presentation)}</small>`:""}</div>
    ${["preparation","candidatures"].includes(s.statut)?`<div class="actions">${c.statut!=="approuve"?`<button type="button" data-ok="${c.id}">✓ Apwouve</button>`:""}${c.statut!=="rejete"?`<button type="button" class="secondary" data-ko="${c.id}">Rejte</button>`:""}</div>`:""}</li>`).join("")}</ul>`:`<p class="muted">Pa gen kandida ankò.</p>`}
   ${s.resultats?`<h4>Rezilta</h4>${bars(s.resultats)}`:""}
   ${next?`<div class="actions"><button type="button" data-ph="${s.id}" data-to="${next[0]}">${next[1]}</button></div>`:""}<p class="error" data-perr="${s.id}"></p></li>`}).join("")}</ul></section>`}
 function rendre(){if(stop)return
  box.innerHTML=`<section class="panel pr"><div class="eyebrow">Demokrasi entèn BREK-AYITI</div><h2>🗳️ Primè BREK</h2>
  <p>Se manm BREK yo ki chwazi kandida mouvman an pou eleksyon yo. <b>Yon manm valide, yon vwa.</b> Vòt ou sekrè: pèsonn pa ka wè pou kiyès ou vote, menm pa Kowòdinasyon nasyonal la. Apre w fin vote, w ap resevwa yon <b>kòd resi</b> pou w verifye vòt ou a te konte.</p>
  ${mes.length?`<ul class="pr-l">${mes.map(carte).join("")}</ul>`:`<p class="muted">Pa gen primè ouvè pou ou kounye a.</p>`}
  <details class="anc-add"><summary>🔎 Verifye resi vòt mwen</summary><form data-ver><input name="c" placeholder="BV-XXXXXXXXXXXX" required><button>Verifye</button><p data-vout></p></form></details></section>${adm?admin():""}`
  box.querySelectorAll("[data-cand]").forEach(f=>f.onsubmit=async e=>{e.preventDefault();const {error}=await sb.rpc("prim_candidater",{p_jeton:jeton,p_scrutin:+f.dataset.cand,p_presentation:f.p.value});if(error){f.querySelector("[data-err]").textContent=error.message;return}charger()})
  box.querySelectorAll("[data-vote]").forEach(f=>f.onsubmit=async e=>{e.preventDefault();const b=f.querySelector("button"),v=f.querySelector("input[name=c]:checked");if(!v)return
   const nom=v.closest("label").querySelector("b").textContent
   if(armed!==f.dataset.vote+":"+v.value){armed=f.dataset.vote+":"+v.value;b.textContent=`✅ Konfime vòt mwen pou ${nom}`;b.classList.add("pr-conf");return}
   b.disabled=true;const {data,error}=await sb.rpc("prim_voter",{p_jeton:jeton,p_scrutin:+f.dataset.vote,p_cand:+v.value});armed=null
   if(error){b.disabled=false;b.textContent="🗳️ Vote";f.querySelector("[data-err]").textContent=error.message;return}
   f.querySelectorAll("label,button,p").forEach(x=>x.remove())
   f.querySelector("[data-recu]").innerHTML=`<div class="pr-recu"><b>✓ Vòt ou anrejistre.</b><span>Men kòd resi w la. <b>Kopye l oswa ekri l kounye a</b>, paske li p ap parèt ankò:</span><code>${esc(data)}</code><button type="button" class="secondary" data-cp="${esc(data)}">Kopye</button><small>Resi a montre sèlman ke vòt ou konte. Li pa montre pou kiyès ou vote, pou pèsonn pa ka fòse w ni achte vòt ou.</small></div>`
   f.querySelector("[data-cp]").onclick=async ev=>{try{await navigator.clipboard.writeText(ev.target.dataset.cp);ev.target.textContent="Kopye ✓"}catch{}}})
  box.querySelector("[data-ver]").onsubmit=async e=>{e.preventDefault();const o=box.querySelector("[data-vout]");const {data,error}=await sb.rpc("prim_verifier",{p_code:e.target.c.value})
   o.innerHTML=error?`<span class="error">${esc(error.message)}</span>`:data?.compte?`✅ Vòt sa a nan ijn nan e li konte: <b>${esc(data.scrutin)}</b>`:`❌ Nou pa jwenn resi sa a. Verifye kòd la.`}
  const nf=box.querySelector("[data-new]");if(nf){const sync=()=>nf.querySelectorAll("[data-t]").forEach(l=>l.hidden=l.dataset.t!==nf.poste.value);nf.poste.onchange=sync;sync()
   nf.onsubmit=async e=>{e.preventDefault();const p=nf.poste.value,iso=v=>v?new Date(v).toISOString():null
    const ter=p==="senateur"?nf.dep.value:p==="depute"?nf.circ.value:p==="cartel"?nf.com.value:"",lab=p==="senateur"?"Depatman "+nf.dep.value:p==="depute"?nf.circ.selectedOptions[0].text:p==="cartel"?"Komin "+nf.com.value:"Tout peyi a ak dyaspora a"
    const titre=`Primè BREK — ${POSTE[p]}${p==="president"?"":" · "+lab.replace(/^Depatman |^Komin /,"")}`
    const {error}=await sb.rpc("prim_creer",{p_jeton:jeton,p_titre:titre,p_poste:p,p_territoire:ter,p_label:lab,p_fin_cand:iso(nf.fc.value),p_ouverture:iso(nf.ov.value),p_fermeture:iso(nf.fe.value)})
    if(error){nf.querySelector("[data-err]").textContent=error.message;return}charger()}}
  box.querySelectorAll("[data-ph]").forEach(b=>b.onclick=async()=>{const k=b.dataset.ph+":"+b.dataset.to
   if(armed!==k){armed=k;b.textContent="⚠️ Klike ankò pou konfime";b.classList.add("pr-conf");return}
   armed=null;b.disabled=true;const {error}=await sb.rpc("prim_phase",{p_jeton:jeton,p_scrutin:+b.dataset.ph,p_statut:b.dataset.to});if(error){box.querySelector(`[data-perr="${b.dataset.ph}"]`).textContent=error.message;b.disabled=false;return}charger()})
  const cs=async(id,st)=>{await sb.rpc("prim_candidat_statut",{p_jeton:jeton,p_cand:+id,p_statut:st,p_motif:null});charger()}
  box.querySelectorAll("[data-ok]").forEach(b=>b.onclick=()=>{b.disabled=true;cs(b.dataset.ok,"approuve")})
  box.querySelectorAll("[data-ko]").forEach(b=>b.onclick=()=>{b.disabled=true;cs(b.dataset.ko,"rejete")})}
 charger();return{stop(){stop=true}}}
