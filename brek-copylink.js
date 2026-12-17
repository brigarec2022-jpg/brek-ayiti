/* BREK-AYITI — bouton « Copier le lien » à côté des boutons de partage WhatsApp / Facebook */
(()=>{
 const ht=()=>/^ht/.test(document.documentElement.lang||'');
 const L=()=>ht()?['🔗 Kopye lyen an','✓ Lyen an kopye']:['🔗 Copier le lien','✓ Lien copié'];
 function urlFor(a){
  try{
   const q=new URL(a.href).searchParams.get('text')||'';
   const m=q.match(/https?:\/\/brek-ayiti\.pages\.dev\/[^\s"<>]*/);
   if(m)return m[0];
  }catch{}
  const c=document.querySelector('link[rel=canonical]');
  return c?c.href:location.origin+location.pathname;
 }
 async function copy(text){
  try{await navigator.clipboard.writeText(text);return true}catch{}
  try{const t=document.createElement('textarea');t.value=text;t.setAttribute('readonly','');t.style.cssText='position:fixed;opacity:0;top:0;left:0';document.body.append(t);t.select();const ok=document.execCommand('copy');t.remove();return ok}catch{return false}
 }
 function add(a){
  if(a.dataset.brekCopy||a.closest('.brek-community-dialog'))return;a.dataset.brekCopy='1';
  const par=a.parentElement;if(!par||par.querySelector('.brek-copylink'))return;
  const b=document.createElement('button');b.type='button';
  b.className=(a.className||'').replace(/\b(wa|btn-wa)\b/g,'').trim()+' brek-copylink';
  b.textContent=L()[0];
  b.style.cssText='cursor:pointer;font:inherit;font-weight:700';
  if(!a.className)b.style.cssText+=';display:inline-block;padding:10px 16px;border-radius:999px;border:2px solid #a11a20;background:#fff;color:#a11a20';
  b.addEventListener('click',async()=>{
   const u=urlFor(a);const ok=await copy(u);b.dataset.busy='1';
   b.textContent=ok?L()[1]:u;setTimeout(()=>{delete b.dataset.busy;b.textContent=L()[0]},2200);
  });
  let after=a;const fb=[...par.querySelectorAll('a[href*="facebook.com/sharer"]')].pop();
  if(fb&&fb.parentElement===par)after=fb;
  after.after(b);
 }
 function scan(){document.querySelectorAll('a[href*="wa.me/"]').forEach(add);document.querySelectorAll('.brek-copylink:not([data-busy])').forEach(b=>{const l=L()[0];if(b.textContent!==l)b.textContent=l})}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',scan);else scan();
 new MutationObserver(()=>scan()).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['href','lang']});
})();
