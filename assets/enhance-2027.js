/* Almmich Group 2027 — barre de conversion mobile + événements GA + images paresseuses */
(function(){
"use strict";
var lang=(document.documentElement.lang||"ar").slice(0,2);
var L={ar:{wa:"واتساب — طلب devis",est:"المقدّر الفوري",msg:"السلام، بغيت devis لمشروع بناء/إصلاح."},
fr:{wa:"WhatsApp — devis",est:"Estimateur instantané",msg:"Bonjour, je souhaite un devis pour un projet de construction/rénovation."},
en:{wa:"WhatsApp — get a quote",est:"Instant estimator",msg:"Hello, I would like a quote for a construction/renovation project."}}[lang]||null;
if(!L)L={wa:"WhatsApp — devis",est:"Estimateur",msg:"Bonjour, je souhaite un devis."};
function ev(name){if(typeof gtag==="function")gtag("event",name,{page_path:location.pathname});}
document.addEventListener("click",function(e){
 var a=e.target.closest&&e.target.closest("a");if(!a)return;
 if(a.href.indexOf("wa.me/212661841633")>-1)ev("whatsapp_click");
 if(/estimateur/.test(a.getAttribute("href")||""))ev("estimateur_click");
},{passive:true});
var bar=document.createElement("nav");bar.className="ag2027-bar";bar.setAttribute("aria-label","Contact rapide");
bar.innerHTML='<a class="ag2027-wa" target="_blank" rel="noopener" href="https://wa.me/212661841633?text='+encodeURIComponent(L.msg)+'">'+L.wa+'</a>'+
 '<a class="ag2027-est" href="/estimateur.html">'+L.est+'</a>';
document.body.appendChild(bar);
var top=document.createElement("button");top.className="ag2027-top";top.type="button";
top.setAttribute("aria-label","Haut de page");top.textContent="↑";
top.addEventListener("click",function(){window.scrollTo({top:0,behavior:"smooth"});});
document.body.appendChild(top);
addEventListener("scroll",function(){top.classList.toggle("on",scrollY>700);},{passive:true});
var imgs=document.querySelectorAll("img:not([loading])");
for(var i=1;i<imgs.length;i++){imgs[i].loading="lazy";imgs[i].decoding="async";}
})();
