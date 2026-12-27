// BREK-AYITI · Réunions (visioconférence) de la Coordination nationale — jusqu'à 8 personnes
// Chaque appareil se relie directement aux autres (WebRTC chiffré) ; la base BREK sert seulement à se trouver. Rien n'est enregistré.
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))
const fdt=d=>new Date(d).toLocaleString("fr-FR",{timeZone:"America/Port-au-Prince",weekday:"long",day:"numeric",month:"long",hour:"2-digit",minute:"2-digit"})
const opus=sdp=>{const m=sdp.match(/a=rtpmap:(\d+) opus\/48000/i);if(!m)return sdp;const pt=m[1]
 return sdp.replace(new RegExp("a=fmtp:"+pt+" ([^\r\n]*)"),(x,f)=>{const o=Object.fromEntries(f.split(";").filter(Boolean).map(k=>k.split("=")));Object.assign(o,{useinbandfec:"1",usedtx:"0",stereo:"0","sprop-stereo":"0",maxaveragebitrate:"24000",maxplaybackrate:"16000"});return "a=fmtp:"+pt+" "+Object.entries(o).map(([k,v])=>k+"="+v).join(";")})}

export function init(box,jeton,sb,role,region){
 const rpc=async(n,a={})=>{const {data,error}=await sb.rpc(n,{p_jeton:jeton,...a});if(error)throw error;return data}
 const PORT={cn:"Coordination nationale",centre:"Région Centre",nord:"Région Nord",sud:"Région Sud"},lab=p=>PORT[p]||(p?.startsWith("dep:")?"Coordination "+p.slice(4):"")
 let R=null,listT=null,ice=null
 box.innerHTML=`<section class="panel"><h2>🎥 Réunions</h2>
  <p class="muted">Visioconférence entre responsables de BREK-AYITI, jusqu’à 8 personnes : la Coordination nationale ; le CLR avec les coordinations de sa région ; le Coordonnateur départemental avec les coordinations de sa coordination départementale. Le son et l’image passent directement d’un appareil à l’autre, chiffrés ; rien n’est enregistré.</p>
  <div id="reu-form"></div><div id="reu-list"><p>Chargement…</p></div></section>`
 const listEl=box.querySelector("#reu-list")
 let fn=null
 rpc("reunion_droits").then(dr=>{if(!dr?.length)return
  box.querySelector("#reu-form").innerHTML=`<form class="reu-new" id="reu-new"><h3>Convoquer une réunion</h3><div class="fields">
   <label class="field">Objet<input name="titre" maxlength="160" required placeholder="Ex. Réunion hebdomadaire de coordination"></label>
   <label class="field">Avec<select name="portee">${dr.map(x=>`<option value="${esc(x.portee)}">${esc(x.libelle)}</option>`).join("")}</select></label>
   <label class="field">Quand<select name="quand"><option value="now">Maintenant</option><option value="plus">À une date et une heure</option></select></label>
   <label class="field" data-dt hidden>Date et heure (heure d’Haïti)<input type="datetime-local" name="dt"></label>
   <label class="field reu-chk"><input type="checkbox" name="video" checked> Avec vidéo (décochez pour une réunion audio, plus légère)</label></div>
   <p class="error" data-err role="alert"></p><div class="actions"><button>📣 Convoquer et prévenir les participants</button></div></form>`
  fn=box.querySelector("#reu-new");chef=true;formOn()}).catch(()=>{})
 let chef=false
 function formOn(){fn.quand.onchange=()=>{fn.querySelector("[data-dt]").hidden=fn.quand.value!=="plus"}
  fn.onsubmit=async e=>{e.preventDefault();const er=fn.querySelector("[data-err]"),b=fn.querySelector("button");er.textContent=""
   let d=null;if(fn.quand.value==="plus"){if(!fn.dt.value){er.textContent="Choisissez la date et l’heure.";return}d=new Date(fn.dt.value+":00-05:00").toISOString()}
   b.disabled=true;try{const id=await rpc("reunion_creer",{p_titre:fn.titre.value,p_debut:d,p_video:fn.video.checked,p_portee:fn.portee.value});fn.reset();fn.querySelector("[data-dt]").hidden=true;await liste();if(!d)entrer(id)}
   catch(x){er.textContent=x.message}b.disabled=false}}

 async function liste(){if(R)return;try{const l=await rpc("reunion_liste")
  listEl.innerHTML=!l.length?`<p class="muted">Aucune réunion prévue pour le moment. Quand vous serez convoqué, la réunion apparaîtra ici et votre téléphone sera prévenu.</p>`:l.map(r=>{const t=new Date(r.debut),ouvert=t-Date.now()<15*60000
   return `<div class="reu-row"><div><b>${esc(r.titre)}</b><small>${esc(lab(r.portee))} · ${fdt(r.debut)} · ${r.video?"🎥 vidéo":"🎙️ audio"} · convoquée par ${esc(r.organisateur)}</small>
    ${r.n?`<small class="reu-on">● En cours : ${esc(r.presents)} (${r.n}/8)</small>`:""}</div>
    <div class="actions">${ouvert?`<button data-in="${r.id}">${r.n?"Rejoindre":"Entrer"}</button>`:`<span class="muted">Ouverture 15 min avant</span>`}${r.mien?`<button class="secondary" data-end="${r.id}">Clore</button>`:""}</div></div>`}).join("")
  listEl.querySelectorAll("[data-in]").forEach(b=>b.onclick=()=>entrer(b.dataset.in))
  listEl.querySelectorAll("[data-end]").forEach(b=>b.onclick=async()=>{b.disabled=true;try{await rpc("reunion_terminer",{p_reunion:b.dataset.end})}catch(x){alertBox(x.message)};liste()})
 }catch(e){listEl.innerHTML=`<p class="error">${esc(e.message)}</p>`}}
 const alertBox=m=>{listEl.insertAdjacentHTML("afterbegin",`<p class="error">${esc(m)}</p>`)}

 /* ---------- Dans la réunion ---------- */
 async function entrer(id){if(R)return
  const info=(await rpc("reunion_liste").catch(()=>[])).find(x=>x.id===id)||{titre:"Réunion",video:true}
  if(!ice){try{ice=await rpc("appel_config")}catch{ice=[{urls:["stun:stun.l.google.com:19302"]}]}}
  const el=document.createElement("div");el.className="reu";el.setAttribute("role","dialog");el.setAttribute("aria-label","Réunion BREK-AYITI")
  el.innerHTML=`<div class="reu-top"><b>${esc(info.titre)}</b><span class="reu-st">Connexion…</span></div><div class="reu-grid"></div>
   <button class="reu-son" hidden>🔊 Touchez ici pour entendre</button>
   <div class="reu-bar"><button data-a="mic">🎤<small>Micro</small></button>${info.video?`<button data-a="cam">📷<small>Caméra</small></button>`:""}<button class="reu-no" data-a="out">✆<small>Quitter</small></button></div>`
  document.body.append(el)
  R={id,el,peers:new Map(),last:0,video:info.video,stop:false,grid:el.querySelector(".reu-grid"),st:el.querySelector(".reu-st")}
  try{R.local=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1},video:info.video?{facingMode:"user",width:{ideal:320},height:{ideal:240},frameRate:{ideal:12,max:15}}:false})}
  catch{try{R.local=await navigator.mediaDevices.getUserMedia({audio:true});R.video=false}catch{quitter("Micro refusé : autorisez le micro pour ce site, puis réessayez.");return}}
  tuile("moi","Moi",R.local,true)
  el.querySelector(".reu-son").onclick=e=>{el.querySelectorAll("audio,video").forEach(m=>m.play?.().catch(()=>{}));e.currentTarget.hidden=true}
  el.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>{const a=b.dataset.a
   if(a==="out")return quitter()
   const t=a==="mic"?R.local.getAudioTracks()[0]:R.local.getVideoTracks()[0];if(t){t.enabled=!t.enabled;b.classList.toggle("off",!t.enabled)}})
  window.addEventListener("pagehide",R.ph=()=>{if(R)navigator.sendBeacon&&rpc("reunion_ping",{p_reunion:id,p_quitter:true}).catch(()=>{})})
  history.replaceState(null,"","#reunions")
  await ping(true);poll()
 }
 function tuile(pid,nom,stream,moi){let t=R.grid.querySelector(`[data-p="${pid}"]`)
  if(!t){t=document.createElement("div");t.className="reu-t";t.dataset.p=pid;t.innerHTML=`<video autoplay playsinline ${moi?"muted":""}></video><audio autoplay></audio><span class="reu-ini">${esc((nom||"?")[0])}</span><b>${esc(nom)}</b>`;R.grid.append(t)}
  const v=t.querySelector("video");if(stream&&v.srcObject!==stream){v.muted=true;v.srcObject=stream;v.play?.().catch(()=>{})}
  if(!moi&&stream){const au=t.querySelector("audio");if(au.srcObject!==stream){au.srcObject=stream;au.play?.().catch(()=>{R.el.querySelector(".reu-son").hidden=false})}}
  t.classList.toggle("sans-video",!(stream&&stream.getVideoTracks().length))
  R.grid.dataset.n=R.grid.children.length}
 function tune(pc){const n=Math.max(1,R.peers.size)
  for(const s of pc.getSenders()){if(!s.track)continue;try{const p=s.getParameters();p.encodings=p.encodings?.length?p.encodings:[{}]
   if(s.track.kind==="audio")Object.assign(p.encodings[0],{maxBitrate:24000,priority:"high",networkPriority:"high"})
   else Object.assign(p.encodings[0],{maxBitrate:n>4?100000:n>2?150000:220000,maxFramerate:12,priority:"very-low",networkPriority:"very-low"})
   s.setParameters(p).catch(()=>{})}catch{}}}
 function peer(pid,nom){let P=R.peers.get(pid);if(P)return P
  const pc=new RTCPeerConnection({iceServers:ice,bundlePolicy:"max-bundle"});P={pc,nom,pend:[],tries:0};R.peers.set(pid,P)
  R.local.getTracks().forEach(t=>pc.addTrack(t,R.local))
  pc.onicecandidate=e=>{if(e.candidate)rpc("reunion_signal",{p_reunion:R.id,p_a:pid,p_type:"ice",p_payload:e.candidate.toJSON()}).catch(()=>{})}
  pc.ontrack=e=>{try{if("jitterBufferTarget" in e.receiver)e.receiver.jitterBufferTarget=200}catch{};tuile(pid,P.nom,e.streams[0])}
  pc.onconnectionstatechange=()=>{const s=pc.connectionState
   if(s==="connected"){P.tries=0;tune(pc);R.peers.forEach(x=>tune(x.pc))}
   if((s==="failed"||s==="disconnected")&&P.offreur){clearTimeout(P.rt);P.rt=setTimeout(()=>{if(R&&pc.connectionState!=="connected"&&P.tries++<4)offre(pid,true)},s==="failed"?200:3000)}}
  tuile(pid,nom,null);return P}
 async function offre(pid,restart){const P=R.peers.get(pid);if(!P)return;P.offreur=true
  try{if(restart&&P.tries>=2)try{P.pc.setConfiguration({...P.pc.getConfiguration(),iceTransportPolicy:"relay"})}catch{}
   const o=await P.pc.createOffer(restart?{iceRestart:true}:{});o.sdp=opus(o.sdp);await P.pc.setLocalDescription(o)
   await rpc("reunion_signal",{p_reunion:R.id,p_a:pid,p_type:"offre",p_payload:{sdp:o.sdp}})}catch(e){console.warn("reunion",e.message)}}
 const flush=async P=>{if(!P.pc.remoteDescription)return;for(const c of P.pend.splice(0))try{await P.pc.addIceCandidate(c)}catch{}}
 function retirer(pid){const P=R.peers.get(pid);if(!P)return;try{P.pc.close()}catch{};R.peers.delete(pid);R.grid.querySelector(`[data-p="${pid}"]`)?.remove();R.grid.dataset.n=R.grid.children.length}

 async function ping(first){if(!R||R.stop)return;clearTimeout(R.pt)
  try{const l=await rpc("reunion_ping",{p_reunion:R.id});const moi=l.find(x=>x.moi),autres=l.filter(x=>!x.moi),ids=new Set(autres.map(x=>x.membre_id))
   R.st.textContent=`${l.length} participant${l.length>1?"s":""} · ${l.map(x=>x.moi?"vous":x.nom).join(", ")}`
   for(const x of autres){const Q=R.peers.get(x.membre_id);if(Q&&Q.nom!==x.nom){Q.nom=x.nom;const t=R.grid.querySelector(`[data-p="${x.membre_id}"]`);if(t){t.querySelector("b").textContent=x.nom;t.querySelector(".reu-ini").textContent=(x.nom||"?")[0]}}
    if(!Q){peer(x.membre_id,x.nom);if(first||new Date(x.entre)<new Date(moi?.entre||0))offre(x.membre_id)}}
   for(const pid of [...R.peers.keys()])if(!ids.has(pid))retirer(pid)
  }catch(e){if(/terminée/.test(e.message))return quitter("La réunion a été close par l’organisateur.");R.st.textContent="Connexion instable… "+e.message}
  R.pt=setTimeout(()=>ping(false),5000)}
 async function poll(){if(!R||R.stop)return;clearTimeout(R.qt)
  try{const rows=await rpc("reunion_recevoir",{p_reunion:R.id,p_apres:R.last})
   for(const s of rows){R.last=Math.max(R.last,s.id)
    if(s.type==="parti"){retirer(s.de);continue}
    const P=peer(s.de,R.peers.get(s.de)?.nom||"…")
    if(s.type==="offre"){try{await P.pc.setRemoteDescription({type:"offer",sdp:s.payload.sdp});await flush(P);const a=await P.pc.createAnswer();a.sdp=opus(a.sdp);await P.pc.setLocalDescription(a)
      await rpc("reunion_signal",{p_reunion:R.id,p_a:s.de,p_type:"reponse",p_payload:{sdp:a.sdp}})}catch(e){console.warn("reunion",e.message)}}
    else if(s.type==="reponse"){try{if(P.pc.signalingState==="have-local-offer"){await P.pc.setRemoteDescription({type:"answer",sdp:s.payload.sdp});await flush(P)}}catch(e){console.warn("reunion",e.message)}}
    else if(s.type==="ice"){P.pend.push(s.payload);await flush(P)}}}catch(e){console.warn("reunion",e.message)}
  R.qt=setTimeout(poll,R.peers.size?800:1500)}
 function quitter(msg){if(!R)return;const r=R;R=null;r.stop=true;clearTimeout(r.pt);clearTimeout(r.qt);window.removeEventListener("pagehide",r.ph)
  rpc("reunion_ping",{p_reunion:r.id,p_quitter:true}).catch(()=>{})
  r.peers.forEach(P=>{try{P.pc.close()}catch{}});r.local?.getTracks().forEach(t=>t.stop())
  if(msg){r.el.querySelector(".reu-st").textContent=msg;r.el.querySelector(".reu-bar").innerHTML="";setTimeout(()=>r.el.remove(),2500)}else r.el.remove()
  liste()}

 liste();listT=setInterval(()=>{if(!document.hidden&&box.offsetParent)liste()},15000)
 return{stop(){clearInterval(listT);if(R)quitter()}}
}
