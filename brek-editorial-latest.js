// Dernier éditorial de BREK-AYITI, en tête de « À la une » sur la page d'accueil.
// Pour un nouvel éditorial (label/btn facultatifs) : remplacer simplement l'objet ED ci-dessous (il remplace l'éditorial précédent).
(()=>{const ED={href:'/tv/note-de-presse-17-decembre/',image:'/tv/note-de-presse-17-decembre/illustration.jpg',date:'17.12.2026',
title:'BREK-AYITI exige le départ du Premier ministre',
intro:'Sans mandat depuis le 13 décembre, sans légitimité et sans légalité : BREK-AYITI exige la démission du gouvernement et propose une transition de rupture, sept ministères, trois mandats.',
introHt:'San manda depi 13 desanm, san lejitimite e san legalite: BREK-AYITI mande gouvènman an bay demisyon l, e li pwopoze yon tranzisyon ki kraze ak sistèm nan, sèt ministè, twa manda.',
label:'NOTE DE PRESSE · À LA UNE',labelHt:'NÒT POU LAPRÈS · NAN PREMYE PAJ',btn:'Lire la note',btnHt:'Li nòt la',
alt:'BREK-AYITI exige le départ du Premier ministre et propose une transition de rupture'};
function render(){const hd=document.querySelector('section.brek-home-une .brek-une-heading h2');let el=document.getElementById('brek-editorial-latest');if(!hd){return}
const ht=/^ht/i.test(document.documentElement.lang||'')||(document.querySelector('#root')?.textContent||'').includes('Byenveni');const lang=ht?'ht':'fr';
if(!el){el=document.createElement('article');el.id='brek-editorial-latest';el.className='brek-editorial-une'}
if(hd.nextElementSibling!==el)hd.after(el);
if(el.dataset.lang===lang)return;el.dataset.lang=lang;
el.innerHTML=`<a class="brek-une-link" href="${ED.href}"><div class="brek-une-visual"><img src="${ED.image}" alt="${ED.alt}"/><span class="brek-une-label">${ht?(ED.labelHt||'EDITORYAL · NAN PREMYE PAJ'):(ED.label||'ÉDITORIAL · À LA UNE')}</span></div><div class="brek-une-content"><span class="brek-une-overline">RTV BREK · BREK-AYITI · ${ED.date}</span><h2>${ED.title}</h2><p>${ht?ED.introHt:ED.intro}</p><span class="brek-une-button">${ht?(ED.btnHt||'Li editoryal la'):(ED.btn||'Lire l’éditorial')} <span aria-hidden="true">→</span></span></div></a>`}
let q=false;const s=()=>{if(q)return;q=true;requestAnimationFrame(()=>{q=false;render()})};
new MutationObserver(s).observe(document.getElementById('root')||document.documentElement,{subtree:true,childList:true});window.addEventListener('hashchange',s);document.addEventListener('DOMContentLoaded',s);s()})();
