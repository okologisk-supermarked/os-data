/* Økologisk-Supermarked – Helseguide fælles artikelside (Johnny 07-12-2026, omdøbt 11-12-2026).
   Når der ikke kan oprettes flere CMS-sider, vises nye guider på ÉN container-side:
   /shop/cms-helseguide-guide.html?g=<slug>  (fx ?g=kreatin).
   Uden ?g vises container-sidens eget (neutrale) indhold. Kilde: helseguide/sider_os.json
   (hentes ved samme sha som denne fil). Kun ØS. Loades af sog/sog.js. */
(function(){
  var CONT="cms-helseguide-guide.html"; // container-side – skift her for at bruge en anden side som vært
  var m=/[?&]g=([a-z0-9\-]+)/i.exec(location.search||"");
  if(!m || location.pathname.indexOf(CONT)<0) return;
  // Skjul standardindholdet straks, så den neutrale side ikke "blinker" forbi på langsom forbindelse
  var hide=document.createElement("style"); hide.id="hg-hide"; hide.textContent=".hg{display:none!important}";
  (document.head||document.documentElement).appendChild(hide);
  function unhide(){var h=document.getElementById("hg-hide"); if(h&&h.parentNode)h.parentNode.removeChild(h);}
  var base=((document.currentScript&&document.currentScript.src||"").match(/^(.*os-data@[^\/]+\/)/)||[])[1]
           || "https://cdn.jsdelivr.net/gh/okologisk-supermarked/os-data@main/";
  var slug=m[1].toLowerCase(), key="helseguide-"+slug;
  function meta(n,v){var e=document.querySelector('meta[name="'+n+'"]');if(!e){e=document.createElement("meta");e.setAttribute("name",n);document.head.appendChild(e);}e.setAttribute("content",v);}
  function canon(u){var e=document.querySelector('link[rel="canonical"]');if(!e){e=document.createElement("link");e.setAttribute("rel","canonical");document.head.appendChild(e);}e.setAttribute("href",u);}
  function swap(){
    fetch(base+"helseguide/sider_os.json").then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(L){
      var a=null,i;for(i=0;i<L.length;i++){if((L[i].url||"").toLowerCase()===key){a=L[i];break;}}
      if(!a){unhide();return;}
      var host=document.querySelector(".hg");
      if(host){var w=document.createElement("div");w.innerHTML=a.html;host.parentNode.replaceChild(w,host);}
      unhide();
      if(a.titel)document.title=a.titel;
      if(a.meta)meta("description",a.meta);
      canon(location.origin+location.pathname+"?g="+slug);
      try{window.scrollTo(0,0);}catch(e){}
    })["catch"](function(){unhide();});
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",swap);else swap();
})();
