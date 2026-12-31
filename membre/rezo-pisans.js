// Lecture obligatoire : « La puissance de BREK-AYITI repose sur le RÉSEAU » (FR + Ayitien)
// Montrée à chaque membre dans son espace, et à chaque dirigeant dans la Formation.
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))
const GEN=[12,144,1728,20736,248832,2985984]
const CUM=GEN.map((_,i)=>GEN.slice(0,i+1).reduce((a,b)=>a+b,0))
const n=v=>v.toLocaleString("fr-FR").replace(/\u202f|\u00a0/g," ")
const SECTIONS=570, COMMUNES=146, VOIX2016=595430, INSCRITS2015=5871450

function compare(L){
 const ht=L==="ht",max=INSCRITS2015,pc=v=>Math.max(1.2,v/max*100)
 const rows=[
  [ht?"Vwa prezidan ki te eli an 2016 (rezilta preliminè)":"Voix du président élu en 2016 (résultats préliminaires)",VOIX2016,""],
  [ht?"Manm BREK-AYITI nan fen 6yèm jenerasyon an":"Membres de BREK-AYITI à la fin de la 6e génération",CUM[5],"brek"],
  [ht?"Elektè ki te enskri an 2015":"Électeurs inscrits en 2015",INSCRITS2015,"ins"]]
 return`<div class="rp-cmp" role="img" aria-label="${ht?"Konparezon kantite vwa":"Comparaison des nombres de voix"}">${rows.map(([t,v,c])=>`<div class="rp-c ${c}"><span>${t}</span><div class="rp-tr"><i style="width:${pc(v)}%"></i></div><b>${n(v)}</b></div>`).join("")}</div>`}

function echelle(L){
 const ht=L==="ht"
 const E=ht?[["KAZÈK ak ASEK","Seksyon kominal la (anviwon 570)"],["Majistra ak delege vil","Komin nan (146)"],["Depite","Sikonskripsyon an"],["Senatè","Depatman an"],["Prezidan","Tout peyi a"]]
  :[["CASEC et ASEC","La section communale (environ 570)"],["Conseil municipal et délégués de ville","La commune (146)"],["Député","La circonscription"],["Sénateur","Le département"],["Président de la République","Tout le pays"]]
 return`<ol class="rp-ech">${E.map(([a,b],i)=>`<li style="--i:${i}"><b>${a}</b><span>${b}</span></li>`).join("")}</ol>
 <p class="rp-note">${ht?"Menm rezo a, menm manm yo, vote nan tout nivo yo: depi nan KAZÈK rive nan Prezidan.":"Le même réseau, les mêmes membres, votent à tous les niveaux : du CASEC jusqu'au Président."}</p>`}

function quatre(L){
 const ht=L==="ht"
 const C=ht?[["🎂","18 an","Li gen laj pou l vote."],["🪪","Kat CIN li","Li gen kat idantifikasyon nasyonal li (ONI)."],["📋","Enskri","Non l sou lis elektoral la, nan zòn kote l rete a."],["🗳️","Li vote","Jou eleksyon an, li al vote."]]
  :[["🎂","18 ans","Il a l'âge de voter."],["🪪","Sa CIN","Il possède sa carte d'identification nationale (ONI)."],["📋","Inscrit","Son nom figure sur la liste électorale, là où il habite."],["🗳️","Il vote","Le jour du scrutin, il va voter."]]
 return`<div class="rp-4">${C.map(([i,a,b])=>`<div><span>${i}</span><b>${a}</b><small>${b}</small></div>`).join("")}</div>`}

const tab=(h,rows)=>`<div class="lec-tw"><table class="fm-t lec-t"><thead><tr>${h.map(x=>`<th>${x}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`

const FR=L=>`
<p class="rp-cle"><b>La force de BREK-AYITI ne repose ni sur l'argent, ni sur les promesses, ni sur les campagnes de dernière minute. Elle repose sur le RÉSEAU : des membres en âge de voter, munis de leur carte d'identification nationale, inscrits sur la liste électorale, et qui votent.</b></p>

<figure class="rp-vid"><video src="/membre/rezo-video.mp4?v=1" poster="/membre/rezo-video.jpg?v=1" controls playsinline preload="none"></video><figcaption>🎬 Regardez comment le réseau grandit : de 12 membres à plus de 3 millions, sur tout le territoire (1 min 4)</figcaption></figure>
<h3>1. Ce que nous apprend l'exemple des États-Unis</h3>
<p>Aux États-Unis, deux grands partis se partagent le pouvoir : le Parti démocrate et le Parti républicain. Lors de l'élection présidentielle, beaucoup d'États votent presque toujours pour le même parti. On les appelle des États « sûrs » : certains sont républicains, d'autres démocrates.</p>
<p>Dans ces États, le parti qui domine ne dépense presque pas d'énergie en campagne. <b>Il a déjà ses électeurs.</b> Il concentre son temps, ses militants et ses moyens sur les États où il n'est pas encore assez fort, les États « pivots ».</p>
<p><b>La leçon pour nous :</b> quand une organisation connaît ses électeurs, quand elle sait où ils habitent et qu'ils iront voter, elle n'a pas besoin de courir partout ni de s'inquiéter. Elle travaille seulement là où elle est faible. C'est exactement ce que la chaîne de 12 permet à BREK-AYITI.</p>

<h3>2. Les chiffres qui comptent</h3>
<p>En novembre 2016, selon les résultats préliminaires du Conseil électoral provisoire, le président a été élu au premier tour avec <b>595 430 voix</b>. Au moment de la clôture des listes, en mai 2015, le pays comptait <b>5 871 450 électeurs inscrits</b>.</p>
${compare(L)}
<p><b>Le registre électoral d’aujourd’hui est un nouveau registre.</b> Chaque électeur doit se présenter lui-même dans un Centre d’inscription et de vote. Le 23 décembre 2026, après cinq mois d’inscription, il ne comptait que <b>1 097 069 inscrits</b> selon le tableau de bord du CEP, pour un corps électoral potentiel de plus de six millions de personnes. L’Ouest 1 arrive en tête, l’Artibonite ferme la marche.</p>
<p>Cela veut dire une chose simple : <b>les membres de BREK-AYITI qui vont s’inscrire peuvent peser plus que tout le registre actuel.</b> Chaque membre inscrit compte double : une voix de plus pour BREK, dans un registre encore petit.</p>
<p>Si les 12 fondateurs recrutent chacun 12 personnes, et si chacun fait de même, BREK-AYITI comptera <b>3 257 436 membres</b> à la fin de la 6e génération. C'est plus de cinq fois le nombre de voix qui a suffi pour élire un président en 2016.</p>
${tab(["Fin de la génération","Membres au total"],CUM.map((v,i)=>[`${i+1}${i?"e":"re"} génération`,n(v)]))}

<h3>3. Du CASEC jusqu'au Président</h3>
<p>Un vote ne compte que là où l'électeur est inscrit. Pour gagner un CASEC, il faut des membres qui votent dans cette section communale. Pour gagner une mairie, il faut des membres dans cette commune. C'est pourquoi le réseau doit couvrir <b>tout le territoire</b>, et pas seulement les grandes villes.</p>
${echelle(L)}
<p>Répartis sur les quelque ${SECTIONS} sections communales, 3 257 436 membres donnent en moyenne <b>plus de 5 700 membres par section</b>. Un réseau aussi dense dans chaque section, c'est le pouvoir local, municipal, législatif et national à la fois.</p>

<h3>4. Les quatre conditions de chaque membre</h3>
<p>Un membre ne devient une voix que s'il remplit ces quatre conditions. <b>Un membre sans CIN, ou qui n'est pas inscrit, c'est une voix perdue pour la Révolution classique.</b></p>
${quatre(L)}

<h3>5. Ce que nous ferons, et ce que nous ne ferons pas</h3>
<ul>
<li><b>Nous connaissons nos forces.</b> La chaîne nous dit, commune par commune, où sont nos membres. Là où nous sommes forts, nous consolidons. Là où nous sommes faibles, nous concentrons le recrutement et la campagne.</li>
<li><b>Nous respectons la loi électorale.</b> Chacun s'inscrit lui-même, avec sa propre carte, au bureau compétent.</li>
<li><b>Le vote reste secret et libre.</b> BREK-AYITI ne contrôle le vote de personne : nous comptons sur la conviction de nos membres, pas sur la pression.</li>
<li><b>Nous n'achetons aucune voix.</b> Nos voix sont déjà là : ce sont nos membres.</li>
<li><b>Nous protégeons nos membres.</b> Aucun dirigeant ne photographie, ne collecte ni ne publie la carte d'identité ou le numéro de CIN d'un membre. On demande seulement : « As-tu ta CIN ? Es-tu inscrit ? » et on aide celui qui ne l'est pas.</li>
</ul>

<h3>6. Le devoir de chaque dirigeant</h3>
<p>Cette lecture est <b>obligatoire</b> pour tous les dirigeants de BREK-AYITI. Chacun doit la lire, l'apprendre et l'expliquer aux membres de son territoire.</p>
${tab(["Responsable","Son devoir envers le réseau"],[
 ["Coordination nationale","Fixer les objectifs d'inscription, suivre la couverture de tout le pays"],
 ["CLR (3 régions)","Repérer chaque mois les départements faibles et le signaler au Secrétaire exécutif"],
 ["Coordination départementale (15)","Vérifier que chaque arrondissement et chaque commune progresse"],
 ["KLA (42 arrondissements)","Suivre la couverture commune par commune, section par section"],
 ["Coordination communale (146)","Accompagner chaque membre jusqu'à sa CIN et son inscription"],
 ["Chaque membre","Avoir sa CIN, s'inscrire, voter, et aider ses 12 à faire de même"]])}

<h3>Le pouvoir est déjà entre nos mains</h3>
<p>Nous n'avons pas à nous inquiéter de l'issue des élections si chacun fait sa part. Le jour où chaque membre de la 6e génération aura sa carte, sera inscrit et ira voter, BREK-AYITI aura les voix pour gagner à tous les niveaux, du CASEC jusqu'à la présidence. <b>La puissance de BREK repose sur le RÉSEAU.</b></p>
<h3>Plusieurs quinquennats pour développer tout le pays</h3>
<p>Un seul mandat ne suffit pas pour relever Ayiti. Avec un réseau qui vote à chaque scrutin, BREK-AYITI pourra gagner élection après élection, par la voix du peuple, et garder la direction du pays pendant <b>plusieurs quinquennats</b>. C'est ce temps long qui permettra de réaliser entièrement le <a href="/programme/national/">Projet-programme national</a> : la souveraineté, la sûreté de l'État, l'éducation, l'agriculture, la culture et le développement de chaque section communale.</p>
<p>Chaque quinquennat se gagne de nouveau dans les urnes. Le réseau doit donc rester vivant, grandir et rendre des comptes au peuple : c'est le service rendu qui renouvelle la confiance.</p>
<p><b>Ayiti d'abord, Ayiti toujours !</b></p><p class="lec-sig">La Coordination nationale de BREK-AYITI</p>
<p class="rp-src">Sources : Conseil électoral provisoire, résultats préliminaires du 20 novembre 2016 (Le Petit Journal Haïti, 29 nov. 2016) ; OEA, Rapport de la Mission d'observation électorale, élections générales 2015 (inscrits à la clôture des listes, 11 mai 2015) ; CEPAL, Observatorio de Igualdad de Género (sections communales) ; Rezo Nòdwès, tableau de bord du CEP consulté le 23 décembre 2026 ; Scoop FM, 24 novembre 2026.</p>`

const HT=L=>`
<p class="rp-cle"><b>Fòs BREK-AYITI pa chita sou lajan, ni sou pwomès, ni sou kanpay dènye minit. Li chita sou REZO a: manm ki gen laj pou vote, ki gen kat idantifikasyon nasyonal yo, ki enskri sou lis elektoral la, e ki al vote.</b></p>

<figure class="rp-vid"><video src="/membre/rezo-video.mp4?v=1" poster="/membre/rezo-video.jpg?v=1" controls playsinline preload="none"></video><figcaption>🎬 Gade kijan rezo a grandi: depi 12 manm rive plis pase 3 milyon, sou tout teritwa a (1 min 4)</figcaption></figure>
<h3>1. Sa egzanp Etazini an aprann nou</h3>
<p>Ozetazini, de gwo pati pataje pouvwa a: Pati demokrat la ak Pati repibliken an. Nan eleksyon prezidansyèl, anpil Eta vote prèske toujou pou menm pati a. Yo rele yo Eta « sèten »: gen ladan yo ki repibliken, gen lòt ki demokrat.</p>
<p>Nan Eta sa yo, pati ki domine a prèske pa fè kanpay. <b>Li gentan gen elektè l yo.</b> Li mete tan l, militan l ak mwayen l kote l poko fò ase, nan Eta « balans » yo.</p>
<p><b>Leson an pou nou:</b> lè yon òganizasyon konnen elektè l yo, lè l konnen kote yo rete e li konnen y ap al vote, li pa bezwen kouri toupatou ni enkyete l. Li travay sèlman kote l fèb. Se egzakteman sa chèn 12 la pèmèt BREK-AYITI fè.</p>

<h3>2. Chif ki konte yo</h3>
<p>An novanm 2016, dapre rezilta preliminè Konsèy elektoral pwovizwa a, prezidan an te eli nan premye tou ak <b>595 430 vwa</b>. Lè yo te fèmen lis yo, an me 2015, peyi a te gen <b>5 871 450 elektè enskri</b>.</p>
${compare(L)}
<p><b>Rejis elektoral jodi a se yon nouvo rejis.</b> Chak elektè dwe al enskri tèt li nan yon Sant enskripsyon ak vòt. Nan dat 23 desanm 2026, apre senk mwa enskripsyon, li te gen sèlman <b>1 097 069 moun ki enskri</b> dapre tablo CEP la, pou plis pase sis milyon moun ki gen laj pou vote. Lwès 1 an tèt, Latibonit an dènye.</p>
<p>Sa vle di yon bagay senp: <b>manm BREK-AYITI ki al enskri yo ka pi fò pase tout rejis la jan l ye a.</b> Chak manm ki enskri konte doub: yon vwa anplis pou BREK, nan yon rejis ki toujou piti.</p>
<p>Si 12 fondatè yo chak rekrite 12 moun, e si chak moun fè menm jan an, BREK-AYITI ap gen <b>3 257 436 manm</b> nan fen 6yèm jenerasyon an. Sa fè plis pase senk fwa kantite vwa ki te sifi pou eli yon prezidan an 2016.</p>
${tab(["Fen jenerasyon an","Total manm"],CUM.map((v,i)=>[`${i+1}${i?"yèm":"ye"} jenerasyon`,n(v)]))}

<h3>3. Depi nan KAZÈK rive nan Prezidan</h3>
<p>Yon vòt konte sèlman kote elektè a enskri. Pou genyen yon KAZÈK, fòk gen manm ki vote nan seksyon kominal sa a. Pou genyen yon meri, fòk gen manm nan komin sa a. Se poutèt sa rezo a dwe kouvri <b>tout teritwa a</b>, pa sèlman gwo vil yo.</p>
${echelle(L)}
<p>Si nou separe 3 257 436 manm sou anviwon ${SECTIONS} seksyon kominal yo, sa bay an mwayèn <b>plis pase 5 700 manm pa seksyon</b>. Yon rezo konsa nan chak seksyon, se pouvwa lokal, minisipal, lejislatif ak nasyonal an menm tan.</p>

<h3>4. Kat kondisyon chak manm</h3>
<p>Yon manm vin yon vwa sèlman si l ranpli kat kondisyon sa yo. <b>Yon manm ki pa gen CIN, oswa ki pa enskri, se yon vwa Revolisyon klasik la pèdi.</b></p>
${quatre(L)}

<h3>5. Sa n ap fè, ak sa n p ap janm fè</h3>
<ul>
<li><b>Nou konnen fòs nou.</b> Chèn nan di nou, komin pa komin, kote manm nou yo ye. Kote nou fò, nou konsolide. Kote nou fèb, nou konsantre rekritman ak kanpay la.</li>
<li><b>Nou respekte lwa elektoral la.</b> Chak moun al enskri tèt li, ak pwòp kat li, nan biwo ki responsab la.</li>
<li><b>Vòt la rete sekrè e lib.</b> BREK-AYITI pa kontwole vòt pèsonn: nou konte sou konviksyon manm nou yo, pa sou presyon.</li>
<li><b>Nou p ap achte okenn vwa.</b> Vwa nou yo gentan la: se manm nou yo.</li>
<li><b>Nou pwoteje manm nou yo.</b> Okenn dirijan pa fotografye, pa ranmase, ni pa pibliye kat idantite oswa nimewo CIN yon manm. Nou mande sèlman: « Ou gen CIN ou? Ou enskri? » epi nou ede moun ki poko enskri a.</li>
</ul>

<h3>6. Devwa chak dirijan</h3>
<p>Lekti sa a <b>obligatwa</b> pou tout dirijan BREK-AYITI. Chak moun dwe li l, aprann li, e esplike l bay manm ki nan teritwa li.</p>
${tab(["Responsab","Devwa li anvè rezo a"],[
 ["Kowòdinasyon nasyonal","Fikse objektif enskripsyon yo, swiv kouvèti tout peyi a"],
 ["CLR (3 rejyon)","Chak mwa, idantifye depatman ki fèb yo e siyale sa bay Sekretè egzekitif la"],
 ["Kowòdinasyon depatmantal (15)","Verifye chak awondisman ak chak komin ap avanse"],
 ["KLA (42 awondisman)","Swiv kouvèti a komin pa komin, seksyon pa seksyon"],
 ["Kowòdinasyon kominal (146)","Akonpaye chak manm jiskaske l gen CIN li e li enskri"],
 ["Chak manm","Gen CIN li, enskri, vote, e ede 12 moun li yo fè menm bagay la"]])}

<h3>Pouvwa a deja nan men nou</h3>
<p>Nou pa bezwen enkyete pou rezilta eleksyon yo si chak moun fè pa l. Jou chak manm 6yèm jenerasyon an gen kat li, enskri e al vote, BREK-AYITI ap gen vwa pou l genyen nan tout nivo, depi nan KAZÈK rive nan prezidans lan. <b>Pisans BREK chita sou REZO a.</b></p>
<h3>Plizyè kenkena pou devlope tout peyi a</h3>
<p>Yon sèl manda pa ase pou kanpe Ayiti. Avèk yon rezo ki vote nan chak eleksyon, BREK-AYITI ap ka genyen eleksyon apre eleksyon, ak vwa pèp la, e kenbe direksyon peyi a pandan <b>plizyè kenkena</b>. Se tan long sa a ki pral pèmèt nou reyalize nèt <a href="/programme/national/">Pwojè-pwogram nasyonal la</a>: souverènte, sekirite Leta, edikasyon, agrikilti, kilti ak devlopman chak seksyon kominal.</p>
<p>Chak kenkena genyen ankò nan kalpe yo. Se poutèt sa rezo a dwe rete vivan, grandi e rann pèp la kont: se sèvis nou rann ki renouvle konfyans lan.</p>
<p><b>Ayiti dabò, Ayiti toujou!</b></p><p class="lec-sig">Kowòdinasyon nasyonal BREK-AYITI</p>
<p class="rp-src">Sous: Konsèy elektoral pwovizwa, rezilta preliminè 20 novanm 2016 (Le Petit Journal Haïti, 29 nov. 2016); OEA, Rapò Misyon obsèvasyon elektoral, eleksyon jeneral 2015 (elektè enskri lè lis yo te fèmen, 11 me 2015); CEPAL, Observatorio de Igualdad de Género (seksyon kominal yo); Rezo Nòdwès, tablo CEP la 23 desanm 2026; Scoop FM, 24 novanm 2026.</p>`

export const LECTURE={id:"rezo",
 titre:{fr:"La puissance de BREK-AYITI repose sur le RÉSEAU",ht:"Pisans BREK-AYITI chita sou REZO a"},
 resume:{fr:"Lecture obligatoire : pourquoi un membre inscrit et muni de sa CIN vaut une voix, et comment le réseau gagne du CASEC jusqu'au Président.",ht:"Lekti obligatwa: poukisa yon manm ki gen CIN li e ki enskri vo yon vwa, e kijan rezo a genyen depi nan KAZÈK rive nan Prezidan."},
 corps:L=>L==="ht"?HT(L):FR(L)}

// Panneau dans l'Espace membre : ouvert tant que le membre n'a pas confirmé sa lecture (sur cet appareil).
export async function init(box,jeton,sb){
 let L="ht",lu=false
 try{L=localStorage.getItem("brekFormLang")||"ht"}catch{}
 try{if(jeton&&sb){const {data}=await sb.rpc("membre_rezo_etat",{p_jeton:jeton});lu=!!(data&&data.lu)}}catch{}
 let open=!lu
 const draw=()=>{const ht=L==="ht"
  box.innerHTML=`<section class="panel fm lec rp" id="rezo"><div class="eyebrow">${ht?"📖 Lekti obligatwa":"📖 Lecture obligatoire"}</div>
  <h2>⚡ ${esc(LECTURE.titre[L])}</h2>
  <div class="fm-lang"><button type="button" data-l="ht" class="${ht?"":"secondary"}">Ayitien</button><button type="button" data-l="fr" class="${ht?"secondary":""}">Français</button></div>
  ${open?LECTURE.corps(L)+`<div class="actions">${lu?`<span class="rp-ok">✓ ${ht?"Ou li l e ou konprann li":"Lu et compris"}</span><button type="button" class="secondary" data-t>${ht?"Fèmen":"Fermer"}</button>`
   :`<button type="button" data-lu>✅ ${ht?"Mwen li l, mwen konprann li":"J'ai lu et compris"}</button>`}</div>`
   :`<p>${esc(LECTURE.resume[L])}</p><div class="actions"><span class="rp-ok">✓ ${ht?"Ou li l":"Lu"}</span><button type="button" data-t>${ht?"Reli l":"Relire"}</button></div>`}</section>`
  box.querySelectorAll("[data-l]").forEach(b=>b.onclick=()=>{L=b.dataset.l;try{localStorage.setItem("brekFormLang",L)}catch{}draw()})
  box.querySelector("[data-t]")?.addEventListener("click",()=>{open=!open;draw();if(!open)box.scrollIntoView({behavior:"smooth",block:"start"})})
  box.querySelector("[data-lu]")?.addEventListener("click",async e=>{e.target.disabled=true;try{if(jeton&&sb){const {error}=await sb.rpc("membre_rezo_lu",{p_jeton:jeton});if(error)throw error}}catch(x){e.target.disabled=false;alert("Pa ka anrejistre lekti a: "+(x.message||x));return}lu=true;open=false;draw();box.scrollIntoView({behavior:"smooth",block:"start"})})}
 draw()}
