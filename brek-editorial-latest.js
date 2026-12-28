// Dernier éditorial de BREK-AYITI, en tête de « À la une » sur la page d'accueil.
// Pour un nouvel éditorial (label/btn facultatifs) : remplacer simplement l'objet ED ci-dessous (il remplace l'éditorial précédent).
(()=>{const ED={href:'/news/cuba-rupture-washington/',image:'/news/cuba-rupture-washington/partage.jpg',date:'28.12.2026',
title:'Cuba rompt avec Washington : BREK-AYITI condamne la frappe contre La Havane',
intro:"Après la frappe étatsunienne contre le port de La Havane, Cuba rompt ses relations diplomatiques avec les États-Unis. BREK-AYITI condamne tout recours à la force contre un État souverain et exige que la Caraïbe reste une zone de paix.",
introHt:'Apre frap etazinyen an sou pò Lavàn, Kiba kase relasyon diplomatik li ak Etazini. BREK-AYITI kondane tout fòs yo itilize kont yon Leta souvren e li mande pou Karayib la rete yon zòn lapè.',
label:'POSITION · INTERNATIONAL',labelHt:'POZISYON · ENTÈNASYONAL',btn:'Lire la position',btnHt:'Li pozisyon an',
alt:'Cuba et les États-Unis : relations diplomatiques rompues'};
const TRS=[{href:'/news/liste-preliminaire-19-candidats/',image:'/news/liste-preliminaire-19-candidats/partage.jpg',kick:'DERNIÈRE HEURE · ÉLECTIONS 2027',kickHt:'DÈNYE LÈ · ELEKSYON 2027',title:'Présidentielle : 19 candidats agréés, les sanctionnés hors de la liste',by:'BREK-AYITI',cta:'Lire l’article',ctaHt:'Li atik la'},
{href:'/tv/actualite-mi-journee-22-decembre/',image:'/tv/actualite-mi-journee-22-decembre/partage.jpg',kick:'RTV BREK · BULLETIN',kickHt:'RTV BREK · BILTEN',title:'Actualité de la mi-journée — 22 décembre',by:'RTV BREK',cta:'Lire le bulletin',ctaHt:'Li bilten an'},
{href:'/tv/note-de-presse-22-decembre/',image:'/tv/note-de-presse-22-decembre/partage.jpg?v=2',kick:'NOTE DE PRESSE N° 2',kickHt:'NÒT POU LAPRÈS N° 2',title:'Sortir de la crise : la feuille de route de BREK-AYITI',by:'BREK-AYITI',cta:'Lire la note',ctaHt:'Li nòt la'},
{href:'/tribune/carrefour-asphyxie-methodique/',image:'/tribune/carrefour-asphyxie-methodique/partage.jpg',kick:'TRIBUNE · EXCLUSIF',kickHt:'TRIBUNE · EKSKLIZIF',title:'Carrefour : une asphyxie méthodique',by:'Michel Soukar',cta:'Lire la tribune',ctaHt:'Li tribune a'}];
function render(){const hd=document.querySelector('section.brek-home-une .brek-une-heading h2');let el=document.getElementById('brek-editorial-latest');if(!hd){return}
const ht=/^ht/i.test(document.documentElement.lang||'')||(document.querySelector('#root')?.textContent||'').includes('Byenveni');const lang=ht?'ht':'fr';
if(!el){el=document.createElement('article');el.id='brek-editorial-latest';el.className='brek-editorial-une'}
if(hd.nextElementSibling!==el)hd.after(el);
let tr=document.getElementById('brek-tribune-latest');if(!tr){tr=document.createElement('div');tr.id='brek-tribune-latest';}
if(el.nextElementSibling!==tr)el.after(tr);
if(tr.dataset.lang!==lang){tr.dataset.lang=lang;tr.innerHTML=TRS.map(T=>`<a href="${T.href}" style="display:flex;gap:14px;align-items:center;margin:14px 0 4px;padding:12px;border:1px solid #e1cda0;border-left:5px solid #c4001c;border-radius:12px;background:#fff9ec;color:inherit;text-decoration:none"><img src="${T.image}" alt="" style="width:120px;aspect-ratio:16/9;object-fit:cover;border-radius:8px;flex:none"><span style="font:14px/1.4 Arial,sans-serif"><b style="display:block;color:#c4001c;letter-spacing:2px;font-size:12px">${ht?T.kickHt:T.kick}</b><b style="display:block;font-size:17px">${T.title}</b>${T.by} · ${ht?T.ctaHt:T.cta} →</span></a>`).join('')}
if(el.dataset.lang===lang)return;el.dataset.lang=lang;
el.innerHTML=`<a class="brek-une-link" href="${ED.href}"><div class="brek-une-visual"><img src="${ED.image}" alt="${ED.alt}"/><span class="brek-une-label">${ht?(ED.labelHt||'EDITORYAL · NAN PREMYE PAJ'):(ED.label||'ÉDITORIAL · À LA UNE')}</span></div><div class="brek-une-content"><span class="brek-une-overline">RTV BREK · BREK-AYITI · ${ED.date}</span><h2>${ED.title}</h2><p>${ht?ED.introHt:ED.intro}</p><span class="brek-une-button">${ht?(ED.btnHt||'Li editoryal la'):(ED.btn||'Lire l’éditorial')} <span aria-hidden="true">→</span></span></div></a>`}
let q=false;const s=()=>{if(q)return;q=true;requestAnimationFrame(()=>{q=false;render()})};
new MutationObserver(s).observe(document.getElementById('root')||document.documentElement,{subtree:true,childList:true});window.addEventListener('hashchange',s);document.addEventListener('DOMContentLoaded',s);s()})();
