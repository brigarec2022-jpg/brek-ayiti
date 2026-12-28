// Classement mensuel de leadership (SE et Coordonnateur national) + Bourse BREK-Akademi
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))
const REG=[["Centre","🟥 Rejyon Sant"],["Nord","🟥 Rejyon Nò"],["Sud","🟥 Rejyon Sid"],["Diaspora","🌍 Dyaspora"],["Autre","Lòt"]]
const MOIS=["janvye","fevriye","mas","avril","me","jen","jiyè","out","septanm","oktòb","novanm","desanm"]
export function init(box,jeton,sb){
 const now=new Date();let m0=new Date(now.getFullYear(),now.getMonth(),1),rows=[],stop=false
 const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-01`
 async function charger(){box.innerHTML=`<section class="panel"><p class="muted">…</p></section>`
  const {data,error}=await sb.rpc("leadership_classement",{p_jeton:jeton,p_mois:iso(m0)});if(stop)return
  if(error){box.innerHTML=`<section class="panel"><p class="error">${esc(error.message)}</p></section>`;return}
  rows=data||[];rendre()}
 function rendre(){
  const lab=`${MOIS[m0.getMonth()]} ${m0.getFullYear()}`,cur=m0.getFullYear()===now.getFullYear()&&m0.getMonth()===now.getMonth()
  const groupes=REG.map(([k,l])=>[l,rows.filter(r=>r.region===k)]).filter(([,g])=>g.length)
  box.innerHTML=`<section class="panel ld"><div class="eyebrow">Prim lidèchip · Konfidansyèl</div><h2>🏆 Klasman lidèchip</h2>
  <p class="muted">Se manm ki <b>valide</b> sèlman ki konte. « Mwa a » = moun li rekrite ki valide pandan mwa a; « Total » = tout moun li rekrite ki valide; « Nivo 2 » = moun rekri l yo rekrite tou (branch k ap viv). Premye nan chak rejyon ka resevwa <b>Bous BREK-Akademi</b>: kou yo louvri pou li gratis.</p>
  <div class="ld-nav"><button type="button" class="secondary" data-p="-1">◀</button><b>${lab}</b><button type="button" class="secondary" data-p="1" ${cur?"disabled":""}>▶</button></div>
  ${groupes.length?groupes.map(([l,g])=>`<h3>${l}</h3><ol class="ld-l">${g.map((r,i)=>`<li class="${i===0&&r.recrues_mois>0?"top":""}"><span class="ld-rk">${i===0&&r.recrues_mois>0?"🥇":i===1&&r.recrues_mois>0?"🥈":i===2&&r.recrues_mois>0?"🥉":i+1}</span>
   <div class="ld-n"><b>${esc(r.nom)}</b><small>${esc(r.fonction||"Manm")} · ${esc(r.departement||"")}</small></div>
   <div class="ld-s"><span><b>${r.recrues_mois}</b>mwa a</span><span><b>${r.recrues_total}</b>total</span><span><b>${r.niveau2}</b>nivo 2</span></div>
   ${r.bourse?`<span class="ld-ok">🎓 Bous bay</span>`:`<button type="button" data-b="${esc(r.membre_id)}" data-n="${esc(r.nom)}">🎓 Bay bous BREK-Akademi</button>`}</li>`).join("")}</ol>`).join(""):`<p class="muted">Pa gen rekritman valide pou mwa sa a.</p>`}
  <p class="error" data-err></p></section>`
  box.querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>{m0=new Date(m0.getFullYear(),m0.getMonth()+ +b.dataset.p,1);charger()})
  box.querySelectorAll("[data-b]").forEach(b=>b.onclick=async()=>{b.disabled=true;b.textContent="…"
   const {error}=await sb.rpc("akademi_bourse",{p_jeton:jeton,p_membre:b.dataset.b,p_motif:`Bourse BREK-Akademi — prime de leadership (${lab})`})
   if(error){box.querySelector("[data-err]").textContent=error.message;b.disabled=false;b.textContent="🎓 Bay bous BREK-Akademi";return}charger()})}
 charger();return{stop(){stop=true}}}
