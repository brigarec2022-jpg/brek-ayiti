/* Mesaj PDG RTV BREK an ayitien — 1ᵉʳ ak 2 janvye 2027 (lè Ayiti).
   Parèt yon fwa pa jou sou chak aparèy, sou tout paj BREK yo (eksepte Radyo ak TV ki deja pase l). */
(()=>{'use strict';
 const KEY='brekPdgMsg2027';
 const day=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Port-au-Prince',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 const test=location.hash==='#tes-mesaj-pdg';
 if(!test&&(day<'2027-01-01'||day>'2027-01-02'))return;
 if(!test&&/^\/(tv|radio|studio)\//.test(location.pathname))return;
 try{if(!test&&localStorage.getItem(KEY)===day)return}catch(e){}
 const css=`#pdgm{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:14px;background:rgba(10,2,3,.82);font-family:system-ui,-apple-system,Segoe UI,sans-serif}
#pdgm .bx{position:relative;width:100%;max-width:720px;max-height:94vh;overflow:auto;background:linear-gradient(180deg,#1a0507,#0b0203);border:2px solid #c9a24a;border-top:6px solid #b3121f;border-radius:18px;padding:16px 16px 18px;color:#fff;text-align:center;box-shadow:0 20px 60px #000c}
#pdgm .x{position:absolute;top:8px;right:10px;background:none;border:0;color:#f3cf6b;font-size:30px;line-height:1;cursor:pointer}
#pdgm .ey{font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:#f3cf6b;margin:4px 0 6px}
#pdgm h2{font:800 clamp(20px,4.6vw,30px)/1.15 Georgia,serif;margin:0 0 4px;color:#f3cf6b}
#pdgm p{margin:6px 0;font-size:15px;line-height:1.45}
#pdgm video{width:100%;border-radius:10px;border:2px solid #c9a24a;background:#000;margin:10px 0 6px}
#pdgm .ac{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:8px}
#pdgm .ac a,#pdgm .ac button{font:700 14px system-ui,sans-serif;padding:10px 16px;border-radius:999px;border:2px solid #c9a24a;background:#b3121f;color:#fff;text-decoration:none;cursor:pointer}
#pdgm .ac .s{background:transparent;color:#f3cf6b}
#pdgm small{display:block;opacity:.6;font-size:11.5px;margin-top:10px}`;
 const show=()=>{
  if(document.getElementById('pdgm'))return;
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  const ov=document.createElement('div');ov.id='pdgm';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','Mesaj PDG RTV BREK');
  ov.innerHTML=`<div class="bx"><button class="x" type="button" aria-label="Fèmen">×</button>
  <div class="ey">RTV BREK · Radyo BREK · 1ᵉʳ janvye 2027</div>
  <h2>Mesaj Prezidan Direktè Jeneral RTV BREK la</h2>
  <p>Bòn fèt Endepandans! 1804 – 2027 · 223 an. Koute mesaj Jean-Claude Jean, PDG RTV BREK, ak <b>Le Vœu</b>, himn BREK-AYITI a, an ayitien.</p>
  <video controls playsinline preload="none" poster="/tv/spots/special-1er-janvye-2027-ayitien.jpg" src="/tv/spots/special-1er-janvye-2027-ayitien.mp4?v=1"></video>
  <div class="ac"><a href="/radio/special-1er-janvye-2027-ayitien.mp3?v=1" target="_blank" rel="noopener">🎧 Koute l sèlman (odyo)</a><a href="/voeu/?l=ht">🎵 Le Vœu an ayitien</a><button type="button" class="s" data-c>Fèmen</button></div>
  <small>Ayiti dabò, Ayiti toujou! · BREK-AYITI, Brigad Revolisyon Klasik</small></div>`;
  document.body.appendChild(ov);
  const close=()=>{try{localStorage.setItem(KEY,day)}catch(e){}const v=ov.querySelector('video');try{v.pause()}catch(e){}ov.remove();st.remove()};
  ov.querySelector('.x').onclick=close;ov.querySelector('[data-c]').onclick=close;
  ov.addEventListener('click',e=>{if(e.target===ov)close()});
  addEventListener('keydown',function k(e){if(e.key==='Escape'){close();removeEventListener('keydown',k)}});
  ov.querySelector('video').addEventListener('play',()=>{try{localStorage.setItem(KEY,day)}catch(e){}});
 };
 const go=()=>setTimeout(show,1200);
 if(document.readyState==='loading')addEventListener('DOMContentLoaded',go);else go();
})();
