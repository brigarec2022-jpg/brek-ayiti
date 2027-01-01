// BREK-Akademi : formation payante des membres. Le contenu des cours vient du serveur, seulement après paiement confirmé.
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))
const T={fr:{eye:"Formation des membres",titre:"BREK-Akademi",intro:"Des cours courts et pratiques pour devenir plus fort avec le numérique : intelligence artificielle, cybersécurité, vérification de l'information, le téléphone comme bureau, communication en ligne. Chaque module se termine par un test ; avec au moins 80 % à chaque module, vous recevez le certificat BREK-Akademi.",
 prix:"Prix : 1 500 gourdes pour tous les modules",ins:"M'inscrire à BREK-Akademi",ref:"Référence de votre paiement (si vous avez déjà payé)",refp:"Ex. numéro de transaction",apres:"Après votre demande, la Coordination nationale vérifie le paiement et confirme votre inscription.",
 att:"Demande envoyée",attp:"Votre inscription attend la confirmation du paiement par la Coordination nationale. Dès qu'elle est confirmée, les cours s'ouvrent ici.",refu:"Inscription non confirmée",modif:"Modifier la référence",env:"Envoyer",
 mod:"Module",fait:"Réussi",afaire:"À faire",echec:"À reprendre",commencer:"Commencer",revoir:"Revoir",reprendre:"Reprendre",retour:"← Retour aux modules",test:"Test",valider:"Valider mes réponses",toutes:"Répondez à toutes les questions.",
 bravo:"Bravo ! Module réussi",rate:"Pas encore : il faut 80 %. Relisez le module et recommencez.",score:"Votre score",prog:"modules réussis sur",cert:"Obtenir mon certificat BREK-Akademi",voir:"Voir et imprimer mon certificat",
 gest:"Inscriptions BREK-Akademi",gestv:"Aucune demande pour l'instant.",conf:"✓ Paiement reçu",refuse:"Refuser",remettre:"Remettre en attente",st:{demande:"En attente",paye:"Payé",refuse:"Refusé"},reussis:"modules réussis",pay:"Comment payer",payv:"Le mode de paiement n'est pas encore activé. La Coordination nationale l'annoncera ici.",payn:"Au nom de",pays:"Après avoir payé, mettez le numéro de transaction ci-dessous.",pgest:"Mode de paiement BREK-Akademi",pakt:"Activer le paiement (visible par les membres)",pmet:"Moyen",pnum:"Numéro ou compte",pnom:"Au nom de",pnote:"Consigne (facultatif)",psave:"Enregistrer",pok:"✓ Enregistré",pinfo:"Visible seulement par les membres connectés à l'Espace membre."},
 ht:{eye:"Fòmasyon manm yo",titre:"BREK-Akademi",intro:"Kou kout e pratik pou w vin pi fò ak teknoloji: entèlijans atifisyèl, sekirite sou entènèt, verifye enfòmasyon, telefòn ou kòm biwo, kominikasyon sou entènèt. Chak modil fini ak yon tès; si w jwenn omwen 80 % nan chak modil, ou resevwa sètifika BREK-Akademi.",
 prix:"Pri: 1 500 goud pou tout modil yo",ins:"Enskri nan BREK-Akademi",ref:"Referans peman w (si w deja peye)",refp:"Egz. nimewo tranzaksyon",apres:"Apre demann ou, Kowòdinasyon nasyonal la ap verifye peman an e l ap konfime enskripsyon w.",
 att:"Demann lan pati",attp:"Enskripsyon w ap tann Kowòdinasyon nasyonal la konfime peman an. Depi li konfime, kou yo ap louvri isit la.",refu:"Enskripsyon an pa konfime",modif:"Chanje referans lan",env:"Voye",
 mod:"Modil",fait:"Pase",afaire:"Pou fè",echec:"Pou refè",commencer:"Kòmanse",revoir:"Revize",reprendre:"Refè",retour:"← Retounen nan modil yo",test:"Tès",valider:"Valide repons mwen",toutes:"Reponn tout kesyon yo.",
 bravo:"Bravo! Ou pase modil la",rate:"Poko: fòk ou jwenn 80 %. Reli modil la epi rekòmanse.",score:"Nòt ou",prog:"modil pase sou",cert:"Jwenn sètifika BREK-Akademi mwen",voir:"Gade e enprime sètifika mwen",
 gest:"Enskripsyon BREK-Akademi",gestv:"Pa gen demann pou kounye a.",conf:"✓ Peman resevwa",refuse:"Refize",remettre:"Remete an atant",st:{demande:"An atant",paye:"Peye",refuse:"Refize"},reussis:"modil pase",pay:"Kijan pou w peye",payv:"Mòd peman an poko aktive. Kowòdinasyon nasyonal la ap anonse l isit la.",payn:"Sou non",pays:"Apre w fin peye, mete nimewo tranzaksyon an anba a.",pgest:"Mòd peman BREK-Akademi",pakt:"Aktive peman an (manm yo ap wè l)",pmet:"Mwayen",pnum:"Nimewo oswa kont",pnom:"Sou non",pnote:"Enstriksyon (si w vle)",psave:"Anrejistre",pok:"✓ Anrejistre",pinfo:"Se sèlman manm ki konekte nan Espas manm nan ki ka wè l."}}
export function init(box,jeton,sb){
 let L=(()=>{try{return localStorage.getItem("brekFormLang")||"ht"}catch{return"ht"}})(),moi=null,cat=[],res={},vue="liste",cur=null,adm=null,pay=null,stop=false
 const t=k=>T[L][k],tx=o=>o?.[L]??o?.fr??""
 async function charger(){
  const [a,b,c,d,e]=await Promise.all([sb.rpc("akademi_moi",{p_jeton:jeton}),sb.rpc("akademi_catalogue"),sb.rpc("formation_moi",{p_jeton:jeton}),sb.rpc("akademi_liste",{p_jeton:jeton}),sb.rpc("akademi_peman",{p_jeton:jeton})])
  if(stop)return;moi=a.data||{statut:"aucun"};cat=b.data||[];res={};(c.data||[]).forEach(r=>res[r.module]=r);adm=d.error?null:(d.data||[]);pay=e.data||{aktif:false,metod:[]};rendre()}
 const etat=id=>res[id]?.ok?"ok":res[id]?"ko":"no"
 const langue=()=>`<div class="fm-lang"><button type="button" data-l="fr" class="${L==="fr"?"":"secondary"}">Français</button><button type="button" data-l="ht" class="${L==="ht"?"":"secondary"}">Ayitien</button></div>`
 const tete=()=>`<div class="eyebrow">${t("eye")}</div><h2>🎓 ${t("titre")}</h2>${langue()}`
 function liste(){const st=moi?.statut||"aucun"
  const cours=`<ol class="fm-mods">${cat.map((m,i)=>{const e=etat(m.module),r=res[m.module];return`<li class="fm-m ${st==="paye"?e:""}"><div><span class="fm-n">${t("mod")} ${i+1}</span><b>${esc(tx(m.titre))}</b><small>${st==="paye"?(e==="ok"?`✓ ${t("fait")} · ${r.score}/${r.total}`:e==="ko"?`${t("echec")} · ${r.score}/${r.total}`:t("afaire")):esc(tx(m.resume))}</small></div>
   ${st==="paye"?`<button type="button" data-m="${esc(m.module)}" class="${e==="ok"?"secondary":""}">${e==="ok"?t("revoir"):e==="ko"?t("reprendre"):t("commencer")}</button>`:"🔒"}</li>`}).join("")}</ol>`
  let haut=""
  if(st==="aucun"||st==="refuse")haut=`${st==="refuse"?`<p class="error">${t("refu")}${moi.note?" : "+esc(moi.note):""}</p>`:""}<p class="ak-prix">${t("prix")}</p>${peman()}
   <form class="ak-ins" data-ins><label>${t("ref")}<input name="ref" maxlength="120" placeholder="${t("refp")}" value="${esc(moi?.reference||"")}"></label><button>${t("ins")}</button><p class="error" data-err></p></form><p class="muted">${t("apres")}</p>`
  else if(st==="demande")haut=`<div class="fm-res"><b>⏳ ${t("att")}</b><span>${t("attp")}</span></div>
   <details class="anc-add"><summary>${t("modif")}</summary><form class="ak-ins" data-ins><input name="ref" maxlength="120" placeholder="${t("refp")}" value="${esc(moi.reference||"")}"><button>${t("env")}</button><p class="error" data-err></p></form></details>`
  else{const n=cat.filter(m=>etat(m.module)==="ok").length,fini=cat.length&&n===cat.length
   haut=`<div class="fm-bar"><i style="width:${cat.length?n/cat.length*100:0}%"></i></div><p class="muted">${n} ${t("prog")} ${cat.length}</p>${fini?`<div class="actions"><button type="button" data-cert>🏅 ${t("cert")}</button></div><div data-certbox></div>`:""}`}
  return`<section class="panel fm ak">${tete()}<p>${t("intro")}</p>${haut}${cours}</section>${adm?gestion():""}`}
 const METOD=["MonCash","NatCash","Kobara","Virement bancaire"]
 function peman(){if(!pay?.aktif||!pay.metod?.length)return`<p class="muted">${t("payv")}</p>`
  return`<div class="fm-res"><b>💳 ${t("pay")}</b>${pay.metod.map(m=>`<span><b>${esc(m.metod)}</b> · ${esc(m.nimewo)}${m.non?` · ${t("payn")} ${esc(m.non)}`:""}</span>`).join("")}${pay.note?`<span>${esc(pay.note)}</span>`:""}<span>${t("pays")}</span></div>`}
 function regl(){const m=[...(pay?.metod||[])];while(m.length<3)m.push({metod:"",nimewo:"",non:""})
  return`<section class="panel ak-adm"><h2>💳 ${t("pgest")}</h2><p class="muted">${t("pinfo")}</p><form data-pay>
   <label><input type="checkbox" name="aktif" ${pay?.aktif?"checked":""}> ${t("pakt")}</label>
   ${m.map((x,i)=>`<fieldset><select name="m${i}"><option value="">${t("pmet")}…</option>${METOD.map(o=>`<option ${x.metod===o?"selected":""}>${o}</option>`).join("")}</select>
   <input name="n${i}" maxlength="40" placeholder="${t("pnum")}" value="${esc(x.nimewo)}"><input name="o${i}" maxlength="80" placeholder="${t("pnom")}" value="${esc(x.non)}"></fieldset>`).join("")}
   <label>${t("pnote")}<input name="note" maxlength="300" value="${esc(pay?.note||"")}"></label>
   <button>${t("psave")}</button><p class="error" data-perr></p></form></section>`}
 function gestion(){return`${regl()}<section class="panel ak-adm"><h2>🧾 ${t("gest")}</h2>${adm.length?`<ul class="anc-l">${adm.map(r=>`<li class="anc-i s-${r.statut==="paye"?"oui":r.statut==="refuse"?"non":"contacte"}"><div class="anc-h"><div><b>${esc(r.nom)}</b><small>${esc(r.fonction||"")}</small>
  <small>${t("st")[r.statut]} · ${r.montant} HTG${r.reference?" · réf. "+esc(r.reference):""} · ${new Date(r.demande_at).toLocaleDateString("fr-FR")}${r.statut==="paye"?` · ${r.reussis}/5 ${t("reussis")}`:""}</small></div>
  <div class="actions">${r.statut!=="paye"?`<button type="button" data-ok="${esc(r.membre_id)}">${t("conf")}</button>`:""}${r.statut==="demande"?`<button type="button" class="secondary" data-ko="${esc(r.membre_id)}">${t("refuse")}</button>`:""}${r.statut!=="demande"?`<button type="button" class="secondary" data-att="${esc(r.membre_id)}">${t("remettre")}</button>`:""}</div></div></li>`).join("")}</ul>`:`<p class="muted">${t("gestv")}</p>`}</section>`}
 function module(m){const i=cat.findIndex(c=>c.module===m.module)+1
  return`<section class="panel fm ak"><button type="button" class="secondary" data-back>${t("retour")}</button>${langue()}
   <div class="eyebrow">BREK-Akademi · ${t("mod")} ${i}</div><h2>${esc(tx(m.titre))}</h2>
   ${m.sections.map(s=>`<h3>${esc(tx(s.h))}</h3><p>${esc(tx(s.p))}</p>`).join("")}
   <form class="fm-quiz" data-q><h3>📝 ${t("test")}</h3>${m.quiz.map((q,k)=>`<fieldset><legend>${k+1}. ${esc(tx(q.q))}</legend>${q.o.map((o,j)=>`<label><input type="radio" name="q${k}" value="${j}"> ${esc(tx(o))}</label>`).join("")}</fieldset>`).join("")}
   <p class="error" data-err></p><button type="submit">${t("valider")}</button><div data-out></div></form></section>`}
 async function ouvrir(id){const {data,error}=await sb.rpc("akademi_module",{p_jeton:jeton,p_module:id})
  if(error){box.querySelector("[data-err]")?.replaceChildren(document.createTextNode(error.message));return}
  cur=data;vue="mod";rendre();box.scrollIntoView({behavior:"smooth"})}
 function rendre(){if(stop)return;box.innerHTML=vue==="mod"&&cur?module(cur):liste()
  box.querySelectorAll("[data-l]").forEach(b=>b.onclick=()=>{L=b.dataset.l;try{localStorage.setItem("brekFormLang",L)}catch{}rendre()})
  box.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>ouvrir(b.dataset.m))
  box.querySelector("[data-back]")?.addEventListener("click",()=>{vue="liste";rendre();box.scrollIntoView({behavior:"smooth"})})
  box.querySelectorAll("[data-ins]").forEach(f=>f.onsubmit=async e=>{e.preventDefault();const b=f.querySelector("button");b.disabled=true
   const {error}=await sb.rpc("akademi_demander",{p_jeton:jeton,p_reference:f.ref.value});b.disabled=false
   if(error){f.querySelector("[data-err]").textContent=error.message;return}charger()})
  const q=box.querySelector("[data-q]");if(q)q.onsubmit=async e=>{e.preventDefault();const n=cur.quiz.length,rep=[]
   for(let k=0;k<n;k++){const v=q.querySelector(`input[name=q${k}]:checked`);if(!v){q.querySelector("[data-err]").textContent=t("toutes");return}rep.push(+v.value)}
   q.querySelector("[data-err]").textContent="";const bt=q.querySelector("button[type=submit]");bt.disabled=true
   const {data,error}=await sb.rpc("formation_soumettre",{p_jeton:jeton,p_module:cur.module,p_rep:rep});bt.disabled=false
   const out=q.querySelector("[data-out]");if(error){out.innerHTML=`<p class="error">${esc(error.message)}</p>`;return}
   out.innerHTML=`<div class="fm-res ${data.ok?"ok":"ko"}"><b>${data.ok?"🎉 "+t("bravo"):t("rate")}</b><span>${t("score")} : ${data.score}/${data.total}</span></div>`
   const r=await sb.rpc("formation_moi",{p_jeton:jeton});res={};(r.data||[]).forEach(x=>res[x.module]=x)}
  const cb=box.querySelector("[data-cert]");if(cb)cb.onclick=async()=>{cb.disabled=true;const {data,error}=await sb.rpc("formation_attestation",{p_jeton:jeton,p_parcours:"akademi"});cb.disabled=false
   const z=box.querySelector("[data-certbox]");if(error){z.innerHTML=`<p class="error">${esc(error.message)}</p>`;return}
   z.innerHTML=`<div class="fm-res ok"><b>🏅 BREK-Akademi · ${esc(data.code)}</b><a class="button" href="/membre/formation/certificat.html?c=${encodeURIComponent(data.code)}${L==="ht"?"&l=ht":""}" target="_blank" rel="noopener">${t("voir")}</a></div>`}
  const pf=box.querySelector("[data-pay]");if(pf)pf.onsubmit=async e=>{e.preventDefault();const b=pf.querySelector("button");b.disabled=true
   const metod=[0,1,2].map(i=>({metod:pf["m"+i].value,nimewo:pf["n"+i].value.trim(),non:pf["o"+i].value.trim()})).filter(x=>x.metod&&x.nimewo)
   const {error}=await sb.rpc("akademi_peman_maj",{p_jeton:jeton,p_valeur:{aktif:pf.aktif.checked,metod,note:pf.note.value.trim()}});b.disabled=false
   const z=pf.querySelector("[data-perr]");if(error){z.textContent=error.message;return}z.className="muted";z.textContent=t("pok");charger()}
  const act=async(id,st)=>{const {error}=await sb.rpc("akademi_confirmer",{p_jeton:jeton,p_membre:id,p_statut:st,p_note:null});if(!error)charger()}
  box.querySelectorAll("[data-ok]").forEach(b=>b.onclick=()=>{b.disabled=true;act(b.dataset.ok,"paye")})
  box.querySelectorAll("[data-ko]").forEach(b=>b.onclick=()=>{b.disabled=true;act(b.dataset.ko,"refuse")})
  box.querySelectorAll("[data-att]").forEach(b=>b.onclick=()=>{b.disabled=true;act(b.dataset.att,"demande")})}
 box.innerHTML=`<section class="panel"><p class="muted">…</p></section>`;charger()
 return{stop(){stop=true}}}
