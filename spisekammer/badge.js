/* "Månedens Spisekammer"-badge på Økologisk-Supermarked (Johnny 01-12-2026).
   Rundt grønt badge i venstre side af produktbilledet (varelister, egne karruseller, søgning, varesiden) + boks over købsknappen på varesiden.
   Data: spisekammer/os.json (bygges af spisekammer/byg_badge.py): alle varer i kategori 3853 – tilknytningen udløser badget.
   Vises når "aktiv" er true i os.json. Test: ?sktest=1. Indlæses af sog/sog.js. Kun på ØS. */
(function(){
if(window.__osSk)return;window.__osSk=1;
if(!/okologisk-supermarked/i.test(location.hostname))return;
var src=(document.currentScript&&document.currentScript.src)||"",BASE=(src.match(/^(.*os-data@[^\/]+\/)/)||[])[1];if(!BASE)return;
if(/order4|basket|checkout/i.test(location.pathname))return;
var TEST=/[?&]sktest=1/.test(location.search);
var KAT="/shop/maanedens-spisekammer-7492c1.html",N={};
var CSS=".os-sk{position:absolute;top:6px;left:6px;width:72px;height:72px;border-radius:50%;background:#2F4A33;color:#fff;border:2px solid #F5EFE3;"+
"box-shadow:0 2px 6px rgba(0,0,0,.25);transform:rotate(-8deg);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;"+
"line-height:1;font-family:Roboto,Helvetica,Arial,sans-serif;z-index:5;box-sizing:border-box;pointer-events:none;overflow:hidden;padding:0}"+
".os-sk span{display:block;margin:0;padding:0;font-family:Roboto,Helvetica,Arial,sans-serif;line-height:1;text-transform:none;white-space:nowrap}"+
".os-sk .sa{font-size:8.5px;font-weight:800;letter-spacing:.6px;color:#F5EFE3}.os-sk .sb{font-size:10.5px;font-weight:900;letter-spacing:.3px;color:#fff;margin:3px 0 0}"+
".os-sk.os-sk-big{width:130px;height:130px;top:12px;left:12px;border-width:3px}.os-sk-big .sa{font-size:15px;letter-spacing:1px}.os-sk-big .sb{font-size:19px;margin-top:5px}"+
"@media (max-width:640px){.os-sk{width:58px;height:58px;top:4px;left:4px}.os-sk .sa{font-size:7px}.os-sk .sb{font-size:8.5px}"+
".os-sk.os-sk-big{width:96px;height:96px;top:8px;left:8px}.os-sk-big .sa{font-size:11px}.os-sk-big .sb{font-size:14px}}"+
".os-sk-box{text-align:left;display:flex;gap:12px;align-items:center;border:1px solid #2F4A33;background:#F5EFE3;border-radius:8px;padding:12px 14px;margin:10px 0 12px;font-family:Roboto,Helvetica,Arial,sans-serif;color:#24372A;box-shadow:0 1px 3px rgba(0,0,0,.06);box-sizing:border-box}"+
".os-sk-box .os-sk-ic{flex:0 0 42px;width:42px;height:42px;border-radius:50%;background:#2F4A33;color:#fff;display:flex;align-items:center;justify-content:center;font-size:20px}"+
".os-sk-box .os-sk-txt{flex:1;min-width:0}"+
".os-sk-box .os-sk-t{font-weight:700;font-size:15px;line-height:1.2;margin:0 0 2px;color:#24372A}"+
".os-sk-box .os-sk-s{font-size:13px;line-height:1.4;color:#4B5A4B;margin:0}"+
".os-sk-box a.os-sk-cta{flex:0 0 auto;background:#2F4A33;color:#fff;text-decoration:none;font-weight:700;font-size:13.5px;padding:9px 16px;border-radius:7px;white-space:nowrap;transition:background .15s}"+
".os-sk-box a.os-sk-cta:hover{background:#24372A;color:#fff}"+
"@media (max-width:560px){.os-sk-box{flex-wrap:wrap}.os-sk-box .os-sk-txt{flex:1 1 auto}.os-sk-box a.os-sk-cta{flex:1 1 100%;width:100%;text-align:center}}";
function badge(big){var d=document.createElement("div");d.className="os-sk"+(big?" os-sk-big":"");d.setAttribute("aria-label","Månedens Spisekammer");
  d.innerHTML="<span class=\"sa\">MÅNEDENS</span><span class=\"sb\">SPISE-</span><span class=\"sb\" style=\"margin-top:1px\">KAMMER</span>";return d;}
function sat(box,big){if(!box||box.querySelector(".os-sk")||box.querySelector(".os-bw"))return;if(getComputedStyle(box).position==="static")box.style.position="relative";box.appendChild(badge(big));}
function har(nr){return !!N[(nr||"").trim().toLowerCase()];}
function nrOf(el){var i=el.querySelector("input[name=ProductID]");return i?i.value:"";}
function scan(){
  [].forEach.call(document.querySelectorAll("form[id^=productlistBuyForm]"),function(f){if(har(nrOf(f)))sat(f.querySelector(".prodImg")||f.querySelector(".image"));});
  [].forEach.call(document.querySelectorAll(".osk-c[data-productno],.oss-card[data-productno]"),function(c){if(har(c.getAttribute("data-productno")))sat(c.querySelector(".prodImg"));});
  var pf=document.querySelector("form.product-details-buy-form");
  if(pf&&har(nrOf(pf))){
    sat(document.getElementById("Productinfo_Fancybox_Image_DIV"),true);
    var host=document.querySelector(".buyHolder")||pf.querySelector(".buy")||pf.querySelector(".info .buy");   // boks UNDER købsknappen (Johnny 10-12-2026)
    if(host&&!document.querySelector(".os-sk-box")){var b=document.createElement("div");b.className="os-sk-box";
      b.innerHTML="<div class=\"os-sk-ic\">🥜</div><div class=\"os-sk-txt\"><p class=\"os-sk-t\">Månedens Spisekammer</p><p class=\"os-sk-s\">Ekstra skarp pris i denne måned, så længe lager haves.</p></div><a class=\"os-sk-cta\" href=\""+KAT+"\">Se alle månedens varer &rarr;</a>";
      var ref=host;while(ref.nextSibling&&ref.nextSibling.nodeType===1&&/\bos-(bb|sk-box|pm-box)\b/.test(ref.nextSibling.className||"")){ref=ref.nextSibling;}host.parentNode.insertBefore(b,ref.nextSibling);}
  }
}
function start(){
  fetch(BASE+"spisekammer/os.json").then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(D){
    if(!TEST&&!D.aktiv)return;
    (D.n||[]).forEach(function(n){N[String(n).trim().toLowerCase()]=1;});
    if(!Object.keys(N).length)return;
    var st=document.createElement("style");st.textContent=CSS;document.head.appendChild(st);
    scan();var t=null;new MutationObserver(function(){clearTimeout(t);t=setTimeout(scan,150);}).observe(document.body,{childList:true,subtree:true});
  }).catch(function(){});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
