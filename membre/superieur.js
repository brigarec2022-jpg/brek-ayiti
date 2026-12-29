// BREK-Akademi Siperyè : formation gratuite des cadres, sur admission par la Coordination nationale.
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))
const T={ht:{eye:"Fòmasyon kad yo · Gratis, sou admisyon",titre:"BREK-Akademi Siperyè",intro:"13 filyè pou fòme kad ki pral dirije Leta a demen: gouvènans, teritwa, administrasyon, palman, eleksyon, jistis, kominikasyon… Fòmasyon an gratis, men se pou manm ki fè gwo efò pou mouvman an sèlman.",
 cond:"Kondisyon pou antre",c1:"Pase 5 modil BREK-Akademi yo",c2:"Sètifika fòmasyon responsab yo (paske ou gen yon fonksyon)",c3:"12 moun ou rekrite ki valide",c4:"12 manm valide nan twazyèm jenerasyon branch ou",c5:"Siyen angajman konfidansyalite a",c6:"Rekòmandasyon ak admisyon pa Kowòdinasyon nasyonal la",
 eng:"Angajman konfidansyalite",engt:"Mwen angaje m pou m kenbe sekrè tout kou, dokiman ak enfòmasyon BREK-Akademi Siperyè ban mwen. Mwen p ap pataje yo, ni pibliye yo, ni bay yon moun deyò BREK-AYITI yo. Mwen konnen si m pa respekte angajman sa a, BREK ka retire m nan fòmasyon an.",engc:"Mwen li e mwen aksepte angajman sa a",envoyer:"Siyen epi poze kandidati m",manque:"Ou poko ranpli tout kondisyon yo. Kontinye travay, ou prèske la!",
 att:"Kandidati w ap tann",attp:"Kowòdinasyon nasyonal la ap egzamine kandidati w. Lè yo admèt ou, filyè yo ap louvri isit la.",refu:"Kandidati a pa aksepte",adm:"🎓 Ou admèt nan BREK-Akademi Siperyè",
 fil:"Filyè",mod:"Modil",prep:"Kou yo ap prepare",commencer:"Kòmanse",revoir:"Revize",reprendre:"Refè",retour:"← Retounen nan filyè yo",test:"Tès",valider:"Valide repons mwen",toutes:"Reponn tout kesyon yo.",
 bravo:"Bravo! Ou pase modil la",rate:"Poko: fòk ou jwenn 80 %. Reli modil la epi rekòmanse.",score:"Nòt ou",cert:"Jwenn sètifika filyè sa a",voir:"Gade e enprime sètifika mwen",
 gest:"Kandidati BREK-Akademi Siperyè",gestv:"Pa gen kandidati pou kounye a.",rec:"Rekòmande pa (non / fonksyon)",admettre:"✓ Admèt",refuser:"Refize",remettre:"Remete an atant",st:{candidat:"An atant",admis:"Admèt",refuse:"Refize"}},
 fr:{eye:"Formation des cadres · Gratuite, sur admission",titre:"BREK-Akademi Siperyè",intro:"13 filières pour former les cadres qui dirigeront l'État demain : gouvernance, territoire, administration, parlement, élections, justice, communication… La formation est gratuite, mais réservée aux membres qui font de grands efforts pour le mouvement.",
 cond:"Conditions d'admission",c1:"Avoir réussi les 5 modules de BREK-Akademi",c2:"Certificat de formation des responsables (car vous avez une fonction)",c3:"12 recrues validées",c4:"12 membres validés à la 3e génération de votre branche",c5:"Signer l'engagement de confidentialité",c6:"Recommandation et admission par la Coordination nationale",
 eng:"Engagement de confidentialité",engt:"Je m'engage à garder confidentiels tous les cours, documents et informations reçus dans BREK-Akademi Siperyè. Je ne les partagerai pas, ne les publierai pas et ne les remettrai à personne en dehors de BREK-AYITI. Je sais que tout manquement peut entraîner mon exclusion de la formation.",engc:"J'ai lu et j'accepte cet engagement",envoyer:"Signer et présenter ma candidature",manque:"Vous ne remplissez pas encore toutes les conditions. Continuez, vous y êtes presque !",
 att:"Candidature en attente",attp:"La Coordination nationale examine votre candidature. Une fois admis, les filières s'ouvriront ici.",refu:"Candidature non retenue",adm:"🎓 Vous êtes admis à BREK-Akademi Siperyè",
 fil:"Filière",mod:"Module",prep:"Cours en préparation",commencer:"Commencer",revoir:"Revoir",reprendre:"Reprendre",retour:"← Retour aux filières",test:"Test",valider:"Valider mes réponses",toutes:"Répondez à toutes les questions.",
 bravo:"Bravo ! Module réussi",rate:"Pas encore : il faut 80 %. Relisez le module et recommencez.",score:"Votre score",cert:"Obtenir le certificat de cette filière",voir:"Voir et imprimer mon certificat",
 gest:"Candidatures BREK-Akademi Siperyè",gestv:"Aucune candidature pour l'instant.",rec:"Recommandé par (nom / fonction)",admettre:"✓ Admettre",refuser:"Refuser",remettre:"Remettre en attente",st:{candidat:"En attente",admis:"Admis",refuse:"Refusé"}}}
export function init(box,jeton,sb){
 let L=(()=>{try{return localStorage.getItem("brekFormLang")||"ht"}catch{return"ht"}})(),moi=null,cat=[],res={},adm=null,vue="liste",cur=null,stop=false
 const t=k=>T[L][k],tx=o=>o?.[L]??o?.fr??""
 async function charger(){const [a,b,c,d]=await Promise.all([sb.rpc("sup_moi",{p_jeton:jeton}),sb.rpc("sup_catalogue"),sb.rpc("formation_moi",{p_jeton:jeton}),sb.rpc("sup_liste",{p_jeton:jeton})])
  if(stop)return;if(a.error&&b.error){box.innerHTML="";return}moi=a.data||{statut:"aucun",conditions:{}};cat=b.data||[];res={};(c.data||[]).forEach(r=>res[r.module]=r);adm=d.error?null:(d.data||[]);rendre()}
 const etat=id=>res[id]?.ok?"ok":res[id]?"ko":"no"
 const langue=()=>`<div class="fm-lang"><button type="button" data-l="ht" class="${L==="ht"?"":"secondary"}">Ayitien</button><button type="button" data-l="fr" class="${L==="fr"?"":"secondary"}">Français</button></div>`
 const ck=(ok,txt,det)=>`<li class="${ok?"ok":"no"}"><span>${ok?"✅":"⬜"}</span><div>${txt}${det?`<small>${det}</small>`:""}</div></li>`
 function conditions(){const c=moi.conditions||{},st=moi.statut
  return`<h3>${t("cond")}</h3><ul class="sp-ck">${ck(c.akademi_ok,t("c1"),`${c.akademi||0}/5`)}${c.fonction?ck(c.responsable_ok,t("c2"),esc(c.fonction)):""}${ck(c.recrues_ok,t("c3"),`${c.recrues||0}/12`)}${ck(c.gen3_ok,t("c4"),`${c.gen3||0}/12`)}${ck(st!=="aucun",t("c5"))}${ck(st==="admis",t("c6"))}</ul>`}
 const pret=()=>{const c=moi.conditions||{};return c.akademi_ok&&c.responsable_ok&&c.recrues_ok&&c.gen3_ok}
 function filieres(){const ok=moi.statut==="admis"
  return`<ol class="sp-fil">${cat.map((f,i)=>{const mods=f.modules||[],n=mods.filter(m=>etat(m.module)==="ok").length,fini=mods.length&&n===mods.length
   return`<li class="${ok&&mods.length?"":"lock"}"><div class="sp-h"><span class="fm-n">${t("fil")} ${i+1}</span><b>${esc(tx(f.titre))}</b><small>${esc(tx(f.resume))}</small></div>
   ${!ok?`<span class="sp-k">🔒</span>`:!mods.length?`<small class="sp-p">⏳ ${t("prep")}</small>`:`<div class="fm-bar"><i style="width:${n/mods.length*100}%"></i></div>
    <ol class="fm-mods">${mods.map((m,j)=>{const e=etat(m.module),r=res[m.module];return`<li class="fm-m ${e}"><div><span class="fm-n">${t("mod")} ${j+1}</span><b>${esc(tx(m.titre))}</b>${r?`<small>${e==="ok"?"✓":""} ${r.score}/${r.total}</small>`:""}</div><button type="button" data-m="${esc(m.module)}" class="${e==="ok"?"secondary":""}">${e==="ok"?t("revoir"):e==="ko"?t("reprendre"):t("commencer")}</button></li>`}).join("")}</ol>
    ${fini?`<div class="actions"><button type="button" data-cert="${esc(f.filiere)}">🏅 ${t("cert")}</button></div><div data-certbox="${esc(f.filiere)}"></div>`:""}`}</li>`}).join("")}</ol>`}
 function liste(){const st=moi.statut
  let haut=conditions()
  if(st==="aucun")haut+=pret()?`<form class="sp-eng" data-eng><h3>✍️ ${t("eng")}</h3><p>${t("engt")}</p><label class="oath"><input type="checkbox" name="ok" required><span>${t("engc")}</span></label><button>${t("envoyer")}</button><p class="error" data-err></p></form>`:`<p class="muted">${t("manque")}</p>`
  else if(st==="candidat")haut+=`<div class="fm-res"><b>⏳ ${t("att")}</b><span>${t("attp")}</span></div>`
  else if(st==="refuse")haut+=`<p class="error">${t("refu")}${moi.note?" : "+esc(moi.note):""}</p>`
  else haut=`<div class="fm-res ok"><b>${t("adm")}</b></div>`
  return`<section class="panel fm sp"><div class="eyebrow">${t("eye")}</div><h2>🏛️ ${t("titre")}</h2>${langue()}<p>${t("intro")}</p>${haut}${filieres()}</section>${adm?gestion():""}`}
 function gestion(){return`<section class="panel ak-adm"><h2>🏛️ ${t("gest")}</h2>${adm.length?`<ul class="anc-l">${adm.map(r=>{const c=r.conditions||{},okc=c.akademi_ok&&c.responsable_ok&&c.recrues_ok&&c.gen3_ok
  return`<li class="anc-i s-${r.statut==="admis"?"oui":r.statut==="refuse"?"non":"contacte"}"><div class="anc-h"><div><b>${esc(r.nom)}</b><small>${esc(r.fonction||"")} · ${t("st")[r.statut]}</small>
  <small>${c.akademi_ok?"✅":"⬜"} Akademi ${c.akademi||0}/5 · ${c.responsable_ok?"✅":"⬜"} resp. · ${c.recrues_ok?"✅":"⬜"} ${c.recrues||0}/12 · ${c.gen3_ok?"✅":"⬜"} gen3 ${c.gen3||0}/12${okc?"":" · ⚠️"}</small>${r.recommande_par?`<small>Rek.: ${esc(r.recommande_par)}</small>`:""}</div></div>
  <div class="anc-e"><input data-rec="${esc(r.membre_id)}" value="${esc(r.recommande_par||"")}" placeholder="${t("rec")}" maxlength="120">
  ${r.statut!=="admis"?`<button type="button" data-ad="${esc(r.membre_id)}">${t("admettre")}</button>`:""}${r.statut==="candidat"?`<button type="button" class="secondary" data-rf="${esc(r.membre_id)}">${t("refuser")}</button>`:`<button type="button" class="secondary" data-ca="${esc(r.membre_id)}">${t("remettre")}</button>`}</div></li>`}).join("")}</ul>`:`<p class="muted">${t("gestv")}</p>`}</section>`}
 function module(m){const f=cat.find(x=>x.filiere===m.filiere)
  return`<section class="panel fm sp"><button type="button" class="secondary" data-back>${t("retour")}</button>${langue()}
   <div class="eyebrow">BREK-Akademi Siperyè · ${esc(tx(f?.titre))} · ${t("mod")} ${m.ordre}</div><h2>${esc(tx(m.titre))}</h2>
   ${m.sections.map(s=>`<h3>${esc(tx(s.h))}</h3><p>${esc(tx(s.p))}</p>`).join("")}
   <form class="fm-quiz" data-q><h3>📝 ${t("test")}</h3>${m.quiz.map((q,k)=>`<fieldset><legend>${k+1}. ${esc(tx(q.q))}</legend>${q.o.map((o,j)=>`<label><input type="radio" name="q${k}" value="${j}"> ${esc(tx(o))}</label>`).join("")}</fieldset>`).join("")}
   <p class="error" data-err></p><button type="submit">${t("valider")}</button><div data-out></div></form></section>`}
 async function ouvrir(id){const {data,error}=await sb.rpc("sup_module",{p_jeton:jeton,p_module:id});if(error){alert(error.message);return}cur=data;vue="mod";rendre();box.scrollIntoView({behavior:"smooth"})}
 function rendre(){if(stop)return;box.innerHTML=vue==="mod"&&cur?module(cur):liste()
  box.querySelectorAll("[data-l]").forEach(b=>b.onclick=()=>{L=b.dataset.l;try{localStorage.setItem("brekFormLang",L)}catch{}rendre()})
  box.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>ouvrir(b.dataset.m))
  box.querySelector("[data-back]")?.addEventListener("click",()=>{vue="liste";rendre();box.scrollIntoView({behavior:"smooth"})})
  const e=box.querySelector("[data-eng]");if(e)e.onsubmit=async ev=>{ev.preventDefault();const b=e.querySelector("button");b.disabled=true;const {error}=await sb.rpc("sup_engager",{p_jeton:jeton});b.disabled=false;if(error){e.querySelector("[data-err]").textContent=error.message;return}charger()}
  const q=box.querySelector("[data-q]");if(q)q.onsubmit=async ev=>{ev.preventDefault();const n=cur.quiz.length,rep=[]
   for(let k=0;k<n;k++){const v=q.querySelector(`input[name=q${k}]:checked`);if(!v){q.querySelector("[data-err]").textContent=t("toutes");return}rep.push(+v.value)}
   q.querySelector("[data-err]").textContent="";const bt=q.querySelector("button[type=submit]");bt.disabled=true
   const {data,error}=await sb.rpc("formation_soumettre",{p_jeton:jeton,p_module:cur.module,p_rep:rep});bt.disabled=false
   const out=q.querySelector("[data-out]");if(error){out.innerHTML=`<p class="error">${esc(error.message)}</p>`;return}
   out.innerHTML=`<div class="fm-res ${data.ok?"ok":"ko"}"><b>${data.ok?"🎉 "+t("bravo"):t("rate")}</b><span>${t("score")} : ${data.score}/${data.total}</span></div>`
   const r=await sb.rpc("formation_moi",{p_jeton:jeton});res={};(r.data||[]).forEach(x=>res[x.module]=x)}
  box.querySelectorAll("[data-cert]").forEach(cb=>cb.onclick=async()=>{cb.disabled=true;const p=cb.dataset.cert,{data,error}=await sb.rpc("formation_attestation",{p_jeton:jeton,p_parcours:p});cb.disabled=false
   const z=box.querySelector(`[data-certbox="${p}"]`);if(error){z.innerHTML=`<p class="error">${esc(error.message)}</p>`;return}
   z.innerHTML=`<div class="fm-res ok"><b>🏅 ${esc(data.code)}</b><a class="button" href="/membre/formation/certificat.html?c=${encodeURIComponent(data.code)}${L==="ht"?"&l=ht":""}" target="_blank" rel="noopener">${t("voir")}</a></div>`})
  const act=async(id,st)=>{const r=box.querySelector(`[data-rec="${id}"]`);const {error}=await sb.rpc("sup_admettre",{p_jeton:jeton,p_membre:id,p_statut:st,p_recommande:r?r.value:null,p_note:null});if(!error)charger()}
  box.querySelectorAll("[data-ad]").forEach(b=>b.onclick=()=>{b.disabled=true;act(b.dataset.ad,"admis")})
  box.querySelectorAll("[data-rf]").forEach(b=>b.onclick=()=>{b.disabled=true;act(b.dataset.rf,"refuse")})
  box.querySelectorAll("[data-ca]").forEach(b=>b.onclick=()=>{b.disabled=true;act(b.dataset.ca,"candidat")})}
 charger();return{stop(){stop=true}}}
