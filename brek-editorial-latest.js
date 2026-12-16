// Dernier éditorial de BREK-AYITI, en tête de « À la une » sur la page d'accueil.
// Pour un nouvel éditorial (label/btn facultatifs) : remplacer simplement l'objet ED ci-dessous (il remplace l'éditorial précédent).
(()=>{const ED={href:'/tv/hommage-soldats-salvadoriens/',image:'/tv/hommage-soldats-salvadoriens/illustration.jpg',date:'16.12.2026',
title:'Hommage aux trois soldats salvadoriens tombés en Haïti',
intro:'Ils sont morts pour la liberté, face aux gangs qui tiennent notre peuple en otage. BREK-AYITI salue leur sacrifice et souhaite un prompt rétablissement aux deux blessés.',
introHt:'Yo mouri pou libète, devan gang k ap kenbe pèp nou an an otaj. BREK-AYITI salye sakrifis yo e li swete bon gerizon pou de blese yo.',
label:'HOMMAGE · À LA UNE',labelHt:'OMAJ · NAN PREMYE PAJ',btn:'Lire l’hommage',btnHt:'Li omaj la',
alt:'BREK-AYITI rend un hommage solennel aux trois martyrs, soldats salvadoriens'};
function render(){const hd=document.querySelector('section.brek-home-une .brek-une-heading h2');let el=document.getElementById('brek-editorial-latest');if(!hd){return}
const ht=/^ht/i.test(document.documentElement.lang||'')||(document.querySelector('#root')?.textContent||'').includes('Byenveni');const lang=ht?'ht':'fr';
if(!el){el=document.createElement('article');el.id='brek-editorial-latest';el.className='brek-editorial-une'}
if(hd.nextElementSibling!==el)hd.after(el);
if(el.dataset.lang===lang)return;el.dataset.lang=lang;
el.innerHTML=`<a class="brek-une-link" href="${ED.href}"><div class="brek-une-visual"><img src="${ED.image}" alt="${ED.alt}"/><span class="brek-une-label">${ht?(ED.labelHt||'EDITORYAL · NAN PREMYE PAJ'):(ED.label||'ÉDITORIAL · À LA UNE')}</span></div><div class="brek-une-content"><span class="brek-une-overline">RTV BREK · BREK-AYITI · ${ED.date}</span><h2>${ED.title}</h2><p>${ht?ED.introHt:ED.intro}</p><span class="brek-une-button">${ht?(ED.btnHt||'Li editoryal la'):(ED.btn||'Lire l’éditorial')} <span aria-hidden="true">→</span></span></div></a>`}
let q=false;const s=()=>{if(q)return;q=true;requestAnimationFrame(()=>{q=false;render()})};
new MutationObserver(s).observe(document.getElementById('root')||document.documentElement,{subtree:true,childList:true});window.addEventListener('hashchange',s);document.addEventListener('DOMContentLoaded',s);s()})();
