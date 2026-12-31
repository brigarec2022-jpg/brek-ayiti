// Document interne réservé aux dirigeants (membres validés ayant une fonction) :
// le texte est servi par le serveur seulement après vérification du lien personnel et de la fonction.
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))
const inl=s=>esc(s).replace(/\*\*([^*]+)\*\*/g,"<b>$1</b>").replace(/\*([^*]+)\*/g,"<i>$1</i>")
function md(src){const L=src.split("\n"),o=[];let i=0
 while(i<L.length){const l=L[i]
  if(!l.trim()){i++;continue}
  if(l.startsWith("## ")){o.push(`<h3>${inl(l.slice(3))}</h3>`);i++;continue}
  if(l.startsWith("|")){const rows=[];while(i<L.length&&L[i].startsWith("|")){rows.push(L[i]);i++}
   const cells=r=>r.trim().replace(/^\||\|$/g,"").split("|").map(c=>c.trim()),h=cells(rows[0]),b=rows.slice(2).map(cells)
   o.push(`<div class="lec-tw"><table class="fm-t lec-t"><thead><tr>${h.map(c=>`<th>${inl(c)}</th>`).join("")}</tr></thead><tbody>${b.map(r=>`<tr>${r.map(c=>`<td>${inl(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`);continue}
  if(/^\d+\. /.test(l)){const it=[];while(i<L.length&&/^\d+\. /.test(L[i])){it.push(L[i].replace(/^\d+\. /,""));i++}o.push(`<ol>${it.map(x=>`<li>${inl(x)}</li>`).join("")}</ol>`);continue}
  if(l.startsWith("- ")){const it=[];while(i<L.length&&L[i].startsWith("- ")){it.push(L[i].slice(2));i++}o.push(`<ul>${it.map(x=>`<li>${inl(x)}</li>`).join("")}</ul>`);continue}
  const p=[];while(i<L.length&&L[i].trim()&&!/^(## |\||- |\d+\. )/.test(L[i])){p.push(L[i]);i++}o.push(`<p>${inl(p.join(" "))}</p>`)}
 return o.join("\n")}
export function init(box,jeton,sb,m){
 if(!box||!m||m.statut!=="valide"||!String(m.fonction||"").trim())return
 let open=false,doc=null
 const draw=()=>{box.innerHTML=`<section class="panel fm lec rp" id="plancom"><div class="eyebrow">🔒 Réservé aux dirigeants · Document interne</div>
  <h2>📣 Plan national de communication de BREK-AYITI 2027</h2>
  <p>Lecture obligatoire pour la Coordination nationale, le porte-parole et ses adjoints, et tous les coordonnateurs, en Ayiti et dans la diaspora. Ce document ne se partage pas en dehors de la direction.</p>
  ${open?(doc?`<div class="pc-body">${md(doc.md)}</div>`:`<p class="muted">Chargement…</p>`):""}
  <div class="actions"><button type="button" data-t>${open?"Fermer le plan":"Lire le plan"}</button></div></section>`
  box.querySelector("[data-t]").onclick=async()=>{open=!open;draw()
   if(open&&!doc){try{const {data,error}=await sb.rpc("doc_interne",{p_jeton:jeton,p_slug:"plan-com-2027"});if(error||!data||!data.ok)throw error||new Error("accès refusé");doc=data}catch(e){box.querySelector(".muted").textContent="Le plan n’a pas pu être chargé : "+(e.message||e)}draw()}
   if(!open)box.scrollIntoView({behavior:"smooth",block:"start"})}}
 draw()}
