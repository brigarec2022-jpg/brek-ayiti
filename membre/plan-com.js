// Document interne réservé aux dirigeants (membres validés ayant une fonction) :
// le texte est servi par le serveur seulement après vérification du lien personnel et de la fonction.
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))
const inl=s=>esc(s).replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g,'<a href="$2" target="_blank" rel="noopener">$1</a>').replace(/\*\*([^*]+)\*\*/g,"<b>$1</b>").replace(/\*([^*]+)\*/g,"<i>$1</i>")
function md(src){const L=src.split("\n"),o=[];let i=0
 while(i<L.length){const l=L[i]
  if(!l.trim()){i++;continue}
  if(l.startsWith("### ")){o.push(`<h4>${inl(l.slice(4))}</h4>`);i++;continue}
  if(l.startsWith("## ")){o.push(`<h3>${inl(l.slice(3))}</h3>`);i++;continue}
  if(l.startsWith("|")){const rows=[];while(i<L.length&&L[i].startsWith("|")){rows.push(L[i]);i++}
   const cells=r=>r.trim().replace(/^\||\|$/g,"").split("|").map(c=>c.trim()),h=cells(rows[0]),b=rows.slice(2).map(cells)
   o.push(`<div class="lec-tw"><table class="fm-t lec-t"><thead><tr>${h.map(c=>`<th>${inl(c)}</th>`).join("")}</tr></thead><tbody>${b.map(r=>`<tr>${r.map(c=>`<td>${inl(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`);continue}
  if(/^\d+\. /.test(l)){const it=[];while(i<L.length&&/^\d+\. /.test(L[i])){it.push(L[i].replace(/^\d+\. /,""));i++}o.push(`<ol>${it.map(x=>`<li>${inl(x)}</li>`).join("")}</ol>`);continue}
  if(l.startsWith("- ")){const it=[];while(i<L.length&&L[i].startsWith("- ")){it.push(L[i].slice(2));i++}o.push(`<ul>${it.map(x=>`<li>${inl(x)}</li>`).join("")}</ul>`);continue}
  const p=[];while(i<L.length&&L[i].trim()&&!/^(#{2,3} |\||- |\d+\. )/.test(L[i])){p.push(L[i]);i++}o.push(`<p>${inl(p.join(" "))}</p>`)}
 return o.join("\n")}
// Un document volumineux peut être stocké chiffré (AES-GCM) dans le site : le serveur ne donne la clé qu'aux dirigeants.
async function dech(v){const [,url,k]=v.split("|"),b=new Uint8Array(await (await fetch(url,{cache:"no-store"})).arrayBuffer())
 const key=await crypto.subtle.importKey("raw",Uint8Array.from(atob(k),c=>c.charCodeAt(0)),"AES-GCM",false,["decrypt"])
 return new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:b.slice(0,12)},key,b.slice(12)))}
const DOCS=[
 {slug:"plan-aksyon-rezo",ic:"🧭",t:"Plan stratejik — Rezo BREK: plan aksyon jis rive nan eleksyon yo",d:"Faz yo, responsablite chak nivo, règ rekritman, chif pou swiv chak semèn ak echeyans yo."},
 {slug:"projet-amendements",ic:"📜",t:"Projet d'amendements à la Constitution de 1805 — Amendements II à X",d:"Document de travail : premier magistrat, Empire modernisé ou République, territoire, défense, justice, richesses, nationalité, état d'urgence, révision."},
 {slug:"plan-com-2027",ic:"📣",t:"Plan national de communication de BREK-AYITI 2027",d:"Principes, publics, canaux, organisation, calendrier, crise et indicateurs."}]
export function init(box,jeton,sb,m){
 if(!box||!m||m.statut!=="valide"||!String(m.fonction||"").trim())return
 const st={},cache={}
 const draw=()=>{box.innerHTML=`<section class="panel fm lec rp" id="plancom"><div class="eyebrow">🔒 Rezève pou dirijan yo · Réservé aux dirigeants</div>
  <h2>📂 Dokiman direksyon BREK-AYITI</h2>
  <p>Lekti obligatwa pou Kowòdinasyon nasyonal la, pòt-pawòl la ak adjwen l, ak tout kowòdonatè yo, ann Ayiti kou nan dyaspora a. Chak moun dwe konnen plan yo, responsablite pa l ladan yo, e respekte echeyans yo. Dokiman sa yo pa pataje deyò direksyon an.</p>
  ${DOCS.map(D=>`<div class="pc-doc"><div class="fm-lec"><div><span class="fm-n">${D.ic} Dokiman entèn</span><b>${esc(D.t)}</b><small>${esc(D.d)}</small></div><button type="button" data-d="${D.slug}">${st[D.slug]?"Fèmen":"Li l"}</button></div>
   ${st[D.slug]?(cache[D.slug]?`<div class="pc-body">${md(cache[D.slug].md)}</div><div class="actions"><button type="button" class="secondary" data-d="${D.slug}">Fèmen dokiman an</button></div>`:`<p class="muted" data-m="${D.slug}">Chajman…</p>`):""}</div>`).join("")}</section>`
  box.querySelectorAll("[data-d]").forEach(b=>b.onclick=async()=>{const k=b.dataset.d;st[k]=!st[k];draw()
   if(st[k]&&!cache[k]){try{const {data,error}=await sb.rpc("doc_interne",{p_jeton:jeton,p_slug:k});if(error||!data||!data.ok)throw error||new Error("aksè refize");if(String(data.md||"").startsWith("enc:"))data.md=await dech(data.md);cache[k]=data}catch(e){const x=box.querySelector(`[data-m="${k}"]`);if(x)x.textContent="Dokiman an pa ka chaje: "+(e.message||e);return}draw()}
   if(!st[k])box.querySelector(`[data-d="${k}"]`)?.scrollIntoView({behavior:"smooth",block:"center"})})}
 draw()}
