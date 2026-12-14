/* Brand-boks på varesiden (Johnny 09-12-2026): erstatter det nøgne link
   "Du finder alle [Brand] produkter ved at trykke her" (p.brandProdsLink)
   med en pæn boks i stil med prismatch-/spisekammer-boksene, placeret
   UNDER "Læg i indkøbsvogn"-knappen (Johnny 10-12-2026: knappen må ikke gemmes af boksene).
   Shop-farver: ØS = creme/grøn (#F5EFE3/#2F4A33/#24372A,
   som spisekammer-boksen), HE = grøn (#1e5b3a, som prismatch-boksen).
   Titel "Mere fra [Brand]", linje, og CTA "Se alle varer →" (kort knap, så
   lange brandnavne ikke klemmer teksten smal og gør boksen høj — Johnny 14-12-2026).
   Indlæses af sog/sog.js. ØS og HE. */
(function(){
if(window.__osBrandBox)return;window.__osBrandBox=1;
if(/order4|basket|checkout/i.test(location.pathname))return;
var OES=/okologisk-supermarked/i.test(location.hostname);
var CSS=
".os-bb{display:flex;gap:12px;align-items:center;border:1px solid #1e5b3a;background:#eef6f1;border-radius:8px;padding:12px 14px;margin:14px 0;font-family:Roboto,Helvetica,Arial,sans-serif;color:#173f29;box-shadow:0 1px 3px rgba(0,0,0,.06);box-sizing:border-box}"+
".os-bb .os-bb-ic{flex:0 0 42px;width:42px;height:42px;border-radius:50%;background:#1e5b3a;display:flex;align-items:center;justify-content:center}"+
".os-bb .os-bb-ic svg{width:22px;height:22px;fill:#fff}"+
".os-bb .os-bb-txt{flex:1;min-width:0}"+
".os-bb .os-bb-t{font-weight:700;font-size:15px;line-height:1.2;margin:0 0 2px;color:#173f29}"+
".os-bb .os-bb-s{font-size:13px;line-height:1.4;color:#3a5a46;margin:0}"+
".os-bb a.os-bb-cta{flex:0 0 auto;background:#1e5b3a;color:#fff;text-decoration:none;font-weight:700;font-size:13.5px;padding:9px 16px;border-radius:7px;white-space:nowrap;transition:background .15s}"+
".os-bb a.os-bb-cta:hover{background:#174a2f;color:#fff}"+
/* ØS-palet (creme/grøn, som spisekammer-boksen) */
".os-bb.os-bb-oes{border-color:#2F4A33;background:#F5EFE3;color:#24372A}"+
".os-bb.os-bb-oes .os-bb-ic{background:#2F4A33}"+
".os-bb.os-bb-oes .os-bb-t{color:#24372A}"+
".os-bb.os-bb-oes .os-bb-s{color:#4B5A4B}"+
".os-bb.os-bb-oes a.os-bb-cta{background:#2F4A33;color:#fff}"+
".os-bb.os-bb-oes a.os-bb-cta:hover{background:#24372A;color:#fff}"+
"@media (max-width:560px){.os-bb{flex-wrap:wrap}.os-bb .os-bb-txt{flex:1 1 auto}.os-bb a.os-bb-cta{flex:1 1 100%;width:100%;text-align:center}}";
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
var obs=null,styled=false;
function run(){
  if(document.querySelector(".os-bb")){var pp=document.querySelector("p.brandProdsLink");if(pp&&pp.parentNode)pp.parentNode.removeChild(pp);return;}
  var p=document.querySelector("p.brandProdsLink");
  if(!p)return;
  var a=p.querySelector("a");if(!a)return;
  var href=a.getAttribute("href")||"#";
  var m=(a.textContent||"").replace(/\s+/g," ").match(/alle\s+(.+?)\s+produkter/i);
  var brand=(m?m[1]:"").trim();if(!brand)return;
  if(!styled){var st=document.createElement("style");st.textContent=CSS;document.head.appendChild(st);styled=true;}
  var box=document.createElement("div");box.className="os-bb"+(OES?" os-bb-oes":"");
  box.innerHTML=
    '<div class="os-bb-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.41 11.58 12.41 2.58A2 2 0 0 0 11 2H4a2 2 0 0 0-2 2v7a2 2 0 0 0 .59 1.42l9 9a2 2 0 0 0 2.82 0l7-7a2 2 0 0 0 0-2.84zM6.5 8A1.5 1.5 0 1 1 8 6.5 1.5 1.5 0 0 1 6.5 8z"/></svg></div>'+
    '<div class="os-bb-txt"><p class="os-bb-t">Mere fra '+esc(brand)+'</p><p class="os-bb-s">Se hele '+esc(brand)+'-sortimentet samlet ét sted.</p></div>'+
    '<a class="os-bb-cta" href="'+esc(href)+'">Se alle varer &rarr;</a>';
  var anchor=document.querySelector(".buyHolder")||document.querySelector(".buy")||document.querySelector(".info .buy");
  if(anchor&&anchor.parentNode){var ref=anchor;while(ref.nextSibling&&ref.nextSibling.nodeType===1&&/\bos-(bb|sk-box|pm-box)\b/.test(ref.nextSibling.className||"")){ref=ref.nextSibling;}anchor.parentNode.insertBefore(box,ref.nextSibling);if(p.parentNode)p.parentNode.removeChild(p);}
  else{p.parentNode.replaceChild(box,p);}
  if(obs){obs.disconnect();obs=null;}
}
function start(){run();if(!document.querySelector(".os-bb")){obs=new MutationObserver(function(){run();});obs.observe(document.documentElement,{childList:true,subtree:true});setTimeout(function(){if(obs){obs.disconnect();obs=null;}},8000);}}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
