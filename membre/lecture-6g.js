// Lecture obligatoire de la Formation : « Objectif 6e génération » (FR + Ayitien)
const GEN=[12,144,1728,20736,248832,2985984]
const CUM=GEN.map((_,i)=>GEN.slice(0,i+1).reduce((a,b)=>a+b,0))
const n=(v,L)=>v.toLocaleString(L==="ht"?"fr-HT":"fr-FR").replace(/\u202f|\u00a0/g," ")

function barres(L){
 const max=CUM[5],pc=v=>Math.max(.6,v/max*100)
 return`<div class="lec-bars" role="img" aria-label="${L==="ht"?"Total manm nan fen chak jenerasyon":"Membres au total à la fin de chaque génération"}">
 ${CUM.map((v,i)=>`<div class="lec-row${i===5?" fin":""}"><span class="lec-g">${i+1}${L==="ht"?(i?"yèm":"ye"):(i?"e":"re")} gén.</span><div class="lec-tr"><i style="width:${pc(v)}%"></i></div><span class="lec-v"><b>${n(v,L)}</b><small>+${n(GEN[i],L)}</small></span></div>`).join("")}
 <div class="lec-obj" style="left:calc(var(--lg) + (100% - var(--lg) - var(--lv)) * ${2000000/max})"><span>${L==="ht"?"Objektif: 2 000 000":"Objectif : 2 000 000"}</span></div></div>`}

function ligne(L){
 const D=L==="ht"?["1ye jan. 2027","31 jan. 2027","28 fev. 2027","31 mas 2027","30 avr. 2027","31 me 2027"]:["1er janv. 2027","31 janv. 2027","28 févr. 2027","31 mars 2027","30 avril 2027","31 mai 2027"]
 return`<ol class="lec-tl">${D.map((d,i)=>`<li class="${i===5?"fin":""}"><b>${n(CUM[i],L)}</b><span>${d}</span></li>`).join("")}<li class="vote"><b>🗳️</b><span>${L==="ht"?"18 jiyè 2027 · 1ye tou":"18 juillet 2027 · 1er tour"}</span></li></ol>`}

const tab=(h,rows)=>`<div class="lec-tw"><table class="fm-t lec-t"><thead><tr>${h.map(x=>`<th>${x}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`

const FR=L=>`
<p><b>Si les 12 membres fondateurs de BREK-AYITI recrutent chacun 12 personnes, et si chaque nouveau membre fait de même, le mouvement comptera 3 257 436 membres à la fin de la 6e génération.</b> C'est ainsi que BREK-AYITI dépassera l'objectif de son programme : mobiliser plus de deux millions d'Ayitiens, ici et dans la diaspora.</p>
<h3>Le principe de la chaîne de 12</h3>
<p>Tout part des 12 premiers : les membres fondateurs. Chacun d'eux recrute 12 personnes. Chacune de ces personnes recrute à son tour 12 personnes, et ainsi de suite, génération après génération.</p>
<ol><li><b>1re génération :</b> les 12 fondateurs.</li><li><b>2e génération :</b> les 12 de chaque fondateur, soit 12 × 12 = 144 membres.</li><li><b>3e génération :</b> les 12 de chacun des 144, soit 1 728 membres.</li><li><b>4e, 5e et 6e générations :</b> on multiplie chaque fois par 12.</li></ol>
<p>Le secret est simple : personne n'a à recruter des milliers de personnes. Chacun n'en recrute que 12. C'est la multiplication qui fait la force du mouvement.</p>
<h3>Les six générations</h3>${barres(L)}
<p class="muted">Total à la fin de chaque génération ; en petit, les nouveaux membres de la génération.</p>
<h3>Ce que représentent ces chiffres</h3>
<ul><li><b>Chaque fondateur porte une branche de 271 453 personnes</b> à la 6e génération.</li><li><b>Chaque membre de la 2e génération porte une branche de 22 621 personnes.</b></li><li><b>Répartis sur les 146 coordinations communales</b>, cela fait en moyenne près de 22 300 membres par commune.</li><li><b>Une chaîne qui casse coûte cher.</b> Si un fondateur ne recrute personne, c'est une branche entière de 271 453 personnes qui ne naît pas.</li></ul>
<h3>Le rythme</h3>
<p>Les 12 fondateurs existent déjà : il reste cinq tours de recrutement. Exemple de calcul à partir du 1er janvier 2027 (ce n'est pas un engagement) :</p>
${tab(["Temps pour recruter ses 12","6e génération atteinte vers"],[["1 mois","fin mai 2027"],["2 mois","fin octobre 2027"],["3 mois","fin mars 2028"]])}
<h3>Calendrier d'exécution simulé</h3>
<p>Avec un mois par génération, BREK-AYITI atteint la 6e génération le <b>31 mai 2027</b>, environ sept semaines avant le premier tour du 18 juillet 2027.</p>${ligne(L)}
<ol><li><b>Janvier 2027 — lancement.</b> Chacun des 12 fondateurs recrute ses 12. Les responsables suivent la formation en ligne avant le 31 janvier. Les CLR préparent la mise en place des coordinations de leur région.</li>
<li><b>Février 2027 — les cadres.</b> Les 144 membres de la 2e génération recrutent leurs 12. Les 15 coordinations départementales sont composées et validées, avec au moins 3 femmes sur 7.</li>
<li><b>Mars 2027 — les communes.</b> La 3e génération recrute. Les coordinations communales se forment, et chaque nouveau membre est rattaché à sa commune.</li>
<li><b>Avril 2027 — l'arrondissement.</b> La 4e génération recrute. Les 42 KLA suivent la chaîne commune par commune et relancent les branches arrêtées.</li>
<li><b>Mai 2027 — la vague.</b> La 5e génération recrute ses 12 : BREK-AYITI dépasse trois millions de membres.</li>
<li><b>Juin et juillet 2027 — la marge.</b> Les retards sont rattrapés, et les membres sont mobilisés pour le vote du 18 juillet.</li></ol>
<p><b>Point de contrôle :</b> le dernier jour de chaque mois, chaque responsable compare le nombre de membres de son territoire à l'objectif du mois et le rapporte par écrit. Une branche en retard est relancée tout de suite.</p>
<h3>Si chacun recrute moins de 12</h3>
${tab(["Recrutés par membre, en moyenne","Membres à la 6e génération"],[["12","3 257 436"],["8","449 388"],["6","111 972"]])}
<p>La règle des 12 n'est pas un minimum symbolique : c'est le moteur du calendrier.</p>
<h3>Les règles de la chaîne</h3>
<ul><li><b>L'adhésion se fait par parrainage.</b> Le nouveau membre s'inscrit en ligne avec le nom de son parrain ; la Coordination nationale valide ou refuse.</li><li><b>Les invitations s'envoient en privé</b>, à une seule personne à la fois, jamais dans un grand groupe.</li><li><b>La qualité compte autant que le nombre.</b> Un membre recruté doit partager l'idéal de BREK-AYITI et être prêt à recruter ses propres 12.</li><li><b>Le recrutement est séparé de la kès BREK-Solidarité.</b> Personne ne paie pour recruter.</li><li><b>On protège les membres.</b> On ne demande jamais un mot de passe ou un code, et on ne publie jamais le nom, la photo ou le numéro d'un membre.</li></ul>
<h3>Le rôle de chaque responsable</h3>
<p>Chaque responsable recrute d'abord ses propres 12 : il donne l'exemple. Ensuite, il suit la croissance de la chaîne sur son territoire.</p>
${tab(["Responsable","Ce qu'il fait pour la chaîne"],[["Coordination nationale","Fixe l'objectif, valide les adhésions, suit la croissance du pays entier"],["CLR (3 régions)","Suit la croissance par coordination départementale et la rapporte chaque mois au Secrétaire exécutif"],["Coordination départementale (15)","Suit ses KLA et ses communes, et signale les branches qui s'arrêtent"],["KLA (42 arrondissements)","Suit la chaîne commune par commune et aide à relancer"],["Coordination communale (146)","Accueille les nouveaux membres et aide chacun à trouver ses 12"],["Liaison Diaspora (un par pays)","Fait grandir la chaîne parmi les Ayitiens de son pays"]])}
<h3>Douze personnes, un pays debout</h3>
<p>L'objectif de la 6e génération ne demande à personne l'impossible. Il demande à chacun de trouver 12 personnes et de les aider à en trouver 12 à leur tour. Si chaque maillon tient, BREK-AYITI rassemblera plus de trois millions d'Ayitiens, ici et dans la diaspora.</p>
<p><b>Ayiti d'abord, Ayiti toujours !</b></p><p class="lec-sig">La Coordination nationale de BREK-AYITI</p>`

const HT=L=>`
<p><b>Si 12 manm fondatè BREK-AYITI yo chak rekrite 12 moun, e si chak nouvo manm fè menm jan an, mouvman an ap gen 3 257 436 manm nan fen 6yèm jenerasyon an.</b> Se konsa BREK-AYITI ap depase objektif pwogram li: mobilize plis pase de milyon Ayisyen, isit ak nan dyaspora a.</p>
<h3>Prensip chèn 12 la</h3>
<p>Tout bagay kòmanse ak 12 premye yo: manm fondatè yo. Chak ladan yo rekrite 12 moun. Chak moun sa yo rekrite 12 moun tou, e konsa, jenerasyon apre jenerasyon.</p>
<ol><li><b>1ye jenerasyon:</b> 12 fondatè yo.</li><li><b>2yèm jenerasyon:</b> 12 moun chak fondatè, sa vle di 12 × 12 = 144 manm.</li><li><b>3yèm jenerasyon:</b> 12 moun chak nan 144 yo, sa vle di 1 728 manm.</li><li><b>4yèm, 5yèm ak 6yèm jenerasyon:</b> nou miltipliye pa 12 chak fwa.</li></ol>
<p>Sekrè a senp: pèsonn pa bezwen rekrite plizyè milye moun. Chak moun rekrite 12 sèlman. Se miltiplikasyon an ki fè fòs mouvman an.</p>
<h3>Sis jenerasyon yo</h3>${barres(L)}
<p class="muted">Total nan fen chak jenerasyon; an piti, nouvo manm jenerasyon an.</p>
<h3>Sa chif sa yo vle di</h3>
<ul><li><b>Chak fondatè pote yon branch 271 453 moun</b> nan 6yèm jenerasyon an.</li><li><b>Chak manm 2yèm jenerasyon an pote yon branch 22 621 moun.</b></li><li><b>Si nou separe yo sou 146 kowòdinasyon kominal yo</b>, sa fè anviwon 22 300 manm pa komin.</li><li><b>Yon chèn ki kase koute chè.</b> Si yon fondatè pa rekrite pèsonn, se yon branch antye 271 453 moun ki pa fèt.</li></ul>
<h3>Ritm nan</h3>
<p>12 fondatè yo deja la: rete senk tou rekritman. Men yon egzanp kalkil apati 1ye janvye 2027 (se pa yon angajman):</p>
${tab(["Tan pou rekrite 12 moun li","Nou rive nan 6yèm jenerasyon an vè"],[["1 mwa","fen me 2027"],["2 mwa","fen oktòb 2027"],["3 mwa","fen mas 2028"]])}
<h3>Kalandriye egzekisyon similasyon an</h3>
<p>Ak yon mwa pa jenerasyon, BREK-AYITI rive nan 6yèm jenerasyon an <b>31 me 2027</b>, anviwon sèt semèn anvan premye tou eleksyon 18 jiyè 2027 la.</p>${ligne(L)}
<ol><li><b>Janvye 2027 — lansman.</b> Chak nan 12 fondatè yo rekrite 12 moun li. Responsab yo swiv fòmasyon an liy lan anvan 31 janvye. CLR yo prepare mete kowòdinasyon rejyon yo sou pye.</li>
<li><b>Fevriye 2027 — kad yo.</b> 144 manm 2yèm jenerasyon an rekrite 12 moun yo. 15 kowòdinasyon depatmantal yo konpoze e valide, ak omwen 3 fanm sou 7.</li>
<li><b>Mas 2027 — komin yo.</b> 3yèm jenerasyon an rekrite. Kowòdinasyon kominal yo fòme, e chak nouvo manm rattache ak komin li.</li>
<li><b>Avril 2027 — awondisman an.</b> 4yèm jenerasyon an rekrite. 42 KLA yo swiv chèn nan komin pa komin e yo relanse branch ki kanpe yo.</li>
<li><b>Me 2027 — gwo vag la.</b> 5yèm jenerasyon an rekrite 12 moun li: BREK-AYITI depase twa milyon manm.</li>
<li><b>Jen ak jiyè 2027 — maj la.</b> Nou ratrape reta yo, e nou mobilize manm yo pou vòt 18 jiyè a.</li></ol>
<p><b>Pwen kontwòl:</b> dènye jou chak mwa, chak responsab konpare kantite manm nan teritwa li ak objektif mwa a, epi li rapòte sa alekri. Yon branch ki an reta relanse touswit.</p>
<h3>Si chak moun rekrite mwens pase 12</h3>
${tab(["Moun chak manm rekrite, an mwayèn","Manm nan 6yèm jenerasyon an"],[["12","3 257 436"],["8","449 388"],["6","111 972"]])}
<p>Règ 12 la pa yon ti minimòm senbolik: se motè kalandriye a.</p>
<h3>Règ chèn nan</h3>
<ul><li><b>Adezyon fèt pa parenaj.</b> Nouvo manm nan enskri an liy ak non parenn li; Kowòdinasyon nasyonal la valide oswa refize.</li><li><b>Envitasyon yo voye an prive</b>, a yon sèl moun chak fwa, pa janm nan yon gwo gwoup.</li><li><b>Kalite konte otan ke kantite.</b> Yon manm ou rekrite dwe pataje ideyal BREK-AYITI e pare pou l rekrite pwòp 12 moun pa l.</li><li><b>Rekritman separe ak kès BREK-Solidarite a.</b> Pèsonn pa peye pou rekrite.</li><li><b>Nou pwoteje manm yo.</b> Nou pa janm mande yon modpas ni yon kòd, e nou pa janm pibliye non, foto ni nimewo yon manm.</li></ul>
<h3>Wòl chak responsab</h3>
<p>Chak responsab kòmanse pa rekrite pwòp 12 moun pa l: li bay egzanp. Apre sa, li swiv kwasans chèn nan sou teritwa li.</p>
${tab(["Responsab","Sa l fè pou chèn nan"],[["Kowòdinasyon nasyonal","Fikse objektif la, valide adezyon yo, swiv kwasans tout peyi a"],["CLR (3 rejyon)","Swiv kwasans pa kowòdinasyon depatmantal e rapòte l chak mwa bay Sekretè egzekitif la"],["Kowòdinasyon depatmantal (15)","Swiv KLA li yo ak komin li yo, e siyale branch ki kanpe"],["KLA (42 awondisman)","Swiv chèn nan komin pa komin e ede relanse"],["Kowòdinasyon kominal (146)","Akeyi nouvo manm yo e ede chak moun jwenn 12 moun li"],["Lyezon Dyaspora (youn pa peyi)","Fè chèn nan grandi pami Ayisyen nan peyi li"]])}
<h3>Douz moun, yon peyi kanpe</h3>
<p>Objektif 6yèm jenerasyon an pa mande pèsonn sa ki enposib. Li mande chak moun jwenn 12 moun epi ede yo jwenn 12 pa yo tou. Si chak mayon kenbe, BREK-AYITI ap rasanble plis pase twa milyon Ayisyen, isit ak nan dyaspora a.</p>
<p><b>Ayiti dabò, Ayiti toujou!</b></p><p class="lec-sig">Kowòdinasyon nasyonal BREK-AYITI</p>`

export const LECTURE={id:"obj6g",
 titre:{fr:"Objectif 6e génération : la chaîne de 12, pilier de BREK-AYITI",ht:"Objektif 6yèm jenerasyon: chèn 12 la, pilye BREK-AYITI"},
 resume:{fr:"Lecture obligatoire avant le module sur la chaîne de 12 : les chiffres, le calendrier et le rôle de chacun.",ht:"Lekti obligatwa anvan modil sou chèn 12 la: chif yo, kalandriye a ak wòl chak moun."},
 corps:L=>L==="ht"?HT(L):FR(L)}
