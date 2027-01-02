// BREK-AYITI · Espace membre (inscription sur invitation, suivi, carte, administration)
// Tout reste dans le Supabase de BREK : fiches dans la base, pièces d'identité dans un dépôt privé.
import {createClient} from "https://esm.sh/@supabase/supabase-js@2"
import * as VOC from "/membre/vocal.js?v=20261227b"
import * as PJ from "/membre/pj.js?v=20261227a"

const SB_URL="https://arefkpzykkhfzoizsbap.supabase.co"
const sb=createClient(SB_URL,"sb_publishable_qSyrtmo9Iijl7eakvc6UnA_7TyEbXC1")
const SITE="https://brek-ayiti.pages.dev"
const KEY="brek-membre-jeton"
const OBJECTIF=12
const DEPTS=["Artibonite","Centre","Grand'Anse","Nippes","Nord","Nord-Est","Nord-Ouest","Ouest","Sud","Sud-Est","Diaspora"]
const app=document.getElementById("app")
const qs=new URLSearchParams(location.search)
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))
const store={get(){try{return localStorage.getItem(KEY)}catch{return null}},set(v){try{localStorage.setItem(KEY,v)}catch{}}}
const photoUrl=p=>p?`${SB_URL}/storage/v1/object/public/membres-photos/${p}`:""
const fold=s=>String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-")
const fmtDate=d=>d?new Date(d).toLocaleDateString("fr-FR",{day:"numeric",month:"long",year:"numeric"}):""
const TITRE={fondateur:"Fondateur / Concepteur",cofondateur:"Cofondateur",membre:"Membre"}
const TITRE_COUL={fondateur:"#b38a36",cofondateur:"#b9002c",membre:"#206747"}
const STATUT={en_attente:"En attente de vérification",valide:"Membre validé",rejete:"Inscription refusée"}
let geo=null
async function communesOf(dept){
 if(!geo){try{geo=await (await fetch("/barometre/geo-2026.json")).json()}catch{geo=[]}}
 const d=geo.find(g=>fold(g.name)===fold(dept));return d?d.communes.map(c=>c.name):[]}

/* ---------- Images : réduire avant l'envoi (connexions lentes) ---------- */
function shrink(file,max=1600,q=.85){
 if(!/^image\//.test(file.type))return Promise.resolve(file)
 return new Promise((ok,ko)=>{const img=new Image();img.onload=()=>{const s=Math.min(1,max/Math.max(img.width,img.height))
  const c=document.createElement("canvas");c.width=Math.round(img.width*s);c.height=Math.round(img.height*s)
  c.getContext("2d").drawImage(img,0,0,c.width,c.height);c.toBlob(b=>b?ok(new File([b],"image.jpg",{type:"image/jpeg"})):ko(new Error("Image illisible")),"image/jpeg",q)}
  img.onerror=()=>ko(new Error("Image illisible"));img.src=URL.createObjectURL(file)})}
const rand=()=>crypto.getRandomValues(new Uint32Array(4)).join("-")
async function session(){
 const {data:{session:s}}=await sb.auth.getSession();if(s?.user)return s.user
 const {data,error}=await sb.auth.signInAnonymously();if(error)throw error;return data.user}
async function upload(bucket,uid,file){
 const ext=file.type==="application/pdf"?"pdf":"jpg"
 const path=`${uid}/${rand()}.${ext}`
 const {error}=await sb.storage.from(bucket).upload(path,file,{contentType:file.type,upsert:false})
 if(error)throw error;return path}

/* ---------- Caméra : ouvrir l'appareil photo du téléphone ou de l'ordinateur ---------- */
function openCamera(facing="user"){
 return new Promise(async(ok,ko)=>{
  if(!navigator.mediaDevices?.getUserMedia){ko(new Error("nocam"));return}
  let stream,face=facing
  const box=document.createElement("div");box.className="cam"
  box.innerHTML=`<div class="cam-in"><video playsinline autoplay muted></video>
   <div class="actions"><button type="button" data-snap>📸 Prendre la photo</button><button type="button" class="secondary" data-flip>🔄 Changer de caméra</button><button type="button" class="secondary" data-close>Annuler</button></div>
   <p class="error" data-err></p></div>`
  document.body.appendChild(box);const v=box.querySelector("video")
  const stop=()=>stream?.getTracks().forEach(t=>t.stop())
  const start=async()=>{stop();try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:face,width:{ideal:1280},height:{ideal:1280}},audio:false});v.srcObject=stream;v.style.transform=face==="user"?"scaleX(-1)":"none"}
   catch(e){box.querySelector("[data-err]").textContent="Caméra indisponible : autorisez l’accès à la caméra, ou choisissez une photo."}}
  await start()
  box.querySelector("[data-flip]").onclick=()=>{face=face==="user"?"environment":"user";start()}
  box.querySelector("[data-close]").onclick=()=>{stop();box.remove();ko(new Error("cancel"))}
  box.querySelector("[data-snap]").onclick=()=>{if(!v.videoWidth)return;const c=document.createElement("canvas");c.width=v.videoWidth;c.height=v.videoHeight
   const x=c.getContext("2d");if(face==="user"){x.translate(c.width,0);x.scale(-1,1)}x.drawImage(v,0,0)
   c.toBlob(b=>{stop();box.remove();ok(b)},"image/jpeg",.92)}
 })}

/* ---------- Studio photo : recadrer et ajuster le béret BREK ---------- */
const beretImg=new Image();beretImg.src="/membership/beret-brek.webp"
function studio(root,onChange){
 const S=720;const st={img:null,zoom:1,px:0,py:0,beret:true,bw:.78,bx:.5,by:.2,rot:0}
 root.innerHTML=`<div class="studio"><canvas width="${S}" height="${S}" aria-label="Aperçu de la photo de carte"></canvas>
  <div class="ctrl"><label class="oath"><input type="checkbox" data-k="beret" checked><span>Porter le béret BREK</span></label>
  <div class="field">Position du béret<div class="pad">
   <button type="button" class="secondary" data-move="0,-1" aria-label="Monter le béret">⬆️ Monter</button>
   <button type="button" class="secondary" data-move="-1,0" aria-label="Déplacer le béret à gauche">⬅️</button>
   <button type="button" class="secondary" data-move="1,0" aria-label="Déplacer le béret à droite">➡️</button>
   <button type="button" class="secondary" data-move="0,1" aria-label="Descendre le béret">⬇️ Descendre</button></div>
   <small>Maintenez le bouton appuyé pour aller plus vite.</small></div>
  <div class="field">Taille du béret<div class="pad taille">
   <button type="button" class="secondary" data-size="-1" aria-label="Rapetisser le béret">➖ Plus petit</button>
   <button type="button" class="secondary" data-size="1" aria-label="Agrandir le béret">➕ Plus grand</button></div>
   <input type="range" min="0.12" max="1.4" step="0.01" value="${st.bw}" data-k="bw" aria-label="Taille du béret"></div>
  <label class="field">Inclinaison du béret<input type="range" min="-35" max="35" step="1" value="0" data-k="rot"></label>
  <label class="field">Zoom de la photo<input type="range" min="0.5" max="2.5" step="0.01" value="1" data-k="zoom"></label>
  <p class="muted">Glissez le béret avec le doigt pour le poser sur la tête. Glissez avec deux doigts, ou en dehors du béret, pour déplacer la photo.</p></div></div>`
 const c=root.querySelector("canvas"),x=c.getContext("2d")
 const draw=()=>{x.fillStyle="#efe3c7";x.fillRect(0,0,S,S);const im=st.img;if(!im)return
  const s=Math.max(S/im.width,S/im.height)*st.zoom,w=im.width*s,h=im.height*s
  x.drawImage(im,(S-w)/2+st.px,(S-h)/2+st.py,w,h)
  if(st.beret&&beretImg.complete){const bw=st.bw*S,bh=bw*beretImg.height/beretImg.width
   x.save();x.translate(st.bx*S,st.by*S);x.rotate(st.rot*Math.PI/180);x.drawImage(beretImg,-bw/2,-bh/2,bw,bh);x.restore()}
  onChange?.()}
 beretImg.onload=draw
 root.querySelectorAll("[data-k]").forEach(i=>i.oninput=()=>{st[i.dataset.k]=i.type==="checkbox"?i.checked:+i.value;draw()})
 root.querySelectorAll("[data-move]").forEach(b=>{const [dx,dy]=b.dataset.move.split(",").map(Number);let t=null
  const step=()=>{st.bx=Math.min(1,Math.max(0,st.bx+dx*.01));st.by=Math.min(1,Math.max(-.15,st.by+dy*.01));draw()}
  const stop=()=>{clearTimeout(t);clearInterval(t);t=null}
  b.addEventListener("pointerdown",e=>{e.preventDefault();stop();step();t=setTimeout(()=>{t=setInterval(step,60)},350)})
  for(const ev of ["pointerup","pointerleave","pointercancel"])b.addEventListener(ev,stop)
  b.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();step()}})})
 root.querySelectorAll("[data-size]").forEach(b=>{const d=+b.dataset.size,r=root.querySelector('[data-k="bw"]');let t=null
  const step=()=>{st.bw=Math.min(1.4,Math.max(.12,+(st.bw*(1+d*.04)).toFixed(3)));r.value=st.bw;draw()}
  const stop=()=>{clearTimeout(t);clearInterval(t);t=null}
  b.addEventListener("pointerdown",e=>{e.preventDefault();stop();step();t=setTimeout(()=>{t=setInterval(step,70)},350)})
  for(const ev of ["pointerup","pointerleave","pointercancel"])b.addEventListener(ev,stop)
  b.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();step()}})})
 let drag=null
 const pos=e=>{const r=c.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height}}
 const onBeret=p=>{if(!st.beret)return false;const bw=st.bw,bh=bw*beretImg.height/beretImg.width;return Math.abs(p.x-st.bx)<bw/2&&Math.abs(p.y-st.by)<bh/2}
 const pointers=new Map()
 c.addEventListener("pointerdown",e=>{c.setPointerCapture(e.pointerId);pointers.set(e.pointerId,pos(e));const p=pos(e)
  drag=pointers.size>1||!onBeret(p)?{mode:"photo",p,px:st.px,py:st.py}:{mode:"beret",p,bx:st.bx,by:st.by};e.preventDefault()})
 c.addEventListener("pointermove",e=>{if(!drag||!pointers.has(e.pointerId))return;pointers.set(e.pointerId,pos(e));const p=pos(e),dx=p.x-drag.p.x,dy=p.y-drag.p.y
  if(drag.mode==="beret"){st.bx=Math.min(1,Math.max(0,drag.bx+dx));st.by=Math.min(1,Math.max(-.1,drag.by+dy))}else{st.px=drag.px+dx*S;st.py=drag.py+dy*S}draw()})
 const end=e=>{pointers.delete(e.pointerId);if(!pointers.size)drag=null}
 c.addEventListener("pointerup",end);c.addEventListener("pointercancel",end)
 return{set(blob){const im=new Image();im.onload=()=>{st.img=im;st.px=st.py=0;draw()};im.src=URL.createObjectURL(blob)},
  has:()=>!!st.img,
  blob:()=>new Promise(ok=>{const o=document.createElement("canvas");o.width=o.height=600;o.getContext("2d").drawImage(c,0,0,600,600);o.toBlob(b=>ok(new File([b],"photo.jpg",{type:"image/jpeg"})),"image/jpeg",.88)})}
}

/* ---------- Formulaire d'inscription (ou à refaire) ---------- */
async function viewForm({ref=null,redo=null,jeton=null}={}){
 let parrain=null
 if(ref){const {data}=await sb.rpc("membre_parrain",{p_code:ref});parrain=data}
 const v=redo||{}
 app.innerHTML=`
 <div class="eyebrow">Le réseau BREK</div>
 <h1>${redo?"Refaire mon inscription":"Votre engagement commence ici."}</h1>
 ${redo?`<div class="panel error"><b>Motif du refus :</b> ${esc(redo.motif)}</div>`:`<p class="lead">Inscrivez-vous, recevez votre lien personnel et invitez au moins ${OBJECTIF} personnes à rejoindre votre équipe. Aucun compte, aucun mot de passe.</p>`}
 ${parrain?`<p class="invited">✓ Vous êtes invité par ${esc(parrain.prenom)} ${esc(parrain.nom)}</p>`:ref?`<p class="muted">Code d’invitation : ${esc(ref)}</p>`:""}
 <form class="panel" id="f" novalidate>
  <h2>Vos informations</h2>
  <div class="fields">
   <label class="field">Prénom<input name="prenom" required maxlength="80" autocomplete="given-name" value="${esc(v.prenom)}"></label>
   <label class="field">Nom<input name="nom" required maxlength="80" autocomplete="family-name" value="${esc(v.nom)}"></label>
   <label class="field">Date de naissance<input name="date_naissance" type="date" required value="${esc(v.date_naissance)}"><small>Il faut avoir au moins 18 ans.</small></label>
   <label class="field">Sexe<select name="sexe" required><option value="">— Choisir —</option>${["Femme","Homme"].map(s=>`<option ${v.sexe===s?"selected":""}>${s}</option>`).join("")}</select></label>
   <label class="field">Téléphone / WhatsApp<input name="telephone" type="tel" required maxlength="30" autocomplete="tel" placeholder="+509 …" value="${esc(v.telephone)}"></label>
   <label class="field">Numéro de CIN / NINU <small>(obligatoire)</small><input name="numero_cin" required minlength="8" maxlength="40" inputmode="text" autocomplete="off" value="${esc(v.numero_cin)}"><small>Sans le numéro de votre carte d’identification nationale, l’inscription ne peut pas être envoyée.</small></label>
   <label class="field">Département<select name="departement" required><option value="">— Choisir —</option>${DEPTS.map(d=>`<option ${v.departement===d?"selected":""}>${d}</option>`).join("")}</select></label>
   <label class="field" id="communeField">Commune<input name="commune" required maxlength="80" list="communes" value="${esc(v.commune)}"><datalist id="communes"></datalist></label>
   <label class="field" id="villageField">Village ou quartier <small>(facultatif)</small><input name="village" maxlength="80" value="${esc(v.village)}"></label>
   <label class="field" id="paysField" hidden>Pays de résidence<input name="pays" maxlength="60" value="${esc(v.pays)}"></label>
  </div>
  <h2>Vos photos</h2>
  <p class="muted">Une photo de vous pour la carte de membre, et une photo de votre pièce d’identité (CIN, passeport ou permis). La pièce d’identité reste dans un dépôt privé : seuls les responsables chargés de la vérification peuvent la voir.</p>
  <h3>1. Photo de vous, avec le béret BREK</h3>
  <details class="gid-foto"${redo?" open":""}><summary>🎬 Gade videyo a anvan: kijan pou w fè foto a ak berè a (1 min 34)</summary><video src="/membre/gid-foto.mp4" poster="/membre/gid-foto.jpg" controls playsinline preload="none"></video></details>
  <div class="actions"><button type="button" class="secondary" id="camPhoto">📷 Prendre une photo</button>
   <label class="btn-file secondary">🖼️ Choisir une photo<input type="file" accept="image/*" id="filePhoto" hidden></label>
   <label class="btn-file secondary" id="capPhoto" hidden>📷 Ouvrir l’appareil photo<input type="file" accept="image/*" capture="user" hidden></label></div>
  <div id="studio" hidden></div>
  <h3>2. Pièce d’identité</h3>
  <p class="muted">CIN, passeport ou permis. Photographiez la pièce à plat, bien lisible.</p>
  <div class="actions"><button type="button" class="secondary" id="camPiece">📷 Photographier la pièce</button>
   <label class="btn-file secondary">📎 Choisir un fichier (photo ou PDF)<input type="file" accept="image/*,application/pdf" id="filePiece" hidden></label>
   <label class="btn-file secondary" id="capPiece" hidden>📷 Ouvrir l’appareil photo<input type="file" accept="image/*" capture="environment" hidden></label></div>
  <p id="pieceInfo" class="success"></p>
  <label class="oath"><input type="checkbox" name="serment" required ${v.prenom?"checked":""}><span>Je m’engage à respecter les valeurs de BREK : compétence, intégrité, honnêteté, engagement, responsabilité, loyauté, altruisme et esprit de sacrifice. Je certifie que les informations données sont exactes.</span></label>
  <p id="err" class="error" role="alert"></p>
  <div class="actions"><button type="submit" id="go">${redo?"Renvoyer mon inscription":"Envoyer mon inscription"}</button></div>
  <p class="privacy">Vos informations servent uniquement à vérifier votre adhésion et à organiser le réseau. Elles ne sont ni vendues ni partagées avec un service extérieur.</p>
 </form>`
 const f=document.getElementById("f"),err=document.getElementById("err"),go=document.getElementById("go")
 const syncDept=async()=>{const d=f.departement.value,dia=d==="Diaspora"
  document.getElementById("paysField").hidden=!dia;f.commune.previousSibling.textContent=dia?"Ville":"Commune";document.getElementById("villageField").hidden=dia
  document.getElementById("communes").innerHTML=(dia?[]:await communesOf(d)).map(c=>`<option value="${esc(c)}">`).join("")}
 f.departement.onchange=syncDept;syncDept()
 const st=studio(document.getElementById("studio"));let piece=null
 const showStudio=b=>{document.getElementById("studio").hidden=false;st.set(b);document.getElementById("studio").scrollIntoView({behavior:"smooth",block:"center"})}
 const setPiece=b=>{piece=b;document.getElementById("pieceInfo").textContent=b?"✓ Pièce d’identité ajoutée ("+(b.type==="application/pdf"?"PDF":"photo")+")":""}
 const cam=async(face,done,fallbackId)=>{try{done(await openCamera(face))}catch(e){if(e.message==="nocam"){const l=document.getElementById(fallbackId);l.hidden=false;l.querySelector("input").click()}}}
 document.getElementById("camPhoto").onclick=()=>cam("user",showStudio,"capPhoto")
 document.getElementById("camPiece").onclick=()=>cam("environment",setPiece,"capPiece")
 for(const [id,fn] of [["filePhoto",showStudio],["filePiece",setPiece]])document.getElementById(id).onchange=e=>e.target.files[0]&&fn(e.target.files[0])
 document.querySelector("#capPhoto input").onchange=e=>e.target.files[0]&&showStudio(e.target.files[0])
 document.querySelector("#capPiece input").onchange=e=>e.target.files[0]&&setPiece(e.target.files[0])
 f.onsubmit=async e=>{e.preventDefault();err.textContent=""
  const d=Object.fromEntries(new FormData(f).entries())
  const need=[["prenom","le prénom"],["nom","le nom"],["date_naissance","la date de naissance"],["telephone","le téléphone"],["sexe","le sexe"],["departement","le département"],["commune",d.departement==="Diaspora"?"la ville":"la commune"]]
  for(const [k,l] of need)if(!String(d[k]||"").trim()){err.textContent="Indiquez "+l+".";return}
  if(String(d.numero_cin||"").replace(/[^0-9A-Za-z]/g,"").length<8){err.textContent="Indiquez le numéro de votre CIN / NINU : il est obligatoire.";f.numero_cin.focus();return}
  const age=(Date.now()-new Date(d.date_naissance))/31557600000
  if(!(age>=18)){err.textContent="Il faut avoir au moins 18 ans pour devenir membre.";return}
  if(!st.has()){err.textContent="Prenez ou choisissez votre photo.";return}
  if(!piece){err.textContent="Ajoutez la photo de votre pièce d’identité.";return}
  if(!f.serment.checked){err.textContent="Cochez l’engagement pour continuer.";return}
  go.disabled=true;go.textContent="Envoi en cours…"
  try{
   const u=await session()
   const [photo,pieceFile]=await Promise.all([st.blob(),shrink(piece)])
   const fp=await empreintes(piece,photo).catch(()=>({}))
   const photo_path=await upload("membres-photos",u.id,photo)
   const piece_path=await upload("membres-pieces",u.id,pieceFile)
   const p={prenom:d.prenom,nom:d.nom,date_naissance:d.date_naissance,sexe:d.sexe,telephone:d.telephone,departement:d.departement,
    commune:d.commune,pays:d.pays,numero_cin:d.numero_cin,photo_path,piece_path,serment:true,parrain_code:ref||"",piece_sha:fp.piece_sha||"",piece_dhash:fp.piece_dhash||"",photo_dhash:fp.photo_dhash||""}
   const {data,error}=redo?await sb.rpc("membre_refaire",{p_jeton:jeton,p}):await sb.rpc("membre_inscrire",{p})
   if(error)throw error
   if(d.village&&d.departement!=="Diaspora"){try{await sb.rpc("membre_village",{p_jeton:data.jeton,p_village:String(d.village).trim().slice(0,80)})}catch{}}
   store.set(data.jeton);history.replaceState(null,"","/membre/?j="+data.jeton);viewStatus(data.jeton,true)
  }catch(x){const mm=String(x.message||x);err.textContent=/^DOUBLON_/.test(mm)?"⚠️ "+mm.replace(/^DOUBLON_\w+:\s*/,""):"Impossible d’envoyer : "+mm;go.disabled=false;go.textContent=redo?"Renvoyer mon inscription":"Envoyer mon inscription"}}
}

/* ---------- Carte de membre ---------- */
function loadImg(src){return new Promise(ok=>{const i=new Image();i.crossOrigin="anonymous";i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=src})}
function rr(x,a,b,w,h,r){x.beginPath();x.roundRect?x.roundRect(a,b,w,h,r):x.rect(a,b,w,h)}
async function drawBadge(c,m){
 // Modèle de la carte BREK-AYITI : diagonale noir / rouge, filets or, photo à droite, QR à gauche
 const W=1600,H=1010;c.width=W;c.height=H;const x=c.getContext("2d")
 const GOLD="#e2bd5c",SERIF="Georgia,'Times New Roman',serif",SANS="Arial,Helvetica,sans-serif"
 const fit=(t,max,size,weight,fam)=>{let s=size;do{x.font=`${weight} ${s}px ${fam}`;s-=2}while(x.measureText(t).width>max&&s>18)}
 const line=(a,y,b)=>{x.strokeStyle=GOLD;x.lineWidth=2;x.beginPath();x.moveTo(a,y);x.lineTo(b,y);x.stroke()}
 // fond
 x.save();rr(x,8,8,W-16,H-16,34);x.clip()
 const red=x.createLinearGradient(400,1000,1600,200);red.addColorStop(0,"#7d0a12");red.addColorStop(.55,"#b30f1f");red.addColorStop(1,"#d4111f")
 x.fillStyle=red;x.fillRect(0,0,W,H)
 x.fillStyle="#0b0b0b";x.beginPath();x.moveTo(0,0);x.lineTo(1235,0);x.lineTo(95,H);x.lineTo(0,H);x.closePath();x.fill()
 x.fillStyle="#0b0b0b";x.fillRect(0,915,W,H-915);line(0,915,W)
 x.restore()
 x.lineWidth=10;x.strokeStyle=GOLD;rr(x,8,8,W-16,H-16,34);x.stroke()
 // en-tête
 x.textAlign="center";x.fillStyle=GOLD;x.font=`700 104px ${SERIF}`;x.fillText("BREK-AYITI",W/2,132)
 x.fillStyle="#fff";fit("BRIGADE DE LA RÉVOLUTION CLASSIQUE",1080,40,"700",SERIF);x.fillText("BRIGADE DE LA RÉVOLUTION CLASSIQUE",W/2,192)
 line(196,214,1404);x.textAlign="left"
 const [logo,photo]=await Promise.all([loadImg("/membre/logo-brek-carre.png"),loadImg(photoUrl(m.photo_path))])
 // logo
 if(logo){x.save();x.beginPath();x.arc(258,430,168,0,7);x.clip();x.drawImage(logo,258-260,430-260,520,520);x.restore()}
 // QR
 x.fillStyle="#fff";x.fillRect(94,607,280,280)
 if(window.qrcode){const q=qrcode(0,"M");q.addData(`${SITE}/membre/?n=${m.numero}`);q.make();const n=q.getModuleCount(),s=Math.floor(220/n),o=94+(280-s*n)/2
  x.fillStyle="#111";for(let r=0;r<n;r++)for(let k=0;k<n;k++)if(q.isDark(r,k))x.fillRect(o+k*s,o-94+607+r*s,s,s)}
 // texte central
 const L=575,R=1126
 x.fillStyle=GOLD;x.font=`700 46px ${SERIF}`;x.fillText("CARTE DE MEMBRE",L,298);line(L,322,R)
 const nom=`${m.prenom} ${m.nom}`.toUpperCase();x.fillStyle="#fff";fit(nom,R-L,36,"700",SERIF);x.fillText(nom,L,388)
 const titre={fondateur:"FONDATEUR ET CONCEPTEUR",cofondateur:"COFONDATEUR",membre:"MEMBRE"}[m.titre||"membre"]+(m.fonction?" · "+String(m.fonction).toUpperCase():"")
 x.fillStyle=GOLD;fit(titre,R-L,34,"700",SERIF);x.fillText(titre,L,435);line(L,449,R)
 x.fillStyle="#fff";x.font=`700 32px ${SERIF}`
 x.fillText("Depuis le "+new Date(m.depuis).toLocaleDateString("fr-FR",{day:"numeric",month:"long",year:"numeric",timeZone:"America/Port-au-Prince"}),L,486)
 const dia=m.departement==="Diaspora"
 fit(dia?`Diaspora : ${m.pays||""}`:`Département : ${m.departement}`,R-L,32,"700",SERIF);x.fillText(dia?`Diaspora : ${m.pays||""}`:`Département : ${m.departement}`,L,542);line(L,561,R)
 fit(`${dia?"Ville":"Commune"} : ${m.commune}`,R-L,32,"700",SERIF);x.fillText(`${dia?"Ville":"Commune"} : ${m.commune}`,L,612);line(L,631,R)
 x.font=`700 28px ${SANS}`;x.fillText(`N° : ${m.numero}`,L,687);x.font=`700 25px ${SANS}`;x.fillText("brek-ayiti.pages.dev",L,734)
 x.font=`700 29px ${SERIF}`;x.fillText("Scanner pour vérifier",421,795);x.fillText("la validité dans le registre",421,833)
 x.fillStyle=GOLD;x.font=`italic 700 36px ${SERIF}`;x.fillText("Ayiti d’abord, Ayiti toujours",421,887);line(421,902,1107)
 // photo
 x.fillStyle="#fff";rr(x,1168,256,375,487,22);x.fill()
 if(photo){x.save();rr(x,1168,256,375,487,22);x.clip();const s=Math.max(375/photo.width,487/photo.height);x.drawImage(photo,1168+(375-photo.width*s)/2,256+(487-photo.height*s)/2,photo.width*s,photo.height*s);x.restore()}
 x.lineWidth=5;x.strokeStyle=GOLD;rr(x,1168,256,375,487,22);x.stroke()
 // cachet de validation
 const vd=m.valide_le||m.depuis
 let par="";try{const h=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(`${m.numero}|${m.prenom}|${m.nom}|${vd}`));par="BA-"+[...new Uint8Array(h)].slice(0,6).map(b=>b.toString(16).padStart(2,"0")).join("").toUpperCase()}catch{}
 x.lineWidth=3;x.strokeStyle=GOLD;x.strokeRect(1159,762,392,140);x.textAlign="center"
 x.fillStyle=GOLD;x.font=`700 27px ${SANS}`;x.fillText("VALIDÉ · BREK-AYITI",1355,795)
 x.fillStyle="#fff";x.font=`700 22px ${SANS}`;x.fillText("Paraphe électronique",1355,827);x.fillText(par,1355,859)
 x.fillText(new Date(vd).toLocaleDateString("fr-FR",{day:"2-digit",month:"2-digit",year:"numeric",timeZone:"America/Port-au-Prince"}),1355,887)
 // bandeau bas
 x.fillStyle=GOLD;x.font=`700 26px ${SANS}`;x.fillText("CARTE VALIDÉE — CONTRÔLE EN LIGNE PAR QR",W/2,968);x.textAlign="left"
}


/* ---------- Modifier sa photo pendant la vérification ---------- */
function chFotoAttente(box,jeton,m){if(!box)return
 box.innerHTML=`<div class="fa-cur" style="display:flex;align-items:center;gap:14px;margin:10px 0">${m.photo_path?`<img src="${photoUrl(m.photo_path)}?t=${Date.now()}" alt="Ma photo" style="width:96px;height:96px;object-fit:cover;border-radius:12px;border:2px solid #c9a24a">`:""}
  <button type="button" class="secondary" id="faOpen">✏️ Modifier ma photo</button></div>
  <div id="faZone" hidden><p class="muted">Prenez une nouvelle photo avec le béret, le visage bien grand dans le cadre. Elle remplacera l’ancienne avant la vérification.</p>
  <details class="gid-foto"><summary>🎬 Gade videyo a: kijan pou w fè foto a ak berè a</summary><video src="/membre/gid-foto.mp4" poster="/membre/gid-foto.jpg" controls playsinline preload="none"></video></details>
  <div class="actions"><button type="button" class="secondary" id="faCam">📷 Prendre une photo</button>
   <label class="btn-file secondary">🖼️ Choisir une photo<input type="file" accept="image/*" id="faFile" hidden></label>
   <label class="btn-file secondary" id="faCap" hidden>📷 Ouvrir l’appareil photo<input type="file" accept="image/*" capture="user" hidden></label></div>
  <div id="faStudio" hidden></div>
  <div class="actions"><button id="faSend">Enregistrer la nouvelle photo</button><button type="button" class="secondary" id="faCancel">Annuler</button></div><p class="error" id="faErr" role="alert"></p></div><p class="success" id="faOk" role="status"></p>`
 const zone=box.querySelector("#faZone"),err=box.querySelector("#faErr"),sd=box.querySelector("#faStudio"),st=studio(sd)
 const show=b=>{sd.hidden=false;st.set(b);sd.scrollIntoView({behavior:"smooth",block:"center"})}
 box.querySelector("#faOpen").onclick=()=>{zone.hidden=!zone.hidden;box.querySelector("#faOk").textContent=""}
 box.querySelector("#faCancel").onclick=()=>{zone.hidden=true}
 box.querySelector("#faCam").onclick=async()=>{try{show(await openCamera("user"))}catch(x){if(x.message==="nocam"){const l=box.querySelector("#faCap");l.hidden=false;l.querySelector("input").click()}}}
 box.querySelector("#faFile").onchange=ev=>ev.target.files[0]&&show(ev.target.files[0])
 box.querySelector("#faCap input").onchange=ev=>ev.target.files[0]&&show(ev.target.files[0])
 box.querySelector("#faSend").onclick=async ev=>{err.textContent="";if(!st.has()){err.textContent="Prenez ou choisissez une photo d’abord.";return}
  const b=ev.target;b.disabled=true;b.textContent="Envoi…"
  try{const u=await session(),blob=await st.blob(),path=await upload("membres-photos",u.id,blob)
   const fp=await empreintes(blob,blob).catch(()=>({}))
   const {error}=await sb.rpc("membre_photo_remplacer",{p_jeton:jeton,p_path:path,p_dhash:fp.photo_dhash||null});if(error)throw error
   m.photo_path=path;chFotoAttente(box,jeton,m);box.querySelector("#faOk").textContent="✓ Nouvelle photo enregistrée."}
  catch(x){err.textContent="Impossible d’enregistrer : "+(x.message||x);b.disabled=false;b.textContent="Enregistrer la nouvelle photo"}}
}
/* ---------- Suivi personnel ---------- */
async function chFoto(box,jeton){if(!box)return
 let e={};try{const {data}=await sb.rpc("membre_photo_etat",{p_jeton:jeton});e=data||{}}catch{}
 if(e.attente){box.innerHTML=`<p class="success">⏳ Nouvo foto ou a ap tann verifikasyon. Ansyen foto a rete sou kat la jiskaske yon responsab apwouve l.</p>`;return}
 box.innerHTML=`${e.motif?`<p class="error">Dènye foto ou voye a pa t aksepte : ${esc(e.motif)}</p>`:""}
  <div class="actions"><button class="secondary" id="chOpen">📷 Chanje foto kat la</button></div>
  <div id="chZone" hidden><p class="muted">Fè yon nouvo foto ak berè a, figi w byen gwo nan kad la. Sèvi ak zoom nan pou figi w ranpli kad la. Yon responsab ap konpare l ak pyès idantite w anvan l parèt sou kat la.</p>
  <details class="gid-foto"><summary>🎬 Gade videyo a: kijan pou w fè foto a ak berè a</summary><video src="/membre/gid-foto.mp4" poster="/membre/gid-foto.jpg" controls playsinline preload="none"></video></details>
  <div class="actions"><button type="button" class="secondary" id="chCam">📷 Pran yon foto</button>
   <label class="btn-file secondary">🖼️ Chwazi yon foto<input type="file" accept="image/*" id="chFile" hidden></label>
   <label class="btn-file secondary" id="chCap" hidden>📷 Louvri kamera a<input type="file" accept="image/*" capture="user" hidden></label></div>
  <div id="chStudio" hidden></div>
  <div class="actions"><button id="chSend">Voye nouvo foto a</button></div><p class="error" id="chErr" role="alert"></p></div>`
 const zone=box.querySelector("#chZone"),err=box.querySelector("#chErr"),sd=box.querySelector("#chStudio"),st=studio(sd)
 const show=b=>{sd.hidden=false;st.set(b);sd.scrollIntoView({behavior:"smooth",block:"center"})}
 box.querySelector("#chOpen").onclick=()=>{zone.hidden=!zone.hidden}
 box.querySelector("#chCam").onclick=async()=>{try{show(await openCamera("user"))}catch(x){if(x.message==="nocam"){const l=box.querySelector("#chCap");l.hidden=false;l.querySelector("input").click()}}}
 box.querySelector("#chFile").onchange=ev=>ev.target.files[0]&&show(ev.target.files[0])
 box.querySelector("#chCap input").onchange=ev=>ev.target.files[0]&&show(ev.target.files[0])
 box.querySelector("#chSend").onclick=async ev=>{err.textContent="";if(!st.has()){err.textContent="Pran oswa chwazi yon foto anvan.";return}
  const b=ev.target;b.disabled=true;b.textContent="N ap voye l…"
  try{const u=await session();const path=await upload("membres-photos",u.id,await st.blob())
   const {error}=await sb.rpc("membre_photo_demander",{p_jeton:jeton,p_path:path});if(error)throw error
   chFoto(box,jeton)}catch(x){err.textContent="Nou pa ka voye l : "+(x.message||x);b.disabled=false;b.textContent="Voye nouvo foto a"}}
}

// Empreintes anti-fraude : SHA-256 du fichier de la pièce et empreinte visuelle (dHash 64 bits) de la pièce et de la photo.
async function empreintes(pieceF,photoB){
 const sha=async b=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",await b.arrayBuffer()))].map(x=>x.toString(16).padStart(2,"0")).join("")
 const dh=async b=>{const bm=await createImageBitmap(b),c=document.createElement("canvas");c.width=9;c.height=8;const x=c.getContext("2d");x.drawImage(bm,0,0,9,8)
  const d=x.getImageData(0,0,9,8).data,g=i=>d[i*4]*.299+d[i*4+1]*.587+d[i*4+2]*.114;let bits="";for(let y=0;y<8;y++)for(let k=0;k<8;k++)bits+=g(y*9+k)>g(y*9+k+1)?"1":"0"
  let h="";for(let i=0;i<64;i+=4)h+=parseInt(bits.slice(i,i+4),2).toString(16);return h}
 return {piece_sha:await sha(pieceF),piece_dhash:await dh(pieceF),photo_dhash:await dh(photoB)}}
async function viewStatus(jeton,fresh=false){
 const {data:m,error}=await sb.rpc("membre_fiche",{p_jeton:jeton})
 if(error||!m){app.innerHTML=`<div class="panel error">Ce lien personnel n’est pas reconnu.</div><p><a href="/membre/">Revenir à l’inscription</a></p>`;return}
 store.set(jeton)
 setTimeout(async()=>{const tv=document.getElementById("telv");if(!tv)return;try{const {data:t}=await sb.rpc("membre_tel_etat",{p_jeton:jeton});if(!t||t.verifie){if(t&&t.verifie)tv.innerHTML=`<p class="muted">✅ Téléphone vérifié · Telefòn verifye</p>`;return}
  const txt=`BREK-AYITI · Vérification de mon téléphone · Kòd: ${t.code}`
  tv.innerHTML=`<section class="panel"><h2>📞 Vérifiez votre téléphone · Konfime telefòn ou</h2><p>Pour protéger BREK-AYITI contre la fraude, envoyez ce code sur WhatsApp au numéro officiel de BREK-AYITI, <b>depuis le numéro que vous avez inscrit</b> (${esc(t.telephone||"")}). · Voye kòd sa a sou WhatsApp bay nimewo ofisyèl BREK-AYITI a, <b>depi nimewo ou te enskri a</b>.</p><p style="font-size:1.4em;font-weight:800;letter-spacing:2px">${esc(t.code)}</p><div class="actions"><a class="button" style="background:#25D366;color:#fff" target="_blank" rel="noopener" href="https://wa.me/50948826119?text=${encodeURIComponent(txt)}">💬 Envoyer le code sur WhatsApp</a></div><p class="muted">La Coordination confirme votre numéro dès qu’elle reçoit le message. · Kowòdinasyon an ap konfime nimewo w lè l resevwa mesaj la.</p></section>`}catch{}},0)
 const perso=`${SITE}/membre/?j=${jeton}`,invit=`${SITE}/membre/?ref=${m.code}`
 const wa=t=>"https://wa.me/?text="+encodeURIComponent(t)
 app.innerHTML=`
 <div class="esp-head"><div class="eyebrow">Mon espace membre</div><div class="kebab"><button class="kb-btn" aria-label="Menu" aria-haspopup="true" aria-expanded="false">⋮<i class="kb-dot" hidden></i></button>
  <div class="kb-menu" hidden role="menu"><button data-k="maj" role="menuitem">🔄 Actualiser la page<small>Charger les nouvelles fonctions</small></button>
  <button data-k="clr" role="menuitem">📬 Messages et appels</button><button data-k="rezo" role="menuitem">⚡ Pisans BREK: REZO a</button>${m.statut==="valide"?`<button data-k="kat" role="menuitem">🗺️ Kat REZO BREK la</button>`:""}${m.statut==="valide"&&m.fonction?`<button data-k="plancom" role="menuitem">📂 Dokiman direksyon (dirijan)</button>`:""}${m.statut==="valide"?`<button data-k="cercle" role="menuitem">🌐 Mon cercle</button><button data-k="solidarite" role="menuitem">🤝 BREK-Solidarite</button><button data-k="badge" role="menuitem">🪪 Ma carte de membre</button><button data-k="primaires" role="menuitem">🗳️ Primè BREK</button><button data-k="akademi" role="menuitem">🎓 BREK-Akademi</button><button data-k="siperye" role="menuitem">🏛️ BREK-Akademi Siperyè</button><button data-k="konferans" role="menuitem">🎙️ Konferans de près simile</button><button data-k="bvn" role="menuitem">🍾 Mon message de bienvenue</button>`:""}<button data-k="lien" role="menuitem">🔒 Mon lien personnel</button></div></div></div>
 <h1>${esc(m.prenom)} ${esc(m.nom)}</h1>
 <p><span class="status ${m.statut}">${STATUT[m.statut]}</span> ${m.statut==="valide"?`<span class="status titre-${m.titre||"membre"}">${TITRE[m.titre||"membre"]}</span>`:""}</p>
 <section class="panel" style="border:2px solid #b50929;background:#fff7e6"><div class="eyebrow">📣 Mesaj ofisyèl · Kowòdinasyon nasyonal · 1ye janvye 2027</div><h2 style="margin:.3em 0">BREK-AYITI a cheval sou Faz 1 ak Faz 2</h2><p>N ap kontinye travay konsyans lan e n ap rasanble pèp la, komin pa komin. Sa nap tann de chak manm depi jodi a : pote 12 moun, CIN ak rejis elektoral, fòmasyon anvan 31 janvye 2027, disiplin.</p><div class="actions"><a class="button" href="/news/mesaj-1ye-janvye-2027/">Li mesaj la</a></div></section>
 <div id="clr"></div><div id="telv"></div>
 ${fresh?`<div class="panel success"><b>Merci, votre inscription est enregistrée.</b> Un responsable va vérifier votre identité. Revenez sur votre lien personnel pour voir la réponse.</div>`:""}
 ${m.statut==="valide"?`<section class="panel invite"><h2>📨 Lien pour inviter dans mon équipe</h2>
  <p><b>C’est ce lien que vous envoyez</b> aux personnes que vous voulez faire entrer dans votre équipe. Elles s’inscrivent avec, et elles sont comptées dans votre équipe.</p>
  <div class="linkbox"><code>${esc(invit)}</code><button class="secondary" data-copy="${esc(invit)}">Copier</button></div>
  <div class="actions"><a class="btn-wa" href="${wa("Je t’invite à rejoindre BREK-AYITI. Inscription simple, sans compte ni mot de passe : "+invit)}" target="_blank" rel="noopener noreferrer">📲 Inviter sur WhatsApp</a></div>
  <h3 style="margin-top:20px">🎬 Videyo « Rejwenn BREK-AYITI »</h3>
  <p>Voye videyo 2 minit lan an prive bay moun ou vle envite. Lyen an gen envitasyon pa w ladan l: lè moun nan fin gade l, li ka enskri dirèkteman nan ekip ou.</p>
  <div class="actions"><a class="btn-wa" href="${wa("Gade videyo sa a sou BREK-AYITI (2 minit). Si w vle vin manm, se lyen envitasyon mwen an ki ladan l : "+SITE+"/rejwenn/?ref="+m.code)}" target="_blank" rel="noopener noreferrer">📲 Pataje videyo a sou WhatsApp</a>
  <a class="btn-file" href="/rejwenn/brek-ayiti-rejwenn-nou.mp4" download>⬇️ Telechaje videyo a</a></div></section>`:""}
 ${m.statut==="rejete"?`<section class="panel"><h2>Inscription refusée</h2><p><b>Motif :</b> ${esc(m.motif)}</p><p>Vous pouvez corriger vos informations et renvoyer votre inscription.</p>
  <p><b>Si se foto a ki pa t bon</b>, gade videyo sa a anvan w refè l :</p><video class="gid-v" src="/membre/gid-foto.mp4" poster="/membre/gid-foto.jpg" controls playsinline preload="none"></video>
  <div class="actions"><button id="redo">Refaire mon inscription</button></div></section>`:""}
 ${m.statut==="en_attente"?`<section class="panel"><h2>Vérification en cours</h2><p>Un responsable compare vos informations avec votre pièce d’identité. Dès que c’est fait, votre carte de membre apparaîtra ici.</p><div id="chfotoA"></div></section>`:""}
 ${m.statut==="valide"?`<section class="panel"><h2>Ma carte de membre</h2><div class="badge-wrap"><canvas id="badge" aria-label="Carte de membre de ${esc(m.prenom)} ${esc(m.nom)}"></canvas></div>
  <div class="actions"><button id="digi">📱 Ma carte numérique</button><button class="secondary" id="dl">Télécharger ma carte</button></div>
  <p class="muted">La carte numérique suffit : présentez-la sur votre téléphone, pas besoin de l’imprimer. Astuce : ajoutez cette page à l’écran d’accueil de votre téléphone pour l’ouvrir en un geste.</p>
  <div id="chfoto"></div>
  <div class="actions"><label class="field">📞 Téléphone<input id="telIn" type="tel" maxlength="25" value="${esc(m.telephone||"")}"></label><button class="secondary" id="telSave">Enregistrer le téléphone</button></div><p id="telMsg" role="status"></p></section>`:""}
 <section class="panel"><h2>Mon équipe</h2>
  <p>Invitez au moins ${OBJECTIF} personnes avec votre lien d’invitation. Chaque personne inscrite par votre lien rejoint votre équipe.</p>
  <div class="stat"><div><b>${m.filleuls}</b>inscrits</div><div><b>${m.filleuls_valides}</b>validés</div><div><b>${Math.max(0,OBJECTIF-m.filleuls_valides)}</b>pour atteindre ${OBJECTIF}</div></div>
  ${m.statut==="valide"?`<p class="muted">Votre lien d’invitation se trouve plus haut, dans « Lien pour inviter dans mon équipe ».</p>`
  :`<p class="muted">Votre lien d’invitation sera actif dès que votre adhésion sera validée.</p>`}
 </section>
 <div id="rezo-box"></div>
 <div id="kat-box"></div>
 <div id="plancom-box"></div>
 ${m.statut==="valide"?`<div id="primaires"></div><div id="akademi"></div><div id="siperye"></div><div id="konferans"></div>`:""}
 ${m.statut==="valide"?`<section class="panel" id="cercle" hidden><h2>🌐 Mon cercle</h2><p>Vous êtes au centre. Autour de vous : les 12 personnes que vous invitez, puis les 12 que chacune d’elles invite.</p><div id="cercle-box"></div></section>`:""}
 ${m.statut==="valide"?`<section class="panel kes" id="solidarite" hidden></section>`:""}
 <section class="panel" id="chaine" hidden><h2>Ma chaîne</h2><p>Les personnes invitées par vous, puis par elles, niveau par niveau.</p><table class="rz-table"><thead><tr><th>Niveau</th><th>Membres</th><th>Cible</th></tr></thead><tbody></tbody></table></section>
 <section class="panel" id="lien-perso"><h2>🔒 Mon lien personnel (à garder pour moi)</h2>
  <p>Ce lien ouvre vos données : <b>ne l’envoyez à personne</b>. Gardez-le pour revenir ici depuis n’importe quel téléphone.</p>
  <div class="linkbox"><code>${esc(perso)}</code><button class="secondary" data-copy="${esc(perso)}">Copier</button></div>
  <div class="actions"><a class="btn-wa" href="${wa("Mon lien personnel BREK-AYITI (à garder pour moi) : "+perso)}" target="_blank" rel="noopener noreferrer">📲 Me l’envoyer sur WhatsApp</a></div>
 </section>`
 app.querySelectorAll("[data-copy]").forEach(b=>b.onclick=async()=>{try{await navigator.clipboard.writeText(b.dataset.copy);b.textContent="Copié ✓"}catch{}})
 kebab(app)
 sb.rpc("membre_chaine",{p_jeton:jeton}).then(({data,error})=>{if(error||!Array.isArray(data)||!data.length)return
  const sec=document.getElementById("chaine");if(!sec)return
  sec.querySelector("tbody").innerHTML=data.map(r=>`<tr><th>N${r.nivo}</th><td>${Number(r.total||0).toLocaleString("fr-FR")}</td><td>${(12**r.nivo).toLocaleString("fr-FR")}</td></tr>`).join("");sec.hidden=false})
 if(m.statut==="valide"){const ks=document.getElementById("solidarite");if(ks)import("/membre/kes.js?v=20261226d").then(K=>K.membre(ks,sb,jeton)).catch(()=>{})}
 if(m.statut==="valide")sb.rpc("membre_reseau",{p_jeton:jeton}).then(async({data,error})=>{if(error||!Array.isArray(data)||!data.length)return
  const sec=document.getElementById("cercle");if(!sec)return;const rz=await import("/membre/rezo.js?v=20261230a")
  if(rz.renderCercle(sec.querySelector("#cercle-box"),data.map(r=>({...r,titre:null}))))sec.hidden=false}).catch(()=>{})
 if(m.statut==="valide")espaceCLR(jeton)
 if(m.statut==="valide"){const ak=document.getElementById("akademi");if(ak)import("/membre/akademi.js?v=20270101a").then(A=>A.init(ak,jeton,sb)).catch(()=>{});const sp=document.getElementById("siperye");if(sp)import("/membre/superieur.js?v=20270102a").then(S=>S.init(sp,jeton,sb)).catch(()=>{});const kf=document.getElementById("konferans");if(kf)import("/membre/konferans.js?v=20261229a").then(K=>K.init(kf,jeton,sb)).catch(e=>{kf.innerHTML=`<section class="panel"><p class="error">Konferans: ${esc(e.message)}</p></section>`});const pr=document.getElementById("primaires");if(pr)import("/membre/primaires.js?v=20261228c").then(X=>X.init(pr,jeton,sb)).catch(e=>{pr.innerHTML=`<section class="panel"><p class="error">Primè BREK: ${esc(e.message)}</p></section>`})}
 document.getElementById("redo")?.addEventListener("click",()=>viewForm({redo:m,jeton}))
 const c=document.getElementById("badge")
 try{const {data:fx}=await sb.rpc("membre_fonction",{p_jeton:jeton});if(fx)m.fonction=fx}catch{}
 // Le menu est construit avant que la fonction soit connue : on ajoute ensuite le bouton des dirigeants.
 if(m.statut==="valide"&&m.fonction){const mn=app.querySelector(".kb-menu");if(mn&&!mn.querySelector('[data-k="plancom"]')){const b=document.createElement("button");b.dataset.k="plancom";b.setAttribute("role","menuitem");b.textContent="📂 Dokiman direksyon (dirijan)";(mn.querySelector('[data-k="kat"]')||mn.querySelector('[data-k="rezo"]')||mn.lastElementChild).after(b)
  b.onclick=()=>{mn.hidden=true;app.querySelector(".kb-btn")?.setAttribute("aria-expanded","false");const go=()=>{const el=document.getElementById("plancom");if(el)el.scrollIntoView({behavior:"smooth",block:"start"});return !!el};if(!go())setTimeout(go,1500)}}}
 {const kb=document.getElementById("kat-box");if(kb&&m.statut==="valide")import("/membre/kat.js?v=20261231a").then(K=>K.init(kb,jeton,sb,m)).catch(()=>{})}
 {const pb=document.getElementById("plancom-box");if(pb&&m.fonction)import("/membre/plan-com.js?v=20261231c").then(P=>P.init(pb,jeton,sb,m)).catch(()=>{})}
 {const rb=document.getElementById("rezo-box");if(rb)import("/membre/rezo-pisans.js?v=20261231g").then(R=>R.init(rb,jeton,sb)).catch(()=>{})}
 if(m.statut==="valide")import("/membre/bienvenue.js?v=20261231a").then(B=>{B.auto(m);app.querySelector('[data-k="bvn"]')?.addEventListener("click",()=>B.revoir(m))}).catch(()=>{})
 document.getElementById("digi")?.addEventListener("click",()=>showDigital(m))
 if(m.statut==="valide")chFoto(document.getElementById("chfoto"),jeton)
 if(m.statut==="en_attente")chFotoAttente(document.getElementById("chfotoA"),jeton,m)
 document.getElementById("telSave")?.addEventListener("click",async()=>{const v=document.getElementById("telIn").value.trim(),o=document.getElementById("telMsg")
  const {data,error}=await sb.rpc("membre_telephone",{p_jeton:jeton,p_tel:v});o.className=error?"error":"success";o.textContent=error?error.message:"✓ Téléphone enregistré : "+data.telephone})
 if(m.statut==="valide"&&qs.get("carte"))showDigital(m)
 if(c){const draw=()=>drawBadge(c,m);window.qrcode?draw():window.addEventListener("load",draw)
  document.getElementById("dl").onclick=()=>{try{const a=document.createElement("a");a.download=`carte-BREK-${m.numero}.png`;a.href=c.toDataURL("image/png");a.click()}catch{alert("Téléchargement impossible : faites une capture d’écran de la carte.")}}}
}

/* ---------- Espaces de fonction : CLR et Secrétaire exécutif (messages officiels de la Coordination nationale) ---------- */
const REG={centre:["Centre","Artibonite, Ouest, Centre"],nord:["Nord","Nord, Nord-Est, Nord-Ouest"],sud:["Sud","Sud, Sud-Est, Grand’Anse, Nippes"]}
const CIBLE={cn:"Toute la Coordination nationale",coord:"Coordonnateur national",se:"Secrétaire exécutif",clr:"Tous les CLR","clr-centre":"CLR Centre","clr-nord":"CLR Nord","clr-sud":"CLR Sud"}
const SIGNE="Pour le Coordonnateur national — le Secrétariat exécutif de BREK-AYITI",SIGNE_CN="Le Coordonnateur national de BREK-AYITI"
const para=t=>esc(t).split(/\n{2,}/).map(x=>`<p>${x.replace(/\n/g,"<br>")}</p>`).join("")
const fdt=d=>new Date(d).toLocaleString("fr-FR",{timeZone:"America/Port-au-Prince",day:"numeric",month:"long",year:"numeric",hour:"2-digit",minute:"2-digit"})
const waNum=t=>{let d=String(t||"").replace(/\D/g,"");if(d.length===8)d="509"+d;return d}
const regOf=f=>{const l=String(f||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();if(!/liaison regionale|^\s*(clr|klr)\b/.test(l))return null;return /centre/.test(l)?"centre":/nord/.test(l)?"nord":/sud/.test(l)?"sud":"clr"}
const nrm=f=>String(f||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase()
const isCoord=f=>/coordonnateur national/.test(nrm(f))&&!/adjoint/.test(nrm(f))
const isCN=f=>!isCoord(f)&&!/departementale?|communale?|d.arrondissement/.test(nrm(f))&&(/coordonnateur national|secretaire executif|tresorier|porte.parole|conseiller|filiale/.test(nrm(f))||!!regOf(f))
const isSE=f=>{const l=String(f||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();return /secretaire executif/.test(l)&&!/adjoint/.test(l)}
const cibleNom=(c,ann)=>c.startsWith("m:")?(()=>{const r=(ann||[]).find(r=>String(r.id)===c.slice(2));return r?`${r.prenom} ${r.nom}`:"Une personne"})():CIBLE[c]||c
// Un message reçu (avec accusé de réception)
const recu=x=>`<article class="msg ${x.lu?"lu":"nouveau"}" data-mid="${x.id}"><div class="msg-h"><b>${esc(x.titre)}</b><small>${fdt(x.created_at)}</small></div>
 ${x.expediteur?`<p class="muted">De : ${esc(x.expediteur)}</p>`:""}${x.cc?`<p class="muted">Cc : ${esc(x.cc)}</p>`:""}${x.cci?`<p class="muted">🔒 Vous êtes en copie cachée (Cci)</p>`:""}<div class="msg-b">${para(x.corps)}<p class="msg-s">${esc(x.signe)}</p></div>
 <div class="actions">${x.lu?`<span class="muted">✓ Réception confirmée</span>`:`<button data-lu>Confirmer la réception</button>`}${x.envoye?"":`<button class="secondary" data-rep>↩️ Répondre</button>`}</div>
 <form class="msg-rep" hidden><label class="field">Votre réponse à ${esc((x.expediteur||"la Coordination nationale").split(" — ")[0])}<textarea name="corps" rows="5" placeholder="Écrivez votre réponse, ou enregistrez un message vocal"></textarea></label><details class="field cc-box"><summary>➕ Cc / Cci (copies)</summary><div data-cc></div></details><div data-voc></div><div data-pj></div><p class="error" data-rerr role="alert"></p><div class="actions"><button>Envoyer la réponse</button><button type="button" class="secondary" data-rx>Annuler</button></div></form></article>`
// Un message envoyé, avec le suivi des accusés de réception
const suivi=(x,ann,del)=>`<article class="msg" data-mid="${x.id}"><div class="msg-h"><b>${esc(x.titre)}</b><small>${fdt(x.created_at)} · à : ${esc(cibleNom(x.cible,ann))}</small></div>
 ${x.expediteur?`<p class="muted">De : ${esc(x.expediteur)}</p>`:""}<div class="msg-b">${para(x.corps)}<p class="msg-s">${esc(x.signe)}</p></div>
 ${x.destinataires!=null?`<p><span class="status ${x.lus>=x.destinataires&&x.destinataires?"valide":"en_attente"}">Réception confirmée : ${x.lus}/${x.destinataires}</span></p>
 ${x.lecteurs?`<p class="muted">✓ ${esc(x.lecteurs)}</p>`:""}${x.en_attente?`<p class="muted">En attente : ${esc(x.en_attente)}</p>`:""}
 ${!x.destinataires?`<p class="error">Personne n’a encore cette fonction dans sa fiche.</p>`:""}`:""}
 ${del?`<div class="actions"><button class="secondary" data-del>Retirer ce message</button></div>`:""}</article>`
// Formulaire d'envoi
const formMsg=(id,options,signe,bouton)=>`<form class="panel" id="${id}"><h2>Nouveau message</h2><div class="fields">
 <label class="field">À<select name="cible">${options}</select></label><details class="field cc-box"><summary>➕ Cc / Cci (copies)</summary><div data-cc></div></details>
 <label class="field">Objet<input name="titre" maxlength="160" placeholder="Ex. Convocation — réunion de la Coordination nationale"></label>
 <label class="field">Message<textarea name="corps" rows="8" placeholder="Texte du message, ou enregistrez un message vocal ci-dessous"></textarea></label><div data-voc></div><div data-pj></div>
 ${signe!=null?`<label class="field">Signature<input name="signe" maxlength="160" value="${esc(signe)}"></label>`:""}</div>
 <p class="error" data-merr role="alert"></p><div class="actions"><button>${bouton}</button></div><div data-wa></div></form>`
// Copies : Cc (visibles) et Cci (cachées), construites à partir de la liste « À »
let CCOPTS=""
const ccUI=f=>{const box=f?.querySelector("[data-cc]");if(!box||box.dataset.ok)return;box.dataset.ok=1
 const sel=f.cible||Object.assign(document.createElement("select"),{innerHTML:CCOPTS}),opts=[...sel.options].filter(o=>o.value)
 if(!opts.length){box.closest(".cc-box")?.remove();return}
 const col=(k,t,h)=>`<fieldset class="cc-col"><legend>${t}</legend><small class="muted">${h}</small>${opts.map(o=>`<label class="cc-o"><input type="checkbox" name="${k}" value="${esc(o.value)}"> ${esc(o.textContent)}</label>`).join("")}</fieldset>`
 box.innerHTML=col("cc","Cc — copie","Ils reçoivent le message et voient qui est en copie.")+col("cci","Cci — copie cachée","Ils reçoivent le message ; personne ne voit qu’ils l’ont reçu.")
 box.querySelectorAll("input").forEach(i=>i.onchange=()=>{if(i.checked){const o=box.querySelector(`input[name="${i.name==="cc"?"cci":"cc"}"][value="${CSS.escape(i.value)}"]`);if(o)o.checked=false}})}
const copies=f=>({cc:[...f.querySelectorAll('[data-cc] input[name=cc]:checked')].map(i=>i.value).filter(v=>v!==f.cible?.value),cci:[...f.querySelectorAll('[data-cc] input[name=cci]:checked')].map(i=>i.value).filter(v=>v!==f.cible?.value)})
const envoyer=(jeton,f,a)=>{const c=copies(f);return c.cc.length||c.cci.length?sb.rpc("membre_envoyer_cc",{...a,p_jeton:jeton,p_cc:c.cc,p_cci:c.cci}):sb.rpc("membre_envoyer",{...a,p_jeton:jeton})}
const ccReset=f=>f.querySelectorAll("[data-cc] input").forEach(i=>i.checked=false)
async function copiesAff(box,jeton){let rows=[];try{rows=(await sb.rpc("membre_copies",{p_jeton:jeton})).data||[]}catch{return}
 for(const r of rows)box.querySelectorAll(`article.msg[data-mid="${r.id}"]:not(.lu):not(.nouveau)`).forEach(a=>{if(a.querySelector(".cc-l"))return
  a.querySelector(".msg-h")?.insertAdjacentHTML("afterend",`${r.cc?`<p class="muted cc-l">Cc : ${esc(r.cc)}</p>`:""}${r.cci?`<p class="muted cc-l">Cci : ${esc(r.cci)}</p>`:""}`)})}
// Texte ou message vocal : au moins l'un des deux
const VRECS=new WeakMap(),vrec=f=>{if(!f)return null;if(!VRECS.has(f))VRECS.set(f,VOC.recorder(f.querySelector("[data-voc]")));return VRECS.get(f)}
const PJS=new WeakMap(),pjs=f=>{if(!f)return null;if(!PJS.has(f))PJS.set(f,PJ.trombone(f.querySelector("[data-pj]")));return PJS.get(f)}
const prepa=(f,titreDef)=>{const v=vrec(f)?.get()||null,fs=pjs(f)?.get()||[],corps=(f.corps?.value||"").trim(),titre=(f.titre?.value||"").trim()
 if(!corps&&!v&&!fs.length)throw new Error("Écrivez un texte, enregistrez un message vocal ou joignez un document.")
 if(f.titre&&!titre&&!v&&!fs.length)throw new Error("Indiquez l’objet du message.")
 const dv=v?"🎤 Message vocal ("+Math.floor(v.duree/60)+":"+String(v.duree%60).padStart(2,"0")+")":""
 return{v,fs,titre:titre||titreDef||(v?"Message vocal":fs.length===1?fs[0].name:"Documents"),corps:corps||[dv,fs.length?"📎 "+fs.map(x=>x.name).join(", "):""].filter(Boolean).join("\n")}}
const vocEnv=async(jeton,id,v,fs=[],er=null)=>{let w=""
 if(v){try{await VOC.joindre(sb,jeton,id,v)}catch(e){w+=" Le message vocal n’a pas pu être envoyé : "+e.message+"."}}
 if(fs.length){const r=await PJ.joindre(sb,jeton,id,fs,t=>{if(er)er.textContent=t});if(r.length)w+=" Pièces jointes non envoyées : "+r.join(" ; ")+"."}
 if(er)er.textContent="";return w?"Le texte est parti."+w:""}
// Fil de conversation : chaque réponse reçue s'affiche aussi sous le message auquel elle répond
async function fils(box,jeton,recus){if(!box)return
 let rows=[];try{const r=await sb.rpc("membre_fils",{p_jeton:jeton});rows=r.data||[]}catch{return}
 const par=new Map(rows.map(r=>[String(r.id),String(r.parent_id)])),byId=new Map((recus||[]).map(x=>[String(x.id),x]))
 const titreDe=id=>box.querySelector(`.msg[data-mid="${id}"] .msg-h b`)?.textContent
 const groupes=new Map()
 for(const x of recus||[]){const p=par.get(String(x.id));if(!p)continue;(groupes.get(p)||groupes.set(p,[]).get(p)).push(x)
  const art=box.querySelector(`article.msg.lu[data-mid="${x.id}"],article.msg.nouveau[data-mid="${x.id}"]`),t=titreDe(p)
  if(art&&t&&!art.querySelector(".fil-tag"))art.querySelector(".msg-h").insertAdjacentHTML("afterend",`<p class="fil-tag">↩️ Réponse à votre message « ${esc(t)} »</p>`)}
 for(const [p,rs] of groupes){box.querySelectorAll(`article.msg[data-mid="${p}"]:not(.lu):not(.nouveau)`).forEach(src=>{src.querySelector(":scope > .fil")?.remove()
  const nv=rs.filter(x=>!x.lu).length
  src.insertAdjacentHTML("beforeend",`<details class="fil" open><summary>💬 ${rs.length} réponse${rs.length>1?"s":""}${nv?` · <b>${nv} nouvelle${nv>1?"s":""}</b>`:""}</summary>
   ${rs.slice().sort((a,b)=>new Date(a.created_at)-new Date(b.created_at)).map(x=>`<div class="msg fil-m ${x.lu?"":"nouveau"}" data-mid="${x.id}"><div class="msg-h"><b>${esc((x.expediteur||"").split(" — ")[0]||"Réponse")}</b><small>${fdt(x.created_at)}</small></div>
    <div class="msg-b">${para(x.corps)}</div><div class="actions"><button type="button" class="secondary" data-goto="${x.id}">↩️ Répondre</button></div></div>`).join("")}</details>`)
  src.querySelectorAll("[data-goto]").forEach(b=>b.onclick=()=>{const a=box.querySelector(`article.msg.lu[data-mid="${b.dataset.goto}"],article.msg.nouveau[data-mid="${b.dataset.goto}"]`)
   if(!a)return;const pane=a.closest("[data-pane]");if(pane?.hidden)document.querySelector('.esp-tabs [data-p="msg"]')?.click()
   a.scrollIntoView({behavior:"smooth",block:"center"});a.querySelector("[data-rep]")?.click();a.classList.add("flash");setTimeout(()=>a.classList.remove("flash"),1800)})})}}
const apres=async(box,jeton,recus)=>{await fils(box,jeton,recus);copiesAff(box,jeton);VOC.lecteurs(box,sb,jeton);PJ.afficher(box,sb,jeton)}
const optsCLR=(ann,top="")=>`${top}<option value="clr">Tous les CLR</option><option value="clr-centre">CLR Centre</option><option value="clr-nord">CLR Nord</option><option value="clr-sud">CLR Sud</option>
 ${(ann||[]).length?`<optgroup label="Une seule personne">${ann.map(r=>`<option value="m:${esc(r.id)}">${esc(r.prenom)} ${esc(r.nom)} — ${esc(r.fonction)}</option>`).join("")}</optgroup>`:""}`
const destDe=(c,ann)=>(ann||[]).filter(r=>c.startsWith("m:")?String(r.id)===c.slice(2):c==="se"?isSE(r.fonction):c==="cn"?isCN(r.fonction):c==="coord"?isCoord(r.fonction):regOf(r.fonction)&&(c==="clr"||c==="clr-"+regOf(r.fonction)))
const waBox=(ds,tel)=>{const txt="BREK-AYITI : un nouveau message officiel vous attend dans votre espace membre. Ouvrez votre lien personnel : "+SITE+"/membre/"
 return `<div class="panel success"><b>Message déposé dans ${ds.length} espace${ds.length>1?"s":""}.</b>${ds.length?` Prévenez chaque destinataire en privé :<div class="actions">${ds.map(r=>tel(r)?`<a class="btn-wa" target="_blank" rel="noopener noreferrer" href="https://wa.me/${waNum(tel(r))}?text=${encodeURIComponent(txt)}">📲 ${esc(r.prenom)} ${esc(r.nom)}</a>`:`<span class="muted">${esc(r.prenom)} ${esc(r.nom)} (pas de téléphone)</span>`).join("")}</div>`:" Aucun destinataire n’a encore cette fonction."}</div>`}
const bindLu=(box,jeton)=>box.querySelectorAll("[data-lu]").forEach(b=>b.onclick=async()=>{const art=b.closest(".msg");b.disabled=true
 const {error}=await sb.rpc("membre_lu",{p_jeton:jeton,p_message:Number(art.dataset.mid)})
 if(error){b.disabled=false;b.textContent="Réessayer";return}
 art.classList.replace("nouveau","lu");b.outerHTML=`<span class="muted">✓ Réception confirmée</span>`})
const bindRep=(box,jeton)=>box.querySelectorAll("[data-rep]").forEach(b=>{const art=b.closest(".msg"),f=art.querySelector(".msg-rep");if(!f)return
 b.onclick=()=>{f.hidden=false;b.hidden=true;vrec(f);pjs(f);ccUI(f);f.querySelector("textarea").focus()}
 f.querySelector("[data-rx]").onclick=()=>{f.hidden=true;b.hidden=false}
 f.onsubmit=async e=>{e.preventDefault();const btn=f.querySelector("button:not([type=button])"),er=f.querySelector("[data-rerr]");btn.disabled=true;er.textContent=""
  let d;try{d=prepa(f)}catch(x){btn.disabled=false;er.textContent=x.message;return}
  const cp=copies(f),{data:id,error}=await (cp.cc.length||cp.cci.length?sb.rpc("membre_repondre_cc",{p_jeton:jeton,p_message:Number(art.dataset.mid),p_corps:d.corps,p_cc:cp.cc,p_cci:cp.cci}):sb.rpc("membre_repondre",{p_jeton:jeton,p_message:Number(art.dataset.mid),p_corps:d.corps}))
  if(error){btn.disabled=false;er.textContent="Envoi impossible : "+error.message;return}
  const w=await vocEnv(jeton,id,d.v,d.fs,er);btn.disabled=false
  f.outerHTML=`<div class="panel success">✓ Réponse envoyée${(d.v||d.fs.length)&&!w?" avec "+[d.v?"le message vocal":"",d.fs.length?d.fs.length+" pièce"+(d.fs.length>1?"s jointes":" jointe"):""].filter(Boolean).join(" et "):""}. Vous la retrouvez dans « Mes envois ».${w}</div>`;b.remove()}})

// Formulaire « Écrire » : au responsable concerné (même chaîne que les appels)
const ecrire=(opts,role)=>formMsg("clrf",opts,null,"Envoyer").replace("Ex. Convocation — réunion de la Coordination nationale",role==="clr"?"Ex. Rapport mensuel — janvier":"Ex. Point de situation").replace("<h2>Nouveau message</h2>","<h2>✍️ Écrire</h2><p class=\"muted\">À votre responsable ou aux responsables avec qui vous travaillez : rapport, point de situation, question ou alerte.</p>")
const optsPers=(ann,sauf=()=>false)=>{const a=(ann||[]).filter(r=>!sauf(r));return a.length?`<optgroup label="Une personne">${a.map(r=>`<option value="m:${esc(r.id)}">${esc(r.prenom)} ${esc(r.nom)} — ${esc(r.fonction)}</option>`).join("")}</optgroup>`:""}
const mesEnvois=(envois,ann)=>envois.length?`<section class="panel"><h2>📤 Mes envois</h2>${envois.map(x=>suivi(x,ann,false)).join("")}</section>`:""
function bindEcrire(jeton,recus){const f=document.getElementById("clrf");apres(document.getElementById("clr"),jeton,recus);if(f){vrec(f);pjs(f);ccUI(f)};if(f)f.onsubmit=async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(f).entries()),btn=f.querySelector("button:not([type=button])"),er=f.querySelector("[data-merr]")
  let p;try{p=prepa(f)}catch(x){er.textContent=x.message;return}
  btn.disabled=true;const {data:id,error}=await envoyer(jeton,f,{p_cible:d.cible,p_titre:p.titre,p_corps:p.corps})
  if(error){btn.disabled=false;er.textContent="Envoi impossible : "+error.message;return}
  const w=await vocEnv(jeton,id,p.v,p.fs,er);btn.disabled=false;if(w){er.textContent=w;return}
  espaceCLR(jeton)}}
// Notifications sur le téléphone (OneSignal) : le téléphone est enregistré sous un identifiant secret donné par la base
const OS_APP="b3b391f3-132b-4477-9efb-f941226f22fd";let osReady=null
function osLoad(){if(osReady)return osReady;osReady=new Promise((res,rej)=>{window.OneSignalDeferred=window.OneSignalDeferred||[]
 OneSignalDeferred.push(async o=>{try{await o.init({appId:OS_APP,serviceWorkerPath:"/OneSignalSDKWorker.js",serviceWorkerParam:{scope:"/"},notifyButton:{enable:false}});res(o)}catch(e){rej(e)}})
 if(!document.querySelector("script[data-brek-onesignal]")){const s=document.createElement("script");s.src="https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js";s.defer=true;s.dataset.brekOnesignal="true";s.onerror=()=>rej(Error("net"));document.head.append(s)}
 setTimeout(()=>rej(Error("timeout")),15000)});osReady.catch(()=>{osReady=null});return osReady}
async function pushInit(jeton,ask){
 if(!ask&&!("Notification" in window&&Notification.permission==="granted"))return false
 const o=await osLoad();const {data:ext}=await sb.rpc("membre_push_id",{p_jeton:jeton});if(!ext)return false
 if(ask&&!o.User.PushSubscription.optedIn){await o.Notifications.requestPermission();try{await o.User.PushSubscription.optIn()}catch{}}
 if(!o.User.PushSubscription.optedIn)return false
 try{if(o.User.externalId!==ext)await o.login(ext)}catch{}
 return true}
// Onglets « Messages » / « Appels » pour les responsables de la Coordination nationale
let appelsOn=null,reuOn=null,formOn=null,ancOn=null,REGION=null,FONC=""
function tabsAppels(box,jeton,role){if(!role)return
 const msg=document.createElement("div");msg.dataset.pane="msg";while(box.firstChild)msg.appendChild(box.firstChild)
 const cl=document.createElement("div");cl.dataset.pane="call";cl.hidden=true
 const ru=document.createElement("div");ru.dataset.pane="reu";ru.hidden=true
 const bar=document.createElement("div");bar.className="tabs esp-tabs";bar.innerHTML=`<button data-p="msg">📬 Messages</button><button class="secondary" data-p="call">📞 Appels</button><button class="secondary" data-p="reu">🎥 Réunions</button><button class="secondary" data-p="form">🎓 Formation</button>${role==="se"||role==="coord"?`<button class="secondary" data-p="anc">📇 Ansyen</button><button class="secondary" data-p="ld">🏆 Lidèchip</button><button class="secondary" data-p="tv">🗂️ Travay</button>`:""}`
 const fo=document.createElement("div");fo.dataset.pane="form";fo.hidden=true
 const an=document.createElement("div");an.dataset.pane="anc";an.hidden=true
 const ld=document.createElement("div");ld.dataset.pane="ld";ld.hidden=true
 const tv=document.createElement("div");tv.dataset.pane="tv";tv.hidden=true
 box.append(bar,msg,cl,ru,fo,an,ld,tv)
 bar.querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>{bar.querySelectorAll("[data-p]").forEach(x=>x.classList.toggle("secondary",x!==b));msg.hidden=b.dataset.p!=="msg";cl.hidden=b.dataset.p!=="call";ru.hidden=b.dataset.p!=="reu";fo.hidden=b.dataset.p!=="form";an.hidden=b.dataset.p!=="anc";ld.hidden=b.dataset.p!=="ld";tv.hidden=b.dataset.p!=="tv";if(b.dataset.p!=="msg")history.replaceState(null,"","#"+({call:"appels",reu:"reunions",form:"formation",anc:"ansyen",ld:"lidechip",tv:"travay"})[b.dataset.p])})
 if(appelsOn)appelsOn.stop()
 import("/membre/appels.js?v=20261227a").then(m=>{appelsOn=m.init(cl,jeton,sb,photoUrl,ask=>pushInit(jeton,ask))}).catch(e=>{cl.innerHTML=`<p class="error">Appels indisponibles : ${esc(e.message)}</p>`})
 if(reuOn)reuOn.stop()
 import("/membre/reunion.js?v=20261227b").then(m=>{reuOn=m.init(ru,jeton,sb,role,REGION)}).catch(e=>{ru.innerHTML=`<p class="error">Réunions indisponibles : ${esc(e.message)}</p>`})
 if(location.hash==="#appels")bar.querySelector('[data-p="call"]').click()
 if(formOn)formOn.stop()
 import("/membre/formation.js?v=20270101a").then(m=>{formOn=m.init(fo,jeton,sb,FONC,role==="coord"||role==="se")}).catch(e=>{fo.innerHTML=`<p class="error">Formation indisponible : ${esc(e.message)}</p>`})
 if(location.hash==="#reunions")bar.querySelector('[data-p="reu"]').click()
 if(location.hash==="#formation")bar.querySelector('[data-p="form"]').click()
 if(ancOn)ancOn.stop();ancOn=null
 if(role==="se"||role==="coord"){import("/membre/anciens.js?v=20261228a").then(m=>{ancOn=m.init(an,jeton,sb)}).catch(e=>{an.innerHTML=`<p class="error">Répertoire indisponible : ${esc(e.message)}</p>`});if(location.hash==="#ansyen")bar.querySelector('[data-p="anc"]').click();import("/membre/leadership.js?v=20261228a").then(m=>{m.init(ld,jeton,sb)}).catch(e=>{ld.innerHTML=`<p class="error">Klasman indisponible : ${esc(e.message)}</p>`});if(location.hash==="#lidechip")bar.querySelector('[data-p="ld"]').click();import("/membre/travay.js?v=20270101a").then(m=>{m.init(tv,jeton,sb)}).catch(e=>{tv.innerHTML=`<p class="error">Tablo indisponible : ${esc(e.message)}</p>`});if(location.hash==="#travay")bar.querySelector('[data-p="tv"]').click()}
}
async function espaceCLR(jeton){
 const box=document.getElementById("clr");if(!box)return
 const {data,error}=await sb.rpc("membre_messages",{p_jeton:jeton});if(error||!Array.isArray(data)||!data.length)return
 const role=data[0].role,reg=data[0].region;REGION=reg;FONC=data[0].fonction||"";const all=data.filter(x=>x.id!=null),recus=all.filter(x=>!x.envoye),envois=all.filter(x=>x.envoye)
 const nl=recus.filter(x=>!x.lu).length,R=REG[reg]
 let ann=null;try{const r=await sb.rpc("appel_annuaire",{p_jeton:jeton});if(!r.error)ann=r.data||[]}catch{}
 if(!role){
  if(ann){CCOPTS=optsPers(ann);box.innerHTML=`<section class="panel clr-poste"><div class="eyebrow">Mon poste</div><h2>${esc(data[0].fonction||"")}</h2><p>Vous écrivez et vous téléphonez aux responsables avec qui vous travaillez directement dans la chaîne de BREK-AYITI.</p></section>
   <section class="panel clr-msg"><h2>📬 Messages reçus ${nl?`<span class="pill">${nl} nouveau${nl>1?"x":""}</span>`:""}</h2>${recus.length?recus.map(recu).join(""):`<p class="muted">Aucun message pour le moment.</p>`}</section>
   ${ann.length?ecrire(optsPers(ann),role):`<p class="muted">Aucun responsable joignable pour le moment : votre responsable n’a pas encore sa fonction dans le système.</p>`}${mesEnvois(envois,ann)}`
   bindLu(box,jeton);bindRep(box,jeton);bindEcrire(jeton,recus);return tabsAppels(box,jeton,"appel")}
  if(!recus.length)return}
 const boite=(titre,vide)=>`<section class="panel clr-msg"><h2>${titre} ${nl?`<span class="pill">${nl} nouveau${nl>1?"x":""}</span>`:""}</h2>
  ${!recus.length?`<p class="muted">${vide}</p>`:recus.map(recu).join("")}</section>`
 if(role==="se"||role==="coord"){
  const co=role==="coord"
  let ann=[];try{ann=(await sb.rpc("se_annuaire",{p_jeton:jeton})).data||[]}catch{}
  CCOPTS=optsCLR(ann,`<option value="cn">Toute la Coordination nationale</option>${co?`<option value="se">Secrétaire exécutif</option>`:`<option value="coord">Coordonnateur national</option>`}`)
  box.innerHTML=`<section class="panel clr-poste"><div class="eyebrow">Mon poste</div><h2>${co?"Coordonnateur national":"Secrétaire exécutif"}</h2>
   <p>${co?"Vous écrivez à toute la Coordination nationale, au Secrétaire exécutif, aux CLR ou à chaque membre de la Coordination nationale, et vous suivez les accusés de réception.":"Vous assurez le suivi administratif de BREK-AYITI. Vous transmettez les messages officiels du Coordonnateur national, vous suivez les accusés de réception et vous recevez les rapports mensuels des CLR (avant le 5 de chaque mois)."}</p></section>
   ${formMsg("sef",optsCLR(ann,`<option value="cn">Toute la Coordination nationale</option>${co?`<option value="se">Secrétaire exécutif</option>`:`<option value="coord">Coordonnateur national</option>`}`),co?SIGNE_CN:SIGNE,"Envoyer dans les espaces")}
   ${boite(co?"📥 Courrier reçu":"📥 Courrier reçu (rapports des CLR, messages du Coordonnateur national)","Aucun message reçu pour le moment.")}
   <section class="panel"><h2>📤 Messages envoyés</h2><div id="sesent"><p>Chargement…</p></div></section>`
  bindLu(box,jeton);bindRep(box,jeton);tabsAppels(box,jeton,role)
  const lire=async()=>{const s=document.getElementById("sesent"),{data,error}=await sb.rpc("se_suivi",{p_jeton:jeton})
   s.innerHTML=error?`<p class="error">${esc(error.message)}</p>`:!(data||[]).length?`<p class="muted">Aucun message envoyé.</p>`:data.map(x=>suivi(x,ann,false)).join("");apres(box,jeton,recus)}
  const f=document.getElementById("sef");vrec(f);pjs(f);ccUI(f);f.onsubmit=async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(f).entries()),btn=f.querySelector("button:not([type=button])"),er=f.querySelector("[data-merr]")
   let p;try{p=prepa(f)}catch(x){er.textContent=x.message;return}
   const cp=copies(f);btn.disabled=true;const {data:id,error}=await envoyer(jeton,f,{p_cible:d.cible,p_titre:p.titre,p_corps:p.corps,p_signe:d.signe})
   if(error){btn.disabled=false;er.textContent="Envoi impossible : "+error.message;return}
   const w=await vocEnv(jeton,id,p.v,p.fs,er);btn.disabled=false
   er.textContent=w;f.querySelector("[data-wa]").innerHTML=waBox([...new Map([d.cible,...cp.cc,...cp.cci].flatMap(c=>destDe(c,ann)).map(r=>[r.id,r])).values()],r=>r.telephone);ccReset(f);f.titre.value="";f.corps.value="";vrec(f).reset();pjs(f).reset();lire()}
  return lire()}
 const fx=data[0].fonction
 CCOPTS=role==="clr"||role==="cn"?`<option value="se">Secrétaire exécutif</option><option value="coord">Coordonnateur national</option>`+optsPers(ann,r=>isSE(r.fonction)||isCoord(r.fonction)):""
 box.innerHTML=`${role==="cn"?`<section class="panel clr-poste"><div class="eyebrow">Mon poste</div><h2>${esc(fx)}</h2>
  <p>Vous êtes membre de la Coordination nationale de BREK-AYITI. Les messages officiels vous arrivent ici ; confirmez-en la réception.</p></section>`:""}
 ${role==="clr"?`<section class="panel clr-poste"><div class="eyebrow">Mon poste</div>
  <h2>Coordonnateur de liaison régionale${R?" — Région "+R[0]:""}</h2>
  ${R?`<p><b>Départements de la région :</b> ${R[1]}</p>`:""}
  <p>Vous relevez de la Coordination nationale. Vous recevez vos consignes du Coordonnateur national et vous rendez compte au Secrétaire exécutif.</p>
  <ul class="clr-dl"><li><b>Rapport d’activité écrit</b> — chaque mois, avant le 5, au Secrétaire exécutif</li>
  <li><b>Point de situation</b> — chaque semaine, sur Rezo BREK</li><li><b>Plan d’action régional</b> — dans les 30 jours après la nomination, puis chaque trimestre</li>
  <li><b>Alerte urgente</b> — immédiatement, au Coordonnateur national et au Secrétaire exécutif</li></ul>
  <div class="actions"><a class="btn-file" href="/membre/clr/tdr.html">📄 Mes termes de référence</a><a class="btn-file" href="/membre/coordinations/postes.html">📄 Les 7 postes d’une coordination</a><a class="btn-file" href="/structure/coordinations/">🗺️ Carte des 15 coordinations</a></div></section>`:""}
  ${boite("📬 Messages officiels de la Coordination nationale","Aucun message pour le moment. Les messages officiels du Coordonnateur national, transmis par le Secrétaire exécutif, apparaîtront ici.")}
  ${role==="clr"||role==="cn"?ecrire(`<option value="se">Secrétaire exécutif</option><option value="coord">Coordonnateur national</option>`+optsPers(ann,r=>isSE(r.fonction)||isCoord(r.fonction)),role)+mesEnvois(envois,ann):""}`
 bindLu(box,jeton);bindRep(box,jeton);tabsAppels(box,jeton,role)
 bindEcrire(jeton,recus)
}

/* ---------- Carte numérique : à présenter sur le téléphone, sans impression ---------- */
function showDigital(m){
 const url=`${SITE}/membre/?n=${m.numero}`,titre=TITRE[m.titre||"membre"]+(m.fonction?" · "+m.fonction:"")
 const dia=m.departement==="Diaspora"
 let qr="";if(window.qrcode){const q=qrcode(0,"M");q.addData(url);q.make();qr=q.createSvgTag({cellSize:5,margin:2,scalable:true})}
 const box=document.createElement("div");box.className="dcard";box.setAttribute("role","dialog");box.setAttribute("aria-label","Carte de membre numérique")
 box.innerHTML=`<div class="dc-in">
  <div class="dc-band"></div>
  <div class="dc-head"><img src="/membre/logo-brek-carre.png" alt=""><div><b>BREK-AYITI</b><small>Brigade de la Révolution Classique</small></div></div>
  <div class="dc-id">${m.photo_path?`<img class="dc-photo" src="${photoUrl(m.photo_path)}" alt="">`:""}
   <div><div class="dc-name">${esc(m.prenom)} ${esc(m.nom)}</div><div class="dc-title">${esc(titre)}</div>
   <div class="dc-row">${dia?`Diaspora · ${esc(m.pays||"")}`:esc(m.departement)}</div><div class="dc-row">${dia?"Ville":"Commune"} : ${esc(m.commune)}</div>
   <div class="dc-row">Membre depuis le ${fmtDate(m.depuis)}</div><div class="dc-num">N° ${esc(m.numero)}</div></div></div>
  <div class="dc-qr">${qr}<small>Scannez pour vérifier la carte dans le registre de BREK</small></div>
  <div class="dc-live"><span class="dc-dot"></span><b>CARTE VALIDE</b> · <span data-clock></span></div>
  <div class="dc-foot">Ayiti anvan tout bagay, Ayiti toutan !</div>
  <div class="actions"><button class="secondary" data-close>Fermer</button></div></div>`
 document.body.appendChild(box)
 const ck=box.querySelector("[data-clock]"),tick=()=>{ck.textContent=new Date().toLocaleString("fr-FR",{timeZone:"America/Port-au-Prince",day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit",second:"2-digit"})}
 tick();const t=setInterval(tick,1000)
 let lock=null;(async()=>{try{lock=await navigator.wakeLock?.request("screen")}catch{}})()
 box.querySelector("[data-close]").onclick=()=>{clearInterval(t);try{lock?.release()}catch{};box.remove()}
}

/* ---------- Vérification publique d'une carte (QR) ---------- */
async function viewVerify(n){
 const {data:m}=await sb.rpc("membre_verifier",{p_numero:n})
 app.innerHTML=`<div class="eyebrow">Vérification de carte</div><h1>${esc(n)}</h1>
 ${!m?`<div class="panel error"><b>Carte inconnue.</b> Ce numéro ne correspond à aucun membre.</div>`
 :`<div class="panel card">${m.photo_path?`<img src="${photoUrl(m.photo_path)}" alt="">`:"<span></span>"}<div><h3>${esc(m.prenom)} ${esc(m.nom)}</h3><p>${esc(m.departement)}</p>
  <p><span class="status ${m.valide?"valide":"rejete"}">${m.valide?TITRE[m.titre||"membre"]+" · carte valide de BREK-AYITI":"Carte non valide"}</span></p>${m.valide&&m.depuis?`<p class="muted">Depuis le ${fmtDate(m.depuis)}</p>`:""}<p class="muted">Vérifié dans le registre le ${new Date().toLocaleString("fr-FR",{timeZone:"America/Port-au-Prince"})}</p></div></div>`}`
}

/* ---------- Administration ---------- */
// Structure de BREK-AYITI : postes prévus et postes pourvus (d'après la fonction écrite dans chaque fiche)
const niveau=f=>{const l=nrm(f);if(!l)return null;if(isCoord(f))return"coord";if(isCN(f))return regOf(f)?"clr":"cn"
 if(/liaison d.arrondissement|^\s*(cla|kla)\b/.test(l))return"cla";if(/departemental|^\s*cd\b/.test(l))return"cd";if(/communal|^\s*cc\b/.test(l))return"com";if(/diaspora/.test(l))return"pays";return null}
function structure(rows){const v=rows.filter(r=>r.statut==="valide"&&r.fonction),by=k=>v.filter(r=>niveau(r.fonction)===k)
 const L=[["Coordination nationale (CN)","coord",1,"Coordonnateur national"],["Membres de la Coordination nationale","cn",null,"SE, adjoints, trésoriers, porte-parole, conseillers, filiale diaspora"],
  ["Coordonnateurs de liaison régionale (CLR)","clr",3,"Centre, Nord, Sud"],["Coordonnateurs départementaux (CD)","cd",15,"un par coordination départementale : Ouest 1 et 2, Nord 1 et 2, Haut et Bas-Plateau, Sud 1 et 2, Haut et Bas-Artibonite, Grand’Anse, Nippes, Sud-Est, Nord-Est, Nord-Ouest"],
  ["Coordonnateurs de liaison d’arrondissement (CLA)","cla",42,"un par arrondissement"],["Coordinations communales (CC)","com",146,"une par commune"]]
 const pays=[...new Set(by("pays").map(r=>r.pays||r.fonction.split(/[—-]/).pop().trim()))]
 return `<section class="panel"><h2>Structure de BREK-AYITI</h2><p class="muted">1 CN · 3 CLR · 15 CD · 42 CLA · 146 CC · une filiale de la diaspora, avec une coordination par pays. <a href="/structure/coordinations/" target="_blank">🗺️ Carte des 15 coordinations</a> Les chiffres viennent de la fonction écrite dans la fiche de chaque membre validé.</p>
 <table class="rz-table st-table"><thead><tr><th>Niveau</th><th>Pourvus</th><th>Prévus</th></tr></thead><tbody>${L.map(([n,k,t,d])=>{const c=by(k).length
  return `<tr><th>${n}<br><small class="muted">${d}</small></th><td><b>${c}</b>${t?`<span class="rz-prog"><i style="--w:${Math.min(100,Math.round(c/t*100))}%"></i></span>`:""}</td><td>${t??"—"}</td></tr>`}).join("")}
 <tr><th>Diaspora — coordinations par pays<br><small class="muted">${pays.length?esc(pays.join(", ")):"aucun pays encore"}</small></th><td><b>${by("pays").length}</b></td><td>selon les pays</td></tr></tbody></table>
 ${postesQuota(v)}</section>`}
// 7 postes par coordination et quota d'au moins 30 % de femmes (au moins 3 femmes sur 7)
const COORDS={"Ouest":["Ouest 1","Ouest 2"],"Nord":["Nord 1","Nord 2"],"Centre":["Haut-Plateau","Bas-Plateau"],"Sud":["Sud 1","Sud 2"],"Artibonite":["Haut-Artibonite","Bas-Artibonite"],"Grand'Anse":["Grand'Anse"],"Nippes":["Nippes"],"Sud-Est":["Sud-Est"],"Nord-Est":["Nord-Est"],"Nord-Ouest":["Nord-Ouest"]}
const fem=r=>/^f/i.test(r.sexe||"")
const coordDe=r=>{const l=nrm(r.fonction).replace(/[^a-z0-9]/g,"");for(const c of COORDS[r.departement]||[])if(COORDS[r.departement].length>1&&l.includes(nrm(c).replace(/[^a-z0-9]/g,"")))return c;return (COORDS[r.departement]||[]).length===1?COORDS[r.departement][0]:(r.departement?r.departement+" (à préciser)":"?")}
function postesQuota(v){const cd=v.filter(r=>niveau(r.fonction)==="cd"),com=v.filter(r=>niveau(r.fonction)==="com")
 const ligne=(nom,l)=>{const f=l.filter(fem).length,ok=f>=3;return `<tr><th>${esc(nom)}</th><td><b>${l.length}</b>/7</td><td><span class="status ${l.length?ok?"valide":"refuse":"en_attente"}">Femmes : ${f}${l.length?ok?" ✓":" — quota non atteint":""}</span></td></tr>`}
 const parC={};for(const r of cd)(parC[coordDe(r)]=parC[coordDe(r)]||[]).push(r)
 const tous=[...Object.values(COORDS).flat()],extra=Object.keys(parC).filter(k=>!tous.includes(k))
 const parCom={};for(const r of com){const k=(r.fonction.split(/—/)[1]||r.commune||"?").trim();(parCom[k]=parCom[k]||[]).push(r)}
 const cc=Object.entries(parCom),ccOk=cc.filter(([,l])=>l.filter(fem).length>=3).length
 return `<h3>Coordinations départementales : 7 postes et quota de femmes</h3>
 <p class="muted">Chaque coordination compte 7 postes, dont au moins 3 femmes (quota constitutionnel d’au moins 30 %). <a href="/membre/coordinations/postes.html" target="_blank">📄 Les 7 postes</a></p>
 <table class="rz-table st-table"><thead><tr><th>Coordination</th><th>Postes</th><th>Quota</th></tr></thead><tbody>${[...tous,...extra].map(c=>ligne(c,parC[c]||[])).join("")}</tbody></table>
 <p class="muted">Coordinations communales : ${cc.length} avec au moins un poste pourvu · ${ccOk} respectent le quota de 3 femmes sur 7.</p>`}
const TABS=tab=>[["en_attente","En attente"],["valide","Validés"],["rejete","Refusés"],["tous","Tous"],["reseau","Réseau"],["messages","Messages CN"],["kes","Solidarite"],["photos","Photos"],["stats","Statistiques"],["doublons","Doublons"]].map(([k,l])=>`<button class="${tab===k?"":"secondary"}" data-tab="${k}">${l}</button>`).join("")
async function viewMessages(tab,render){
 app.innerHTML=`<div class="eyebrow">Administration</div><h1>Messages officiels de la Coordination nationale</h1>
 <div class="tabs">${TABS(tab)}<button class="secondary" id="out">Se déconnecter</button></div>
 <p>Écrivez à toute la Coordination nationale, au Secrétaire exécutif, aux CLR ou à un seul membre (liste « Une seule personne »). Vous voyez ici tous les échanges et les accusés de réception, y compris ceux du Secrétaire exécutif.</p>
 <div id="fwrap"></div><section class="panel"><h2>Tous les messages</h2><div id="sent"><p>Chargement…</p></div></section>`
 app.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>render(b.dataset.tab))
 document.getElementById("out").onclick=async()=>{await sb.auth.signOut();viewAdmin()}
 let ann=[],tel={};try{ann=((await sb.rpc("admin_reseau")).data||[]).filter(r=>r.statut==="valide"&&r.fonction&&!isCoord(r.fonction));((await sb.rpc("admin_membres",{p_statut:"valide"})).data||[]).forEach(m=>tel[m.id]=m.telephone)}catch{}
 document.getElementById("fwrap").innerHTML=formMsg("msgf",optsCLR(ann,`<option value="cn">Toute la Coordination nationale</option><option value="se">Secrétaire exécutif</option>`),SIGNE_CN,"Envoyer dans les espaces")
 const lire=async()=>{const box=document.getElementById("sent"),{data,error}=await sb.rpc("admin_messages")
  if(error){box.innerHTML=`<p class="error">Les messages ne sont pas encore activés dans la base de données. ${esc(error.message)}</p>`;return}
  box.innerHTML=!(data||[]).length?`<p class="muted">Aucun message.</p>`:data.map(x=>suivi(x,ann,true)).join("")
  box.querySelectorAll("[data-del]").forEach(b=>b.onclick=async()=>{if(b.dataset.sure!=="1"){b.dataset.sure="1";b.textContent="Cliquez encore pour retirer définitivement";return}
   const {error}=await sb.rpc("admin_message_retirer",{p_id:Number(b.closest(".msg").dataset.mid)});if(error)b.textContent=error.message;else lire()})}
 const f=document.getElementById("msgf")
 f.onsubmit=async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(f).entries()),btn=f.querySelector("button:not([type=button])"),er=f.querySelector("[data-merr]")
  btn.disabled=true;const {error}=await sb.rpc("admin_message_envoyer",{p_cible:d.cible,p_titre:d.titre,p_corps:d.corps,p_signe:d.signe});btn.disabled=false
  if(error){er.textContent="Envoi impossible : "+error.message;return}
  er.textContent="";f.querySelector("[data-wa]").innerHTML=waBox(destDe(d.cible,ann),r=>tel[r.id]);f.titre.value="";f.corps.value="";lire()}
 lire()
}
async function viewAdmin(){
 const {data:{session:s}}=await sb.auth.getSession()
 const isAdmin=s&&!s.user.is_anonymous&&(await sb.rpc("is_brek_admin")).data
 if(!isAdmin){
  app.innerHTML=`<div class="eyebrow">Administration</div><h1>Gestion des membres</h1>
  <form class="panel" id="login"><div class="fields"><label class="field">E-mail<input name="email" type="email" required autocomplete="username"></label>
  <label class="field">Mot de passe<span class="pw"><input name="password" type="password" required autocomplete="current-password"><button type="button" class="eye" aria-label="Afficher le mot de passe" title="Afficher le mot de passe">👁️</button></span></label></div>
  <p class="error" id="err"></p><div class="actions"><button>Se connecter</button></div></form>`
  const eye=app.querySelector(".eye");eye.onclick=()=>{const i=eye.previousElementSibling,show=i.type==="password";i.type=show?"text":"password";eye.textContent=show?"🙈":"👁️";eye.setAttribute("aria-label",show?"Masquer le mot de passe":"Afficher le mot de passe")}
  document.getElementById("login").onsubmit=async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target).entries())
   if(s?.user?.is_anonymous)await sb.auth.signOut()
   const {error}=await sb.auth.signInWithPassword({email:d.email,password:d.password})
   if(error){document.getElementById("err").textContent="Connexion impossible : "+error.message;return}
   if(!(await sb.rpc("is_brek_admin")).data){document.getElementById("err").textContent="Ce compte n’a pas le rôle d’administrateur.";return}
   viewAdmin()};return}
 let tab="en_attente"
 const render=async()=>{
  if(tab==="messages")return viewMessages(tab,k=>{tab=k;render()})
  if(tab==="kes"){app.innerHTML=`<div class="eyebrow">Administration</div><h1>BREK-Solidarite — kès yo</h1><div class="tabs">${TABS(tab)}<button class="secondary" id="out">Se déconnecter</button></div><div id="kesadm"><p>Chargement…</p></div>`
   app.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{tab=b.dataset.tab;render()});document.getElementById("out").onclick=async()=>{await sb.auth.signOut();viewAdmin()}
   const K=await import("/membre/kes.js?v=20261226d");return K.admin(document.getElementById("kesadm"),sb)}
  if(tab==="doublons"){
   app.innerHTML=`<div class="eyebrow">Administration</div><h1>Doublons d’inscription</h1>
   <p>Le système bloque désormais toute nouvelle inscription avec un CIN/NIF déjà inscrit, ou avec le même prénom, le même nom et la même date de naissance. Ici, vous voyez les doublons qui existaient avant ce blocage, et les téléphones partagés (à vérifier, mais pas bloqués : une famille peut partager un téléphone). Pour régler un doublon, refusez la fiche en trop dans l’onglet « En attente » ou « Tous ».</p>
   <div class="tabs">${TABS(tab)}<button class="secondary" id="out">Se déconnecter</button></div><section class="panel" id="dbbox"><p>Chargement…</p></section>`
   app.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{tab=b.dataset.tab;render()})
   document.getElementById("out").onclick=async()=>{await sb.auth.signOut();viewAdmin()}
   const box=document.getElementById("dbbox"),{data,error}=await sb.rpc("admin_doublons")
   if(error){box.innerHTML=`<p class="error">${esc(error.message)}</p>`;return}
   if(!(data||[]).length){box.innerHTML=`<p class="muted">✅ Aucun doublon.</p>`;return}
   const g={};data.forEach(r=>{(g[r.motif+"|"+r.cle]=g[r.motif+"|"+r.cle]||[]).push(r)})
   const ST={en_attente:"En attente",valide:"Validé",rejete:"Refusé"}
   box.innerHTML=Object.values(g).map(rs=>`<article class="card" style="grid-template-columns:1fr"><div><h3>${rs[0].motif==="Téléphone"?"📞":"⚠️"} ${esc(rs[0].motif)} — ${rs.length} fiches</h3>
    <table class="rz-table st-table"><thead><tr><th>Nom</th><th>Naissance</th><th>Téléphone</th><th>CIN/NIF</th><th>Statut</th><th>Carte</th><th>Inscrit le</th></tr></thead><tbody>${rs.map(r=>`<tr><td>${esc(r.prenom)} ${esc(r.nom)}</td><td>${esc(r.date_naissance||"")}</td><td>${esc(r.telephone||"")}</td><td>${esc(r.numero_cin||"")}</td><td>${esc(ST[r.statut]||r.statut)}</td><td>${esc(r.numero_carte||"—")}</td><td>${esc(String(r.created_at||"").slice(0,10))}</td></tr>`).join("")}</tbody></table></div></article>`).join("")
   return}
  if(tab==="stats"){
   app.innerHTML=`<div class="eyebrow">Administration</div><h1>Statistiques du site</h1>
   <p>Compteurs anonymes : aucun nom, aucun numéro, aucune adresse IP n’est enregistré. Une visite = une personne qui ouvre la page (une fois par session).</p>
   <div class="tabs">${TABS(tab)}<button class="secondary" id="out">Se déconnecter</button></div>
   <section class="panel"><label class="field" style="max-width:220px">Période<select id="stj"><option value="1">Aujourd’hui</option><option value="7" selected>7 derniers jours</option><option value="30">30 derniers jours</option><option value="365">12 derniers mois</option></select></label><div id="stbox"><p>Chargement…</p></div>
   <p class="muted" style="margin-top:14px">Pour les pays, les appareils et les sources de visite : tableau de bord Cloudflare → Web Analytics → brek-ayiti.pages.dev.</p></section>`
   app.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{tab=b.dataset.tab;render()})
   document.getElementById("out").onclick=async()=>{await sb.auth.signOut();viewAdmin()}
   const NOMS={"vue:/programme/national":"📘 Projet-programme — visites","programme:imprimer-pdf":"📄 Projet-programme — imprimé / enregistré en PDF","vue:/brochure/livre":"📖 Brochure — ouvertures","brochure:lue-jusqu-a-la-fin":"📖 Brochure — lue jusqu’à la fin","vue:/":"🏠 Accueil — visites","vue:/radio":"📻 Radio BREK — visites","vue:/tv":"📺 RTV BREK — visites","contact:whatsapp":"💬 Clics WhatsApp (numéro officiel)","contact:appel":"📞 Clics « appeler » (numéro officiel)","vue:/rejwenn":"✊ Page Rejwenn — visites","vue:/membre":"🪪 Espace membre — visites"}
   const lire=async()=>{const box=document.getElementById("stbox"),j=Number(document.getElementById("stj").value)
    const {data,error}=await sb.rpc("admin_stats",{p_jours:j});if(error){box.innerHTML=`<p class="error">${esc(error.message)}</p>`;return}
    const tot={};(data||[]).forEach(r=>tot[r.evenement]=(tot[r.evenement]||0)+r.n)
    const cles=Object.keys(NOMS).filter(k=>k in tot||k.startsWith("vue:/programme")||k.startsWith("programme")||k.startsWith("vue:/brochure")||k.startsWith("brochure"))
    const autres=Object.entries(tot).filter(([k])=>!(k in NOMS)).sort((a,b)=>b[1]-a[1])
    const ligne=(l,v)=>`<tr><td>${esc(l)}</td><td style="text-align:right;font-weight:700">${v||0}</td></tr>`
    box.innerHTML=`<table class="rz-table st-table"><thead><tr><th>Indicateur</th><th style="text-align:right">Total</th></tr></thead><tbody>${cles.map(k=>ligne(NOMS[k],tot[k])).join("")}</tbody></table>
    ${autres.length?`<h3 style="margin-top:18px">Autres pages</h3><table class="rz-table st-table"><tbody>${autres.map(([k,v])=>ligne(k.replace(/^vue:/,""),v)).join("")}</tbody></table>`:""}
    ${!(data||[]).length?`<p class="muted">Pas encore de données pour cette période : le comptage a commencé le 30 décembre 2026.</p>`:""}`}
   document.getElementById("stj").onchange=lire;return lire()}
  if(tab==="photos"){
   app.innerHTML=`<div class="eyebrow">Administration</div><h1>Nouvelles photos de carte</h1>
   <p>Comparez la nouvelle photo avec la pièce d’identité et l’ancienne photo. Acceptez seulement si c’est bien la même personne.</p>
   <div class="tabs">${TABS(tab)}<button class="secondary" id="out">Se déconnecter</button></div><section class="panel" id="phbox"><p>Chargement…</p></section>`
   app.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{tab=b.dataset.tab;render()})
   document.getElementById("out").onclick=async()=>{await sb.auth.signOut();viewAdmin()}
   const box=document.getElementById("phbox"),{data,error}=await sb.rpc("admin_photos")
   if(error){box.innerHTML=`<p class="error">${esc(error.message)}</p>`;return}
   if(!(data||[]).length){box.innerHTML=`<p class="muted">Aucune demande.</p>`;return}
   box.innerHTML=data.map(m=>`<article class="card" data-id="${m.id}" style="grid-template-columns:1fr"><div>
    <h3>${esc(m.prenom)} ${esc(m.nom)} <small>${esc(m.numero||"")}</small></h3><p>${esc(m.commune)} · ${esc(m.departement)} · demandé le ${fmtDate(m.le)}</p>
    <div style="display:flex;gap:12px;flex-wrap:wrap"><figure style="margin:0"><img src="${photoUrl(m.photo_path)}" alt="" style="width:150px;border-radius:8px"><figcaption class="muted">Ancienne</figcaption></figure>
    <figure style="margin:0"><img src="${photoUrl(m.photo_attente_path)}" alt="" style="width:150px;border-radius:8px;outline:3px solid #e2bd5c"><figcaption class="muted">Nouvelle</figcaption></figure></div>
    <div class="actions"><button class="secondary" data-piece="${esc(m.piece_path)}">Ouvrir la pièce d’identité</button><button data-pok>Accepter la nouvelle photo</button></div>
    <div class="actions"><textarea rows="2" placeholder="Motif du refus (sera montré au membre)" data-motif></textarea><button class="secondary" data-pko>Refuser</button></div><p class="error" data-err></p></div></article>`).join("")
   box.querySelectorAll("[data-piece]").forEach(b=>b.onclick=async()=>{const w=window.open("","_blank")
    const {data,error}=await sb.storage.from("membres-pieces").createSignedUrl(b.dataset.piece,600)
    if(error){w?.close();alert("Impossible d’ouvrir la pièce : "+error.message)}else if(w)w.location=data.signedUrl;else location.href=data.signedUrl})
   box.querySelectorAll(".card").forEach(card=>{const id=card.dataset.id,ep=card.querySelector("[data-err]")
    card.querySelector("[data-pok]").onclick=async()=>{const {error}=await sb.rpc("admin_photo_decider",{p_id:id,p_ok:true});error?ep.textContent=error.message:render()}
    card.querySelector("[data-pko]").onclick=async()=>{const mo=card.querySelector("[data-motif]").value.trim();if(!mo){ep.textContent="Écrivez le motif du refus.";return}
     const {error}=await sb.rpc("admin_photo_decider",{p_id:id,p_ok:false,p_motif:mo});error?ep.textContent=error.message:render()}})
   return}
  if(tab==="reseau"){
   app.innerHTML=`<div class="eyebrow">Administration</div><h1>Réseau BREK — la chaîne de 12</h1>
   <div class="tabs">${TABS(tab)}
    <button class="secondary" id="out">Se déconnecter</button></div><div id="rz"><p>Chargement du réseau…</p></div>`
   app.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{tab=b.dataset.tab;render()})
   document.getElementById("out").onclick=async()=>{await sb.auth.signOut();viewAdmin()}
   const box=document.getElementById("rz")
   const {data,error}=await sb.rpc("admin_reseau")
   if(error){box.innerHTML=`<p class="error">Le réseau n’est pas encore activé dans la base de données (fonction admin_reseau). ${esc(error.message)}</p>`;return}
   const rz=await import("/membre/rezo.js?v=20261230a");rz.render(box,data||[]);box.insertAdjacentHTML("afterbegin",structure(data||[]));return}
  const {data,error}=await sb.rpc("admin_membres",{p_statut:tab})
  const fx={};try{const {data:rz}=await sb.rpc("admin_reseau");(rz||[]).forEach(r=>{if(r.fonction)fx[r.id]=r.fonction})}catch{}
  app.innerHTML=`<div class="eyebrow">Administration</div><h1>Gestion des membres — Contrôle des adhésions</h1>
  <p>Comparez l’identité et la date de naissance avec la pièce d’identité. Validez seulement si tout correspond et si la personne a au moins 18 ans.</p>
  <div class="tabs">${TABS(tab)}
   <button class="secondary" id="out">Se déconnecter</button></div>
  ${error?`<p class="error">${esc(error.message)}</p>`:""}
  <datalist id="fonctions">${["Coordonnateur national","Coordonnateur national adjoint","Secrétaire exécutif","Secrétaire exécutif adjoint","Trésorier","Trésorier adjoint","Porte-parole","Porte-parole adjoint","Conseiller","Coordonnateur de Liaison Régionale Centre","Coordonnateur de Liaison Régionale Nord","Coordonnateur de Liaison Régionale Sud","Coordonnateur départemental","Coordonnateur de Liaison d’Arrondissement","Coordonnateur communal","Coordonnateur de village","Coordonnateur de la filiale de la diaspora","Coordonnateur diaspora — (pays)"].map(o=>`<option value="${o}">`).join("")}</datalist>
  <section class="panel">${!(data||[]).length?`<p class="muted">Aucune fiche.</p>`:(data||[]).map(m=>`
   <article class="card" data-id="${m.id}"><img src="${photoUrl(m.photo_path)}" alt="" loading="lazy">
   <div><h3>${esc(m.prenom)} ${esc(m.nom)} <span class="status ${m.statut}">${STATUT[m.statut]}</span></h3>
    <p>${esc(m.date_naissance)} · <b>${m.age} ans</b>${m.sexe?" · "+esc(m.sexe):""}</p>
    <p>${esc(m.commune)} · ${esc(m.departement)}${m.pays?" · "+esc(m.pays):""} · ${esc(m.telephone)}</p>
    ${m.numero_cin?`<p>CIN / NINU : ${esc(m.numero_cin)}</p>`:""}
    <p class="muted">Inscrit le ${fmtDate(m.created_at)}${m.parrain?" · invité par "+esc(m.parrain):""}${m.numero?" · carte "+esc(m.numero):""}</p>
    ${m.motif?`<p class="error">Motif du refus : ${esc(m.motif)}</p>`:""}
    ${m.statut==="valide"?`<div class="actions"><label class="field">Fonction dans BREK <small>(facultatif ; choisissez dans la liste ou écrivez-la, ex. Coordonnateur national)</small><input data-fonction maxlength="60" list="fonctions" value="${esc(fx[m.id]||"")}"></label><button class="secondary" data-fsave>Enregistrer la fonction</button></div>
    <div class="actions"><label class="field">Titre sur la carte<select data-titre>${Object.entries(TITRE).map(([k,l])=>`<option value="${k}" ${m.titre===k?"selected":""}>${l}</option>`).join("")}</select></label></div>`:""}
    <div class="actions"><button class="secondary" data-piece="${esc(m.piece_path)}">Ouvrir la pièce d’identité</button><button class="secondary" data-digi>${m.statut==="valide"?"📱 Carte numérique":"👁️ Aperçu de la carte"}</button><button class="secondary" data-chph>📷 Changer la photo</button></div>
    <div data-chzone hidden><p class="muted">Choisissez la photo, puis réglez le zoom pour que le visage remplisse bien le cadre. Vérifiez l’aperçu avant d’enregistrer.</p>
     <div class="actions"><label class="btn-file secondary">🖼️ Choisir une photo<input type="file" accept="image/*" data-chfile hidden></label></div>
     <div data-chstudio hidden></div><div class="actions"><button data-chsave>Enregistrer la nouvelle photo</button></div></div>
    ${m.statut!=="valide"?`<label class="oath"><input type="checkbox" data-check><span>J’ai contrôlé la pièce : l’identité et la date de naissance correspondent, et la personne a au moins 18 ans.</span></label>
     <div class="actions"><button data-ok>Valider et émettre la carte</button></div><p class="error" data-err-ok role="alert"></p>`:""}
    <div class="actions"><textarea rows="2" placeholder="Motif du refus (sera montré à la personne)" data-motif></textarea><button class="secondary" data-ko>Rejeter</button></div>
    <p class="error" data-err></p>
   </div></article>`).join("")}</section>`
  app.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{tab=b.dataset.tab;render()})
  document.getElementById("out").onclick=async()=>{await sb.auth.signOut();viewAdmin()}
  app.querySelectorAll("[data-piece]").forEach(b=>b.onclick=async()=>{const w=window.open("","_blank")
   const {data,error}=await sb.storage.from("membres-pieces").createSignedUrl(b.dataset.piece,600)
   if(error){w?.close();alert("Impossible d’ouvrir la pièce : "+error.message)}else if(w)w.location=data.signedUrl;else location.href=data.signedUrl})
  sb.rpc("admin_verifs").then(({data:vf})=>{const V={};(vf||[]).forEach(v=>V[v.id]=v);app.querySelectorAll(".card[data-id]").forEach(card=>{const v=V[card.dataset.id];if(!v)return;const h=card.querySelector("h3");if(!h||card.querySelector("[data-vf]"))return
   const d=document.createElement("div");d.dataset.vf="1";d.innerHTML=(v.tel_verifie?`<p><span class="status valide">📞 Téléphone vérifié</span> <button class="secondary" data-tv="0">Annuler</button></p>`:`<p><span class="status en_attente">📞 Téléphone non vérifié</span>${v.tel_code?` · code attendu sur WhatsApp : <b>${esc(v.tel_code)}</b>`:" · la personne n’a pas encore demandé son code"} <button class="secondary" data-tv="1">✓ J’ai reçu le code depuis ce numéro</button></p>`)+(v.alerte?`<p class="error">⚠️ Ressemble à : ${esc(v.alerte)} — comparez les pièces avant de valider.</p>`:"")
   h.after(d);d.querySelector("[data-tv]")?.addEventListener("click",async e=>{const ok=e.target.dataset.tv==="1";const {error}=await sb.rpc("admin_tel_verifier",{p_id:card.dataset.id,p_ok:ok});if(error)alert(error.message);else render()})})}).catch(()=>{})
  app.querySelectorAll(".card").forEach(card=>{const id=card.dataset.id,errp=card.querySelector("[data-err]")
   card.querySelector("[data-ok]")?.addEventListener("click",async e=>{const eo=card.querySelector("[data-err-ok]")
    if(!card.querySelector("[data-check]").checked){eo.textContent="Cochez d’abord la case « J’ai contrôlé la pièce » juste au-dessus.";return}
    e.target.disabled=true;e.target.textContent="Validation…"
    const {error}=await sb.rpc("admin_decider",{p_id:id,p_decision:"valide"})
    if(error){eo.textContent="Validation impossible : "+error.message;e.target.disabled=false;e.target.textContent="Valider et émettre la carte"}else{
     // Toute personne invitée directement par le fondateur devient cofondateur (12 au maximum).
     try{const {data:rz}=await sb.rpc("admin_reseau");const me=(rz||[]).find(r=>r.id==id),pa=me&&(rz||[]).find(r=>r.id==me.parrain_id)
      if(pa&&pa.titre==="fondateur"&&me.titre!=="cofondateur")await sb.rpc("admin_titre",{p_id:id,p_titre:"cofondateur"})}catch{}
     tab="valide";render()}})
   card.querySelector("[data-digi]")?.addEventListener("click",()=>{const m=(data||[]).find(x=>String(x.id)===String(id));if(m)showDigital({...m,numero:m.numero||"BREK-APERÇU",depuis:m.valide_le||m.depuis||m.created_at,fonction:fx[m.id]})})
   {const z=card.querySelector("[data-chzone]"),sd=card.querySelector("[data-chstudio]");let st=null
    card.querySelector("[data-chph]").onclick=()=>{z.hidden=!z.hidden;if(!st)st=studio(sd)}
    card.querySelector("[data-chfile]").onchange=e=>{const f=e.target.files[0];if(!f)return;if(!st)st=studio(sd);sd.hidden=false;st.set(f)}
    card.querySelector("[data-chsave]").onclick=async e=>{errp.textContent="";if(!st||!st.has()){errp.textContent="Choisissez d’abord une photo.";return}
     const b=e.target;b.disabled=true;b.textContent="Enregistrement…"
     try{const u=(await sb.auth.getUser()).data.user;const path=await upload("membres-photos",u.id,await st.blob())
      const {error}=await sb.rpc("admin_photo_remplacer",{p_id:id,p_path:path});if(error)throw error;render()}
     catch(x){errp.textContent="Impossible d’enregistrer : "+(x.message||x);b.disabled=false;b.textContent="Enregistrer la nouvelle photo"}}}
   card.querySelector("[data-fsave]")?.addEventListener("click",async()=>{const v=card.querySelector("[data-fonction]").value.trim()
    const {error}=await sb.rpc("admin_fonction",{p_id:id,p_fonction:v});errp.innerHTML=error?esc(error.message):`<span class="success">Fonction enregistrée${v?" : "+esc(v):" (effacée)"}. Elle apparaît sur la carte du membre.</span>`})
   card.querySelector("[data-titre]")?.addEventListener("change",async e=>{const {data,error}=await sb.rpc("admin_titre",{p_id:id,p_titre:e.target.value})
    if(error){errp.textContent=error.message;render()}else errp.innerHTML=`<span class="success">Titre enregistré. Cofondateurs : ${data.cofondateurs}/12.</span>`})
   card.querySelector("[data-ko]").onclick=async()=>{const motif=card.querySelector("[data-motif]").value.trim()
    if(!motif){errp.textContent="Écrivez le motif du refus : la personne le verra pour corriger son inscription.";return}
    const {error}=await sb.rpc("admin_decider",{p_id:id,p_decision:"rejete",p_motif:motif});error?errp.textContent=error.message:render()}})
 }
 render()
}

/* ---------- Aiguillage ---------- */
;(async()=>{
 try{
  if(location.hash==="#admin")return await viewAdmin()
  if(qs.get("n"))return await viewVerify(qs.get("n"))
  if(qs.get("ref"))return await viewForm({ref:qs.get("ref").toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,24)})
  const j=qs.get("j")||store.get()
  if(j&&/^[0-9a-f-]{36}$/i.test(j))return await viewStatus(j)
  await viewForm()
 }catch(x){app.innerHTML=`<div class="panel error">Erreur de chargement : ${esc(x.message||x)}</div>`}
})()
window.addEventListener("hashchange",()=>location.reload())

/* ---------- Menu ⋮ de l'espace membre : actualiser quand une nouvelle version est publiée ---------- */
const MA_VERSION=new URL(import.meta.url).searchParams.get("v")||""
async function versionEnLigne(){try{const r=await fetch("/membre/index.html?_="+Date.now(),{cache:"no-store"});const t=await r.text();return (t.match(/membre\.js\?v=([\w-]+)/)||[])[1]||""}catch{return ""}}
async function actualiser(){try{await fetch(location.pathname+"?_="+Date.now(),{cache:"reload"});await fetch("/membre/index.html",{cache:"reload"})}catch{};location.reload()}
let kbTimer=null
function kebab(app){const k=app.querySelector(".kebab");if(!k)return
 const btn=k.querySelector(".kb-btn"),menu=k.querySelector(".kb-menu"),dot=k.querySelector(".kb-dot"),maj=menu.querySelector('[data-k="maj"]')
 const close=()=>{menu.hidden=true;btn.setAttribute("aria-expanded","false")}
 btn.onclick=e=>{e.stopPropagation();menu.hidden=!menu.hidden;btn.setAttribute("aria-expanded",String(!menu.hidden))}
 document.addEventListener("click",e=>{if(!k.contains(e.target))close()})
 const go=id=>{close();const el=document.getElementById(id);if(el&&!el.hidden)el.scrollIntoView({behavior:"smooth",block:"start"})}
 menu.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{const v=b.dataset.k
  if(v==="maj"){b.disabled=true;b.firstChild.textContent="⏳ Actualisation… ";return actualiser()}
  if(v==="bvn")return close()
  if(v==="lien")return go("lien-perso");go(v)})
 const check=async()=>{const v=await versionEnLigne();if(v&&MA_VERSION&&v!==MA_VERSION){dot.hidden=false;maj.classList.add("kb-new");maj.firstChild.textContent="🔄 Nouvelle version disponible — actualiser"}}
 clearInterval(kbTimer);kbTimer=setInterval(()=>{if(!document.hidden)check()},300000);check()
 document.addEventListener("visibilitychange",()=>{if(!document.hidden)check()})}
