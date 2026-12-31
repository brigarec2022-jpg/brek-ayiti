// Message de bienvenue animé (champagne) : 1) adhésion validée, 2) chaque nouvelle fonction.
// Montré une fois par étape sur chaque appareil ; on peut le revoir avec revoir().
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))
const nrm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")
function poste(f){const x=nrm(f)
 if(!x)return null
 if(/coordonnateur national/.test(x)&&!/adjoint/.test(x))return"coord"
 if(/secretaire executif/.test(x)&&!/adjoint/.test(x))return"se"
 if(/diaspora/.test(x))return"dia"
 if(/liaison regionale|\bclr\b|\bcrl\b|\bklr\b/.test(x))return"clr"
 if(/arrondissement|\bkla\b|\bcla\b/.test(x))return"kla"
 if(/departementa/.test(x))return"cd"
 if(/communa/.test(x))return"cc"
 return"cn"}
const FORM=new Set(["dia","clr","kla","cd","cc","coord","se"])
const TXT={
 coord:{ht:"Ou pran gouvènay BREK-AYITI. Se ou ki fikse direksyon an, ki valide adezyon yo e ki kenbe chèn 12 la vivan sou tout teritwa a. Tout mouvman an ap gade egzanp ou.",fr:"Vous tenez la barre de BREK-AYITI : vous fixez le cap, validez les adhésions et gardez la chaîne de 12 vivante sur tout le territoire."},
 se:{ht:"Ou se motè administratif mouvman an. Mesaj ofisyèl yo, rapò CLR yo, swivi fòmasyon an ak relans ansyen kowòdinasyon yo pase nan men w.",fr:"Vous êtes le moteur administratif du mouvement : messages officiels, rapports des CLR, suivi de la formation et relance des coordinations."},
 cn:{ht:"Ou antre nan Kowòdinasyon nasyonal la. Ou pote yon responsablite pou tout peyi a: sèvi ak disiplin, rann kont, e bay egzanp nan chèn 12 la.",fr:"Vous entrez à la Coordination nationale : une responsabilité pour tout le pays. Servir avec discipline, rendre des comptes, donner l'exemple."},
 clr:{ht:"Ou se pon ant Kowòdinasyon nasyonal la ak depatman rejyon w lan. Chak mwa, w ap swiv kwasans kowòdinasyon depatmantal yo e w ap rapòte l bay Sekretè egzekitif la.",fr:"Vous êtes le pont entre la Coordination nationale et les départements de votre région : chaque mois, vous suivez leur croissance et la rapportez au Secrétaire exécutif."},
 cd:{ht:"Depatman w lan konte sou ou. W ap mete kowòdinasyon depatmantal la sou pye ak omwen 3 fanm sou 7, w ap swiv KLA yo ak komin yo, e w ap siyale branch ki kanpe yo.",fr:"Votre département compte sur vous : une coordination de 7 avec au moins 3 femmes, le suivi des KLA et des communes, et l'alerte sur les branches qui s'arrêtent."},
 kla:{ht:"Ou se je BREK nan awondisman w lan. W ap swiv chèn nan komin pa komin, e w ap ede kowòdinasyon kominal yo relanse moun ki kanpe.",fr:"Vous êtes les yeux de BREK dans votre arrondissement : vous suivez la chaîne commune par commune et aidez à relancer."},
 cc:{ht:"Komin ou se premye pòt BREK. Se ou ki akeyi nouvo manm yo e ki ede chak moun jwenn 12 moun pa l. Se la revolisyon an kòmanse.",fr:"Votre commune est la première porte de BREK : vous accueillez les nouveaux membres et aidez chacun à trouver ses 12."},
 dia:{ht:"Ou pote vwa BREK pami Ayisyen nan peyi w ap viv la. Fè chèn 12 la grandi lòtbò dlo: dyaspora a se yon fòs pou lòt Ayiti a.",fr:"Vous portez la voix de BREK parmi les Ayitiens de votre pays : faites grandir la chaîne de 12 dans la diaspora."}}
const k=(m,st)=>`brekBvn:${m.numero||m.code||"x"}:${st}`
const vu=(m,st)=>{try{return localStorage.getItem(k(m,st))==="1"}catch{return false}}
const marque=(m,st)=>{try{localStorage.setItem(k(m,st),"1")}catch{}}
const GUIDE=`<div class="bv-links"><h4>Ou gen 2 lyen · Vous avez 2 liens</h4>
 <div class="bv-l"><b>🔒 Lyen pèsonèl ou: pou ou sèlman</b><span>Li ouvri espas manm ou ak done w. <b>Pa janm voye l bay pèsonn.</b> Voye l ba tèt ou sou WhatsApp pou w ka tounen isit la sou nenpòt telefòn.</span><small>Lien personnel : pour vous seul. Ne le donnez à personne ; envoyez-le-vous sur WhatsApp pour revenir ici.</small></div>
 <div class="bv-l inv"><b>📨 Lyen envitasyon ou: pou 12 moun ou yo</b><span>Se li ou voye <b>an prive, youn pa youn</b>, bay chak moun ou envite. Lè yo enskri ak li, yo antre nan ekip ou otomatikman. Pa mete l nan yon gwo gwoup.</span><small>Lien d’invitation : à envoyer en privé, une personne à la fois. Ceux qui s’inscrivent avec lui rejoignent votre équipe.</small></div>
 <p class="bv-small">Toude lyen yo anba nan paj ou: « Lien pour inviter dans mon équipe » ak « Mon lien personnel ».</p></div>`
function contenu(m,st){
 const p=st==="bienvenue"?null:poste(m.fonction)
 if(!p)return{eye:"BREK-AYITI",h:`Byenvini nan ekip la, ${esc(m.prenom)}!`,h2:"Bienvenue dans l'équipe !",
  ht:"Adezyon ou valide. Kounye a ou se yon manm BREK-AYITI, yon mayon nan chèn ki pral rebati lòt Ayiti a. Premye misyon ou: jwenn 12 moun ki pataje ideyal la, e envite yo an prive ak lyen pa w.",
  fr:"Votre adhésion est validée. Vous êtes désormais un maillon de la chaîne qui rebâtit l'autre Ayiti. Première mission : trouver vos 12 et les inviter en privé avec votre lien.",
  cta:GUIDE+`<a class="bv-cta" href="#" data-bv-inv>📨 Envite 12 moun mwen yo</a>`}
 const t=TXT[p]
 return{eye:"Nouvo fonksyon · Nouvelle fonction",h:`Felisitasyon, ${esc(m.prenom)}!`,h2:esc(m.fonction),ht:t.ht,fr:t.fr,
  cta:FORM.has(p)?`<a class="bv-cta" href="#formation" data-bv-form>🎓 Ale pran fòmasyon an</a><p class="bv-small">Fòmasyon an liy lan pare pou ou: kèk modil kout, yon ti tès, epi yon sètifika BREK-AYITI. Fè l anvan 31 janvye 2027.</p>`
   :`<a class="bv-cta" href="#" data-bv-inv>📨 Envite 12 moun mwen yo</a>`}}
function confettis(cv){const x=cv.getContext("2d"),W=cv.width=cv.offsetWidth*devicePixelRatio,H=cv.height=cv.offsetHeight*devicePixelRatio
 const col=["#b3121f","#1a1a1a","#d4a017","#ffffff","#2e7d32"],P=[]
 const burst=(n,ox,oy)=>{for(let i=0;i<n;i++){const a=-Math.PI/2+(Math.random()-.5)*1.6,v=(6+Math.random()*10)*devicePixelRatio
  P.push({x:ox,y:oy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:(3+Math.random()*5)*devicePixelRatio,c:col[i%col.length],rot:Math.random()*6,vr:(Math.random()-.5)*.3,life:0})}}
 burst(160,W*.5,H*.42);setTimeout(()=>burst(90,W*.2,H*.6),450);setTimeout(()=>burst(90,W*.8,H*.6),800)
 let raf,t0=performance.now()
 const step=t=>{x.clearRect(0,0,W,H);P.forEach(p=>{p.vy+=.25*devicePixelRatio;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.rot+=p.vr;p.life++
  x.save();x.translate(p.x,p.y);x.rotate(p.rot);x.fillStyle=p.c;x.globalAlpha=Math.max(0,1-p.life/220);x.fillRect(-p.r,-p.r/2,p.r*2,p.r);x.restore()})
  if(t-t0<5000)raf=requestAnimationFrame(step);else x.clearRect(0,0,W,H)}
 raf=requestAnimationFrame(step);return()=>cancelAnimationFrame(raf)}
const BOUTEILLE=`<svg class="bv-btl" viewBox="0 0 120 260" aria-hidden="true">
 <g class="bv-mousse"><circle cx="60" cy="30" r="10"/><circle cx="48" cy="20" r="8"/><circle cx="72" cy="18" r="9"/><circle cx="58" cy="6" r="7"/><circle cx="40" cy="4" r="5"/><circle cx="80" cy="2" r="6"/></g>
 <rect class="bv-bouchon" x="50" y="30" width="20" height="22" rx="5" fill="#c9a26b"/>
 <path d="M47 52h26v34c0 14 25 24 25 50v108a12 12 0 0 1-12 12H34a12 12 0 0 1-12-12V136c0-26 25-36 25-50z" fill="#163d22"/>
 <path d="M47 52h26v26H47z" fill="#d4a017"/>
 <rect x="26" y="150" width="68" height="62" rx="6" fill="#f5ecd7"/>
 <rect x="26" y="150" width="34" height="62" rx="6" fill="#1a1a1a"/><rect x="60" y="150" width="34" height="62" fill="#b3121f"/>
 <text x="60" y="187" text-anchor="middle" font-size="17" font-weight="800" fill="#fff" font-family="system-ui">BREK</text>
 <path d="M36 100c4-10 10-14 14-16" stroke="#ffffff44" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`
function montrer(m,st){
 document.querySelector(".bv-ov")?.remove()
 const c=contenu(m,st),ov=document.createElement("div");ov.className="bv-ov";ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");ov.setAttribute("aria-label",c.h)
 ov.innerHTML=`<canvas class="bv-cf"></canvas><div class="bv-box"><button type="button" class="bv-x" aria-label="Fermer">×</button>
  <button type="button" class="bv-son" aria-label="Mizik" hidden>🔊</button><div class="bv-scene">${BOUTEILLE}<span class="bv-pop">POP!</span><i class="bv-bul"></i><i class="bv-bul"></i><i class="bv-bul"></i><i class="bv-bul"></i><i class="bv-bul"></i></div>
  <div class="bv-eye">🍾 ${c.eye}</div><h2>${c.h}</h2><h3>${c.h2}</h3><p class="bv-ht">${c.ht}</p><p class="bv-fr">${c.fr}</p>${c.cta}
  <p class="bv-sig">— Kowòdinasyon nasyonal BREK-AYITI · Ayiti dabò, Ayiti toujou!</p></div>`
 document.body.appendChild(ov);document.body.classList.add("bv-lock")
 let stop=()=>{};requestAnimationFrame(()=>{ov.classList.add("on");setTimeout(()=>{stop=confettis(ov.querySelector(".bv-cf"))},650)})
 const au=new Audio("/membre/bienvenue.mp3?v=1");au.volume=.85;const son=ov.querySelector(".bv-son")
 const maj=()=>{son.hidden=false;son.textContent=au.paused?"🔊 Mizik":"🔇";son.classList.toggle("off",!au.paused)}
 au.play().then(maj).catch(maj);au.onended=maj
 son.onclick=e=>{e.stopPropagation();au.paused?au.play().then(maj).catch(()=>{}):(au.pause(),maj())}
 const coupe=()=>{const v0=au.volume;let i=0;const t=setInterval(()=>{i++;au.volume=Math.max(0,v0*(1-i/10));if(i>=10){clearInterval(t);au.pause()}},40)}
 const fermer=()=>{marque(m,st);stop();coupe();ov.classList.remove("on");document.body.classList.remove("bv-lock");setTimeout(()=>ov.remove(),300)}
 ov.querySelector(".bv-x").onclick=fermer;ov.addEventListener("click",e=>{if(e.target===ov)fermer()})
 document.addEventListener("keydown",function esc_(e){if(e.key==="Escape"){fermer();document.removeEventListener("keydown",esc_)}})
 ov.querySelector("[data-bv-form]")?.addEventListener("click",e=>{e.preventDefault();marque(m,st);coupe();if(location.hash==="#formation")location.reload();else location.hash="#formation"})
 ov.querySelector("[data-bv-inv]")?.addEventListener("click",e=>{e.preventDefault();fermer();setTimeout(()=>document.querySelector(".invite")?.scrollIntoView({behavior:"smooth"}),320)})}
const etapeFx=m=>"fx:"+nrm(m.fonction).replace(/[^a-z0-9]+/g,"-").slice(0,60)
export function auto(m){if(m.statut!=="valide")return
 if(m.fonction&&!vu(m,etapeFx(m))){marque(m,"bienvenue");montrer(m,etapeFx(m));return}
 if(!vu(m,"bienvenue"))montrer(m,"bienvenue")}
export function revoir(m){montrer(m,m.fonction?etapeFx(m):"bienvenue")}
