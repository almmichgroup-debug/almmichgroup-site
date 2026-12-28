
(function(){
var T={ar:{t:"قيّم تجربتك معانا",b:"رأيك كيعاونّا نطوّرو خدمتنا وكيعاون زبناء آخرين يثيقو فينا. التقييم كياخد أقل من دقيقة.",a:"قيّم الآن في Google",l:"لاحقاً"},
fr:{t:"Évaluez votre expérience",b:"Votre avis nous aide à nous améliorer et aide d'autres clients à nous faire confiance. Moins d'une minute.",a:"Évaluer sur Google",l:"Plus tard"},
en:{t:"Rate your experience",b:"Your review helps us improve and helps other clients trust us. It takes under a minute.",a:"Review on Google",l:"Later"}};
var KEY="ag_review_pop_ts";try{if(localStorage.getItem(KEY)&&Date.now()-+localStorage.getItem(KEY)<2592000000)return;}catch(e){}
var pop=document.getElementById("ag-review-pop");if(!pop)return;
function fill(){var l=(document.documentElement.lang||"ar").slice(0,2);var d=T[l]||T.ar;document.getElementById("ag-rp-t").textContent=d.t;document.getElementById("ag-rp-b").textContent=d.b;var a=document.getElementById("ag-rp-a");a.textContent=d.a;document.getElementById("ag-rp-l").textContent=d.l;}
var shown=false;
function show(){if(shown)return;shown=true;fill();pop.classList.add("open");try{localStorage.setItem(KEY,Date.now());}catch(e){} }
function hide(){pop.classList.remove("open");}
document.getElementById("ag-rp-x").addEventListener("click",hide);
document.getElementById("ag-rp-l").addEventListener("click",hide);
document.getElementById("ag-rp-a").addEventListener("click",function(){try{if(window.gtag)gtag("event","review_click",{link_location:"exit_popup",page_path:location.pathname});}catch(e){} hide();});
pop.addEventListener("click",function(e){if(e.target===pop)hide();});
document.addEventListener("mouseout",function(e){if(!e.relatedTarget&&e.clientY<=0)show();});
var t0=Date.now();
window.addEventListener("scroll",function(){if(Date.now()-t0>40000&&window.scrollY>document.body.scrollHeight*0.45)show();},{passive:true});
setTimeout(function(){if(window.scrollY>600)show();},60000);
})();
