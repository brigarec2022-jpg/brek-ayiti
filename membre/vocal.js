// BREK-AYITI · Messages vocaux dans l'Espace membre
// Enregistrement sur le téléphone (Opus, peu de données), envoi dans la base BREK, écoute par l'auteur et les destinataires seulement.
const MAX=180 /* secondes */
const mmss=s=>`${Math.floor(s/60)}:${String(Math.round(s)%60).padStart(2,"0")}`
const TYPES=["audio/webm;codecs=opus","audio/ogg;codecs=opus","audio/mp4","audio/webm"]

/* Bouton d'enregistrement à placer dans un formulaire. Retourne { get(), reset() } */
export function recorder(slot){
 if(!slot)return{get:()=>null,reset(){}}
 const ok=!!(navigator.mediaDevices?.getUserMedia&&window.MediaRecorder)
 slot.className="voc"
 slot.innerHTML=ok?`<button type="button" class="secondary voc-rec">🎤 Enregistrer un message vocal</button>
  <span class="voc-live" hidden><i class="voc-dot"></i><b class="voc-t">0:00</b> <button type="button" class="voc-stop">⏹ Arrêter</button></span>
  <span class="voc-done" hidden><audio controls preload="metadata"></audio><button type="button" class="secondary voc-del">🗑 Effacer</button></span>
  <small class="muted voc-help">Jusqu’à 3 minutes. Parlez près du téléphone.</small><p class="error voc-err" role="alert"></p>`
  :`<small class="muted">Les messages vocaux ne sont pas disponibles dans ce navigateur. Utilisez Chrome à jour.</small>`
 if(!ok)return{get:()=>null,reset(){}}
 const q=s=>slot.querySelector(s),rec=q(".voc-rec"),live=q(".voc-live"),done=q(".voc-done"),tEl=q(".voc-t"),au=q("audio"),err=q(".voc-err"),help=q(".voc-help")
 let mr=null,stream=null,chunks=[],t0=0,tick=null,res=null
 const ui=s=>{rec.hidden=s!=="idle";live.hidden=s!=="rec";done.hidden=s!=="done";help.hidden=s==="done"}
 const stopAll=()=>{clearInterval(tick);try{stream?.getTracks().forEach(t=>t.stop())}catch{};stream=null}
 rec.onclick=async()=>{err.textContent=""
  try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1}})}
  catch{err.textContent="Micro refusé : autorisez le micro pour ce site dans les réglages du navigateur.";return}
  const type=TYPES.find(t=>MediaRecorder.isTypeSupported?.(t))||""
  try{mr=new MediaRecorder(stream,type?{mimeType:type,audioBitsPerSecond:24000}:{audioBitsPerSecond:24000})}catch{mr=new MediaRecorder(stream)}
  chunks=[];mr.ondataavailable=e=>{if(e.data?.size)chunks.push(e.data)}
  mr.onstop=()=>{stopAll();const d=Math.max(1,Math.round((Date.now()-t0)/1000)),mime=(mr.mimeType||type||"audio/webm").split(";")[0]
   const blob=new Blob(chunks,{type:mime});if(blob.size<500){ui("idle");err.textContent="Enregistrement trop court. Réessayez.";return}
   res={blob,mime,duree:d};au.src=URL.createObjectURL(blob);ui("done")}
  mr.start(1000);t0=Date.now();ui("rec");tEl.textContent="0:00"
  tick=setInterval(()=>{const s=(Date.now()-t0)/1000;tEl.textContent=mmss(s);if(s>=MAX)q(".voc-stop").click()},250)}
 q(".voc-stop").onclick=()=>{try{mr?.state!=="inactive"&&mr.stop()}catch{stopAll();ui("idle")}}
 q(".voc-del").onclick=()=>{res=null;try{URL.revokeObjectURL(au.src)}catch{};au.removeAttribute("src");ui("idle")}
 ui("idle")
 return{get:()=>res,reset(){q(".voc-del").click();err.textContent=""}}
}

const b64=blob=>new Promise((ok,ko)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(",")[1]||"");r.onerror=()=>ko(r.error);r.readAsDataURL(blob)})
/* Joindre l'enregistrement au message qui vient d'être créé */
export async function joindre(sb,jeton,id,v){if(!v||!id)return
 const data=await b64(v.blob);if(data.length>1500000)throw new Error("Message vocal trop long (3 minutes au maximum)")
 const {error}=await sb.rpc("membre_vocal_joindre",{p_jeton:jeton,p_message:Number(id),p_mime:v.mime,p_duree:v.duree,p_data:data});if(error)throw error}

/* Ajouter un lecteur aux messages qui ont un son */
export async function lecteurs(box,sb,jeton){if(!box)return
 let rows=[];try{const r=await sb.rpc("membre_vocaux",{p_jeton:jeton});rows=r.data||[]}catch{return}
 const dur=new Map(rows.map(r=>[String(r.message_id),r.duree]))
 box.querySelectorAll(".msg[data-mid]").forEach(art=>{const id=art.dataset.mid;const mb=art.querySelector(":scope > .msg-b");if(!dur.has(id)||!mb||mb.querySelector(":scope > .voc-play"))return
  const w=document.createElement("div");w.className="voc-play"
  w.innerHTML=`<button type="button" class="secondary">▶️ Écouter le message vocal${dur.get(id)?` (${mmss(dur.get(id))})`:""}</button>`
  mb.prepend(w)
  w.querySelector("button").onclick=async e=>{const b=e.currentTarget;b.disabled=true;b.textContent="Chargement…"
   const {data,error}=await sb.rpc("membre_vocal",{p_jeton:jeton,p_message:Number(id)})
   if(error||!data?.data){b.disabled=false;b.textContent="Réessayer d’écouter";return}
   const bin=Uint8Array.from(atob(data.data),c=>c.charCodeAt(0)),url=URL.createObjectURL(new Blob([bin],{type:data.mime}))
   w.innerHTML=`<audio controls autoplay preload="auto" src="${url}"></audio>`;w.querySelector("audio").play?.().catch(()=>{})}})
}
