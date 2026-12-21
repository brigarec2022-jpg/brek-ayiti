// Radio BREK — mizajou otomatik : chak minit, paj la tcheke si gen nouvo emisyon (bulletin, météo, éco…)
// epi li mete pwogram nan ajou san l pa koupe sa k ap jwe a, san moun nan pa bezwen rafrechi paj la.
(function(){
  var NAMES=['I','EXTRA','SPECIAL','METEO','ECO','INTL','JMIDI','CIVISME','SANTE','FLASH','SOIR'];
  var last=null;
  function grab(src,name){
    var re=new RegExp('(?:^|[;\\n\\s])(?:const |let |var )?'+name+'=\\{');
    var m=re.exec(src); if(!m) return null;
    var i=m.index+m[0].length-1, depth=0, q=null;
    for(var j=i;j<src.length;j++){
      var c=src[j];
      if(q){ if(c==='\\'){j++;continue;} if(c===q) q=null; continue; }
      if(c==="'"||c==='"'||c==='`'){q=c;continue;}
      if(c==='{')depth++; else if(c==='}'){depth--; if(depth===0) return src.slice(i,j+1);}
    }
    return null;
  }
  function apply(src){
    NAMES.forEach(function(n){
      try{
        var lit=grab(src,n); if(!lit) return;
        var obj=(new Function('return '+lit))();
        var target=(new Function('try{return '+n+'}catch(e){return null}'))();
        if(target&&typeof target==='object') Object.assign(target,obj);
      }catch(e){}
    });
  }
  function check(){
    fetch('/radio/brek-engine.js?au='+Date.now(),{cache:'no-store'}).then(function(r){return r.ok?r.text():null}).then(function(t){
      if(!t) return;
      if(last!==null && t!==last){ apply(t); try{document.dispatchEvent(new CustomEvent('brek-programme-mis-a-jour'))}catch(e){} }
      last=t;
    }).catch(function(){});
  }
  check(); setInterval(check,60000);
})();
