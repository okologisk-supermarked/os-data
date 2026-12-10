/* HE varesiden: antal-felt som på ØS – "Antal"-label + − / + stepper rundt om mængdefeltet (Johnny 10-12-2026).
   Wrapper det native #amount-input (name=AMOUNT) uden at ændre formen; − / + opdaterer værdien og sender input/change.
   Layout (fuld-bredde købsknap under) styres af he-buy-css i sog.js. Indlæses af sog/sog.js. Kun HE, varesiden. */
(function(){
if(window.__heQty)return;window.__heQty=1;
if(!/helsekost-ekspres/i.test(location.hostname))return;
if(/order4|basket|checkout/i.test(location.pathname))return;
var CSS=
".buy .amountWrapper{float:none!important;display:block!important;width:auto!important;margin:0 0 10px 0!important}"+
".buy .amountWrapperHeadline{display:block;font-size:.85rem;font-weight:600;color:#173f29;margin:0 0 5px}"+
".he-qty{display:inline-flex;align-items:stretch;border:1px solid #cfe0d6;border-radius:6px;overflow:hidden;height:46px;background:#fff}"+
".he-qty .he-qty-b{width:46px;border:0;background:#eef6f1;color:#1e5b3a;font-size:24px;line-height:1;cursor:pointer;padding:0;margin:0;display:flex;align-items:center;justify-content:center;font-family:Roboto,Arial,sans-serif;transition:background .12s}"+
".he-qty .he-qty-b:hover{background:#dcebe2}"+
".he-qty .he-qty-b:active{background:#cfe3d7}"+
".he-qty input.he-qty-inp{width:48px!important;min-width:48px;height:auto!important;border:0!important;border-left:1px solid #cfe0d6!important;border-right:1px solid #cfe0d6!important;border-radius:0!important;text-align:center!important;font-size:16px!important;margin:0!important;padding:0 2px!important;box-shadow:none!important;background:#fff;-moz-appearance:textfield}"+
".he-qty input.he-qty-inp::-webkit-outer-spin-button,.he-qty input.he-qty-inp::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}";
function css(){if(document.getElementById("he-qty-css"))return;var s=document.createElement("style");s.id="he-qty-css";s.textContent=CSS;document.head.appendChild(s);}
function run(){
  var pf=document.querySelector("form.product-details-buy-form")||document;
  var inp=pf.querySelector(".amountWrapper input[name=AMOUNT]")||pf.querySelector(".amountWrapper #amount")||pf.querySelector(".amountWrapper input[type=number]");
  if(!inp)return false;
  var wrap=inp.closest(".amountWrapper")||inp.parentNode;
  if(wrap.querySelector(".he-qty"))return true;
  inp.classList.add("he-qty-inp");
  var box=document.createElement("div");box.className="he-qty";
  var minus=document.createElement("button");minus.type="button";minus.className="he-qty-b";minus.setAttribute("aria-label","Færre");minus.textContent="−";
  var plus=document.createElement("button");plus.type="button";plus.className="he-qty-b";plus.setAttribute("aria-label","Flere");plus.textContent="+";
  inp.parentNode.insertBefore(box,inp);box.appendChild(minus);box.appendChild(inp);box.appendChild(plus);
  var mn=parseInt(inp.getAttribute("min"),10);if(isNaN(mn))mn=1;
  function val(){var n=parseInt(inp.value,10);return isNaN(n)?mn:n;}
  function set(n){if(n<mn)n=mn;inp.value=n;inp.dispatchEvent(new Event("input",{bubbles:true}));inp.dispatchEvent(new Event("change",{bubbles:true}));}
  minus.addEventListener("click",function(e){e.preventDefault();set(val()-1);});
  plus.addEventListener("click",function(e){e.preventDefault();set(val()+1);});
  return true;
}
function start(){css();if(run())return;var t=null;var o=new MutationObserver(function(){clearTimeout(t);t=setTimeout(function(){if(run())o.disconnect();},150);});o.observe(document.body,{childList:true,subtree:true});setTimeout(function(){if(o)o.disconnect();},8000);}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
