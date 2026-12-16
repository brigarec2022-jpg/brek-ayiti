// Dernier éditorial de BREK-AYITI, en tête de « À la une » sur la page d'accueil.
// Pour un nouvel éditorial (label/btn facultatifs) : remplacer simplement l'objet ED ci-dessous (il remplace l'éditorial précédent).
(()=>{const ED={href:'/tv/editorial-16-decembre/',image:'/tv/editorial-16-decembre/illustration.jpg',date:'16.12.2026',
title:'La reprise du destin d’Haïti',
intro:'La révolution n’est pas un récit creux : c’est une nécessité, une dette vivante envers 1804. BREK-AYITI exige une souveraineté réelle, la fin de l’impunité et la reddition des comptes.',
introHt:'Revolisyon an se pa yon pale anpil: se yon nesesite, yon dèt vivan anvè 1804. BREK-AYITI mande yon souverènte reyèl, fen enpinite ak rann kont.',
alt:'Éditorial politique BREK-AYITI du 16 décembre 2026 : La reprise du destin d’Haïti'};
function render(){const hd=document.querySelector('section.brek-home-une .brek-une-heading h2');let el=document.getElementById('brek-editorial-latest');if(!hd){return}
const ht=/^ht/i.test(document.documentElement.lang||'')||(document.querySelector('#root')?.textContent||'').includes('Byenveni');const lang=ht?'ht':'fr';
if(!el){el=document.createElement('article');el.id='brek-editorial-latest';el.className='brek-editorial-une'}
if(hd.nextElementSibling!==el)hd.after(el);
if(el.dataset.lang===lang)return;el.dataset.lang=lang;
el.innerHTML=`<a class="brek-une-link" href="${ED.href}"><div class="brek-une-visual"><img src="${ED.image}" alt="${ED.alt}"/><span class="brek-une-label">${ht?(ED.labelHt||'EDITORYAL · NAN PREMYE PAJ'):(ED.label||'ÉDITORIAL · À LA UNE')}</span></div><div class="brek-une-content"><span class="brek-une-overline">RTV BREK · BREK-AYITI · ${ED.date}</span><h2>${ED.title}</h2><p>${ht?ED.introHt:ED.intro}</p><span class="brek-une-button">${ht?(ED.btnHt||'Li editoryal la'):(ED.btn||'Lire l’éditorial')} <span aria-hidden="true">→</span></span></div></a>`}
let q=false;const s=()=>{if(q)return;q=true;requestAnimationFrame(()=>{q=false;render()})};
new MutationObserver(s).observe(document.getElementById('root')||document.documentElement,{subtree:true,childList:true});window.addEventListener('hashchange',s);document.addEventListener('DOMContentLoaded',s);s()})();
