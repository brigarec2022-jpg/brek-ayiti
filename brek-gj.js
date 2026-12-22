/* Grenn je BREK — kontè prive. Pa gen cookie, pa gen non, pa gen IP. */
(function(){
  try{
    if(navigator.doNotTrack==='1'||/bot|crawl|spider|preview/i.test(navigator.userAgent))return;
    var p=location.pathname, k=/^\/radio(\/|$)/.test(p)?'radio':/^\/tv(\/|$)/.test(p)?'tv':'site';
    if(/^\/grenn-je/.test(p))return;
    var s; try{s=sessionStorage.getItem('gj');if(!s){s=Math.random().toString(36).slice(2)+Date.now().toString(36);sessionStorage.setItem('gj',s);}}catch(e){s=Math.random().toString(36).slice(2)+Date.now().toString(36);}
    function send(e){var b=JSON.stringify({s:s,k:k,p:p,e:e});
      if(navigator.sendBeacon){navigator.sendBeacon('/api/gj',new Blob([b],{type:'application/json'}));}
      else fetch('/api/gj',{method:'POST',body:b,headers:{'content-type':'application/json'},keepalive:true}).catch(function(){});}
    function jwe(){ // radyo: konte sèlman lè son an ap jwe
      var m=document.querySelectorAll('audio,video');
      for(var i=0;i<m.length;i++){if(!m[i].paused&&!m[i].ended)return true;}
      return false;}
    function aktif(){ if(k==='radio')return jwe(); return document.visibilityState==='visible'; }
    if(k!=='radio')send('view');
    var deja=false;
    if(k==='radio')document.addEventListener('playing',function(){ if(!deja){deja=true;send('view');} else send('hb'); },true);
    setInterval(function(){ if(aktif())send('hb'); },120000);
  }catch(e){}
})();
