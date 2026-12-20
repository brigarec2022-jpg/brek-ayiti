// BREK-AYITI · Réseau des membres (administration) : chaîne de 12, arbre généalogique, diagramme, répartition.
// Les données viennent de la fonction admin_reseau() du Supabase de BREK, réservée aux administrateurs.
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))
const DEPTS=["Artibonite","Centre","Grand'Anse","Nippes","Nord","Nord-Est","Nord-Ouest","Ouest","Sud","Sud-Est","Diaspora"]
const AGES=[[18,24],[25,34],[35,44],[45,54],[55,64],[65,200]]
const COUL={valide:"#206747",en_attente:"#c58a00",rejete:"#a90029"}
const fmt=n=>Number(n||0).toLocaleString("fr-FR")

export function buildTree(rows){
 const byId=new Map(rows.map(r=>[r.id,{...r,kids:[]}]))
 const roots=[]
 for(const n of byId.values()){const p=n.parrain_id&&byId.get(n.parrain_id);(p&&p!==n?p.kids:roots).push(n)}
 const sort=a=>a.sort((x,y)=>String(x.created_at).localeCompare(String(y.created_at)))
 const walk=(n,d)=>{n.depth=d;sort(n.kids);n.size=1;for(const k of n.kids){walk(k,d+1);n.size+=k.size}}
 sort(roots);roots.forEach(r=>walk(r,0))
 return roots}

function bars(items,total){
 const max=Math.max(1,...items.map(i=>i[1]))
 return `<div class="rz-bars">${items.map(([l,v])=>`<div class="rz-bar"><span>${esc(l)}</span><i style="--w:${(v/max*100).toFixed(1)}%${v?"":";visibility:hidden"}"></i><b>${fmt(v)}${total?` <small>${(v/total*100).toFixed(0)} %</small>`:""}</b></div>`).join("")}</div>`}

function svgTree(roots,maxDepth=3){
 // dyagram: chak sèk se yon manm; koulè a di estati l
 const W=26,H=74,R=8;let x=0;const nodes=[],links=[]
 const place=(n,d)=>{if(d>maxDepth)return null
  const kids=n.kids.map(k=>place(k,d+1)).filter(Boolean)
  const px=kids.length?(kids[0].x+kids[kids.length-1].x)/2:(x+=W)
  const me={x:px,y:20+d*H,n};nodes.push(me);kids.forEach(k=>links.push([me,k]));return me}
 roots.forEach(r=>{place(r,0);x+=W})
 if(!nodes.length)return""
 const w=Math.max(320,x+W),h=20+maxDepth*H+30
 return `<div class="rz-svg"><svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="Diagramme du réseau BREK">
  ${links.map(([a,b])=>`<path d="M${a.x} ${a.y}C${a.x} ${(a.y+b.y)/2},${b.x} ${(a.y+b.y)/2},${b.x} ${b.y}" fill="none" stroke="#cdb27b" stroke-width="1.2"/>`).join("")}
  ${nodes.map(({x,y,n})=>`<circle cx="${x}" cy="${y}" r="${n.depth===0?R+3:R}" fill="${COUL[n.statut]||"#999"}" stroke="#fff" stroke-width="2"><title>${esc(n.prenom)} ${esc(n.nom)} · ${esc(n.departement||"")} · ${n.kids.length}/12</title></circle>`).join("")}
  ${[...Array(maxDepth+1).keys()].map(d=>`<text x="4" y="${24+d*H}" font-size="11" fill="#72695d">N${d}</text>`).join("")}
 </svg></div>`}

function treeHTML(n){
 const full=n.kids.length>=12
 const head=`<span class="rz-dot" style="background:${COUL[n.statut]||"#999"}"></span><b>${esc(n.prenom)} ${esc(n.nom)}</b>
  <small>${n.village?esc(n.village)+", ":""}${esc(n.commune||"")}${n.commune&&n.departement?", ":""}${esc(n.departement||"")}</small>
  ${n.fonction?`<span class="rz-count ok">${esc(n.fonction)}</span>`:""}${n.titre==="fondateur"?`<span class="rz-count ok">Fondateur</span>`:n.titre==="cofondateur"?`<span class="rz-count">Cofondateur</span>`:""}<span class="rz-count ${full?"ok":""}">${n.kids.length}/12</span>${n.size>1?`<small class="muted">· ${fmt(n.size-1)} dans sa chaîne</small>`:""}`
 return n.kids.length?`<details${n.depth<1?" open":""}><summary>${head}</summary>${n.kids.map(treeHTML).join("")}</details>`:`<div class="rz-leaf">${head}</div>`}

export function render(root,rows,{onlyValid=false}={}){
 const all=rows||[],data=onlyValid?all.filter(r=>r.statut==="valide"):all
 const roots=buildTree(data),total=data.length
 const flat=[];const walk=n=>{flat.push(n);n.kids.forEach(walk)};roots.forEach(walk)
 const depth=flat.reduce((m,n)=>Math.max(m,n.depth),0)
 const perLevel=[...Array(Math.max(5,depth+1)).keys()].map(d=>[d,flat.filter(n=>n.depth===d).length])
 const nRoots=roots.length||1
 const dept=DEPTS.map(d=>[d,data.filter(r=>(r.departement||"")===d).length])
 const autres=data.filter(r=>!DEPTS.includes(r.departement||"")).length;if(autres)dept.push(["Non précisé",autres])
 const ages=AGES.map(([a,b])=>[b>150?`${a} ans et plus`:`${a}–${b} ans`,data.filter(r=>r.age>=a&&r.age<=b).length])
 const sx=[["Femmes",data.filter(r=>/^f/i.test(r.sexe||"")).length],["Hommes",data.filter(r=>/^(h|m)/i.test(r.sexe||"")).length]]
 const sxn=total-sx[0][1]-sx[1][1];if(sxn)sx.push(["Non précisé",sxn])
 const chefs=flat.filter(n=>n.kids.length>=12).length,actifs=flat.filter(n=>n.kids.length>0).length
 const communes=d=>{const m=new Map();data.filter(r=>r.departement===d).forEach(r=>m.set(r.commune||"Non précisée",(m.get(r.commune||"Non précisée")||0)+1));return [...m].sort((a,b)=>b[1]-a[1])}
 root.innerHTML=`
 <p class="privacy">Chaque nouveau membre s’ajoute ici tout seul, sous la personne qui l’a invité. Ces données restent dans le système de BREK et ne sont visibles que par les administrateurs.</p>
 <label class="oath"><input type="checkbox" id="rz-valid" ${onlyValid?"checked":""}><span>Ne compter que les membres validés</span></label>
 <div class="stat"><div><b>${fmt(total)}</b>membres</div><div><b>${fmt(data.filter(r=>r.statut==="valide").length)}</b>validés</div><div><b>${fmt(data.filter(r=>r.statut==="en_attente").length)}</b>en attente</div><div><b>${fmt(chefs)}</b>chefs de douze (12/12)</div><div><b>${fmt(actifs)}</b>ont déjà invité</div></div>
 <section class="panel"><h2>La chaîne de 12, niveau par niveau</h2>
  <table class="rz-table"><thead><tr><th>Niveau</th><th>Membres</th><th>Cible</th><th>Atteint</th></tr></thead><tbody>
  ${perLevel.map(([d,v])=>{const t=nRoots*12**d;return `<tr><th>N${d}${d===0?" · fondateurs":""}</th><td>${fmt(v)}</td><td>${fmt(t)}</td><td><span class="rz-prog"><i style="--w:${Math.min(100,v/t*100).toFixed(1)}%"></i></span> ${(v/t*100).toFixed(v/t<.1?1:0)} %</td></tr>`}).join("")}
  </tbody></table>
  <p class="muted">Cible = ${fmt(nRoots)} personne(s) au niveau 0 × 12 à chaque niveau.</p></section>
 <section class="panel"><h2>Diagramme du réseau</h2>
  <p class="muted">Niveaux 0 à 3. Vert : validé · jaune : en attente · rouge : refusé. Touchez un point pour voir le nom.</p>
  ${svgTree(roots)||`<p class="muted">Aucun membre pour l’instant.</p>`}</section>
 <section class="panel"><h2>Arbre généalogique</h2>
  <p class="muted">Ouvrez une branche pour voir les personnes invitées par chaque membre.</p>
  <div class="rz-tree">${roots.map(treeHTML).join("")||`<p class="muted">Aucun membre pour l’instant.</p>`}</div></section>
 <section class="panel"><h2>Où sont nos membres</h2>${bars(dept,total)}
  <details class="rz-com"><summary>Voir les communes</summary>${dept.filter(d=>d[1]&&DEPTS.includes(d[0])).map(([d])=>`<h3>${esc(d)}</h3>${bars(communes(d),0)}`).join("")}</details></section>
 <section class="panel"><h2>Âge</h2>${bars(ages,total)}</section>
 <section class="panel"><h2>Sexe</h2>${bars(sx,total)}</section>`
 const sv=root.querySelector(".rz-svg");if(sv){const c=sv.querySelector("circle[r=\"11\"]")||sv.querySelector("circle");if(c)sv.scrollLeft=Math.max(0,+c.getAttribute("cx")-sv.clientWidth/2)}
 root.querySelector("#rz-valid").onchange=e=>render(root,all,{onlyValid:e.target.checked})
}
