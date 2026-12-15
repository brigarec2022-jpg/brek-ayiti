// Dernier éditorial de BREK-AYITI, en tête de « À la une » sur la page d'accueil.
// Pour un nouvel éditorial : remplacer simplement l'objet ED ci-dessous (il remplace l'éditorial précédent).
(()=>{const ED={href:'/tv/editorial-15-decembre/',image:'/tv/editorial-15-decembre/illustration.jpg',date:'15.12.2026',
title:'L’ONU des droits humains : des chiffres sans visages, des leçons sans bilan',
intro:'297 morts à Carrefour, sans dire combien de civils, de membres de gangs ou de policiers. BREK-AYITI exige une évaluation honnête, complète, haïtienne d’abord.',
introHt:'297 moun mouri nan Carrefour, san yo pa di konbyen sivil, konbyen manm gang, konbyen polisye. BREK-AYITI mande yon evalyasyon onèt, konplè, ayisyen anvan.',
alt:'Éditorial de RTV BREK en réponse au Haut-Commissariat des Nations unies aux droits de l’homme'};
function render(){const hd=document.querySelector('section.brek-home-une .brek-une-heading h2');let el=document.getElementById('brek-editorial-latest');if(!hd){return}
const ht=/^ht/i.test(document.documentElement.lang||'')||(document.querySelector('#root')?.textContent||'').includes('Byenveni');const lang=ht?'ht':'fr';
if(!el){el=document.createElement('article');el.id='brek-editorial-latest';el.className='brek-editorial-une'}
if(hd.nextElementSibling!==el)hd.after(el);
if(el.dataset.lang===lang)return;el.dataset.lang=lang;
el.innerHTML=`<a class="brek-une-link" href="${ED.href}"><div class="brek-une-visual"><img src="${ED.image}" alt="${ED.alt}"/><span class="brek-une-label">${ht?'EDITORYAL · NAN PREMYE PAJ':'ÉDITORIAL · À LA UNE'}</span></div><div class="brek-une-content"><span class="brek-une-overline">RTV BREK · BREK-AYITI · ${ED.date}</span><h2>${ED.title}</h2><p>${ht?ED.introHt:ED.intro}</p><span class="brek-une-button">${ht?'Li editoryal la':'Lire l’éditorial'} <span aria-hidden="true">→</span></span></div></a>`}
let q=false;const s=()=>{if(q)return;q=true;requestAnimationFrame(()=>{q=false;render()})};
new MutationObserver(s).observe(document.getElementById('root')||document.documentElement,{subtree:true,childList:true});window.addEventListener('hashchange',s);document.addEventListener('DOMContentLoaded',s);s()})();
