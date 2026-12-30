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
 // dosye rejte yo pa okipe plas nan sèk 12 la: yo parèt apa, nan lis « pou refè »
 for(const n of byId.values())n.rej=[]
 for(const n of byId.values()){const p=n.parrain_id&&byId.get(n.parrain_id);if(n.statut==="rejete"){if(p&&p!==n)p.rej.push(n);continue}(p&&p!==n?p.kids:roots).push(n)}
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


function person(cx,cy,r,col){ // ti silwèt moun nan yon sèk
 const k=r/30
 return `<g transform="translate(${cx} ${cy}) scale(${k})"><circle cx="0" cy="-7" r="8.5" fill="${col}"/><path d="M-15 15c0-9 6.5-14 15-14s15 5 15 14z" fill="${col}"/></g>`}
function constellation(focus,parent){
 // sant = manm nan; wonn 1 = 12 moun li envite; wonn 2 = 144 moun yo envite
 const W=820,C=W/2,R1=200,R2=345,ST={valide:"#b9002c",en_attente:"#c58a00",rejete:"#6b6b6b"}
 const kids=focus.kids.slice(0,12)
 let links="",n2="",n1=""
 for(let i=0;i<12;i++){const a=(-90+i*30)*Math.PI/180,x=C+R1*Math.cos(a),y=C+R1*Math.sin(a),k=kids[i]
  links+=`<line x1="${C}" y1="${C}" x2="${x}" y2="${y}" stroke="#c9a227" stroke-width="1.6" stroke-dasharray="${k?"0":"5 6"}" opacity="${k?.9:.45}"/>`
  for(let j=0;j<12;j++){const b=(-90+i*30+(j-5.5)*2.25)*Math.PI/180,x2=C+R2*Math.cos(b),y2=C+R2*Math.sin(b),g=k&&k.kids[j]
   if(g) links+=`<line x1="${x}" y1="${y}" x2="${x2}" y2="${y2}" stroke="#c9a227" stroke-width=".8" opacity=".55"/>`
   n2+=g?`<g class="rz-n" data-id="${g.id}"><circle cx="${x2}" cy="${y2}" r="6.3" fill="${ST[g.statut]||"#999"}" stroke="#fff" stroke-width="1.2"/><title>${esc(g.prenom)} ${esc(g.nom)} · ${g.kids.length}/12</title></g>`
        :`<circle cx="${x2}" cy="${y2}" r="4.2" fill="none" stroke="#cdb27b" stroke-width="1" opacity=".7"/>`}
  n1+=k?`<g class="rz-n" data-id="${k.id}"><circle cx="${x}" cy="${y}" r="33" fill="#fff" stroke="${ST[k.statut]||"#999"}" stroke-width="4"/>${person(x,y+2,26,ST[k.statut]||"#999")}
     <rect x="${x-19}" y="${y+24}" width="38" height="18" rx="9" fill="${k.kids.length>=12?"#c9a227":"#14110f"}"/><text x="${x}" y="${y+37}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fff">${k.kids.length}/12</text>
     <text class="nm" x="${x}" y="${y-41}" text-anchor="middle" font-size="12.5" font-weight="600" fill="#2a2420">${esc(k.prenom)}</text><title>${esc(k.prenom)} ${esc(k.nom)} · ${esc(k.departement||"")} · ${k.size-1} dans sa chaîne</title></g>`
   :`<g><circle cx="${x}" cy="${y}" r="27" fill="#fbf5e6" stroke="#cdb27b" stroke-width="2" stroke-dasharray="5 5"/><text x="${x}" y="${y+7}" text-anchor="middle" font-size="22" fill="#cdb27b">+</text></g>`}
 const filled1=kids.length,filled2=kids.reduce((m,k)=>m+Math.min(12,k.kids.length),0)
 return `<div class="rz-cst">${parent?`<button class="secondary rz-back" data-id="${parent.id}">← ${esc(parent.prenom)} ${esc(parent.nom)}</button>`:""}
 <svg viewBox="0 0 ${W} ${W}" role="img" aria-label="Constellation du réseau BREK">
  <defs><radialGradient id="cstBg"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#f3e7cc"/></radialGradient></defs>
  <circle cx="${C}" cy="${C}" r="${R2+26}" fill="url(#cstBg)"/>
  <circle cx="${C}" cy="${C}" r="${R1}" fill="none" stroke="#e6d6b0" stroke-width="1"/><circle cx="${C}" cy="${C}" r="${R2}" fill="none" stroke="#e6d6b0" stroke-width="1"/>
  ${links}${n2}${n1}
  <circle cx="${C}" cy="${C}" r="62" fill="#14110f" stroke="#c9a227" stroke-width="6"/>${person(C,C-4,44,"#c9a227")}
  <text class="nm0" x="${C}" y="${C+96}" text-anchor="middle" font-size="17" font-weight="700" fill="#14110f">${esc(focus.prenom)} ${esc(focus.nom)}</text>
  <text class="nm1" x="${C}" y="${C+122}" text-anchor="middle" font-size="13" fill="#72695d">${focus.titre==="fondateur"?"Fondateur · ":focus.titre==="cofondateur"?"Cofondateur · ":""}${fmt(focus.size-1)} dans sa chaîne</text>
 </svg>
 <div class="stat"><div><b>${filled1}/12</b>invités directs</div><div><b>${filled2}/144</b>2e cercle</div><div><b>${fmt(focus.size-1)}</b>toute sa chaîne</div></div>
 ${focus.rej&&focus.rej.length?`<p class="muted"><b>${focus.rej.length} dossier${focus.rej.length>1?"s":""} rejeté${focus.rej.length>1?"s":""}, à refaire</b> (n'occupe${focus.rej.length>1?"nt":""} pas de place dans le cercle) : ${focus.rej.map(r=>esc(r.prenom)).join(", ")}</p>`:""}
 <p class="muted">Touchez une personne pour voir son propre cercle de 12. Rouge : validé · jaune : en attente · « + » : place libre. Un dossier rejeté n'occupe pas de place.</p></div>`}

function pyramid(perLevel,nRoots){
 // piramid jenerasyon yo: 1 → 12 → 144 → 1 728 → 20 736; chak etaj ranpli selon pwogrè li
 const NOM=["Fondateur","Cofondateurs","2e génération","3e génération","4e génération","5e génération","6e génération"]
 const L=perLevel.slice(0,Math.max(5,perLevel.filter(([,v])=>v).length)),n=L.length
 const W=680,TH=62,G=6,top=70,base=W-20,h=n*(TH+G)+16
 const wAt=y=>top+(base-top)*y/(n*(TH+G))
 let out=`<svg viewBox="0 0 ${W} ${h}" class="rz-pyr" role="img" aria-label="Pyramide des générations BREK"><defs>
  <linearGradient id="pyF" x1="0" x2="1"><stop offset="0" stop-color="#8f0021"/><stop offset="1" stop-color="#d4002e"/></linearGradient>
  <linearGradient id="pyB" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#2a2420"/><stop offset="1" stop-color="#14110f"/></linearGradient></defs>`
 L.forEach(([d,v],i)=>{const t=nRoots*12**d,p=Math.min(1,v/t),y0=8+i*(TH+G),y1=y0+TH
  const a=wAt(i*(TH+G)),b=wAt(i*(TH+G)+TH),xa=(W-a)/2,xb=(W-b)/2
  const poly=`${xa},${y0} ${xa+a},${y0} ${xb+b},${y1} ${xb},${y1}`
  const fw=v?(xa-xb)+Math.max(16,b*p):0,done=v>=t,tc=done?"#1a1410":"#fff",sc=done?"#3a2c10":"#f3e3b5"
  out+=`<clipPath id="pyc${i}"><polygon points="${poly}"/></clipPath>
   <polygon points="${poly}" fill="url(#pyB)"/>
   <rect x="${xb}" y="${y0}" width="${fw}" height="${TH}" fill="${done?"#c9a227":"url(#pyF)"}" clip-path="url(#pyc${i})"/>
   <polygon points="${poly}" fill="none" stroke="#c9a227" stroke-width="1.4"/>
   <text x="${W/2}" y="${y0+25}" text-anchor="middle" font-size="${i?15:13}" font-weight="700" fill="${tc}">${i?`N${d} · `:""}${esc(NOM[d]||`Génération ${d}`)}</text>
   <text x="${W/2}" y="${y0+46}" text-anchor="middle" font-size="14" fill="${sc}">${fmt(v)} / ${fmt(t)}${i?` · ${(p*100).toFixed(p<.1&&p>0?1:0)} %`:""}${done?" ✓":""}</text>`})
 return out+`</svg>`}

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
 <section class="panel"><h2>La pyramide des générations</h2>
  <p class="muted">1 → 12 → 144 → 1 728 → 20 736. Chaque étage se remplit en rouge au fil des adhésions ; il devient or quand il est complet.</p>
  ${pyramid(perLevel,nRoots)}</section>
 <section class="panel"><h2>La chaîne de 12, niveau par niveau</h2>
  <table class="rz-table"><thead><tr><th>Niveau</th><th>Membres</th><th>Cible</th><th>Atteint</th></tr></thead><tbody>
  ${perLevel.map(([d,v])=>{const t=nRoots*12**d;return `<tr><th>N${d}${d===0?" · fondateurs":""}</th><td>${fmt(v)}</td><td>${fmt(t)}</td><td><span class="rz-prog"><i style="--w:${Math.min(100,v/t*100).toFixed(1)}%"></i></span> ${(v/t*100).toFixed(v/t<.1?1:0)} %</td></tr>`}).join("")}
  </tbody></table>
  <p class="muted">Cible = ${fmt(nRoots)} personne(s) au niveau 0 × 12 à chaque niveau.</p></section>
 <section class="panel"><h2>Le cercle de 12</h2>
  <div id="rz-cst">${roots.length?constellation(roots[0],null):`<p class="muted">Aucun membre pour l’instant.</p>`}</div></section>
 <section class="panel"><h2>Arbre généalogique</h2>
  <p class="muted">Ouvrez une branche pour voir les personnes invitées par chaque membre.</p>
  <div class="rz-tree">${roots.map(treeHTML).join("")||`<p class="muted">Aucun membre pour l’instant.</p>`}</div></section>
 <section class="panel"><h2>Où sont nos membres</h2>${bars(dept,total)}
  <details class="rz-com"><summary>Voir les communes</summary>${dept.filter(d=>d[1]&&DEPTS.includes(d[0])).map(([d])=>`<h3>${esc(d)}</h3>${bars(communes(d),0)}`).join("")}</details></section>
 <section class="panel"><h2>Âge</h2>${bars(ages,total)}</section>
 <section class="panel"><h2>Sexe</h2>${bars(sx,total)}</section>`
 const box=root.querySelector("#rz-cst")
 if(box){const ix=new Map(flat.map(n=>[String(n.id),n])),par=new Map();flat.forEach(n=>n.kids.forEach(k=>par.set(String(k.id),n)))
  box.addEventListener("click",e=>{const g=e.target.closest("[data-id]");if(!g)return;const f=ix.get(String(g.dataset.id));if(!f)return
   box.innerHTML=constellation(f,par.get(String(f.id))||null);box.scrollIntoView({behavior:"smooth",block:"start"})})}
 const sv=root.querySelector(".rz-svg");if(sv){const c=sv.querySelector("circle[r=\"11\"]")||sv.querySelector("circle");if(c)sv.scrollLeft=Math.max(0,+c.getAttribute("cx")-sv.clientWidth/2)}
 root.querySelector("#rz-valid").onchange=e=>render(root,all,{onlyValid:e.target.checked})
}

// Espace membre : chak manm wè pwòp sèk li (li menm nan mitan, 12 li yo, epi 144 yo)
export function renderCercle(box,rows){
 const roots=buildTree(rows||[]);if(!roots.length)return false
 const flat=[];const walk=n=>{flat.push(n);n.kids.forEach(walk)};roots.forEach(walk)
 const ix=new Map(flat.map(n=>[String(n.id),n])),par=new Map();flat.forEach(n=>n.kids.forEach(k=>par.set(String(k.id),n)))
 box.innerHTML=constellation(roots[0],null)
 box.onclick=e=>{const g=e.target.closest("[data-id]");if(!g)return;const f=ix.get(String(g.dataset.id));if(!f)return
  box.innerHTML=constellation(f,par.get(String(f.id))||null);box.scrollIntoView({behavior:"smooth",block:"start"})}
 return true}
