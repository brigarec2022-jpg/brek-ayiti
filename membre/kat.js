// Kat elektoral REZO BREK : kantite manm pa depatman (tout manm valide) e pa komin (dirijan sèlman).
// Pa gen okenn non, foto ni nimewo: sèvè a voye sèlman kantite yo, apre li fin verifye lyen pèsonèl la.
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))
const norm=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/^(les|le)\s+/,"").replace(/fonds/g,"fond").replace(/[^a-z0-9]/g,"")
const HT={"Artibonite":"Latibonit","Centre":"Sant","Grand'Anse":"Grandans","Nippes":"Nip","Nord":"Nò","Nord-Est":"Nòdès","Nord-Ouest":"Nòdwès","Ouest":"Lwès","Sud":"Sid","Sud-Est":"Sidès"}
const fmt=n=>Number(n||0).toLocaleString("fr-FR").replace(/\s/g," ")
const col=(v,mx)=>{if(!v)return"#efe3c8";const t=Math.min(1,Math.log(1+v)/Math.log(1+Math.max(mx,1)));const a=[255,214,214],b=[122,6,24];return`rgb(${a.map((x,i)=>Math.round(x+(b[i]-x)*(.25+.75*t))).join(",")})`}
export async function init(box,jeton,sb,m){
 if(!box||!m||m.statut!=="valide")return
 box.innerHTML=`<section class="panel fm kat" id="kat"><div class="eyebrow">🗺️ Rezo BREK · Kat elektoral · Carte électorale</div>
 <h2>Kat REZO BREK la</h2><p class="kat-sub">Klike sou yon komin pou w wè konbyen manm BREK ki la. <span class="kat-who"></span></p>
 <div class="kat-wrap"><div class="kat-map"><p class="kat-load">⏳ Ap chaje kat la…</p></div><aside class="kat-side"></aside></div>
 <p class="kat-note">🔒 Kat sa a rete nan Espas manm lan sèlman. Li pa janm montre non, foto ni nimewo okenn manm. Pa fè kaptur ekran l pou mete sou rezo sosyal yo.</p></section>`
 const side=box.querySelector(".kat-side"),mapEl=box.querySelector(".kat-map")
 let G,D
 try{[G,{data:D}]=await Promise.all([fetch("/membre/kat-data.json?v=1").then(r=>r.json()),sb.rpc("membre_carte",{p_jeton:jeton})])}catch(e){mapEl.innerHTML=`<p class="kat-load">Kat la pa chaje. Eseye ankò pita.</p>`;return}
 if(!D||!D.ok){box.innerHTML="";return}
 const dir=!!D.dirigeant
 box.querySelector(".kat-who").textContent=dir?"Antanke dirijan, ou wè kantite pa komin.":"Ou wè total chak depatman. Kantite pa komin yo rezève pou dirijan yo."
 const dep={};for(const x of D.deps||[])dep[x.d]={v:x.v,a:x.a}
 const known=new Map(G.comm.map(c=>[norm(c.n),c])),com={},autres=[],diasp={}
 if(dir)for(const x of D.comm||[]){
  if(x.d==="Diaspora"||(x.p&&!/^ha[iï]ti$/i.test(x.p))){const k=x.p||x.c||"?";diasp[k]=diasp[k]||{v:0,a:0,villes:{}};diasp[k].v+=x.v;diasp[k].a+=x.a;diasp[k].villes[x.c]=(diasp[k].villes[x.c]||0)+x.v;continue}
  const c=known.get(norm(x.c));if(c&&c.d===x.d||c&&x.d==="?"){const k=c.n;com[k]=com[k]||{v:0,a:0};com[k].v+=x.v;com[k].a+=x.a}else autres.push(x)}
 const tot=Object.entries(dep).filter(([k])=>k!=="Diaspora").reduce((s,[,x])=>s+x.v,0),totD=(dep.Diaspora||{v:0}).v
 const val=c=>dir?(com[c.n]||{v:0}).v:(dep[c.d]||{v:0}).v
 const mx=Math.max(1,...G.comm.map(val))
 mapEl.innerHTML=`<svg viewBox="0 0 ${G.W} ${G.H}" role="img" aria-label="Kat Ayiti ak kantite manm BREK">
 ${G.comm.map((c,i)=>`<path class="kat-c" data-i="${i}" d="${c.p}" fill="${col(val(c),mx)}"><title>${esc(c.n)} · ${esc(HT[c.d]||c.d)}</title></path>`).join("")}
 ${G.deps.map(d=>`<path class="kat-d" d="${d.p}"/>`).join("")}</svg>
 <div class="kat-leg"><span>0</span><i style="background:linear-gradient(90deg,${col(0,mx)},${col(1,mx)},${col(mx,mx)})"></i><span>${fmt(mx)}${dir?" / komin":" / depatman"}</span></div>`
 const pc=(a,b)=>b?(a*100/b).toFixed(a*100/b<10?1:0).replace(".",",")+" %":"0 %",cov=Object.values(com).filter(x=>x.v).length,mxd=Math.max(1,...Object.keys(HT).map(k=>(dep[k]||{v:0}).v))
 const depList=()=>Object.keys(HT).map(k=>[k,(dep[k]||{v:0}).v]).sort((a,b)=>b[1]-a[1])
 const home=()=>{side.innerHTML=`<div class="kat-big">${fmt(tot)}</div><div class="kat-lbl">manm valide ann Ayiti${totD?` · + ${fmt(totD)} nan dyaspora a`:""}</div>
  ${dir?`<div class="kat-cov"><div class="kat-lbl"><b>${cov}</b> komin sou ${G.comm.length} gen manm BREK (${pc(cov,G.comm.length)})</div><div class="kat-bar"><i style="width:${cov*100/G.comm.length}%"></i></div></div>`:""}
  <h3>Pa depatman</h3><div class="kat-ch">${depList().map(([k,v])=>`<div class="kat-row" data-d="${esc(k)}"><span class="kat-n">${esc(HT[k])}</span><div class="kat-bar"><i style="width:${v*100/mxd}%"></i></div><span class="kat-v">${fmt(v)} <small>${pc(v,tot)}</small></span></div>`).join("")}</div>
  ${dir&&Object.keys(diasp).length?`<h3>Dyaspora</h3><table class="kat-t">${Object.entries(diasp).map(([p,x])=>`<tr><td>${esc(p)}</td><td>${fmt(x.v)}</td></tr>`).join("")}</table>`:""}
  ${dir&&autres.length?`<h3>Komin pou verifye</h3><p class="kat-mini">Non komin sa yo pa koresponn ak kat la (òtograf oswa depatman): ${autres.map(x=>`${esc(x.c)} (${esc(x.d)}) · ${x.v}`).join(" ; ")}.</p>`:""}`
  side.querySelectorAll("[data-d]").forEach(t=>t.onclick=()=>showDep(t.dataset.d))}
 const showDep=d=>{mapEl.querySelectorAll(".kat-c").forEach(p=>p.classList.toggle("kat-dim",G.comm[p.dataset.i].d!==d))
  const cs=G.comm.filter(c=>c.d===d),x=dep[d]||{v:0,a:0}
  side.innerHTML=`<button class="kat-back">← Tout peyi a</button><h3>${esc(HT[d]||d)} <small>(${esc(d)})</small></h3><div class="kat-big">${fmt(x.v)}</div><div class="kat-lbl">manm valide · ${pc(x.v,tot)} manm BREK ann Ayiti${x.a?` · ${fmt(x.a)} ap tann validasyon`:""}</div>${dir?`<div class="kat-lbl">${cs.filter(c=>(com[c.n]||{}).v).length} komin sou ${cs.length} kouvri (${pc(cs.filter(c=>(com[c.n]||{}).v).length,cs.length)})</div><div class="kat-bar"><i style="width:${cs.filter(c=>(com[c.n]||{}).v).length*100/cs.length}%"></i></div>`:""}
  ${dir?`<table class="kat-t">${cs.map(c=>[c,(com[c.n]||{v:0}).v]).sort((a,b)=>b[1]-a[1]).map(([c,v])=>`<tr><td>${esc(c.n)}</td><td>${v?fmt(v):"—"}</td></tr>`).join("")}</table><p class="kat-mini">${cs.filter(c=>!(com[c.n]||{}).v).length} komin sou ${cs.length} poko gen manm: se la pou n al bati rezo a.</p>`:`<p class="kat-mini">${cs.length} komin nan depatman sa a.</p>`}`
  side.querySelector(".kat-back").onclick=reset}
 const showCom=c=>{mapEl.querySelectorAll(".kat-c").forEach(p=>p.classList.toggle("kat-sel",G.comm[p.dataset.i]===c))
  const x=dir?(com[c.n]||{v:0,a:0}):null,dx=dep[c.d]||{v:0}
  side.innerHTML=`<button class="kat-back">← Tout peyi a</button><h3>${esc(c.n)}</h3><div class="kat-lbl">Depatman: ${esc(HT[c.d]||c.d)} · Kowòdinasyon: ${esc(c.c)}</div>
  ${dir?`<div class="kat-big">${fmt(x.v)}</div><div class="kat-lbl">manm valide nan komin nan · ${pc(x.v,dx.v)} manm depatman an${x.a?` · ${fmt(x.a)} ap tann`:""}</div>${x.v?"":`<p class="kat-mini">Poko gen manm BREK isit la. Kiyès nan rezo w ki konnen moun nan komin sa a?</p>`}`:`<p class="kat-mini">Kantite pa komin rezève pou dirijan yo.</p>`}
  <div class="kat-dep"><b>${fmt(dx.v)}</b> manm nan tout depatman ${esc(HT[c.d]||c.d)}</div><button class="kat-seedep">Wè tout komin ${esc(HT[c.d]||c.d)}</button>`
  side.querySelector(".kat-back").onclick=reset;side.querySelector(".kat-seedep").onclick=()=>showDep(c.d)}
 const reset=()=>{mapEl.querySelectorAll(".kat-c").forEach(p=>p.classList.remove("kat-dim","kat-sel"));home()}
 mapEl.querySelectorAll(".kat-c").forEach(p=>p.onclick=()=>showCom(G.comm[p.dataset.i]))
 home()}
