
var EST_BANDS = {eco:[2500,3500], moy:[3500,5000], haut:[5000,8000]};
var EST_LAST = null;
function estFmt(n){ return Math.round(n/1000)*1000; }
function estMoney(n){ return estFmt(n).toLocaleString('fr-FR'); }
function estSurface(){
  var fp = parseFloat(document.getElementById('estSurf').value) || 0;
  var fl = parseInt(document.getElementById('estFloors').value) || 1;
  var bs = parseInt(document.querySelector('input[name="estBase"]:checked').value) || 0;
  return fp * (fl + bs);
}
function estCovUpdate(){
  var lang = document.documentElement.lang || 'ar';
  var unit = (lang === 'ar') ? ' م²' : ' m²';
  document.getElementById('estCov').textContent = estSurface().toLocaleString('fr-FR') + unit;
}
function estMsg(){
  if(!EST_LAST) return 'https://wa.me/212661841633?text=%D8%A7%D9%84%D8%B3%D9%84%D8%A7%D9%85%20%D8%B9%D9%84%D9%8A%D9%83%D9%85%20Almmich%20Group%D8%8C%20%D8%AC%D9%8A%D8%AA%20%D9%85%D9%86%20%D8%B5%D9%81%D8%AD%D8%A9%20%D8%AA%D9%82%D8%AF%D9%8A%D8%B1%20%D8%AA%D9%83%D9%84%D9%81%D8%A9%20%D8%A8%D9%86%D8%A7%D8%A1%20%D9%81%D9%8A%D9%84%D8%A7%20%28estimateur.html%29%20%D9%88%D8%A8%D8%BA%D9%8A%D8%AA%20%D9%86%D8%B7%D9%84%D8%A8%20devis.%20%D9%86%D9%88%D8%B9%20%D8%A7%D9%84%D9%85%D8%B4%D8%B1%D9%88%D8%B9%3A%20/%20%D8%A7%D9%84%D9%85%D8%AF%D9%8A%D9%86%D8%A9%3A%20/%20%D8%A7%D9%84%D9%85%D8%B3%D8%A7%D8%AD%D8%A9%3A%20/%20%D8%BA%D8%A7%D8%AF%D9%8A%20%D9%86%D8%B5%D9%8A%D9%81%D8%B7%20%D8%A7%D9%84%D8%B5%D9%88%D8%B1.';
  var L = EST_LAST, lang = document.documentElement.lang || 'ar';
  var name = document.getElementById('estName').value.trim();
  var phone = document.getElementById('estPhone').value.trim();
  var msg;
  if(lang === 'fr'){
    msg = 'Bonjour Almmich Group, j\'ai utilisé votre estimateur : construction à ' + L.city + ', surface couverte ' + L.surf + ' m², niveau ' + L.lvlTxt + ', ' + L.modeTxt + '. Estimation indicative : ' + estMoney(L.low) + ' – ' + estMoney(L.high) + ' MAD (gros œuvre ' + estMoney(L.b1[0]) + ' – ' + estMoney(L.b1[1]) + '). Je souhaite un devis détaillé pour mon projet.' + (name ? ' Nom : ' + name + '.' : '') + (phone ? ' Tél : ' + phone + '.' : '');
  } else if(lang === 'en'){
    msg = 'Hello Almmich Group, I used your cost estimator: construction in ' + L.city + ', covered area ' + L.surf + ' m², level ' + L.lvlTxt + ', ' + L.modeTxt + '. Indicative estimate: ' + estMoney(L.low) + ' – ' + estMoney(L.high) + ' MAD (structure ' + estMoney(L.b1[0]) + ' – ' + estMoney(L.b1[1]) + '). I would like a detailed quote for my project.' + (name ? ' Name: ' + name + '.' : '') + (phone ? ' Phone: ' + phone + '.' : '');
  } else {
    msg = 'السلام Almmich Group، درت حاسبة التكلفة في موقعكم: بناء في ' + L.city + '، مساحة مغطاة ' + L.surf + ' م²، مستوى ' + L.lvlTxt + '، ' + L.modeTxt + '. التقدير الاسترشادي: ' + estMoney(L.low) + ' – ' + estMoney(L.high) + ' درهم (الأشغال الكبرى ' + estMoney(L.b1[0]) + ' – ' + estMoney(L.b1[1]) + '). بغيت devis مفصّل لمشروعي.' + (name ? ' الاسم: ' + name + '.' : '') + (phone ? ' الهاتف: ' + phone + '.' : '');
  }
  return 'https://wa.me/212661841633?text=' + encodeURIComponent(msg);
}
function estCalc(){
  var surf = estSurface();
  var res = document.getElementById('estRes');
  if(surf < 20){ document.getElementById('estSurf').focus(); return; }
  var lvl = document.querySelector('input[name="estLvl"]:checked').value;
  var mode = document.querySelector('input[name="estMode"]:checked').value;
  var b = EST_BANDS[lvl];
  var tLow = surf * b[0], tHigh = surf * b[1];
  var lang = document.documentElement.lang || 'ar';
  var cur = (lang === 'ar') ? ' درهم' : ' MAD';
  var low, high, b1, b2, b3;
  var GO_RATE = {eco: 1700, moy: 2000, haut: 2500};
  var goLow = surf * GO_RATE[lvl] * 0.85, goHigh = surf * GO_RATE[lvl] * 1.15;
  if(mode === 'gros'){ low = goLow; high = goHigh; b1 = [low, high]; b2 = null; b3 = null; }
  else { low = tLow * 1.25; high = tHigh * 1.25; b1 = [goLow, goHigh]; b2 = [Math.max(0, tLow - goHigh), Math.max(0, tHigh - goLow)]; b3 = [tLow * 0.25, tHigh * 0.25]; }
  document.getElementById('estRange').textContent = estMoney(low) + ' – ' + estMoney(high) + cur;
  document.getElementById('estB1').textContent = estMoney(b1[0]) + ' – ' + estMoney(b1[1]) + cur;
  document.getElementById('estRow2').style.display = b2 ? '' : 'none';
  document.getElementById('estRow3').style.display = b3 ? '' : 'none';
  document.getElementById('estFees').style.display = b3 ? '' : 'none';
  if(b2){ document.getElementById('estB2').textContent = estMoney(b2[0]) + ' – ' + estMoney(b2[1]) + cur; }
  if(b3){ document.getElementById('estB3').textContent = estMoney(b3[0]) + ' – ' + estMoney(b3[1]) + cur; }
  EST_LAST = { surf: surf, low: low, high: high, b1: b1, b2: b2, b3: b3, trav: [tLow, tHigh], mode: mode,
    city: document.getElementById('estCity').selectedOptions[0].textContent,
    lvlTxt: document.querySelector('input[name="estLvl"]:checked').closest('label').textContent.trim(),
    modeTxt: document.querySelector('input[name="estMode"]:checked').closest('label').textContent.trim() };
  document.getElementById('estWa').href = estMsg(); var _t=document.getElementById('estWaTop'); if(_t)_t.href=estMsg();
  res.style.display = 'block'; if(typeof gtag==='function')gtag('event','estimator_use',{transport_type:'beacon',page_path:location.pathname,estimator_mode:mode,estimator_level:lvl});
  if(EST_UNLOCKED) estRenderDetail();
  res.scrollIntoView({behavior:'smooth', block:'center'});
}
['estSurf','estFloors'].forEach(function(id){ document.getElementById(id).addEventListener('input', estCovUpdate); document.getElementById(id).addEventListener('change', estCovUpdate); });
document.querySelectorAll('input[name="estBase"]').forEach(function(r){ r.addEventListener('change', estCovUpdate); });
['estName','estPhone'].forEach(function(id){ document.getElementById(id).addEventListener('input', function(){ if(EST_LAST) document.getElementById('estWa').href = estMsg(); var _t=document.getElementById('estWaTop'); if(_t)_t.href=estMsg(); if(EST_UNLOCKED) estRenderDetail(); }); });

var EST_UNLOCKED = false, EST_SUBMITTED = false;
var EST_SPLIT = [['est_p_et', 6], ['est_p_pl', 14], ['est_p_rv', 18], ['est_p_mn', 12], ['est_p_pt', 10]];
function estDict(){ var l = document.documentElement.lang || 'ar'; return (typeof SUB !== 'undefined' && (SUB[l] || SUB.ar)) || {}; }
function estEsc(s){ return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function estLine(label, val, bold){ return '<div class="est-row"' + (bold ? ' style="font-weight:800;color:#0B3D2E"' : '') + '><span>' + label + '</span><b>' + val + '</b></div>'; }
function estRenderDetail(){
  if(!EST_LAST) return;
  var L = EST_LAST, lang = document.documentElement.lang || 'ar', d = estDict();
  var cur = (lang === 'ar') ? ' درهم' : ' MAD';
  var unit = (lang === 'ar') ? ' م²' : ' m²';
  var name = document.getElementById('estName').value.trim();
  var phone = document.getElementById('estPhone').value.trim();
  var recap = '<div style="font-weight:700;color:#8a7a2a;margin-bottom:.2rem">' + (d.est_recap_t || 'ملخص التقدير') + '</div>'
    + estLine(d.est_for || 'معدّ لفائدة', estEsc(name) + (phone ? ' — ' + estEsc(phone) : ''), false)
    + estLine(d.est_city || 'المدينة', estEsc(L.city), false)
    + estLine(d.est_cov || 'المساحة المغطاة المحسوبة', L.surf.toLocaleString('fr-FR') + unit, false)
    + estLine(d.est_level || 'مستوى الإنهاء', estEsc(L.lvlTxt), false)
    + estLine(d.est_mode || 'نوع الحساب', estEsc(L.modeTxt), false)
    + estLine(d.est_total || 'المجموع التقديري', estMoney(L.low) + ' – ' + estMoney(L.high) + cur, true);
  document.getElementById('estRecap').innerHTML = recap;
  var remLo = Math.max(0, L.trav[0] - L.b1[1]), remHi = Math.max(0, L.trav[1] - L.b1[0]);
  var rows = estLine((d.est_p_go || 'الأشغال الكبرى (الهيكل)') , estMoney(L.b1[0]) + ' – ' + estMoney(L.b1[1]) + cur, false);
  EST_SPLIT.forEach(function(p){
    rows += estLine((d[p[0]] || p[0]) , estMoney(remLo * p[1] / 60) + ' – ' + estMoney(remHi * p[1] / 60) + cur, false);
  });
  rows += estLine(d.est_tot_trav || 'مجموع الأشغال', estMoney(L.trav[0]) + ' – ' + estMoney(L.trav[1]) + cur, true);
  if(L.mode === 'cle' && L.b3){
    rows += estLine(d.est_b3 || 'مصاريف وضرائب واحتياط (+25%)', estMoney(L.b3[0]) + ' – ' + estMoney(L.b3[1]) + cur, false);
    rows += estLine(d.est_total || 'المجموع التقديري', estMoney(L.low) + ' – ' + estMoney(L.high) + cur, true);
  }
  document.getElementById('estDetailRows').innerHTML = rows;
}
function estUnlock(){
  var name = document.getElementById('estName').value.trim();
  var digits = document.getElementById('estPhone').value.replace(/[^0-9]/g, '');
  var err = document.getElementById('estErr');
  if(name.length < 2 || digits.length < 9 || digits.length > 15){ err.style.display = 'block'; return; }
  err.style.display = 'none';
  EST_UNLOCKED = true;
  document.getElementById('estGate').style.display = 'none';
  var det = document.getElementById('estDetail');
  det.style.display = 'block';
  estRenderDetail();
  document.getElementById('estWa').href = estMsg(); var _t=document.getElementById('estWaTop'); if(_t)_t.href=estMsg();
  if(!EST_SUBMITTED){ EST_SUBMITTED = true; if(typeof gtag === 'function') gtag('event', 'devis_submit', { transport_type: 'beacon', page_path: location.pathname, source: 'estimator' }); gtag('event','estimator_submit',{transport_type:'beacon',page_path:location.pathname,source:'estimator'}); }
  det.scrollIntoView({ behavior: 'smooth', block: 'center' });
}
document.getElementById('estLeadForm').addEventListener('submit', function(e){ e.preventDefault(); estUnlock(); });
estCovUpdate();
