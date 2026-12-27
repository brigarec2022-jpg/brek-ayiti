// BREK-AYITI · Pièces jointes (📎) dans les messages de l'Espace membre
// Documents, images, audio, vidéo : envoyés par morceaux dans la base BREK, ouverts seulement par l'auteur et les destinataires.
const MAXF=5,MAXB=15*1024*1024,CH=768*1024
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))
const taille=n=>n<1024?n+" o":n<1048576?Math.round(n/1024)+" Ko":(n/1048576).toFixed(1).replace(".",",")+" Mo"
const ico=m=>/^image\//.test(m)?"🖼️":/^video\//.test(m)?"🎬":/^audio\//.test(m)?"🎵":/pdf/.test(m)?"📕":/word|document/.test(m)?"📘":/sheet|excel|csv/.test(m)?"📗":/presentation|powerpoint/.test(m)?"📙":"📄"
const ACCEPT="image/*,video/*,audio/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.odt,.ods,.txt,.csv,.zip"

/* Réduire une grande photo avant l'envoi (connexions lentes) */
function reduire(f){if(!/^image\/(jpeg|png|webp)$/.test(f.type)||f.size<900*1024)return Promise.resolve(f)
 return new Promise(ok=>{const img=new Image();img.onload=()=>{const s=Math.min(1,2000/Math.max(img.width,img.height)),c=document.createElement("canvas")
  c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);c.getContext("2d").drawImage(img,0,0,c.width,c.height)
  c.toBlob(b=>ok(b&&b.size<f.size?new File([b],f.name.replace(/\.(png|webp)$/i,".jpg"),{type:"image/jpeg"}):f),"image/jpeg",.85)}
  img.onerror=()=>ok(f);img.src=URL.createObjectURL(f)})}

/* Bouton 📎 à placer dans un formulaire. Retourne { get(), reset() } */
export function trombone(slot){
 if(!slot)return{get:()=>[],reset(){}}
 slot.className="pj"
 slot.innerHTML=`<label class="btn-pj secondary">📎 Joindre un document ou un média<input type="file" multiple accept="${ACCEPT}" hidden></label>
  <ul class="pj-list"></ul><small class="muted pj-help">PDF, Word, Excel, photos, audio, vidéo · ${MAXF} fichiers et 15 Mo par fichier au maximum.</small><p class="error pj-err" role="alert"></p>`
 const inp=slot.querySelector("input"),ul=slot.querySelector(".pj-list"),err=slot.querySelector(".pj-err");let files=[]
 const draw=()=>{ul.innerHTML=files.map((f,i)=>`<li>${ico(f.type)} <span>${esc(f.name)}</span> <small class="muted">${taille(f.size)}</small> <button type="button" class="pj-x" data-i="${i}" aria-label="Retirer ${esc(f.name)}">✕</button></li>`).join("")
  ul.querySelectorAll(".pj-x").forEach(b=>b.onclick=()=>{files.splice(+b.dataset.i,1);draw()})}
 inp.onchange=async()=>{err.textContent="";for(const f0 of [...inp.files]){if(files.length>=MAXF){err.textContent=`${MAXF} fichiers au maximum.`;break}
   const f=await reduire(f0);if(f.size>MAXB){err.textContent=`« ${f0.name} » est trop lourd (${taille(f0.size)}). 15 Mo au maximum : réduisez la vidéo ou envoyez un lien.`;continue}files.push(f)}
  inp.value="";draw()}
 return{get:()=>files.slice(),reset(){files=[];draw();err.textContent=""}}
}

const b64=blob=>new Promise((ok,ko)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(",")[1]||"");r.onerror=()=>ko(r.error);r.readAsDataURL(blob)})
/* Envoyer les fichiers du message qui vient d'être créé ; onp(texte) affiche l'avancement */
export async function joindre(sb,jeton,id,files,onp=()=>{}){const rates=[]
 for(const[k,f]of files.entries()){try{const parts=Math.max(1,Math.ceil(f.size/CH))
   const {data:pj,error}=await sb.rpc("membre_pj_creer",{p_jeton:jeton,p_message:Number(id),p_nom:f.name,p_mime:f.type||"application/octet-stream",p_taille:f.size,p_parts:parts});if(error)throw error
   for(let n=0;n<parts;n++){onp(`📎 Envoi de « ${f.name} » (${k+1}/${files.length}) : ${Math.round(n/parts*100)} %`)
    const data=await b64(f.slice(n*CH,(n+1)*CH));let e=null
    for(let t=0;t<3;t++){const r=await sb.rpc("membre_pj_morceau",{p_jeton:jeton,p_pj:pj,p_n:n,p_data:data});e=r.error;if(!e)break;await new Promise(z=>setTimeout(z,1500))}
    if(e)throw e}}catch(e){rates.push(f.name+" ("+(e.message||e)+")")}}
 onp("");return rates}

/* Afficher les pièces jointes sous chaque message qui en a */
export async function afficher(box,sb,jeton){if(!box)return
 let rows=[];try{const r=await sb.rpc("membre_pjs",{p_jeton:jeton});rows=r.data||[]}catch{return}
 const par=new Map();for(const x of rows){const k=String(x.message_id);(par.get(k)||par.set(k,[]).get(k)).push(x)}
 box.querySelectorAll(".msg[data-mid]").forEach(art=>{const l=par.get(art.dataset.mid),mb=art.querySelector(":scope > .msg-b");if(!l||!mb||mb.querySelector(":scope > .pj-recus"))return
  const w=document.createElement("div");w.className="pj-recus"
  w.innerHTML=l.map(x=>`<div class="pj-f" data-pj="${x.id}"><button type="button" class="secondary">${ico(x.mime)} ${esc(x.nom)} <small>${taille(x.taille)}</small></button></div>`).join("")
  mb.append(w)
  w.querySelectorAll(".pj-f").forEach(d=>{const x=l.find(y=>String(y.id)===d.dataset.pj),b=d.querySelector("button")
   b.onclick=async()=>{if(d.dataset.url){window.open(d.dataset.url,"_blank");return}b.disabled=true
    try{const bufs=[];for(let n=0;n<x.parts;n++){b.innerHTML=`⏳ ${esc(x.nom)} : ${Math.round(n/x.parts*100)} %`
      const {data,error}=await sb.rpc("membre_pj_lire",{p_jeton:jeton,p_pj:x.id,p_n:n});if(error)throw error
      bufs.push(Uint8Array.from(atob(data),c=>c.charCodeAt(0)))}
     const url=URL.createObjectURL(new Blob(bufs,{type:x.mime}));d.dataset.url=url
     const vu=/^image\//.test(x.mime)?`<img src="${url}" alt="${esc(x.nom)}">`:/^video\//.test(x.mime)?`<video src="${url}" controls playsinline></video>`:/^audio\//.test(x.mime)?`<audio src="${url}" controls></audio>`:""
     d.innerHTML=`${vu}<div class="actions"><a class="btn-file" href="${url}" target="_blank" rel="noopener">${ico(x.mime)} Ouvrir « ${esc(x.nom)} »</a><a class="btn-file" href="${url}" download="${esc(x.nom)}">⬇️ Télécharger</a></div>`}
    catch(e){b.disabled=false;b.innerHTML=`⚠️ Réessayer : ${esc(x.nom)}`}}})})
}
