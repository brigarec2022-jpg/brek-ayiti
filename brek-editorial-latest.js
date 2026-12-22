// Dernier éditorial de BREK-AYITI, en tête de « À la une » sur la page d'accueil.
// Pour un nouvel éditorial (label/btn facultatifs) : remplacer simplement l'objet ED ci-dessous (il remplace l'éditorial précédent).
(()=>{const ED={href:'/tv/note-de-presse-22-decembre/',image:'/tv/note-de-presse-22-decembre/illustration.jpg?v=2',date:'22.12.2026',
title:'Sortir de la crise : la feuille de route de BREK-AYITI',
intro:"L'heure est à l'action, et c'est urgent. Critères du nouveau Premier ministre, pas de président de transition, Comité citoyen de contrôle, arrêt du contrat Vectus Global, nouveau CEP neutre : 18 mois, un nouveau président.",
introHt:'Lè a rive pou n aji, e se ijan. Kritè pou nouvo Premye minis lan, pa gen prezidan nan tranzisyon an, Komite sitwayen pou kontwole, kanpe kontra Vectus Global la, nouvo CEP net: 18 mwa, yon nouvo prezidan.',
label:'NOTE DE PRESSE N° 2 · À LA UNE',labelHt:'NÒT POU LAPRÈS N° 2 · NAN PREMYE PAJ',btn:'Lire la note',btnHt:'Li nòt la',
alt:'BREK-AYITI · Note de presse n° 2 · Sortir de la crise : la feuille de route de BREK-AYITI'};
const TR={href:'/tribune/carrefour-asphyxie-methodique/',image:'/tribune/carrefour-asphyxie-methodique/partage.jpg',title:'Carrefour : une asphyxie méthodique',by:'Michel Soukar'};
function render(){const hd=document.querySelector('section.brek-home-une .brek-une-heading h2');let el=document.getElementById('brek-editorial-latest');if(!hd){return}
const ht=/^ht/i.test(document.documentElement.lang||'')||(document.querySelector('#root')?.textContent||'').includes('Byenveni');const lang=ht?'ht':'fr';
if(!el){el=document.createElement('article');el.id='brek-editorial-latest';el.className='brek-editorial-une'}
if(hd.nextElementSibling!==el)hd.after(el);
let tr=document.getElementById('brek-tribune-latest');if(!tr){tr=document.createElement('a');tr.id='brek-tribune-latest';tr.href=TR.href;tr.style.cssText='display:flex;gap:14px;align-items:center;margin:14px 0 4px;padding:12px;border:1px solid #e1cda0;border-left:5px solid #c4001c;border-radius:12px;background:#fff9ec;color:inherit;text-decoration:none';}
if(el.nextElementSibling!==tr)el.after(tr);
if(tr.dataset.lang!==lang){tr.dataset.lang=lang;tr.innerHTML=`<img src="${TR.image}" alt="" style="width:120px;aspect-ratio:16/9;object-fit:cover;border-radius:8px;flex:none"><span style="font:14px/1.4 Arial,sans-serif"><b style="display:block;color:#c4001c;letter-spacing:2px;font-size:12px">TRIBUNE · ${ht?'EKSKLIZIF':'EXCLUSIF'}</b><b style="display:block;font-size:17px">${TR.title}</b>${TR.by} · ${ht?'Li tribune a':'Lire la tribune'} →</span>`}
if(el.dataset.lang===lang)return;el.dataset.lang=lang;
el.innerHTML=`<a class="brek-une-link" href="${ED.href}"><div class="brek-une-visual"><img src="${ED.image}" alt="${ED.alt}"/><span class="brek-une-label">${ht?(ED.labelHt||'EDITORYAL · NAN PREMYE PAJ'):(ED.label||'ÉDITORIAL · À LA UNE')}</span></div><div class="brek-une-content"><span class="brek-une-overline">RTV BREK · BREK-AYITI · ${ED.date}</span><h2>${ED.title}</h2><p>${ht?ED.introHt:ED.intro}</p><span class="brek-une-button">${ht?(ED.btnHt||'Li editoryal la'):(ED.btn||'Lire l’éditorial')} <span aria-hidden="true">→</span></span></div></a>`}
let q=false;const s=()=>{if(q)return;q=true;requestAnimationFrame(()=>{q=false;render()})};
new MutationObserver(s).observe(document.getElementById('root')||document.documentElement,{subtree:true,childList:true});window.addEventListener('hashchange',s);document.addEventListener('DOMContentLoaded',s);s()})();
