// Formation en ligne des coordonnateurs BREK-AYITI (Diaspora, CLR, KLA, CD, CC)
// Le contenu est dans formation-data.js ; les bonnes réponses, le score et l'attestation sont calculés sur le serveur.
import {MODULES,PARCOURS,PNOM} from "/membre/formation-data.js?v=20261228c"
import {LECTURE as LEC6} from "/membre/lecture-6g.js?v=20261228b"
import {LECTURE as LECR} from "/membre/rezo-pisans.js?v=20261231f"
let LECTURE=LEC6
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))
const nrm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")
const T={fr:{lec:"📖 Lecture obligatoire",lire:"Lire le document",avant:"Avant de commencer ce module, lisez ce document :",titre:"Formation des coordonnateurs",intro:"Votre parcours de formation BREK-AYITI : 3 modules communs, puis le module de votre fonction. Chaque module se termine par un petit test ; il faut 80 % pour le réussir. Quand tous les modules sont réussis, vous recevez une attestation vérifiable.",
 parcours:"Mon parcours",choisir:"Choisir un parcours",mod:"Module",fait:"Réussi",afaire:"À faire",echec:"À reprendre",commencer:"Commencer",revoir:"Revoir",reprendre:"Reprendre",retour:"← Retour au parcours",test:"Petit test",valider:"Valider mes réponses",toutes:"Répondez à toutes les questions.",
 bravo:"Bravo ! Module réussi",rate:"Pas encore : il faut 80 %. Relisez le module et recommencez.",score:"Votre score",att:"Obtenir mon certificat",attT:"Certificat de formation",attP:"a suivi et réussi le parcours de formation",code:"Code de vérification",verif:"Vérifier en ligne",imprimer:"Imprimer",voir:"Voir et imprimer mon certificat",suivi:"Suivi de la formation",suiviV:"Aucun responsable n'a encore commencé la formation.",reussis:"modules réussis",atts:"Attestation",aucun:"Votre fonction n'a pas encore de parcours de formation. Le Coordonnateur national vous indiquera votre parcours.",sig:"La Coordination nationale de BREK-AYITI",prog:"modules réussis sur"},
 ht:{lec:"📖 Lekti obligatwa",lire:"Li dokiman an",avant:"Anvan ou kòmanse modil sa a, li dokiman sa a:",titre:"Fòmasyon kowòdonatè yo",intro:"Pakou fòmasyon BREK-AYITI ou: 3 modil pou tout moun, apre sa modil fonksyon pa w. Chak modil fini ak yon ti tès; fòk ou jwenn 80 % pou w pase. Lè w pase tout modil yo, ou resevwa yon atestasyon moun ka verifye.",
 parcours:"Pakou mwen",choisir:"Chwazi yon pakou",mod:"Modil",fait:"Pase",afaire:"Pou fè",echec:"Pou refè",commencer:"Kòmanse",revoir:"Revize",reprendre:"Refè",retour:"← Retounen nan pakou a",test:"Ti tès",valider:"Valide repons mwen",toutes:"Reponn tout kesyon yo.",
 bravo:"Bravo! Ou pase modil la",rate:"Poko: fòk ou jwenn 80 %. Reli modil la epi rekòmanse.",score:"Nòt ou",att:"Jwenn sètifika mwen",attT:"Sètifika fòmasyon",attP:"swiv e pase pakou fòmasyon",code:"Kòd verifikasyon",verif:"Verifye sou entènèt",imprimer:"Enprime",voir:"Gade e enprime sètifika mwen",suivi:"Swivi fòmasyon an",suiviV:"Pa gen okenn responsab ki kòmanse fòmasyon an ankò.",reussis:"modil pase",atts:"Atestasyon",aucun:"Fonksyon w poko gen yon pakou fòmasyon. Kowòdonatè nasyonal la ap di w ki pakou pa w.",sig:"Kowòdinasyon nasyonal BREK-AYITI",prog:"modil pase sou"}}
export function parcoursDe(f){const x=nrm(f)
 if(/diaspora/.test(x))return"dia"
 if(/coordonnateur national|secretaire executif|coordination nationale|fondateur/.test(x))return"cn"
 if(/liaison regionale|\bclr\b|\bcrl\b/.test(x))return"clr"
 if(/arrondissement|\bkla\b|\bcla\b/.test(x))return"kla"
 if(/departementa/.test(x))return"cd"
 if(/communa/.test(x))return"cc"
 return null}
export function init(box,jeton,sb,fonction,superviseur){
 let L=(()=>{try{return localStorage.getItem("brekFormLang")||"fr"}catch{return"fr"}})(),P=parcoursDe(fonction)||(superviseur?"cn":null),res={},vue="liste",cur=null,stop=false
 const t=k=>T[L][k],tx=o=>o?.[L]??o?.fr??""
 const charger=async()=>{const {data,error}=await sb.rpc("formation_moi",{p_jeton:jeton});res={};if(!error)(data||[]).forEach(r=>res[r.module]=r);rendre()}
 const etat=id=>res[id]?.ok?"ok":res[id]?"ko":"no"
 function langue(){return`<div class="fm-lang"><button type="button" data-l="fr" class="${L==="fr"?"":"secondary"}">Français</button><button type="button" data-l="ht" class="${L==="ht"?"":"secondary"}">Ayitien</button></div>`}
 function liste(){
  if(!P)return`<section class="panel"><h2>🎓 ${t("titre")}</h2>${langue()}<p class="muted">${t("aucun")}</p></section>`
  const mods=PARCOURS[P].map(id=>MODULES.find(m=>m.id===id)),n=mods.filter(m=>etat(m.id)==="ok").length,fini=n===mods.length
  return`<section class="panel fm"><div class="eyebrow">BREK-AYITI · Akademi</div><h2>🎓 ${t("titre")}</h2>${langue()}<p>${t("intro")}</p>
   ${superviseur?`<label class="fm-sel">${t("choisir")} <select data-p>${Object.keys(PARCOURS).map(k=>`<option value="${k}" ${k===P?"selected":""}>${esc(tx(PNOM[k]))}</option>`).join("")}</select></label>`:""}
   <h3>${t("parcours")} : ${esc(tx(PNOM[P]))}</h3>
   ${[LEC6,LECR].map(X=>`<div class="fm-lec"><div><span class="fm-n">${t("lec")}</span><b>${esc(tx(X.titre))}</b><small>${esc(tx(X.resume))}</small></div><button type="button" data-lec="${X.id}">${t("lire")}</button></div>`).join("")}
   <div class="fm-bar"><i style="width:${n/mods.length*100}%"></i></div><p class="muted">${n} ${t("prog")} ${mods.length}</p>
   <ol class="fm-mods">${mods.map((m,i)=>{const e=etat(m.id),r=res[m.id];return`<li class="fm-m ${e}"><div><span class="fm-n">${t("mod")} ${i+1}</span><b>${esc(tx(m.titre))}</b>
    <small>${e==="ok"?`✓ ${t("fait")} · ${r.score}/${r.total}`:e==="ko"?`${t("echec")} · ${r.score}/${r.total}`:t("afaire")}</small></div>
    <button type="button" data-m="${m.id}" class="${e==="ok"?"secondary":""}">${e==="ok"?t("revoir"):e==="ko"?t("reprendre"):t("commencer")}</button></li>`}).join("")}</ol>
   ${fini?`<div class="actions"><button type="button" data-att>🏅 ${t("att")}</button></div><div data-attbox></div>`:""}</section>
   ${superviseur?`<section class="panel"><h2>📊 ${t("suivi")}</h2><div data-suivi><p class="muted">…</p></div></section>`:""}`}
 function module(m){const i=PARCOURS[P].indexOf(m.id)+1
  return`<section class="panel fm"><button type="button" class="secondary" data-back>${t("retour")}</button>${langue()}
   <div class="eyebrow">${t("mod")} ${i} · ${esc(tx(PNOM[P]))}</div><h2>${esc(tx(m.titre))}</h2>
   ${m.id==="t2"?`<p class="fm-lecp">${t("avant")} <a href="#formation" data-lec>${esc(tx(LECTURE.titre))}</a></p>`:""}
   ${m.sections.map(s=>`<h3>${esc(tx(s.h))}</h3><p>${esc(tx(s.p))}</p>`).join("")}
   <form class="fm-quiz" data-q><h3>📝 ${t("test")}</h3>${m.quiz.map((q,k)=>`<fieldset><legend>${k+1}. ${esc(tx(q.q))}</legend>${q.o.map((o,j)=>`<label><input type="radio" name="q${k}" value="${j}"> ${esc(tx(o))}</label>`).join("")}</fieldset>`).join("")}
   <p class="error" data-err></p><button type="submit">${t("valider")}</button><div data-out></div></form></section>`}
 function lecture(){const need=LECTURE===LECR&&rezoLu===false
  return`<section class="panel fm lec"><button type="button" class="secondary" data-back>${t("retour")}</button>${langue()}<div class="eyebrow">${t("lec")}</div>${need?`<p class="fm-lecp">${L==="ht"?"Ou dwe li dokiman sa a e konfime w konprann li anvan w ka kòmanse modil yo.":"Vous devez lire ce document et confirmer l’avoir compris avant de commencer les modules."}</p>`:""}<h2>${esc(tx(LECTURE.titre))}</h2>${LECTURE.corps(L)}<div class="actions">${need?`<button type="button" data-rlu>✅ ${L==="ht"?"Mwen li l, mwen konprann li":"J’ai lu et compris"}</button>`:""}<button type="button" class="secondary" data-back>${t("retour")}</button></div></section>`}
 let rezoLu=null
 sb.rpc("membre_rezo_etat",{p_jeton:jeton}).then(({data})=>{rezoLu=!!(data&&data.lu)}).catch(()=>{rezoLu=true})
 function rendre(){if(stop)return;box.innerHTML=vue==="liste"?liste():vue==="lec"?lecture():module(cur)
  box.querySelectorAll("[data-l]").forEach(b=>b.onclick=()=>{L=b.dataset.l;try{localStorage.setItem("brekFormLang",L)}catch{}rendre()})
  box.querySelector("[data-p]")?.addEventListener("change",e=>{P=e.target.value;rendre()})
  box.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{if(rezoLu===false){LECTURE=LECR;vue="lec";rendre();box.scrollIntoView({behavior:"smooth"});return}cur=MODULES.find(m=>m.id===b.dataset.m);vue="mod";rendre();box.scrollIntoView({behavior:"smooth"})})
  box.querySelectorAll("[data-back]").forEach(b=>b.onclick=()=>{vue="liste";rendre();box.scrollIntoView({behavior:"smooth"})})
  box.querySelector("[data-rlu]")?.addEventListener("click",async e=>{e.target.disabled=true;const {error}=await sb.rpc("membre_rezo_lu",{p_jeton:jeton});if(error){e.target.disabled=false;return}rezoLu=true;vue="liste";rendre();box.scrollIntoView({behavior:"smooth"})})
  box.querySelectorAll("[data-lec]").forEach(b=>b.onclick=e=>{e.preventDefault();LECTURE=b.dataset.lec==="rezo"?LECR:LEC6;vue="lec";rendre();box.scrollIntoView({behavior:"smooth"})})
  const f=box.querySelector("[data-q]");if(f)f.onsubmit=async e=>{e.preventDefault();const er=f.querySelector("[data-err]"),out=f.querySelector("[data-out]"),btn=f.querySelector("button[type=submit]")
   const rep=cur.quiz.map((_,k)=>{const x=f.querySelector(`input[name=q${k}]:checked`);return x?+x.value:null})
   if(rep.includes(null)){er.textContent=t("toutes");return}er.textContent="";btn.disabled=true
   const {data,error}=await sb.rpc("formation_soumettre",{p_jeton:jeton,p_module:cur.id,p_rep:rep});btn.disabled=false
   if(error){er.textContent=error.message;return}
   out.innerHTML=`<div class="fm-res ${data.ok?"ok":"ko"}"><b>${data.ok?"🎉 "+t("bravo"):t("rate")}</b><span>${t("score")} : ${data.score}/${data.total}</span></div>`
   await (async()=>{const r=await sb.rpc("formation_moi",{p_jeton:jeton});res={};(r.data||[]).forEach(x=>res[x.module]=x)})()
   if(data.ok)setTimeout(()=>{if(vue==="mod"){vue="liste";rendre()}},2500)}
  const ab=box.querySelector("[data-att]");if(ab)ab.onclick=async()=>{ab.disabled=true;const {data,error}=await sb.rpc("formation_attestation",{p_jeton:jeton,p_parcours:P});ab.disabled=false
   const z=box.querySelector("[data-attbox]");if(error){z.innerHTML=`<p class="error">${esc(error.message)}</p>`;return}
   const url=`${location.origin}/membre/formation/verifier.html?c=${encodeURIComponent(data.code)}`,d=new Date(data.date).toLocaleDateString(L==="fr"?"fr-FR":"fr-HT",{day:"numeric",month:"long",year:"numeric"})
   const cert=`/membre/formation/certificat.html?c=${encodeURIComponent(data.code)}&l=${L}`
   z.innerHTML=`<div class="fm-res ok"><b>🏅 ${t("attT")} · ${esc(data.code)}</b><span>${esc(d)}</span></div>
    <div class="actions"><a class="btn-file" href="${cert}" target="_blank" rel="noopener">📜 ${t("voir")}</a><a class="btn-file" href="${esc(url)}" target="_blank" rel="noopener">🔎 ${t("verif")}</a></div>`}
  const sv=box.querySelector("[data-suivi]");if(sv)sb.rpc("formation_suivi",{p_jeton:jeton}).then(({data,error})=>{if(stop)return
   sv.innerHTML=error?`<p class="error">${esc(error.message)}</p>`:!(data||[]).length?`<p class="muted">${t("suiviV")}</p>`:`<table class="fm-t"><tbody>${data.map(r=>`<tr><td><b>${esc(r.nom)}</b><br><small>${esc(r.fonction||"")}</small></td><td>${(r.reussis||[]).length} ${t("reussis")}</td><td>${(r.attestations||[]).length?"🏅 "+(r.attestations||[]).map(k=>esc(tx(PNOM[k])||k)).join(", "):"—"}</td></tr>`).join("")}</tbody></table>`})}
 charger()
 return{stop(){stop=true}}}
