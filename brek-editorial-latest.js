// Dernier éditorial de BREK-AYITI, en tête de « À la une » sur la page d'accueil.
// Pour un nouvel éditorial : remplacer simplement l'objet ED ci-dessous (il remplace l'éditorial précédent).
(()=>{const ED={href:'/tv/editorial-13-decembre/',image:'/tv/editorial-13-decembre/illustration.jpg',date:'13.12.2026',
title:'Pour un modèle haïtien de gouvernance',
intro:'Face à la crise, BREK-AYITI propose la Révolution classique : Haïtianocratie, dictocratie et autodétermination, pour un État souverain et durable.',
introHt:'Ant yon demokrasi enpòte ki kenbe nou nan enstabilite ak yon Ayisyanokrasi planifye, BREK-AYITI pwopoze Revolisyon Klasik la : Ayisyanokrasi, diktokrasi ak otodetèminasyon.',
alt:'Illustration de l’éditorial politique de BREK-AYITI : Révolution classique, Haïtianocratie, dictocratie, autodétermination'};
function render(){const hd=document.querySelector('section.brek-home-une .brek-une-heading h2');let el=document.getElementById('brek-editorial-latest');if(!hd){return}
const ht=/^ht/i.test(document.documentElement.lang||'')||(document.querySelector('#root')?.textContent||'').includes('Byenveni');const lang=ht?'ht':'fr';
if(!el){el=document.createElement('article');el.id='brek-editorial-latest';el.className='brek-editorial-une'}
if(hd.nextElementSibling!==el)hd.after(el);
if(el.dataset.lang===lang)return;el.dataset.lang=lang;
el.innerHTML=`<a class="brek-une-link" href="${ED.href}${ht?'#kreyol':''}"><div class="brek-une-visual"><img src="${ED.image}" alt="${ED.alt}"/><span class="brek-une-label">${ht?'EDITORYAL · NAN PREMYE PAJ':'ÉDITORIAL · À LA UNE'}</span></div><div class="brek-une-content"><span class="brek-une-overline">RTV BREK · BREK-AYITI · ${ED.date}</span><h2>${ED.title}</h2><p>${ht?ED.introHt:ED.intro}</p><span class="brek-une-button">${ht?'Li editoryal la':'Lire l’éditorial'} <span aria-hidden="true">→</span></span></div></a>`}
let q=false;const s=()=>{if(q)return;q=true;requestAnimationFrame(()=>{q=false;render()})};
new MutationObserver(s).observe(document.getElementById('root')||document.documentElement,{subtree:true,childList:true});window.addEventListener('hashchange',s);document.addEventListener('DOMContentLoaded',s);s()})();
