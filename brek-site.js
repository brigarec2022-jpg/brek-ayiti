/* BREK-AYITI — script commun : statistiques anonymes + contact WhatsApp.
   Aucune donnée personnelle : pas de cookie, pas de nom, pas de numéro. */
(()=>{'use strict';
 // 1. Cloudflare Web Analytics (sans cookie)
 try{if(!document.querySelector('script[data-cf-beacon]')){const s=document.createElement('script');s.defer=true;s.src='https://static.cloudflareinsights.com/beacon.min.js';s.setAttribute('data-cf-beacon','{"token":"019dd7793677494aa31730b9d6bdbce8"}');document.head.appendChild(s)}}catch(e){}
 // 2. Compteur anonyme BREK (Supabase)
 const SB='https://arefkpzykkhfzoizsbap.supabase.co/rest/v1/rpc/stat_compter',K='sb_publishable_qSyrtmo9Iijl7eakvc6UnA_7TyEbXC1';
 function stat(evt,once){try{evt=String(evt).toLowerCase().replace(/[^a-z0-9_:/.-]/g,'').slice(0,80);if(evt.length<2)return;
  if(once){const k='brekstat:'+evt;try{if(sessionStorage.getItem(k))return;sessionStorage.setItem(k,'1')}catch(e){}}
  fetch(SB,{method:'POST',keepalive:true,headers:{'Content-Type':'application/json',apikey:K,Authorization:'Bearer '+K},body:JSON.stringify({p_evt:evt})}).catch(()=>{})}catch(e){}}
 window.brekStat=stat;
 const p=(location.pathname.replace(/index\.html$/,'').replace(/\/+$/,'')||'/');
 if(!/^\/(studio|membre\/admin)/.test(p))stat('vue:'+p,true);
 if(p==='/programme/national')addEventListener('beforeprint',()=>stat('programme:imprimer-pdf',true));
 // 3. Numéro officiel cliquable vers WhatsApp
 const WA='https://wa.me/50948826119';
 function wa(){document.querySelectorAll('a[href^="tel:+50948826119"]').forEach(a=>{
  if(a.dataset.brekWa)return;a.dataset.brekWa='1';
  const w=document.createElement('a');w.href=WA;w.target='_blank';w.rel='noopener noreferrer';w.className='brek-wa';
  w.setAttribute('aria-label','Écrire à BREK-AYITI sur WhatsApp');
  w.innerHTML='<svg viewBox="0 0 32 32" width="15" height="15" aria-hidden="true" style="vertical-align:-2px;margin-right:4px"><path fill="currentColor" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3zm0 23.6a10.6 10.6 0 0 1-5.4-1.5l-.4-.2-3.9 1 1-3.8-.3-.4A10.6 10.6 0 1 1 16 26.6zm5.8-7.9c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7.1a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 0 0-.9.4 3.7 3.7 0 0 0-1.1 2.7 6.5 6.5 0 0 0 1.4 3.4 14.8 14.8 0 0 0 5.7 5c2.1.9 2.9 1 4 .8a3.4 3.4 0 0 0 2.2-1.6 2.8 2.8 0 0 0 .2-1.6c-.1-.1-.3-.2-.6-.3z"/></svg>WhatsApp';
  w.style.cssText='display:inline-flex;align-items:center;margin-left:8px;padding:2px 9px;border-radius:999px;background:#25D366;color:#fff;font-weight:700;text-decoration:none;font-size:.9em;white-space:nowrap';
  w.addEventListener('click',()=>stat('contact:whatsapp'));
  a.addEventListener('click',()=>stat('contact:appel'));
  a.after(w)})}
 const go=()=>{wa();new MutationObserver(wa).observe(document.body,{childList:true,subtree:true})};
 if(document.body)go();else addEventListener('DOMContentLoaded',go);

 // 4. Protection des textes de BREK-AYITI (droit d'auteur)
 const ALL=/^\/(programme\/national|brochure)/.test(p);
 const SEL='.fm, .brek-prot';
 const CR='© 2026 BREK-AYITI — Tous droits réservés. Reproduction, copie, téléchargement ou diffusion interdits sans l’autorisation écrite de la Coordination nationale. · Tout dwa rezève. Li entèdi kopye, telechaje oswa pataje san otorizasyon ekri Kowòdinasyon nasyonal la.';
 try{const st=document.createElement('style');st.textContent=
  (ALL?'body{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}':'')+
  SEL.split(',').map(x=>x.trim()+'{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}').join('')+
  '.fm input,.fm textarea,.fm select,input,textarea{-webkit-user-select:text;user-select:text}'+
  '.fm{background-image:url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200"><text x="20" y="120" transform="rotate(-24 160 100)" font-family="sans-serif" font-size="18" fill="rgba(140,20,30,0.07)">© BREK-AYITI · usage interne</text></svg>')+'")}'+
  '.brek-cr{font-size:.75em;line-height:1.4;color:#7a6a5a;border-top:1px solid rgba(0,0,0,.12);margin-top:18px;padding-top:8px}'+
  '@media print{'+(ALL?'body > *{display:none!important}body:after{content:"'+'© BREK-AYITI — impression non autorisée. Enpresyon pa otorize.'+'";display:block;padding:40px;font:20px sans-serif}':'')+'.fm{display:none!important}}';
  document.head.appendChild(st)}catch(e){}
 const inProt=el=>ALL||!!(el&&el.closest&&el.closest(SEL));
 const msg=()=>{try{let t=document.getElementById('brek-cr-toast');if(!t){t=document.createElement('div');t.id='brek-cr-toast';t.style.cssText='position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#111;color:#fff;border-left:5px solid #b3121b;padding:10px 16px;border-radius:8px;font:14px sans-serif;z-index:99999;max-width:90vw;text-align:center';document.body.appendChild(t)}
  t.textContent='© BREK-AYITI — copie interdite · Kopi entèdi';t.style.display='block';clearTimeout(t._h);t._h=setTimeout(()=>t.style.display='none',2500)}catch(e){}};
 ['copy','cut','contextmenu','dragstart','selectstart'].forEach(ev=>document.addEventListener(ev,e=>{const tg=e.target;if(tg&&/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName))return;if(inProt(tg)){e.preventDefault();if(ev!=='selectstart')msg()}},true));
 document.addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey))return;const k=(e.key||'').toLowerCase();const tg=document.activeElement;if(tg&&/^(INPUT|TEXTAREA)$/.test(tg.tagName)&&k!=='p'&&k!=='s')return;
  if(['c','x','s','p','u','a'].includes(k)&&(ALL||document.querySelector('.fm'))){e.preventDefault();msg()}},true);
 function crNote(){document.querySelectorAll('.fm').forEach(f=>{if(!f.querySelector(':scope > .brek-cr')){const d=document.createElement('p');d.className='brek-cr';d.textContent=CR;f.appendChild(d)}});
  if(ALL&&!document.getElementById('brek-cr-page')){const d=document.createElement('p');d.id='brek-cr-page';d.className='brek-cr';d.style.cssText='max-width:900px;margin:24px auto;padding:10px 16px';d.textContent=CR;document.body.appendChild(d)}}
 const go2=()=>{crNote();new MutationObserver(crNote).observe(document.body,{childList:true,subtree:true})};
 if(document.body)go2();else addEventListener('DOMContentLoaded',go2);
})();
/* Mesaj PDG an ayitien, 1ᵉʳ–2 janvye 2027 */
(()=>{try{const d=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Port-au-Prince',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());if((d>='2027-01-01'&&d<='2027-01-02')||location.hash==='#tes-mesaj-pdg'){const s=document.createElement('script');s.defer=true;s.src='/brek-pdg-msg.js?v=1';document.head.appendChild(s)}}catch(e){}})();
