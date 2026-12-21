// Bouton « Actualiser » : recharge la page en allant chercher la dernière version sur le serveur.
(()=>{if(document.getElementById('brek-refresh'))return;
const ht=()=>/^ht/i.test(document.documentElement.lang||'')||(document.querySelector('#root')?.textContent||'').includes('Byenveni');
const css=document.createElement('style');css.textContent='#brek-refresh{position:fixed;right:10px;top:10px;z-index:950;width:30px;height:30px;border-radius:50%;border:2px solid #c99a3c;background:#a11a20;color:#fff;font:700 16px/1 Arial,sans-serif;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 14px #0004;cursor:pointer;padding:0;-webkit-tap-highlight-color:transparent}#brek-refresh:hover{background:#7d1218}#brek-refresh.spin span{animation:brekspin .8s linear infinite}#brek-refresh span{display:inline-block}@keyframes brekspin{to{transform:rotate(360deg)}}#brek-refresh.inhead{position:static;margin-left:auto!important;width:28px;height:28px;font-size:15px;margin-right:6px;flex:none;box-shadow:none;background:transparent;color:#a11a20;border:1px solid #c99a3c;opacity:.8}#brek-refresh.inhead+button.lang{margin-left:0!important}#brek-refresh.innav{width:26px;height:26px;font-size:14px;margin:0 0 0 4px!important;border-width:1px;vertical-align:middle;display:inline-flex;color:#f5d58a}@media print{#brek-refresh{display:none}}';
document.head.appendChild(css);
const b=document.createElement('button');b.id='brek-refresh';b.type='button';b.innerHTML='<span aria-hidden="true">↻</span>';
const lab=()=>{const t=ht()?'Rafrechi paj la pou wè dènye chanjman yo':'Actualiser la page pour voir les derniers changements';b.title=t;b.setAttribute('aria-label',t)};lab();
b.onclick=async()=>{b.classList.add('spin');lab();
 try{if(window.caches){for(const k of await caches.keys())await caches.delete(k)}}catch(e){}
 try{if(navigator.serviceWorker){for(const r of await navigator.serviceWorker.getRegistrations())r.update().catch(()=>{})}}catch(e){}
 try{await fetch(location.pathname+location.search,{cache:'reload',credentials:'same-origin'})}catch(e){}
 const u=new URL(location.href);u.searchParams.set('r',Date.now().toString(36));location.replace(u.toString())};
const place=()=>{const rn=document.querySelector('body > header > nav');if(rn&&!document.querySelector('header button.lang')){if(b.parentNode!==rn){b.classList.add('inhead','innav');rn.appendChild(b)}return}const lg=document.querySelector('header button.lang, .headerinner button.lang');if(lg){if(lg.previousElementSibling!==b){b.classList.add('inhead');lg.before(b)}}else if(!b.isConnected&&document.body){document.body.appendChild(b)}};
const add=()=>{if(!document.body)return setTimeout(add,50);place();new MutationObserver(()=>{const lg=document.querySelector('header button.lang, .headerinner button.lang');if(lg&&lg.previousElementSibling!==b)place()}).observe(document.body,{childList:true,subtree:true})};add();
// retire le paramètre ?r= de l'adresse après le rechargement
try{const u=new URL(location.href);if(u.searchParams.has('r')){u.searchParams.delete('r');history.replaceState(history.state,'',u.toString())}}catch(e){}
})();
