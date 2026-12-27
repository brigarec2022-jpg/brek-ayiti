// BREK-AYITI · Appels audio et vidéo entre responsables (réseau fermé, de téléphone à téléphone)
// Signalisation par la base BREK (appel_signal / appel_recevoir) ; le son et l'image passent en direct, chiffrés (WebRTC).
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))
const uuid=()=>crypto.randomUUID?crypto.randomUUID():"10000000-1000-4000-8000-100000000000".replace(/[018]/g,c=>(c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>c/4).toString(16))
const mmss=s=>`${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`
let REP=new URLSearchParams(location.search).get("rep") /* ouvert depuis la notification « Répondre » : décrocher tout de suite */
const STATUT={termine:"Terminé",manque:"Manqué",refus:"Refusé",occupe:"Occupé",sonne:"Sans réponse",en_cours:"En cours"}

export function init(box,jeton,sb,photoUrl,push){
 let last=null,call=null,ice=null,timer=null,annTimer=null,actx=null,ringT=null,stopped=false
 const seen=new Set()
 const rpc=async(n,a)=>{const {data,error}=await sb.rpc(n,{p_jeton:jeton,...a});if(error)throw error;return data}
 const send=(a,appel,type,payload=null)=>rpc("appel_signal",{p_a:String(a),p_appel:appel,p_type:type,p_payload:payload}).catch(e=>console.warn("signal",e.message))

 box.innerHTML=`<section class="panel"><h2>📞 Appels BREK-AYITI</h2>
  <p class="muted">Réseau fermé : seuls les responsables de BREK-AYITI peuvent appeler et être appelés. Aucun numéro de téléphone n’apparaît. Le son et l’image passent directement d’un téléphone à l’autre, chiffrés ; rien n’est enregistré.</p>
  <div class="call-tip"><b>Pour recevoir les appels, gardez cette page ouverte.</b> Un point vert ● montre qui a sa page ouverte et peut répondre maintenant.
   <div class="actions"><button class="secondary" id="cl-on">🔔 Activer la sonnerie et les notifications</button></div>
   <p class="muted" id="cl-push">Une fois activé, votre téléphone sonne et affiche les nouveaux messages même quand cette page est fermée.</p></div>
  <div id="cl-list" class="cl-list"><p>Chargement…</p></div></section>
  <section class="panel"><h2>Historique</h2><div id="cl-hist"><p class="muted">Aucun appel.</p></div></section>`
 const listEl=box.querySelector("#cl-list"),histEl=box.querySelector("#cl-hist")
 const onB=box.querySelector("#cl-on"),pushP=box.querySelector("#cl-push")
 const pushUI=ok=>{if(ok){onB.textContent="✓ Sonnerie et notifications activées";onB.disabled=true;pushP.textContent="Votre téléphone est enregistré : il sonne pour les appels et affiche les nouveaux messages, même page fermée."}}
 if(push)push(false).then(pushUI).catch(()=>{})
 onB.onclick=async()=>{unlockAudio();onB.disabled=true;onB.textContent="Activation…"
  let ok=false;try{ok=push?await push(true):false}catch{}
  if(!ok){try{if("Notification" in window&&Notification.permission==="default")await Notification.requestPermission()}catch{}}
  if(ok)pushUI(true);else{onB.disabled=false;onB.textContent=("Notification" in window&&Notification.permission==="denied")?"🔕 Notifications bloquées : autorisez-les dans les réglages du navigateur":"🔔 Réessayer";pushP.textContent="Sans notifications, gardez cette page ouverte pour recevoir les appels."}}

 const loadAnn=async()=>{try{const a=await rpc("appel_annuaire",{});
  listEl.innerHTML=!a.length?`<p class="muted">Aucun autre responsable n’a encore de fonction dans le système.</p>`:a.map(r=>`<div class="cl-row">
   <span class="cl-av">${r.photo?`<img src="${photoUrl(r.photo)}" alt="">`:esc((r.prenom||"?")[0])}<i class="${r.en_ligne?"on":""}" title="${r.en_ligne?"Page ouverte":"Hors ligne"}"></i></span>
   <span class="cl-who"><b>${esc(r.prenom)} ${esc(r.nom)}</b><small>${esc(r.fonction)}${r.en_ligne?" · <em>en ligne</em>":""}</small></span>
   <span class="cl-btns"><button class="secondary" data-call="${esc(r.id)}" data-v="0" title="Appel audio" aria-label="Appel audio à ${esc(r.prenom)}">📞</button><button class="secondary" data-call="${esc(r.id)}" data-v="1" title="Appel vidéo" aria-label="Appel vidéo à ${esc(r.prenom)}">🎥</button></span></div>`).join("")
  listEl.querySelectorAll("[data-call]").forEach(b=>b.onclick=()=>{const r=a.find(x=>String(x.id)===b.dataset.call);startCall(r,b.dataset.v==="1")})
 }catch(e){listEl.innerHTML=`<p class="error">${esc(e.message)}</p>`}}
 const loadHist=async()=>{try{const h=await rpc("appel_historique",{});if(!h.length)return
  histEl.innerHTML=h.map(x=>`<div class="cl-h ${x.statut==="manque"&&!x.sortant?"miss":""}"><span>${x.sortant?"↗":"↙"} ${x.video?"🎥":"📞"}</span><span><b>${esc(x.autre||"")}</b><small>${new Date(x.debut).toLocaleString("fr-FR",{timeZone:"America/Port-au-Prince",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})} · ${STATUT[x.statut]||x.statut}${x.duree?` · ${mmss(x.duree)}`:""}</small></span></div>`).join("")}catch{}}

 /* ---------- Sonnerie ---------- */
 function unlockAudio(){try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();actx.resume()}catch{}}
 function ring(on,out=false){clearInterval(ringT);ringT=null;try{navigator.vibrate?.(0)}catch{}
  if(!on)return
  const beep=()=>{if(!actx)return;const t=actx.currentTime;[0,out?0:.45].forEach((d,i)=>{if(out&&i)return
   const o=actx.createOscillator(),g=actx.createGain();o.frequency.value=out?425:(i?660:880);o.connect(g);g.connect(actx.destination)
   g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(out?.08:.25,t+d+.03);g.gain.setValueAtTime(out?.08:.25,t+d+(out?1:.35));g.gain.linearRampToValueAtTime(0,t+d+(out?1.05:.4))
   o.start(t+d);o.stop(t+d+(out?1.1:.45))})
   if(!out)try{navigator.vibrate?.([400,200,400])}catch{}}
  beep();ringT=setInterval(beep,out?3000:2000)}

 /* ---------- Écran d'appel ---------- */
 function screen(c){const el=document.createElement("div");el.className="call";el.setAttribute("role","dialog");el.setAttribute("aria-label","Appel BREK-AYITI")
  el.innerHTML=`<video class="call-remote" autoplay playsinline></video>
   <div class="call-top">${c.photo?`<img src="${photoUrl(c.photo)}" alt="">`:`<span class="call-ini">${esc((c.nom||"?")[0])}</span>`}
    <div><b>${esc(c.nom)}</b><small>${esc(c.fonction||"")}</small><span class="call-st">…</span><span class="call-q"></span></div></div>
   <audio class="call-aud" autoplay playsinline></audio><button class="call-son" hidden>🔊 Touchez ici pour entendre</button>
   <video class="call-local" autoplay playsinline muted></video>
   <div class="call-bar"></div>`
  document.body.appendChild(el);c.el=el;c.st=el.querySelector(".call-st");c.bar=el.querySelector(".call-bar");c.q=el.querySelector(".call-q")
  const sb_=el.querySelector(".call-son");sb_.onclick=()=>{el.querySelectorAll("audio,video.call-remote").forEach(m=>m.play?.().catch(()=>{}));sb_.hidden=true}
  el.classList.toggle("audio",!c.video);el.classList.add("pre");return el}
 const status=t=>{if(call?.st)call.st.textContent=t}
 function controls(kind){if(!call)return;const c=call
  if(kind==="ring"){c.bar.innerHTML=`<button class="call-no" data-a="no" aria-label="Refuser">✕<small>Refuser</small></button><button class="call-yes" data-a="yes" aria-label="Répondre">${c.video?"🎥":"📞"}<small>Répondre</small></button>`}
  else c.bar.innerHTML=`<button data-a="mic" aria-label="Couper le micro">🎤<small>Micro</small></button>
   ${c.video?`<button data-a="cam" aria-label="Couper la caméra">📷<small>Caméra</small></button><button data-a="flip" aria-label="Changer de caméra">🔄<small>Tourner</small></button>`:""}
   <button class="call-no" data-a="end" aria-label="Raccrocher">✆<small>Raccrocher</small></button>`
  c.bar.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>act(b.dataset.a,b))}
 async function act(a,b){const c=call;if(!c)return
  if(a==="yes")return accept()
  if(a==="no"){send(c.peer,c.id,"refus");return end("Appel refusé",true)}
  if(a==="end"){send(c.peer,c.id,"fin");return end("Appel terminé",true)}
  if(a==="mic"){const t=c.local?.getAudioTracks()[0];if(t){t.enabled=!t.enabled;b.classList.toggle("off",!t.enabled)}}
  if(a==="cam"){const t=c.local?.getVideoTracks()[0];if(t){t.enabled=!t.enabled;b.classList.toggle("off",!t.enabled)}}
  if(a==="flip"){c.facing=c.facing==="user"?"environment":"user"
   try{const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:c.facing}}),nt=s.getVideoTracks()[0],old=c.local.getVideoTracks()[0]
    c.pc.getSenders().find(x=>x.track?.kind==="video")?.replaceTrack(nt);c.local.removeTrack(old);old.stop();c.local.addTrack(nt);c.el.querySelector(".call-local").srcObject=c.local}catch{}}}

 async function media(video){return navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1},video:video?{facingMode:"user",width:{ideal:480},height:{ideal:360},frameRate:{ideal:15,max:20}}:false})}
 /* Ti done : son an pase anvan tout bagay — Opus ak koreksyon pèt (FEC), videyo limite */
 const opus=sdp=>{const m=sdp.match(/a=rtpmap:(\d+) opus\/48000/i);if(!m)return sdp;const pt=m[1]
  return sdp.replace(new RegExp("a=fmtp:"+pt+" ([^\r\n]*)"),(x,f)=>{const o=Object.fromEntries(f.split(";").filter(Boolean).map(k=>k.split("=")));Object.assign(o,{useinbandfec:"1",usedtx:"0",stereo:"0","sprop-stereo":"0",maxaveragebitrate:"24000",maxplaybackrate:"16000",minptime:"20"});return "a=fmtp:"+pt+" "+Object.entries(o).map(([k,v])=>k+"="+v).join(";")})
  .replace(/a=ptime:\d+\r?\n/g,"").replace(/(a=rtpmap:\d+ opus\/48000[^\r\n]*\r?\n)/i,"$1a=ptime:40\r\n")}
 async function tune(pc,vmax,amax){for(const s of pc.getSenders()){if(!s.track)continue;try{const p=s.getParameters();p.encodings=p.encodings?.length?p.encodings:[{}]
   if(s.track.kind==="audio")Object.assign(p.encodings[0],{maxBitrate:amax||24000,priority:"high",networkPriority:"high"})
   else{Object.assign(p.encodings[0],{active:vmax!==0,maxBitrate:vmax||300000,maxFramerate:15,priority:"very-low",networkPriority:"very-low"});p.degradationPreference="maintain-framerate"}
   await s.setParameters(p)}catch{}}}
 async function quality(){const c=call;if(!c?.pc||!c.q)return;try{const r=await c.pc.getStats();let rtt=null,lost=0,recv=0,relay=false,pair
   r.forEach(x=>{if(x.type==="candidate-pair"&&x.nominated&&x.state==="succeeded")pair=x;if(x.type==="inbound-rtp"&&x.kind==="audio"){lost=x.packetsLost||0;recv=x.packetsReceived||0}})
   if(pair){rtt=pair.currentRoundTripTime;const lc=r.get(pair.localCandidateId),rc=r.get(pair.remoteCandidateId);relay=(lc?.candidateType==="relay"||rc?.candidateType==="relay")}
   const dl=lost-(c.ql||0),dr=recv-(c.qr||0);c.ql=lost;c.qr=recv;const pct=dr+dl>0?Math.round(100*dl/(dr+dl)):0,ms=rtt!=null?Math.round(rtt*1000):null
   const bon=(ms==null||ms<250)&&pct<3,fe=(ms!=null&&ms>500)||pct>10
   c.q.textContent="Rezo : "+(fe?"fèb":bon?"bon":"mwayen")+(ms!=null?" · "+ms+" ms":"")+(pct?" · pèt "+pct+" %":"")+(relay?" · relè":"")
   c.q.className="call-q "+(fe?"q-fe":bon?"q-bon":"q-my")
   /* Rezo fèb : son an an premye — videyo a kanpe, son an desann a 16 kb/s ; li remonte lè rezo a bon ankò pandan 15 s */
   c.good=bon?(c.good||0)+1:0
   if(fe&&!c.low){c.low=true;tune(c.pc,c.video?0:undefined,16000);if(c.video)status("Rezo fèb : videyo a kanpe pou son an pase")}
   else if(c.low&&c.good>=5){c.low=false;tune(c.pc,c.video?300000:undefined,24000)}}catch{}}
 async function makePC(){if(!ice){try{ice=await rpc("appel_config",{})}catch{ice=[{urls:["stun:stun.l.google.com:19302"]}]}}
  const c=call,pc=new RTCPeerConnection({iceServers:ice,bundlePolicy:"max-bundle",iceCandidatePoolSize:2});c.pc=pc
  pc.onicecandidate=e=>{if(!e.candidate)return;const x=e.candidate.toJSON();if(c.ready)send(c.peer,c.id,"ice",x);else(c.iceQ=c.iceQ||[]).push(x)}
  pc.ontrack=e=>{/* tanpon kont rezo k ap sote : son an pi estab (0,2 s reta) */try{if("jitterBufferTarget" in e.receiver)e.receiver.jitterBufferTarget=e.track.kind==="audio"?200:300;else e.receiver.playoutDelayHint=e.track.kind==="audio"?.2:.3}catch{}
   const st=e.streams[0],v=c.el.querySelector(".call-remote"),au=c.el.querySelector(".call-aud"),son=c.el.querySelector(".call-son")
   if(e.track.kind==="audio"&&au.srcObject!==st){au.srcObject=st;au.play?.().catch(()=>{son.hidden=false})}
   if(v.srcObject!==st){v.muted=true;v.srcObject=st;v.play?.().catch(()=>{})}}
  pc.onconnectionstatechange=()=>{const s=pc.connectionState
   if(s==="connected"&&!c.t0){c.t0=Date.now();c.el.classList.remove("pre");ring(false);controls("live");tune(pc);timer=setInterval(()=>{if(!c.lost)status(mmss(Math.round((Date.now()-c.t0)/1000)));if(((Date.now()-c.t0)/1000|0)%3===0)quality()},1000)}
   if(s==="connected"&&c.t0){clearTimeout(c.dT);c.tries=0;if(c.lost){c.lost=false;status(mmss(Math.round((Date.now()-c.t0)/1000)))}}
   if(s==="disconnected"){c.lost=true;status("Rezo a koupe… n ap rekonekte");clearTimeout(c.dT);c.dT=setTimeout(()=>{if(call===c&&pc.connectionState!=="connected")reconnect()},2500)}
   if(s==="failed"){c.lost=true;reconnect()}}
  c.local.getTracks().forEach(t=>pc.addTrack(t,c.local));c.el.querySelector(".call-local").srcObject=c.video?c.local:null
  return pc}
 /* Rekoneksyon (ICE restart) : se moun ki rele a ki relanse, jiska 4 fwa, san koupe apèl la */
 async function reconnect(){const c=call;if(!c?.pc||c.restarting)return
  if(!c.out){clearTimeout(c.gT);c.gT=setTimeout(()=>{if(call===c&&c.pc.connectionState!=="connected"){send(c.peer,c.id,"fin");end("Apèl la koupe : rezo a twò fèb. Rele ankò.",false)}},45000);return}
  if((c.tries=(c.tries||0)+1)>4){send(c.peer,c.id,"fin");return end("Apèl la koupe : rezo a twò fèb. Rele ankò, oswa voye yon mesaj vokal.",false)}
  c.restarting=true;status("Rezo a koupe… n ap rekonekte ("+c.tries+")")
  try{if(c.tries>=2)try{c.pc.setConfiguration({...c.pc.getConfiguration(),iceTransportPolicy:"relay"})}catch{}
   const o=await c.pc.createOffer({iceRestart:true});o.sdp=opus(o.sdp);await c.pc.setLocalDescription(o)
   await send(c.peer,c.id,"offre",{sdp:o.sdp,video:c.video,restart:true})}catch{}
  c.restarting=false;clearTimeout(c.dT);c.dT=setTimeout(()=>{if(call===c&&c.pc.connectionState!=="connected")reconnect()},9000)}
 const flushIce=async()=>{const c=call;if(!c?.pc?.remoteDescription)return;for(const x of c.pend.splice(0))try{await c.pc.addIceCandidate(x)}catch{}}

 async function startCall(r,video){if(call)return;unlockAudio()
  call={id:uuid(),peer:r.id,nom:`${r.prenom} ${r.nom}`,fonction:r.fonction,photo:r.photo,video,out:true,pend:[],facing:"user"}
  screen(call);controls("live");status("Accès au micro"+(video?" et à la caméra…":"…"))
  try{call.local=await media(video)}catch(e){return end("Micro"+(video?" ou caméra":"")+" refusé : autorisez-le dans le navigateur, puis réessayez.",false)}
  const pc=await makePC();const o=await pc.createOffer();o.sdp=opus(o.sdp);await pc.setLocalDescription(o);tune(pc)
  await send(r.id,call.id,"offre",{sdp:o.sdp,video});if(!call)return;call.ready=true;for(const x of (call.iceQ||[]).splice(0))send(r.id,call.id,"ice",x);status(r.en_ligne?"Ça sonne…":"Ça sonne sur son téléphone… (s’il a activé les notifications)");ring(true,true)
  const id=call.id;setTimeout(()=>{if(call?.id===id&&!call.t0){send(call.peer,id,"fin");end("Pas de réponse",false)}},60000)
  let k=0;const rr=setInterval(()=>{if(call?.id!==id||call.t0||call.pc?.remoteDescription||++k>4)return clearInterval(rr);rpc("appel_resonner",{p_appel:id}).catch(()=>{})},12000);poll()}

 function incoming(s){unlockAudio()
  call={ready:true,id:s.appel,peer:s.de,nom:(s.de_nom||"").split(" — ")[0],fonction:(s.de_nom||"").split(" — ")[1]||"",photo:s.de_photo,video:!!s.payload?.video,out:false,offer:s.payload?.sdp,pend:[],facing:"user"}
  screen(call);controls("ring");status(call.video?"Appel vidéo BREK-AYITI…":"Appel audio BREK-AYITI…");ring(true)
  if(REP&&REP===s.appel){REP=null;try{const u=new URL(location.href);u.searchParams.delete("rep");history.replaceState(null,"",u)}catch{};setTimeout(()=>{if(call?.id===s.appel&&!call.pc)accept()},300)}
  try{if(document.hidden&&"Notification" in window&&Notification.permission==="granted"){const n=new Notification("BREK-AYITI · Appel de "+call.nom,{body:(call.fonction||"")+(call.video?" — appel vidéo":" — appel audio"),tag:"brek-appel",requireInteraction:true});n.onclick=()=>{window.focus();n.close()}}}catch{}
  const id=call.id;setTimeout(()=>{if(call?.id===id&&!call.pc)end("Appel manqué",false)},50000)}
 async function accept(){const c=call;ring(false);status("Connexion…");controls("live")
  try{c.local=await media(c.video)}catch{try{c.local=await media(false);c.video=false;c.el.classList.add("audio")}catch{send(c.peer,c.id,"refus");return end("Micro refusé : autorisez-le dans le navigateur.",false)}}
  try{const pc=await makePC();await pc.setRemoteDescription({type:"offer",sdp:c.offer});await flushIce()
   const a=await pc.createAnswer();a.sdp=opus(a.sdp);await pc.setLocalDescription(a);tune(pc);await send(c.peer,c.id,"reponse",{sdp:a.sdp})}catch(e){send(c.peer,c.id,"fin");return end("Appel impossible : réessayez.",false)}
  poll()}

 function end(msg,quick){const c=call;if(!c)return;call=null;ring(false);clearInterval(timer);clearTimeout(c.dT);clearTimeout(c.gT)
  try{c.pc?.close()}catch{};c.local?.getTracks().forEach(t=>t.stop())
  if(c.st)c.st.textContent=msg;if(c.bar)c.bar.innerHTML="";setTimeout(()=>c.el?.remove(),quick?600:2600);setTimeout(loadHist,800)}

 /* ---------- Réception des signaux ---------- */
 async function poll(){if(stopped)return;clearTimeout(poll.t)
  try{const rows=await rpc("appel_recevoir",{p_apres:last??0})
   if(last===null){last=rows.length?rows[rows.length-1].id:0
    const fini=new Set(rows.filter(r=>["fin","refus"].includes(r.type)).map(r=>r.appel))
    const o=rows.filter(r=>r.type==="offre"&&!r.payload?.restart&&!fini.has(r.appel)&&Date.now()-new Date(r.created_at)<60000).pop();if(o&&!call){seen.add(o.appel);incoming(o)}
    if(o&&call)rows.filter(r=>r.type==="ice"&&r.appel===o.appel).forEach(r=>call.pend.push(r.payload))}
   else for(const s of rows){last=Math.max(last,s.id);if(seen.has(s.appel+s.type+s.id))continue;seen.add(s.appel+s.type+s.id)
    if(s.type==="offre"&&s.payload?.restart){if(call?.id===s.appel&&call.pc&&!call.out){try{await call.pc.setRemoteDescription({type:"offer",sdp:s.payload.sdp});await flushIce()
      const a=await call.pc.createAnswer();a.sdp=opus(a.sdp);await call.pc.setLocalDescription(a);await send(call.peer,call.id,"reponse",{sdp:a.sdp,restart:true});status("Rezo a koupe… n ap rekonekte")}catch(e){console.warn("restart",e.message)}}continue}
    if(s.type==="offre"){if(call&&call.id!==s.appel){send(s.de,s.appel,"occupe");continue}if(!call)incoming(s);continue}
    if(!call||call.id!==s.appel)continue
    if(s.type==="ice"){call.pend.push(s.payload);await flushIce()}
    else if(s.type==="reponse"&&s.payload?.restart&&call.out&&call.pc){try{if(call.pc.signalingState==="have-local-offer"){await call.pc.setRemoteDescription({type:"answer",sdp:s.payload.sdp});await flushIce()}}catch(e){console.warn("restart",e.message)}}
    else if(s.type==="reponse"&&call.out&&call.pc&&!call.pc.remoteDescription){await call.pc.setRemoteDescription({type:"answer",sdp:s.payload.sdp});ring(false);status("Connexion…");await flushIce()}
    else if(s.type==="refus")end("Appel refusé",false)
    else if(s.type==="occupe")end("Occupé : il est déjà en communication",false)
    else if(s.type==="fin")end(call.t0?"Appel terminé":(call.out?"Appel terminé":"Appel manqué"),false)}
  }catch(e){console.warn("appels",e.message)}
  poll.t=setTimeout(poll,call?700:(document.hidden?4000:2500))}

 loadAnn();loadHist();poll();annTimer=setInterval(()=>{if(!document.hidden&&box.offsetParent)loadAnn()},15000)
 document.addEventListener("visibilitychange",()=>{if(!document.hidden)poll()})
 window.addEventListener("pagehide",()=>{if(call)send(call.peer,call.id,"fin")})
 return{stop(){stopped=true;clearInterval(annTimer);clearTimeout(poll.t)}}
}
