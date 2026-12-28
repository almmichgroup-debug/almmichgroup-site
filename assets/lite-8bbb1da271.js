
/* ===== page-transition — المنطق الكامل: دخول / خروج / سكرول سلس بـeasing للأنكور ===== */
(function(){
  'use strict';
  var d = document.documentElement;
  if (!d.classList.contains('pt')) return; /* reduced-motion أو البوابة ما تفعّلاتش: تنقل عادي */
  var curtain = document.getElementById('ptCurtain');
  if (!curtain) { d.classList.remove('pt-lock'); return; }
  var EASE = [.22, 1, .36, 1]; /* نفس --ease ديال الموقع: قوية في الأول، ناعمة في الآخر */
  var navigating = false;

  /* ---------- الدخول: الستار مغطي من أول لحظة، كيطلع ويكشف المحتوى مع الاستقرار ---------- */
  function enter(){
    setTimeout(function(){
      curtain.classList.add('pt-exit');
      if (document.body) document.body.classList.add('pt-settling');
      setTimeout(finishEnter, 620);
    }, 380);
  }
  function finishEnter(){
    curtain.classList.add('pt-done');
    curtain.style.animation = 'none';
    d.classList.remove('pt-lock');
    if (document.body) document.body.classList.remove('pt-settling');
    try { window.dispatchEvent(new Event('resize')); } catch(e){} /* إعادة معايرة قياسات السكرول بعد الـsettle */
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', enter);
  else enter();

  /* رجوع من ذاكرة المتصفح (bfcache): الستار يرجع مخفي والقفل مفكوك */
  window.addEventListener('pageshow', function(e){
    if (e.persisted){
      navigating = false;
      curtain.classList.remove('pt-arm', 'pt-enter', 'pt-exit');
      curtain.classList.add('pt-done');
      curtain.style.animation = 'none';
      d.classList.remove('pt-lock');
    }
  });

  /* ---------- الخروج: تغطية من الأسفل (450ms) ثم التنقل الحقيقي ---------- */
  function leave(url){
    if (navigating) return; navigating = true;
    d.classList.add('pt-lock');
    curtain.classList.remove('pt-done', 'pt-exit');
    curtain.classList.add('pt-arm');
    void curtain.offsetWidth; /* reflow باش الـtransition تخدم */
    curtain.classList.add('pt-enter');
    setTimeout(function(){ window.location.href = url; }, 470);
  }

  /* ---------- سكرول سلس بـeasing (cubic-bezier ديال الموقع) للأنكور الداخلية ---------- */
  function bezierY(x, p){
    var x1 = p[0], y1 = p[1], x2 = p[2], y2 = p[3];
    function sx(t){ var u = 1 - t; return 3*u*u*t*x1 + 3*u*t*t*x2 + t*t*t; }
    function sy(t){ var u = 1 - t; return 3*u*u*t*y1 + 3*u*t*t*y2 + t*t*t; }
    function dx(t){ var u = 1 - t; return 3*u*u*x1 + 6*u*t*(x2 - x1) + 3*t*t*(1 - x2); }
    var t = x;
    for (var i = 0; i < 5; i++){
      var err = sx(t) - x; if (Math.abs(err) < 1e-4) break;
      var der = dx(t); if (Math.abs(der) < 1e-4) break;
      t -= err / der;
    }
    return sy(t);
  }
  var scrollAnim = null;
  function cancelScroll(){
    if (scrollAnim){ cancelAnimationFrame(scrollAnim.raf); scrollAnim = null; }
    d.style.scrollBehavior = '';
  }
  ['wheel', 'touchmove'].forEach(function(ev){
    window.addEventListener(ev, function(){ if (scrollAnim) cancelScroll(); }, { passive: true });
  });
  function glideTo(target){
    var spacer = target.closest ? target.closest('.pin-spacer') : null;
    var anchorEl = spacer || target;
    var rect = anchorEl.getBoundingClientRect();
    var margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
    var to = Math.max(0, rect.top + window.pageYOffset - margin);
    if (getComputedStyle(target).position === 'fixed') to = 0;
    var from = window.pageYOffset;
    var dist = to - from;
    if (Math.abs(dist) < 4){ arrive(target); return; }
    var dur = Math.min(950, Math.max(380, Math.abs(dist) * .55));
    var t0 = null;
    cancelScroll();
    d.style.scrollBehavior = 'auto'; /* إيقاف CSS scroll-behavior باش ما يتعارضش مع rAF */
    function step(ts){
      if (!t0) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur);
      window.scrollTo(0, from + dist * bezierY(p, EASE));
      if (p < 1){ scrollAnim = { raf: requestAnimationFrame(step) }; }
      else { scrollAnim = null; d.style.scrollBehavior = ''; arrive(target); }
    }
    scrollAnim = { raf: requestAnimationFrame(step) };
  }
  /* دخول خفيف عند الوصول — غير للهدف اللي ما عندوش نظام دخول خاص بيه (لا مشاهد v3 لا reveal لا tour) */
  var SKIP = { accueil: 1, 'services-grid': 1, 'formes-villas': 1, navbar: 1 };
  function arrive(target){
    if (!target || !target.id || SKIP[target.id]) return;
    if (target.classList.contains('reveal')) return;
    if (target.querySelector && target.querySelector('.reveal, .tour-panel')) return;
    if (target.closest && target.closest('#accueil, #formes-villas')) return;
    target.classList.remove('pt-arrive');
    void target.offsetWidth;
    target.classList.add('pt-arrive');
    target.addEventListener('animationend', function h(){
      target.classList.remove('pt-arrive');
      target.removeEventListener('animationend', h);
    });
  }

  /* ---------- اعتراض الضغطات: روابط داخلية = ستار خروج · هاش = انزلاق سلس ---------- */
  document.addEventListener('click', function(e){
    if (e.defaultPrevented || navigating) return;
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest ? e.target.closest('a') : null;
    if (!a) return;
    if (a.target && a.target !== '_self') return; /* target=_blank برا */
    if (a.hasAttribute('download')) return;      /* تحميل ملفات برا */
    var raw = a.getAttribute('href');
    if (!raw) return;
    if (raw.charAt(0) === '#'){                    /* هاش: ما كيدخلش في ستار الصفحات */
      if (raw.length < 2) return;
      var t = document.getElementById(raw.slice(1));
      if (!t) return;
      e.preventDefault();
      try { history.pushState(null, '', raw); } catch(err){}
      glideTo(t);
      return;
    }
    var url;
    try { url = new URL(a.href); } catch(err){ return; }
    if (url.origin !== window.location.origin) return; /* خارجي / واتساب / tel: / mailto: — تنقل عادي */
    if (url.pathname === window.location.pathname){
      if (url.hash){
        var t2 = document.getElementById(url.hash.slice(1));
        if (t2){
          e.preventDefault();
          try { history.pushState(null, '', url.hash); } catch(err){}
          glideTo(t2);
        }
      }
      return; /* رابط لنفس الصفحة: عادي */
    }
    if (!/(\.html|\/)$/.test(url.pathname)) return; /* ملفات أخرى: عادي */
    e.preventDefault();
    leave(a.href);
  });
})();
