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
})();
