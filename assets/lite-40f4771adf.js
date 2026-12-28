
var sel={type:"",state:""};
function bindOpts(id,key){var box=document.getElementById(id);box.addEventListener('click',function(e){var o=e.target.closest('.opt');if(!o)return;box.querySelectorAll('.opt').forEach(function(x){x.classList.remove('sel')});o.classList.add('sel');sel[key]=o.getAttribute('data-v');});}
bindOpts('q-type','type');bindOpts('q-state','state');
var repairs=[];
document.getElementById('q-repairs').addEventListener('click',function(e){var o=e.target.closest('.opt');if(!o)return;o.classList.toggle('sel');var v=o.getAttribute('data-v');var i=repairs.indexOf(v);if(i>=0){repairs.splice(i,1);}else{repairs.push(v);}});
function fmt(n){return Math.round(n).toLocaleString('fr-FR').replace(/,/g,' ');}
var last={};
document.getElementById('quiz').addEventListener('submit',function(e){
e.preventDefault();
var city=document.getElementById('q-city').value;
var surf=parseFloat(document.getElementById('q-surface').value);
var err=document.getElementById('err');
if(!sel.type||!city||!surf||surf<10||!sel.state||repairs.length===0){err.style.display='block';return;}
err.style.display='none';
last={type:sel.type,city:city,surf:surf,state:sel.state,repairs:repairs.join('، ')};
document.getElementById('summary').textContent=sel.type+" في "+city+" — مساحة الأشغال "+surf+" م² — شنو غادي يتصلح: "+last.repairs+" — الحالة: "+sel.state+".";
var msg="السلام، بغيت زيارة معاينة للإصلاح: "+sel.type+" في "+city+"، "+surf+" م². شنو غادي يتصلح: "+last.repairs+". الحالة: "+sel.state+". حضّرت ملخص المشروع من الموقع وبغيت devis الحقيقي بعد ما تشوفو الأشغال.";
document.getElementById('btn-wa').href="https://wa.me/212661841633?text=%D8%A7%D9%84%D8%B3%D9%84%D8%A7%D9%85%20%D8%B9%D9%84%D9%8A%D9%83%D9%85%20Almmich%20Group%D8%8C%20%D8%A8%D8%BA%D9%8A%D8%AA%20%D9%86%D8%B7%D9%84%D8%A8%20devis%20%D8%A8%D8%AE%D8%B5%D9%88%D8%B5%3A%20%D8%AA%D9%82%D8%AF%D9%8A%D8%B1%20%D8%A3%D8%B4%D8%BA%D8%A7%D9%84%20%D8%A7%D9%84%D8%A5%D8%B5%D9%84%D8%A7%D8%AD.%20%D8%A7%D9%84%D9%85%D8%AF%D9%8A%D9%86%D8%A9%3A%20%D9%86%D9%88%D8%B9%20%D8%A7%D9%84%D9%85%D8%B4%D8%B1%D9%88%D8%B9%3A%20/%20%D8%A7%D9%84%D9%85%D8%B3%D8%A7%D8%AD%D8%A9%3A%20/%20%D8%BA%D8%A7%D8%AF%D9%8A%20%D9%86%D8%B5%D9%8A%D9%81%D8%B7%20%D8%A7%D9%84%D8%B5%D9%88%D8%B1."+encodeURIComponent(msg);
var r=document.getElementById('results');r.classList.remove('hidden');r.scrollIntoView({behavior:'smooth'});
});
document.getElementById('btn-pdf').addEventListener('click',function(){
var today=new Date().toLocaleDateString('fr-FR');
var html="<div style='font-family:sans-serif;direction:rtl;color:#1c2733;padding:10px'>"
+"<h2 style='color:#0B3D2E'>ALMMICH GROUP — تقدير أشغال إصلاح</h2>"
+"<p>التاريخ: "+today+" · "+last.type+" في "+last.city+" · مساحة الأشغال: "+last.surf+" م² · شنو غادي يتصلح: "+last.repairs+" · الحالة: "+last.state+"</p>"
+"<h3 style='color:#0B3D2E'>مرجعيات أثمنة الوحدة المنشورة</h3>"
+"<table style='width:100%;border-collapse:collapse'><tr><th style='border:1px solid #ccc;padding:6px;text-align:right'>البند</th><th style='border:1px solid #ccc;padding:6px'>الثمن المرجعي</th></tr>"
+"<tr><td style='border:1px solid #ccc;padding:6px'>الصباغة</td><td style='border:1px solid #ccc;padding:6px'>من 30 درهم/م²</td></tr>"
+"<tr><td style='border:1px solid #ccc;padding:6px'>العزل المائي</td><td style='border:1px solid #ccc;padding:6px'>من 200 درهم/م²</td></tr>"
+"<tr><td style='border:1px solid #ccc;padding:6px'>الجبس والأسقف المستعارة</td><td style='border:1px solid #ccc;padding:6px'>من 150 درهم/م²</td></tr>"
+"<tr><td style='border:1px solid #ccc;padding:6px'>المطابخ على القياس</td><td style='border:1px solid #ccc;padding:6px'>4 500 درهم/متر طولي</td></tr>"
+"<tr><td style='border:1px solid #ccc;padding:6px'>كسوة الجدران / الأبواب</td><td style='border:1px solid #ccc;padding:6px'>1 800 / 2 800 درهم/م²</td></tr>"
+"<tr><td style='border:1px solid #ccc;padding:6px'>السباكة والكهرباء</td><td style='border:1px solid #ccc;padding:6px'>حسب المشروع بعد المعاينة</td></tr></table>"
+"<p style='font-size:12px;color:#5b6b7a;margin-top:16px'>تقدير أولي توجيهي فقط بمرجعيات وحدة Almmich Group المنشورة؛ الإصلاح ما كيتسعّرش بالمتر بوحدو ويُثمّن بعد معاينة ما سيُصلح فعلياً، والأثمنة النهائية تتحدد في devis مكتوب بعد زيارة الموقع. واتساب: 0661841633 · almmichgroup.com</p></div>";
var pa=document.getElementById('printArea');pa.innerHTML=html;
if(window.html2pdf){pa.style.display='block';html2pdf().set({margin:10,filename:'estimation-almmich-group.pdf',image:{type:'jpeg',quality:.95},html2canvas:{scale:2},jsPDF:{unit:'mm',format:'a4'}}).from(pa).save().then(function(){pa.style.display='none';});}
else{window.print();pa.style.display='none';}
});
